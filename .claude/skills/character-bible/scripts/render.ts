// Renders characters.json into a self-contained HTML report and
// per-character markdown design sheets. No external resources, no scripts.
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { fail, guard, isMain, parseCli, readJson, readText, writeText } from "./lib.ts";
import { validateCharacters } from "./validate.ts";

// Portraits are the one field written into <img src>. Restrict it to a file
// this pipeline itself produces, so a poisoned document cannot turn the
// self-contained report into one that makes external requests.
const PORTRAIT_FILE = /^assets\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/;

interface Trait {
  trait: string;
  quote: string;
  chunk: number;
}

interface InferredTrait {
  trait: string;
  reasoning: string;
}

export interface Character {
  id: string;
  name: string;
  aliases: string[];
  role: string;
  firstAppearance: { chunk: number; quote: string };
  appearance: { stated: Trait[]; inferred: InferredTrait[] };
  age: { value: string; basis: string };
  personality: string[];
  arc: string;
  relationships: Array<{ characterId: string; type: string; evidence: string }>;
  voice: { register: string; pace: string; quirks: string[]; sampleLines: string[] };
  prompts: {
    portrait: string;
    seedance: Record<string, string>;
  };
  portraitFile?: string;
}

export interface World {
  era: string;
  place: string;
  palette: string;
  lighting: string;
  styleAnchor: string;
}

export interface Setting {
  id: string;
  kind: "location" | "prop";
  name: string;
  description: { stated: Trait[]; inferred: InferredTrait[] };
  prompts: { image: string; seedance: Record<string, string> };
}

export interface CharactersDoc {
  meta: {
    title: string;
    author?: string;
    generated: string;
    stylePreset: string;
    chunks: number;
    skillVersion: string;
    world: World;
  };
  settings: Setting[];
  characters: Character[];
}

const SEEDANCE_FIELDS = ["subject", "action", "scene", "style", "camera", "sound"];

export function escapeHtml(s: string): string {
  // nosemgrep: javascript.audit.detect-replaceall-sanitization.detect-replaceall-sanitization -- this IS the escaper; all five HTML-special characters are covered
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function traitItem(t: Trait): string {
  return [
    "<li><details><summary>",
    escapeHtml(t.trait),
    "</summary><blockquote>",
    escapeHtml(t.quote),
    `<span class="src">chunk ${escapeHtml(String(t.chunk))}</span>`,
    "</blockquote></details></li>",
  ].join("");
}

function inferredItem(t: InferredTrait): string {
  return `<li>${escapeHtml(t.trait)} <span class="inferred-mark">(inferred: ${escapeHtml(t.reasoning)})</span></li>`;
}

function characterArticle(c: Character): string {
  const parts: string[] = [];
  parts.push(`<article class="character" id="${escapeHtml(c.id)}">`);
  parts.push(`<h2>${escapeHtml(c.name)}</h2>`);
  if (c.aliases.length > 0) {
    parts.push(`<p class="aka">also: ${escapeHtml(c.aliases.join(", "))}</p>`);
  }
  parts.push(`<p class="role">${escapeHtml(c.role)}</p>`);
  if (typeof c.portraitFile === "string" && PORTRAIT_FILE.test(c.portraitFile)) {
    parts.push(
      `<figure class="portrait"><img src="${escapeHtml(c.portraitFile)}" alt="${escapeHtml(c.name)} portrait"></figure>`,
    );
  }
  parts.push('<dl class="facts">');
  parts.push(`<div><dt>Age</dt><dd>${escapeHtml(c.age.value)} (${escapeHtml(c.age.basis)})</dd></div>`);
  parts.push(
    `<div><dt>First appears</dt><dd>chunk ${escapeHtml(String(c.firstAppearance.chunk))}: <em>${escapeHtml(c.firstAppearance.quote)}</em></dd></div>`,
  );
  parts.push("</dl>");

  parts.push("<h3>Appearance</h3>");
  parts.push('<ul class="traits">');
  for (const t of c.appearance.stated) parts.push(traitItem(t));
  for (const t of c.appearance.inferred) parts.push(inferredItem(t));
  parts.push("</ul>");

  if (c.personality.length > 0) {
    parts.push("<h3>Personality</h3>");
    parts.push(`<p>${escapeHtml(c.personality.join(", "))}</p>`);
  }
  parts.push("<h3>Arc</h3>");
  parts.push(`<p>${escapeHtml(c.arc)}</p>`);

  if (c.relationships.length > 0) {
    parts.push("<h3>Relationships</h3>");
    parts.push('<ul class="plain">');
    for (const r of c.relationships) {
      parts.push(
        `<li><a href="#${escapeHtml(r.characterId)}">${escapeHtml(r.characterId)}</a>, ${escapeHtml(r.type)} (<em>${escapeHtml(r.evidence)}</em>)</li>`,
      );
    }
    parts.push("</ul>");
  }

  parts.push("<h3>Voice</h3>");
  parts.push('<dl class="facts">');
  parts.push(`<div><dt>Register</dt><dd>${escapeHtml(c.voice.register)}</dd></div>`);
  parts.push(`<div><dt>Pace</dt><dd>${escapeHtml(c.voice.pace)}</dd></div>`);
  if (c.voice.quirks.length > 0) {
    parts.push(`<div><dt>Quirks</dt><dd>${escapeHtml(c.voice.quirks.join("; "))}</dd></div>`);
  }
  parts.push("</dl>");
  parts.push('<ul class="plain">');
  for (const line of c.voice.sampleLines) {
    parts.push(`<li><em>${escapeHtml(line)}</em></li>`);
  }
  parts.push("</ul>");

  parts.push("<h3>Portrait prompt</h3>");
  parts.push(`<pre class="prompt">${escapeHtml(c.prompts.portrait)}</pre>`);
  parts.push("<h3>Seedance prompt</h3>");
  const seedanceLines = SEEDANCE_FIELDS
    .map((f) => `${f}: ${c.prompts.seedance[f] ?? ""}`)
    .join("\n");
  parts.push(`<pre class="prompt">${escapeHtml(seedanceLines)}</pre>`);

  parts.push("</article>");
  return parts.join("\n");
}

function worldSection(w: World): string {
  return [
    '<section class="world"><h2 class="section">World</h2><dl class="facts">',
    `<div><dt>Era</dt><dd>${escapeHtml(w.era)}</dd></div>`,
    `<div><dt>Place</dt><dd>${escapeHtml(w.place)}</dd></div>`,
    `<div><dt>Palette</dt><dd>${escapeHtml(w.palette)}</dd></div>`,
    `<div><dt>Lighting</dt><dd>${escapeHtml(w.lighting)}</dd></div>`,
    `<div><dt>Style anchor</dt><dd>${escapeHtml(w.styleAnchor)}</dd></div>`,
    "</dl></section>",
  ].join("\n");
}

function settingArticle(s: Setting): string {
  const parts: string[] = [];
  parts.push(`<article class="setting" id="${escapeHtml(s.id)}">`);
  parts.push(`<h3>${escapeHtml(s.name)}</h3>`);
  parts.push(`<p class="role">${escapeHtml(s.kind)}</p>`);
  parts.push('<ul class="traits">');
  for (const t of s.description.stated) parts.push(traitItem(t));
  for (const t of s.description.inferred) parts.push(inferredItem(t));
  parts.push("</ul>");
  parts.push("<h4>Image prompt</h4>");
  parts.push(`<pre class="prompt">${escapeHtml(s.prompts.image)}</pre>`);
  parts.push("<h4>Seedance prompt</h4>");
  const lines = SEEDANCE_FIELDS.map((f) => `${f}: ${s.prompts.seedance[f] ?? ""}`).join("\n");
  parts.push(`<pre class="prompt">${escapeHtml(lines)}</pre>`);
  parts.push("</article>");
  return parts.join("\n");
}

export function renderReport(doc: CharactersDoc, template: string): string {
  const meta = doc.meta;
  const metaHtml = [
    `<h1>${escapeHtml(meta.title)}</h1>`,
    typeof meta.author !== "string" || meta.author === ""
      ? ""
      : `<p class="byline">by ${escapeHtml(meta.author)}</p>`,
    `<p class="runmeta">${doc.characters.length} characters, ${doc.settings.length} settings, ${escapeHtml(String(meta.chunks))} chunk(s), style preset ${escapeHtml(meta.stylePreset)}, generated ${escapeHtml(meta.generated)}</p>`,
  ].filter((s) => s !== "").join("\n");

  const blocks: string[] = [
    worldSection(meta.world),
    '<h2 class="section">Characters</h2>',
    doc.characters.map(characterArticle).join("\n"),
  ];
  if (doc.settings.length > 0) {
    blocks.push('<h2 class="section">Settings</h2>');
    blocks.push(doc.settings.map(settingArticle).join("\n"));
  }
  const main = blocks.join("\n");

  // Function replacements: a literal string would let $&, $` and $' in the
  // rendered HTML be reinterpreted by String.replace.
  return template
    .replace("<!--TITLE-->", () => `${escapeHtml(meta.title)}: character bible`)
    .replace("<!--META-->", () => metaHtml)
    .replace("<!--CHARACTERS-->", () => main);
}

export function renderSettingSheet(s: Setting): string {
  const lines: string[] = [];
  lines.push(`# ${s.name}`);
  lines.push("");
  lines.push(`Kind: ${s.kind}`);
  lines.push("");
  lines.push("## Description");
  lines.push("");
  for (const t of s.description.stated) {
    lines.push(`- ${t.trait} - "${t.quote}" (chunk ${t.chunk})`);
  }
  for (const t of s.description.inferred) {
    lines.push(`- ${t.trait} (inferred): ${t.reasoning}`);
  }
  lines.push("");
  lines.push("## Image prompt");
  lines.push("");
  lines.push(s.prompts.image);
  lines.push("");
  lines.push("## Seedance prompt");
  lines.push("");
  for (const f of SEEDANCE_FIELDS) {
    lines.push(`- ${f}: ${s.prompts.seedance[f] ?? ""}`);
  }
  lines.push("");
  return lines.join("\n");
}

export function renderSheet(c: Character): string {
  const lines: string[] = [];
  lines.push(`# ${c.name}`);
  lines.push("");
  lines.push(`Role: ${c.role}`);
  if (c.aliases.length > 0) lines.push(`Also known as: ${c.aliases.join(", ")}`);
  lines.push(`Age: ${c.age.value} (${c.age.basis})`);
  lines.push(`First appears: chunk ${c.firstAppearance.chunk} - "${c.firstAppearance.quote}"`);
  lines.push("");
  lines.push("## Appearance");
  lines.push("");
  for (const t of c.appearance.stated) {
    lines.push(`- ${t.trait} - "${t.quote}" (chunk ${t.chunk})`);
  }
  for (const t of c.appearance.inferred) {
    lines.push(`- ${t.trait} (inferred): ${t.reasoning}`);
  }
  if (c.personality.length > 0) {
    lines.push("");
    lines.push("## Personality");
    lines.push("");
    lines.push(c.personality.join(", "));
  }
  lines.push("");
  lines.push("## Arc");
  lines.push("");
  lines.push(c.arc);
  if (c.relationships.length > 0) {
    lines.push("");
    lines.push("## Relationships");
    lines.push("");
    for (const r of c.relationships) {
      lines.push(`- ${r.characterId}, ${r.type} ("${r.evidence}")`);
    }
  }
  lines.push("");
  lines.push("## Voice");
  lines.push("");
  lines.push(`Register: ${c.voice.register}`);
  lines.push(`Pace: ${c.voice.pace}`);
  if (c.voice.quirks.length > 0) lines.push(`Quirks: ${c.voice.quirks.join("; ")}`);
  lines.push("Sample lines:");
  for (const line of c.voice.sampleLines) lines.push(`- "${line}"`);
  lines.push("");
  lines.push("## Portrait prompt");
  lines.push("");
  lines.push(c.prompts.portrait);
  lines.push("");
  lines.push("## Seedance prompt");
  lines.push("");
  for (const f of SEEDANCE_FIELDS) {
    lines.push(`- ${f}: ${c.prompts.seedance[f] ?? ""}`);
  }
  lines.push("");
  return lines.join("\n");
}

if (isMain(import.meta)) {
  guard(() => {
    const { positionals, values } = parseCli(process.argv.slice(2), ["out"]);
    const input = positionals[0];
    if (input === undefined) throw new Error("usage: render.ts <characters.json> [--out <dir>]");
    const outDir = values.out ?? dirname(input);
    const doc = readJson<CharactersDoc>(input);
    const errors = validateCharacters(doc);
    if (errors.length > 0) {
      fail(`invalid characters.json - run validate.ts and fix: ${errors[0]}`, input);
    }
    const templatePath = join(
      dirname(fileURLToPath(import.meta.url)),
      "..",
      "references",
      "report-template.html",
    );
    const html = renderReport(doc, readText(templatePath));
    writeText(join(outDir, "report.html"), html);
    const sheetsRoot = resolve(outDir, "sheets");
    // validateCharacters already enforces kebab-case ids; basename plus the
    // containment check is defense in depth against a traversal in an id.
    const safeSheetPath = (id: string): string => {
      const sheetPath = resolve(sheetsRoot, `${basename(id)}.md`);
      if (sheetPath !== join(sheetsRoot, `${id}.md`)) fail("unsafe id for sheet path", id);
      return sheetPath;
    };
    for (const c of doc.characters) {
      writeText(safeSheetPath(c.id), renderSheet(c));
    }
    for (const s of doc.settings) {
      writeText(safeSheetPath(s.id), renderSettingSheet(s));
    }
    console.log(JSON.stringify({
      ok: true,
      report: join(outDir, "report.html"),
      sheets: doc.characters.length + doc.settings.length,
    }));
  });
}
