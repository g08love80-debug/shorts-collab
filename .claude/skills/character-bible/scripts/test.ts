// Offline test runner. No network, no model calls. Run from the repo root:
//   deno run --allow-read --allow-write=tmp-test scripts/test.ts
//   bun scripts/test.ts
//   node scripts/test.ts
import { rmSync, existsSync } from "node:fs";
import process from "node:process";
import { readText } from "./lib.ts";
import { parseCli } from "./lib.ts";
import { splitText } from "./chunk.ts";
import { mergeRosters, normalizeName } from "./merge.ts";
import { validateCharacters, validateRoster } from "./validate.ts";
import { escapeHtml, renderReport, renderSettingSheet, renderSheet } from "./render.ts";

let passed = 0;
const failures: string[] = [];

function ok(cond: boolean, label: string): void {
  if (cond) passed++;
  else failures.push(label);
}

function eq(actual: unknown, expected: unknown, label: string): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  if (a === e) passed++;
  else failures.push(`${label}\n  expected: ${e}\n  got:      ${a}`);
}

function throws(fn: () => unknown, label: string): void {
  try {
    fn();
    failures.push(`${label} (expected a throw, got none)`);
  } catch {
    passed++;
  }
}

rmSync("tmp-test", { recursive: true, force: true });

// ---------- CHUNK ----------

// (a) chapter mode: three headings, text between them
{
  const text = [
    "Chapter 1", "Alice met Bob by the river.",
    "Chapter 2", "Bob left for the city.",
    "Chapter 3", "Alice followed him.",
  ].join("\n");
  const res = splitText(text);
  eq(res.mode, "chapters", "chunk: chapter mode detected");
  eq(res.chunks.length, 3, "chunk: three chapters");
  eq(res.chunks.map((c) => c.heading), ["Chapter 1", "Chapter 2", "Chapter 3"], "chunk: headings preserved");
  eq(res.chunks.map((c) => c.id), ["c001", "c002", "c003"], "chunk: sequential ids");
  ok(res.chunks[1].text.includes("Bob left"), "chunk: chapter text lands in its chunk");
}

// (b) window mode: 12000 synthetic words, 5000-word windows, 250-word overlap
{
  const w: string[] = [];
  for (let i = 0; i < 12000; i++) w.push(`w${i}`);
  const res = splitText(w.join(" "));
  eq(res.mode, "windows", "chunk: window mode for plain text");
  eq(res.chunks.length, 3, "chunk: 12000 words -> 3 windows");
  const first = res.chunks[0].text.split(" ");
  const second = res.chunks[1].text.split(" ");
  const third = res.chunks[2].text.split(" ");
  eq(first.length, 5000, "chunk: full window size");
  eq(third.length, 2500, "chunk: tail window size");
  eq(second.slice(0, 250).join(" "), first.slice(-250).join(" "), "chunk: 250-word overlap");
}

// (c) fixture story matches golden output
{
  const goldenPath = "fixtures/golden/magi-chunks.json";
  if (!existsSync(goldenPath)) {
    failures.push("chunk: golden file missing - generate fixtures/golden/magi-chunks.json");
  } else {
    const text = readText("fixtures/the-gift-of-the-magi.txt");
    const res = splitText(text);
    const doc = {
      meta: {
        source: "fixtures/the-gift-of-the-magi.txt",
        mode: res.mode,
        chunkCount: res.chunks.length,
        words: text.split(/\s+/).filter(Boolean).length,
      },
      chunks: res.chunks,
    };
    eq(doc, JSON.parse(readText(goldenPath)), "chunk: fixture story matches golden");
  }
}

// chunk: window option validation
throws(() => splitText("a b c d", { words: 100, overlap: 250 }), "chunk: overlap >= words throws");
throws(() => splitText("a b c d", { words: NaN }), "chunk: non-finite words throws");
throws(() => splitText("a b c d", { words: 5000, overlap: 5000 }), "chunk: zero step throws");

// chunk: uppercase words made of roman-numeral letters are not headings when
// they sit inline (no blank line on both sides)
{
  const inline = ["Line one text", "MIX", "Line two text", "DID", "Line three", "CIVIL", "Line four"].join("\n");
  const r = splitText(inline);
  eq(r.mode, "windows", "chunk: inline roman-letter words are not headings");
  ok(r.chunks[0].text.includes("MIX") && r.chunks[0].text.includes("CIVIL"), "chunk: roman-letter words kept in text");

  const withRoman = ["I", "", "Alpha met Beta.", "", "II", "", "Beta left.", "", "III", "", "Alpha followed."].join("\n");
  const rr = splitText(withRoman);
  eq(rr.mode, "chapters", "chunk: blank-isolated roman numerals are headings");
  eq(rr.chunks.length, 3, "chunk: three roman chapters");
}

// ---------- PARSECLI ----------

{
  const pc = parseCli(["--out", "d", "file.json"], ["out"]);
  eq(pc.positionals, ["file.json"], "parseCli: flag value not taken as positional");
  eq(pc.values.out, "d", "parseCli: value flag captured");
  const pc2 = parseCli(["--rosters", "r.json"], [], ["rosters"]);
  eq(pc2.bools.has("rosters"), true, "parseCli: boolean flag set");
  eq(pc2.positionals, ["r.json"], "parseCli: positional after boolean flag");
  throws(() => parseCli(["--bogus", "x"], ["out"]), "parseCli: unknown flag throws");
  throws(() => parseCli(["--out"], ["out"]), "parseCli: value flag without value throws");
}

// ---------- MERGE ----------

{
  eq(normalizeName("Mr. Jim"), "jim", "merge: neutral honorific stripped");
  eq(normalizeName("Dr Watson."), "watson", "merge: honorific without period");
  eq(normalizeName("MADAME  Sofronie,"), "madame sofronie", "merge: spousal honorific canonicalized, kept");
  eq(normalizeName("Mme. Sofronie"), "madame sofronie", "merge: spelling variants share one key");
  eq(
    normalizeName("Mrs. James Dillingham Young"),
    "mrs james dillingham young",
    "merge: Mrs keeps the husband-name key separate",
  );
}

{
  const rosters = ["c001", "c002", "c003"].map((id) =>
    JSON.parse(readText(`fixtures/rosters/${id}.json`))
  );
  const result = mergeRosters(rosters);
  const goldenPath = "fixtures/golden/merged.json";
  eq(result.entities.map((e) => e.id), ["jim", "della", "jim-young", "madame-sofronie"], "merge: entity ids and order");
  const jim = result.entities[0];
  eq(jim.chunks, ["c001", "c002"], "merge: Mr. Jim and Jim unioned by normalized equality");
  eq(jim.appearance.length, 1, "merge: exact-duplicate trait deduped");
  eq(jim.actions, ["arrives home late", "gives Della the combs"], "merge: actions concatenate in chunk order");
  const della = result.entities[1];
  eq(della.name, "Della", "merge: most frequent form wins as canonical name");
  eq(della.aliases, ["Mrs. James Dillingham Young"], "merge: other forms become aliases");
  eq(result.ambiguities, [{ a: "jim", b: "jim-young", reason: "name-containment" }], "merge: containment flagged, not merged");
  eq(result.settings.length, 1, "merge: roster settings collected");
  eq(result.settings[0].chunk, "c001", "merge: setting carries its chunk id");
  if (!existsSync(goldenPath)) {
    failures.push("merge: golden file missing - generate fixtures/golden/merged.json");
  } else {
    eq(result, JSON.parse(readText(goldenPath)), "merge: matches golden");
  }
}

// regression: names that normalize to empty must not collapse distinct people
{
  const blank = { role: "major", appearance: [], actions: [], relationships: [] };
  const g = mergeRosters([{
    chunkId: "c001",
    characters: [
      { name: "Alice", aliases: ["."], ...blank },
      { name: "Bob", aliases: [", ,"], ...blank },
      { name: "Cleo", aliases: [""], ...blank },
    ],
  }]);
  eq(g.entities.length, 3, "merge: empty-normalizing aliases do not collapse distinct characters");
  eq(g.entities.map((e) => e.id).sort(), ["alice", "bob", "cleo"], "merge: real names survive as ids");
}

// regression: a wife under her husband's name must not merge with the husband
{
  const blank = { aliases: [], role: "major", appearance: [], actions: [], relationships: [] };
  const r = mergeRosters([
    { chunkId: "c001", characters: [{ name: "Mrs. James Dillingham Young", ...blank }] },
    { chunkId: "c002", characters: [{ name: "James Dillingham Young", ...blank }] },
  ]);
  eq(r.entities.length, 2, "merge: spousal honorific does not merge spouses");
  eq(
    r.ambiguities,
    [{ a: "james-dillingham-young", b: "mrs-james-dillingham-young", reason: "name-containment" }],
    "merge: spouse pair flagged for review instead",
  );
}

// ---------- VALIDATE ----------

{
  const valid = JSON.parse(readText("fixtures/golden/characters-valid.json"));
  eq(validateCharacters(valid), [], "validate: golden doc is valid");

  const hasError = (doc: unknown, path: string, label: string): void => {
    const errors = validateCharacters(doc);
    ok(errors.some((e) => e.startsWith(path)), `${label} (got: ${JSON.stringify(errors)})`);
  };

  const m1 = structuredClone(valid);
  m1.characters[0].appearance.stated[1].quote = "";
  hasError(m1, "characters[0].appearance.stated[1].quote", "validate: empty quote caught");

  const m2 = structuredClone(valid);
  m2.characters[1].relationships[0].characterId = "nobody";
  hasError(m2, "characters[1].relationships[0].characterId", "validate: dangling relationship caught");

  const m3 = structuredClone(valid);
  m3.characters[1].id = "della";
  hasError(m3, "characters[1].id", "validate: duplicate id caught");

  const m4 = structuredClone(valid);
  m4.characters[0].role = "hero";
  hasError(m4, "characters[0].role", "validate: role outside enum caught");

  const m5 = structuredClone(valid);
  m5.characters[0].prompts.seedance.sound = "";
  hasError(m5, "characters[0].prompts.seedance.sound", "validate: empty seedance field caught");

  const m6 = structuredClone(valid);
  delete m6.meta.stylePreset;
  hasError(m6, "meta.stylePreset", "validate: missing meta field caught");

  const m7 = structuredClone(valid);
  m7.characters[0].portraitFile = "https://attacker.example/beacon.png";
  hasError(m7, "characters[0].portraitFile", "validate: external portraitFile rejected");

  const m8 = structuredClone(valid);
  m8.characters[0].portraitFile = "assets/della-portrait.png";
  eq(validateCharacters(m8), [], "validate: well-formed portraitFile accepted");

  // fields the renderer dereferences must be required, or render.ts crashes
  // on a doc the validator called clean
  const m9 = structuredClone(valid);
  delete m9.characters[0].arc;
  hasError(m9, "characters[0].arc", "validate: missing arc caught");

  const m10 = structuredClone(valid);
  delete m10.characters[0].voice.pace;
  hasError(m10, "characters[0].voice.pace", "validate: missing voice.pace caught");

  const m11 = structuredClone(valid);
  delete m11.characters[0].voice.quirks;
  hasError(m11, "characters[0].voice.quirks", "validate: missing voice.quirks caught");

  const m12 = structuredClone(valid);
  delete m12.characters[1].relationships[0].type;
  hasError(m12, "characters[1].relationships[0].type", "validate: missing relationship type caught");

  const m13 = structuredClone(valid);
  delete m13.characters[1].relationships[0].evidence;
  hasError(m13, "characters[1].relationships[0].evidence", "validate: missing relationship evidence caught");

  const mw = structuredClone(valid);
  delete mw.meta.world;
  hasError(mw, "meta.world", "validate: missing world caught");

  const mwf = structuredClone(valid);
  delete mwf.meta.world.palette;
  hasError(mwf, "meta.world.palette", "validate: missing world field caught");

  const msd = structuredClone(valid);
  delete msd.settings;
  hasError(msd, "settings", "validate: missing settings array caught");

  const msc = structuredClone(valid);
  msc.settings[0].id = "della";
  hasError(msc, "settings[0].id", "validate: setting id colliding with a character caught");

  const msk = structuredClone(valid);
  msk.settings[0].kind = "vehicle";
  hasError(msk, "settings[0].kind", "validate: bad setting kind caught");

  const msq = structuredClone(valid);
  msq.settings[0].description.stated[0].quote = "";
  hasError(msq, "settings[0].description.stated[0].quote", "validate: setting evidence quote required");

  // meta.author is optional but the renderer dereferences it: a non-string
  // must be rejected (null is the natural "unknown author" value)
  const ma = structuredClone(valid);
  ma.meta.author = null;
  hasError(ma, "meta.author", "validate: non-string author rejected");
  const ma2 = structuredClone(valid);
  delete ma2.meta.author;
  eq(validateCharacters(ma2), [], "validate: absent author still valid");
}

// ---------- VALIDATE ROSTER ----------

{
  const validRoster = JSON.parse(readText("fixtures/rosters/c001.json"));
  eq(validateRoster(validRoster), [], "validate roster: fixture roster is valid");

  const badChunk = structuredClone(validRoster);
  badChunk.chunkId = "../evil";
  ok(
    validateRoster(badChunk).some((e) => e.startsWith("chunkId")),
    "validate roster: traversal chunkId rejected",
  );

  const badConf = structuredClone(validRoster);
  badConf.characters[0].appearance[0].confidence = "totally-true";
  ok(
    validateRoster(badConf).some((e) => e.startsWith("characters[0].appearance[0].confidence")),
    "validate roster: bad confidence value rejected",
  );

  const emptyAlias = structuredClone(validRoster);
  emptyAlias.characters[0].aliases = [""];
  ok(
    validateRoster(emptyAlias).some((e) => e.startsWith("characters[0].aliases")),
    "validate roster: empty alias element rejected",
  );

  const punctName = structuredClone(validRoster);
  punctName.characters[0].name = ".";
  ok(
    validateRoster(punctName).some((e) => e.startsWith("characters[0].name")),
    "validate roster: punctuation-only name rejected",
  );

  // a null relationship element passes an array-only check and then crashes the
  // merge, so the roster gate must reject it
  const nullRel = structuredClone(validRoster);
  nullRel.characters[0].relationships = [null];
  ok(
    validateRoster(nullRel).some((e) => e.startsWith("characters[0].relationships[0]")),
    "validate roster: null relationship element rejected",
  );
}

// ---------- RENDER ----------

{
  eq(escapeHtml("<b>&\"'"), "&lt;b&gt;&amp;&quot;&#39;", "render: html escaping");

  const doc = JSON.parse(readText("fixtures/golden/characters-valid.json"));
  const template = readText("references/report-template.html");
  const html = renderReport(doc, template);
  const articles = html.split('<article class="character"').length - 1;
  eq(articles, 2, "render: one article per character");
  ok(html.includes("The Gift of the Magi"), "render: title present");
  ok(!html.includes("http://") && !html.includes("https://"), "render: no external URLs");
  // the golden carries a sample line with < & " - a dropped escapeHtml on a
  // rendered string field would surface here
  ok(html.includes("Jim &amp; I said &lt;&quot;quick&quot;&gt;"), "render: special chars in a sample line are escaped");
  // each rendered free-text field carries a distinct sentinel, so a dropped
  // escapeHtml on any one of them turns the suite red
  ok(html.includes("&lt;A&amp;A&gt;"), "render: arc field escaped");
  ok(html.includes("&lt;E&amp;E&gt;"), "render: relationship evidence escaped");
  ok(html.includes("&lt;P&amp;P&gt;"), "render: portrait prompt escaped");
  ok(html.includes("&lt;S&amp;S&gt;"), "render: setting image prompt escaped");
  // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- asserts the ABSENCE of script tags
  ok(!html.includes("<script"), "render: no scripts");
  ok(!html.includes("<link"), "render: no external stylesheets");
  ok(html.includes("<details"), "render: evidence behind details");
  ok(html.includes("prefers-color-scheme"), "render: dark scheme handled");
  ok(html.includes('class="world"'), "render: world section present");
  ok(html.includes("New York City, 1905"), "render: world era rendered");
  eq(html.split('<article class="setting"').length - 1, 2, "render: one article per setting");

  const settingSheet = renderSettingSheet(doc.settings[0]);
  ok(settingSheet.startsWith("# The Youngs' flat"), "render: setting sheet heading");
  ok(settingSheet.includes("## Seedance prompt"), "render: setting sheet has seedance section");

  // A poisoned numeric field (types are not enforced at runtime) must not
  // reach the report as active content.
  const poisoned = structuredClone(doc);
  poisoned.characters[0].appearance.stated[0].chunk = "1</span><script>alert(1)</script><span>";
  const poisonedHtml = renderReport(poisoned, template);
  // nosemgrep: javascript.lang.security.audit.unknown-value-with-script-tag.unknown-value-with-script-tag -- asserts the ABSENCE of an injected script tag
  ok(!poisonedHtml.includes("<script>alert(1)"), "render: numeric field is escaped, no injected script");

  // An external portraitFile must not survive into <img src>.
  const beacon = structuredClone(doc);
  beacon.characters[0].portraitFile = "https://attacker.example/beacon.png";
  ok(!renderReport(beacon, template).includes("attacker.example"), "render: external portraitFile dropped");

  // A stray non-string author (null is the natural "unknown" value) must not
  // crash the byline.
  const nullAuthor = structuredClone(doc);
  nullAuthor.meta.author = null;
  ok(!renderReport(nullAuthor, template).includes("by null"), "render: non-string author dropped, no crash");

  const sheet = renderSheet(doc.characters[0]);
  ok(sheet.startsWith("# Della"), "render: sheet heading");
  ok(sheet.includes("## Seedance prompt"), "render: sheet has seedance section");
  for (const field of ["subject", "action", "scene", "style", "camera", "sound"]) {
    ok(sheet.includes(`- ${field}: `), `render: sheet seedance field ${field}`);
  }
  ok(sheet.includes("(inferred)") || sheet.includes("Inferred"), "render: inferred traits labeled");
}

// ---------- summary ----------

if (failures.length > 0) {
  console.log(`FAIL: ${failures.length} failure(s), ${passed} passed`);
  for (const f of failures) console.log(`- ${f}`);
  process.exit(1);
}
console.log(`ok ${passed} assertions`);
