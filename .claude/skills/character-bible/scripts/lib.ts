// Shared helpers for the character-bible scripts.
// Allowed imports across all scripts: node:fs, node:path, node:process, node:url.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname } from "node:path";
import process from "node:process";

export function readText(path: string): string {
  return readFileSync(path, "utf8");
}

export function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

export function writeText(path: string, text: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

export function writeJson(path: string, data: unknown): void {
  writeText(path, JSON.stringify(data, null, 2) + "\n");
}

export function fail(error: string, path?: string): never {
  console.log(JSON.stringify(path === undefined ? { error } : { error, path }));
  process.exit(1);
}

// Runs a CLI body so that any thrown error (bad file, bad JSON, bad flag)
// leaves through the machine-readable {"error":...} contract, not a raw stack.
export function guard(fn: () => void): void {
  try {
    fn();
  } catch (e) {
    fail(e instanceof Error ? e.message : String(e));
  }
}

// Minimal CLI parser. Positionals keep order; a known value flag consumes the
// next token; a known boolean flag stands alone; any other --flag throws, so a
// flag value can never be silently swallowed as the positional input path.
export function parseCli(
  argv: string[],
  valueFlags: string[] = [],
  boolFlags: string[] = [],
): { positionals: string[]; values: Record<string, string>; bools: Set<string> } {
  const positionals: string[] = [];
  const values: Record<string, string> = {};
  const bools = new Set<string>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) {
      positionals.push(a);
      continue;
    }
    const name = a.slice(2);
    if (boolFlags.includes(name)) {
      bools.add(name);
      continue;
    }
    if (valueFlags.includes(name)) {
      const v = argv[i + 1];
      if (v === undefined) throw new Error(`flag ${a} needs a value`);
      values[name] = v;
      i++;
      continue;
    }
    throw new Error(`unknown flag: ${a}`);
  }
  return { positionals, values, bools };
}

// True when the module is the CLI entrypoint. Modern Deno, Bun and Node expose
// import.meta.main; the argv comparison is a fallback for any runtime that does
// not.
export function isMain(meta: ImportMeta): boolean {
  const main = (meta as { main?: boolean }).main;
  if (typeof main === "boolean") return main;
  const argv1 = process.argv[1];
  return argv1 !== undefined && meta.url.endsWith(basename(argv1));
}
