// Deterministic roster merge: union-find over normalized name forms,
// evidence concatenation, and an ambiguity list for everything uncertain.
// No silent merges beyond exact normalized equality of declared forms.
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import process from "node:process";
import { guard, isMain, parseCli, readJson, writeJson } from "./lib.ts";

export interface RosterTrait {
  trait: string;
  quote: string;
  confidence: "stated" | "inferred";
}

export interface RosterRel {
  name: string;
  type: string;
  evidence: string;
}

export interface RosterCharacter {
  name: string;
  aliases: string[];
  role: string;
  appearance: RosterTrait[];
  actions: string[];
  relationships: RosterRel[];
}

export interface RosterSetting {
  name: string;
  kind: "location" | "prop";
  description: RosterTrait[];
}

export interface Roster {
  chunkId: string;
  characters: RosterCharacter[];
  settings?: RosterSetting[];
}

export interface MergedSetting extends RosterSetting {
  chunk: string;
}

export interface MergedTrait extends RosterTrait {
  chunk: string;
}

export interface MergedRel extends RosterRel {
  chunk: string;
}

export interface MergedEntity {
  id: string;
  name: string;
  aliases: string[];
  roles: string[];
  appearance: MergedTrait[];
  actions: string[];
  relationships: MergedRel[];
  chunks: string[];
}

export interface Ambiguity {
  a: string;
  b: string;
  reason: "name-containment";
}

// Neutral honorifics decorate a person's own name ("Mr. Jim" is Jim) and are
// dropped for matching. Spousal honorifics transfer the spouse's name ("Mrs.
// James Dillingham Young" is NOT James Dillingham Young), so they stay in the
// match key, canonicalized; such pairs surface as containment ambiguities.
const NEUTRAL_HONORIFICS = new Set([
  "mr", "ms", "miss", "dr", "sir", "lord", "prof",
]);
const SPOUSAL_HONORIFICS = new Map([
  ["mrs", "mrs"],
  ["madam", "madame"],
  ["madame", "madame"],
  ["mme", "madame"],
  ["lady", "lady"],
]);

export function normalizeName(name: string): string {
  const tokens = name
    .toLowerCase()
    .replace(/[.,]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 0);
  while (tokens.length > 1 && NEUTRAL_HONORIFICS.has(tokens[0])) tokens.shift();
  if (tokens.length > 1 && SPOUSAL_HONORIFICS.has(tokens[0])) {
    tokens[0] = SPOUSAL_HONORIFICS.get(tokens[0]) as string;
  }
  return tokens.join(" ");
}

function kebab(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

interface FormStat {
  count: number;
  firstOrder: number;
}

export function mergeRosters(rosters: Roster[]): {
  entities: MergedEntity[];
  ambiguities: Ambiguity[];
  settings: MergedSetting[];
} {
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    let root = x;
    while (parent.get(root) !== undefined && parent.get(root) !== root) {
      root = parent.get(root) as string;
    }
    return root;
  };
  const union = (a: string, b: string): void => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(rb, ra);
  };

  interface Member {
    chunkId: string;
    char: RosterCharacter;
    order: number;
    // Only forms with a non-empty normalization. A form that normalizes to ""
    // (e.g. "." or ", ") carries no identity and must never become a match key -
    // otherwise every such character collapses into one entity.
    pairs: Array<{ form: string; norm: string }>;
  }
  const members: Member[] = [];
  let order = 0;
  for (const roster of rosters) {
    for (const char of roster.characters) {
      const pairs = [char.name, ...char.aliases]
        .map((form) => ({ form, norm: normalizeName(form) }))
        .filter((p) => p.norm !== "");
      for (const p of pairs) {
        if (!parent.has(p.norm)) parent.set(p.norm, p.norm);
        union(pairs[0].norm, p.norm);
      }
      members.push({ chunkId: roster.chunkId, char, order: order++, pairs });
    }
  }

  // Group by union-find root. A member with no usable normalized name is
  // degenerate: it becomes its own single-member group and never merges.
  const groupsByRoot = new Map<string, Member[]>();
  const degenerate: Member[] = [];
  for (const m of members) {
    if (m.pairs.length === 0) {
      degenerate.push(m);
      continue;
    }
    const root = find(m.pairs[0].norm);
    const list = groupsByRoot.get(root) ?? [];
    list.push(m);
    groupsByRoot.set(root, list);
  }
  const groups: Member[][] = [...groupsByRoot.values(), ...degenerate.map((m) => [m])];

  interface Built {
    entity: MergedEntity;
    canonicalNorm: string;
    firstOrder: number;
  }
  const built: Built[] = [];
  for (const list of groups) {
    list.sort((x, y) => x.order - y.order);

    // Occurrence stats per normalized key and per original form.
    const keyStats = new Map<string, FormStat>();
    const formStats = new Map<string, FormStat & { norm: string }>();
    for (const m of list) {
      for (const { form, norm } of m.pairs) {
        const ks = keyStats.get(norm) ?? { count: 0, firstOrder: m.order };
        ks.count++;
        keyStats.set(norm, ks);
        const fs = formStats.get(form) ?? { count: 0, firstOrder: m.order, norm };
        fs.count++;
        formStats.set(form, fs);
      }
    }

    let canonicalNorm: string;
    let canonical: string;
    let aliases: string[];
    if (formStats.size === 0) {
      // Degenerate group: no usable normalized name in any form. Keep the raw
      // name for display so a human can still see and fix it; stays isolated.
      const rawForms = list.flatMap((m) => [m.char.name, ...m.char.aliases]);
      canonical = rawForms.find((f) => f.trim() !== "") ?? "unnamed";
      canonicalNorm = "";
      aliases = rawForms.filter((f) => f !== canonical);
    } else {
      canonicalNorm = [...keyStats.entries()].sort((x, y) =>
        y[1].count - x[1].count || x[1].firstOrder - y[1].firstOrder
      )[0][0];
      canonical = [...formStats.entries()]
        .filter(([, s]) => s.norm === canonicalNorm)
        .sort((x, y) =>
          y[1].count - x[1].count ||
          x[0].length - y[0].length ||
          x[1].firstOrder - y[1].firstOrder
        )[0][0];
      aliases = [...formStats.entries()]
        .filter(([form]) => form !== canonical)
        .sort((x, y) => x[1].firstOrder - y[1].firstOrder)
        .map(([form]) => form);
    }
    const idBase = kebab(canonical);
    const id = idBase !== "" ? idBase : `unnamed-${list[0].order + 1}`;

    const roles: string[] = [];
    const chunks: string[] = [];
    const appearance: MergedTrait[] = [];
    const seenTraits = new Set<string>();
    const actions: string[] = [];
    const seenActions = new Set<string>();
    const relationships: MergedRel[] = [];
    const seenRels = new Set<string>();
    for (const m of list) {
      if (!roles.includes(m.char.role)) roles.push(m.char.role);
      if (!chunks.includes(m.chunkId)) chunks.push(m.chunkId);
      for (const t of m.char.appearance) {
        const key = JSON.stringify([t.trait, t.quote]);
        if (seenTraits.has(key)) continue;
        seenTraits.add(key);
        appearance.push({ ...t, chunk: m.chunkId });
      }
      for (const a of m.char.actions) {
        if (seenActions.has(a)) continue;
        seenActions.add(a);
        actions.push(a);
      }
      for (const r of m.char.relationships) {
        const key = JSON.stringify([r.name, r.type, r.evidence]);
        if (seenRels.has(key)) continue;
        seenRels.add(key);
        relationships.push({ ...r, chunk: m.chunkId });
      }
    }

    built.push({
      entity: { id, name: canonical, aliases, roles, appearance, actions, relationships, chunks },
      canonicalNorm,
      firstOrder: list[0].order,
    });
  }
  built.sort((x, y) => x.firstOrder - y.firstOrder);

  // Containment: tokens of one canonical normalized name inside another's.
  // Degenerate entities (empty canonicalNorm) are skipped - they have no name
  // to compare and must not flag spurious containment against each other.
  const ambiguities: Ambiguity[] = [];
  for (let i = 0; i < built.length; i++) {
    for (let j = i + 1; j < built.length; j++) {
      if (built[i].canonicalNorm === "" || built[j].canonicalNorm === "") continue;
      const ti = built[i].canonicalNorm.split(" ");
      const tj = built[j].canonicalNorm.split(" ");
      const iInJ = ti.every((t) => tj.includes(t));
      const jInI = tj.every((t) => ti.includes(t));
      if (iInJ || jInI) {
        const contained = iInJ ? built[i] : built[j];
        const container = iInJ ? built[j] : built[i];
        ambiguities.push({
          a: contained.entity.id,
          b: container.entity.id,
          reason: "name-containment",
        });
      }
    }
  }
  ambiguities.sort((x, y) => x.a.localeCompare(y.a) || x.b.localeCompare(y.b));

  // Settings (locations, props) are collected across chunks with their chunk
  // id, but not deduplicated here - the card step dedups and grounds them by
  // reading the evidence, the same way it resolves character ambiguities.
  const settings: MergedSetting[] = [];
  for (const roster of rosters) {
    for (const s of roster.settings ?? []) {
      settings.push({ ...s, chunk: roster.chunkId });
    }
  }

  return { entities: built.map((b) => b.entity), ambiguities, settings };
}

if (isMain(import.meta)) {
  guard(() => {
    const { positionals, values } = parseCli(process.argv.slice(2), ["out"]);
    const dir = positionals[0];
    if (dir === undefined) throw new Error("usage: merge.ts <rosters-dir> [--out <dir>]");
    const outDir = values.out ?? dirname(dir);
    const files = readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
    if (files.length === 0) throw new Error(`no roster .json files found in ${dir}`);
    const rosters = files.map((f) => readJson<Roster>(join(dir, f)));
    const result = mergeRosters(rosters);
    const outPath = join(outDir, "merged.json");
    writeJson(outPath, result);
    console.log(JSON.stringify({
      ok: true,
      entities: result.entities.length,
      ambiguities: result.ambiguities.length,
      out: outPath,
    }));
  });
}
