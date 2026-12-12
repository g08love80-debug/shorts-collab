// Deterministic text chunker: chapters when the text declares them,
// overlapping word windows otherwise. Same input, same output, always.
import { join } from "node:path";
import process from "node:process";
import { guard, isMain, parseCli, readText, writeJson } from "./lib.ts";

export interface Chunk {
  id: string;
  index: number;
  heading?: string;
  text: string;
}

export interface ChunkResult {
  mode: "chapters" | "windows";
  chunks: Chunk[];
}

export interface SplitOpts {
  words?: number;
  overlap?: number;
  maxChapterWords?: number;
}

const HEADING = /^(chapter|part|book)\s+([0-9]+|[ivxlcdm]+)\b.*$/i;
const ROMAN = /^[IVXLCDM]{1,7}\.?$/;
const SEPARATOR = /^\s*(\*\s*){3,}$/;

function headingKind(lines: string[], i: number): "titled" | "separator" | null {
  const t = lines[i].trim();
  if (SEPARATOR.test(t)) return "separator";
  if (HEADING.test(t)) return "titled";
  if (ROMAN.test(t)) {
    // A bare roman numeral is a heading only when a blank line sits on both
    // sides, so ordinary uppercase words made of these letters (MIX, DIV,
    // CIVIL, DID) inside prose are not mistaken for chapter numbers.
    const prevBlank = i === 0 || lines[i - 1].trim() === "";
    const nextBlank = i === lines.length - 1 || lines[i + 1].trim() === "";
    if (prevBlank && nextBlank) return "titled";
  }
  return null;
}

function toWords(text: string): string[] {
  return text.split(/\s+/).filter((w) => w.length > 0);
}

function windowSplit(text: string, size: number, overlap: number): string[] {
  const w = toWords(text);
  if (w.length <= size) {
    const t = w.join(" ");
    return t.length > 0 ? [t] : [];
  }
  const out: string[] = [];
  for (let start = 0; ; start += size - overlap) {
    out.push(w.slice(start, start + size).join(" "));
    if (start + size >= w.length) break;
  }
  return out;
}

interface Section {
  heading?: string;
  lines: string[];
}

function sectionize(text: string): Section[] | null {
  const lines = text.split("\n");
  const sections: Section[] = [{ lines: [] }];
  let headings = 0;
  for (let i = 0; i < lines.length; i++) {
    const kind = headingKind(lines, i);
    if (kind === null) {
      sections[sections.length - 1].lines.push(lines[i]);
      continue;
    }
    headings++;
    sections.push({
      heading: kind === "titled" ? lines[i].trim() : undefined,
      lines: [],
    });
  }
  if (headings < 3) return null;
  return sections.filter((s) => toWords(s.lines.join("\n")).length > 0);
}

export function splitText(text: string, opts: SplitOpts = {}): ChunkResult {
  const size = opts.words ?? 5000;
  const overlap = opts.overlap ?? 250;
  const maxChapterWords = opts.maxChapterWords ?? 12000;

  if (
    !Number.isFinite(size) || !Number.isFinite(overlap) ||
    size <= 0 || overlap < 0 || overlap >= size
  ) {
    throw new Error(
      `invalid chunk options: need finite words > overlap >= 0 (got words=${size}, overlap=${overlap})`,
    );
  }

  const pieces: Array<{ heading?: string; text: string }> = [];
  const sections = sectionize(text);
  const mode: "chapters" | "windows" = sections === null ? "windows" : "chapters";

  if (sections === null) {
    for (const part of windowSplit(text, size, overlap)) pieces.push({ text: part });
  } else {
    for (const section of sections) {
      const body = section.lines.join("\n").trim();
      if (toWords(body).length <= maxChapterWords) {
        pieces.push({ heading: section.heading, text: body });
        continue;
      }
      const parts = windowSplit(body, size, overlap);
      parts.forEach((part, i) => {
        pieces.push({
          heading: section.heading === undefined
            ? undefined
            : `${section.heading} (${i + 1}/${parts.length})`,
          text: part,
        });
      });
    }
  }

  const chunks: Chunk[] = pieces.map((piece, index) => {
    const chunk: Chunk = {
      id: `c${String(index + 1).padStart(3, "0")}`,
      index,
      text: piece.text,
    };
    if (piece.heading !== undefined) chunk.heading = piece.heading;
    return chunk;
  });
  // Stable key order for byte-identical golden files.
  return {
    mode,
    chunks: chunks.map((c) =>
      c.heading === undefined
        ? { id: c.id, index: c.index, text: c.text }
        : { id: c.id, index: c.index, heading: c.heading, text: c.text }
    ),
  };
}

if (isMain(import.meta)) {
  guard(() => {
    const { positionals, values } = parseCli(process.argv.slice(2), ["out", "words", "overlap"]);
    const input = positionals[0];
    if (input === undefined) {
      throw new Error("usage: chunk.ts <input.txt|md> [--out <dir>] [--words 5000] [--overlap 250]");
    }
    const text = readText(input);
    const res = splitText(text, {
      words: values.words === undefined ? undefined : Number(values.words),
      overlap: values.overlap === undefined ? undefined : Number(values.overlap),
    });
    const outDir = values.out ??
      `${input.replace(/^.*\//, "").replace(/\.(txt|md)$/i, "")}-bible`;
    const outPath = join(outDir, "chunks.json");
    writeJson(outPath, {
      meta: {
        source: input,
        mode: res.mode,
        chunkCount: res.chunks.length,
        words: toWords(text).length,
      },
      chunks: res.chunks,
    });
    console.log(JSON.stringify({ ok: true, mode: res.mode, chunks: res.chunks.length, out: outPath }));
  });
}
