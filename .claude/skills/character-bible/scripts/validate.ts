// Validator for the fixed characters.json schema (v1).
// Returns error paths; an empty list means the document is valid.
import process from "node:process";
import { guard, isMain, parseCli, readJson } from "./lib.ts";

const ROLES = ["protagonist", "antagonist", "major", "minor", "cameo"];
const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SEEDANCE_FIELDS = ["subject", "action", "scene", "style", "camera", "sound"];
const PORTRAIT_FILE = /^assets\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/;

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

export function validateCharacters(doc: unknown): string[] {
  const errors: string[] = [];
  const err = (path: string, message: string): void => {
    errors.push(`${path}: ${message}`);
  };
  const needString = (obj: Record<string, unknown>, path: string, key: string): void => {
    const v = obj[key];
    if (typeof v !== "string" || v.trim() === "") err(`${path}.${key}`, "missing or empty");
  };
  const needNumber = (obj: Record<string, unknown>, path: string, key: string): void => {
    if (typeof obj[key] !== "number") err(`${path}.${key}`, "missing or not a number");
  };

  if (!isObj(doc)) return ["doc: not an object"];

  if (!isObj(doc.meta)) {
    err("meta", "missing or not an object");
  } else {
    for (const key of ["title", "source", "generated", "skillVersion", "stylePreset"]) {
      needString(doc.meta, "meta", key);
    }
    // author is optional, but the renderer dereferences it, so when present it
    // must be a non-empty string (null / number / object would crash render).
    if (doc.meta.author !== undefined) needString(doc.meta, "meta", "author");
    needNumber(doc.meta, "meta", "chunks");
    if (!isObj(doc.meta.world)) {
      err("meta.world", "missing or not an object");
    } else {
      for (const key of ["era", "place", "palette", "lighting", "styleAnchor"]) {
        needString(doc.meta.world, "meta.world", key);
      }
    }
  }

  if (!Array.isArray(doc.characters) || doc.characters.length === 0) {
    err("characters", "missing or empty");
    return errors;
  }

  const ids = new Set<string>();
  doc.characters.forEach((c: unknown, i: number) => {
    const p = `characters[${i}]`;
    if (!isObj(c)) {
      err(p, "not an object");
      return;
    }
    const id = c.id;
    if (typeof id !== "string" || !KEBAB.test(id)) {
      err(`${p}.id`, "missing or not kebab-case");
    } else if (ids.has(id)) {
      err(`${p}.id`, `duplicate id "${id}"`);
    } else {
      ids.add(id);
    }
    needString(c, p, "name");
    if (!Array.isArray(c.aliases)) err(`${p}.aliases`, "missing or not an array");
    if (typeof c.role !== "string" || !ROLES.includes(c.role)) {
      err(`${p}.role`, `must be one of: ${ROLES.join(", ")}`);
    }

    if (!isObj(c.firstAppearance)) {
      err(`${p}.firstAppearance`, "missing or not an object");
    } else {
      needNumber(c.firstAppearance, `${p}.firstAppearance`, "chunk");
      needString(c.firstAppearance, `${p}.firstAppearance`, "quote");
    }

    if (!isObj(c.appearance)) {
      err(`${p}.appearance`, "missing or not an object");
    } else {
      const stated = c.appearance.stated;
      if (!Array.isArray(stated)) {
        err(`${p}.appearance.stated`, "missing or not an array");
      } else {
        stated.forEach((t: unknown, j: number) => {
          const tp = `${p}.appearance.stated[${j}]`;
          if (!isObj(t)) {
            err(tp, "not an object");
            return;
          }
          needString(t, tp, "trait");
          needString(t, tp, "quote");
          needNumber(t, tp, "chunk");
        });
      }
      const inferred = c.appearance.inferred;
      if (!Array.isArray(inferred)) {
        err(`${p}.appearance.inferred`, "missing or not an array");
      } else {
        inferred.forEach((t: unknown, j: number) => {
          const tp = `${p}.appearance.inferred[${j}]`;
          if (!isObj(t)) {
            err(tp, "not an object");
            return;
          }
          needString(t, tp, "trait");
          needString(t, tp, "reasoning");
        });
      }
    }

    if (!isObj(c.age)) {
      err(`${p}.age`, "missing or not an object");
    } else {
      needString(c.age, `${p}.age`, "value");
      if (c.age.basis !== "stated" && c.age.basis !== "inferred") {
        err(`${p}.age.basis`, "must be stated or inferred");
      }
    }

    needString(c, p, "arc");

    if (!Array.isArray(c.personality)) {
      err(`${p}.personality`, "missing or not an array");
    } else if (!c.personality.every((x) => typeof x === "string")) {
      err(`${p}.personality`, "every item must be a string");
    }

    if (!Array.isArray(c.relationships)) {
      err(`${p}.relationships`, "missing or not an array");
    }

    if (!isObj(c.voice)) {
      err(`${p}.voice`, "missing or not an object");
    } else {
      needString(c.voice, `${p}.voice`, "register");
      needString(c.voice, `${p}.voice`, "pace");
      if (!Array.isArray(c.voice.quirks)) {
        err(`${p}.voice.quirks`, "missing or not an array");
      } else if (!c.voice.quirks.every((x) => typeof x === "string")) {
        err(`${p}.voice.quirks`, "every item must be a string");
      }
      const lines = c.voice.sampleLines;
      if (!Array.isArray(lines) || lines.length === 0) {
        err(`${p}.voice.sampleLines`, "needs at least one line");
      } else if (!lines.every((x) => typeof x === "string" && x.trim() !== "")) {
        err(`${p}.voice.sampleLines`, "every line must be a non-empty string");
      }
    }

    if (!isObj(c.prompts)) {
      err(`${p}.prompts`, "missing or not an object");
    } else {
      needString(c.prompts, `${p}.prompts`, "portrait");
      if (!isObj(c.prompts.seedance)) {
        err(`${p}.prompts.seedance`, "missing or not an object");
      } else {
        for (const key of SEEDANCE_FIELDS) {
          needString(c.prompts.seedance, `${p}.prompts.seedance`, key);
        }
      }
    }

    // Optional in v1, but when present it becomes an <img src>; it must name a
    // file this pipeline produced, not an arbitrary URL or path.
    if (c.portraitFile !== undefined) {
      if (typeof c.portraitFile !== "string" || !PORTRAIT_FILE.test(c.portraitFile)) {
        err(`${p}.portraitFile`, "must match assets/<id>.(png|jpg|jpeg|webp)");
      }
    }
  });

  // Referential integrity needs the full id set, so it runs after the first pass.
  doc.characters.forEach((c: unknown, i: number) => {
    if (!isObj(c) || !Array.isArray(c.relationships)) return;
    c.relationships.forEach((r: unknown, j: number) => {
      const rp = `characters[${i}].relationships[${j}]`;
      if (!isObj(r)) {
        err(rp, "not an object");
        return;
      }
      if (typeof r.characterId !== "string" || !ids.has(r.characterId)) {
        err(`${rp}.characterId`, `unknown character "${String(r.characterId)}"`);
      }
      needString(r, rp, "type");
      needString(r, rp, "evidence");
    });
  });

  // settings: locations and props. Required array, may be empty. Ids share the
  // character namespace (both become sheet filenames), so they must be globally
  // unique.
  if (!Array.isArray(doc.settings)) {
    err("settings", "missing or not an array");
  } else {
    doc.settings.forEach((s: unknown, i: number) => {
      const p = `settings[${i}]`;
      if (!isObj(s)) {
        err(p, "not an object");
        return;
      }
      const id = s.id;
      if (typeof id !== "string" || !KEBAB.test(id)) {
        err(`${p}.id`, "missing or not kebab-case");
      } else if (ids.has(id)) {
        err(`${p}.id`, `duplicate id "${id}" (ids are shared with characters)`);
      } else {
        ids.add(id);
      }
      if (s.kind !== "location" && s.kind !== "prop") {
        err(`${p}.kind`, "must be location or prop");
      }
      needString(s, p, "name");
      if (!isObj(s.description)) {
        err(`${p}.description`, "missing or not an object");
      } else {
        if (!Array.isArray(s.description.stated)) {
          err(`${p}.description.stated`, "missing or not an array");
        } else {
          s.description.stated.forEach((t: unknown, j: number) => {
            const tp = `${p}.description.stated[${j}]`;
            if (!isObj(t)) {
              err(tp, "not an object");
              return;
            }
            needString(t, tp, "trait");
            needString(t, tp, "quote");
            needNumber(t, tp, "chunk");
          });
        }
        if (!Array.isArray(s.description.inferred)) {
          err(`${p}.description.inferred`, "missing or not an array");
        } else {
          s.description.inferred.forEach((t: unknown, j: number) => {
            const tp = `${p}.description.inferred[${j}]`;
            if (!isObj(t)) {
              err(tp, "not an object");
              return;
            }
            needString(t, tp, "trait");
            needString(t, tp, "reasoning");
          });
        }
      }
      if (!isObj(s.prompts)) {
        err(`${p}.prompts`, "missing or not an object");
      } else {
        needString(s.prompts, `${p}.prompts`, "image");
        if (!isObj(s.prompts.seedance)) {
          err(`${p}.prompts.seedance`, "missing or not an object");
        } else {
          for (const key of SEEDANCE_FIELDS) {
            needString(s.prompts.seedance, `${p}.prompts.seedance`, key);
          }
        }
      }
    });
  }

  return errors;
}

// Validates a single per-chunk roster produced by the extraction step.
// Rosters come back from subagents reading untrusted book text, so they are
// checked before the merge and card steps treat their contents as data.
export function validateRoster(doc: unknown): string[] {
  const errors: string[] = [];
  const err = (path: string, message: string): void => {
    errors.push(`${path}: ${message}`);
  };
  if (!isObj(doc)) return ["roster: not an object"];
  if (typeof doc.chunkId !== "string" || !/^c[0-9]{3,}$/.test(doc.chunkId)) {
    err("chunkId", "missing or not of the form c001");
  }
  if (!Array.isArray(doc.characters)) {
    err("characters", "missing or not an array");
    return errors;
  }
  doc.characters.forEach((c: unknown, i: number) => {
    const p = `characters[${i}]`;
    if (!isObj(c)) {
      err(p, "not an object");
      return;
    }
    // A name must carry a usable identity - at least one letter or digit.
    // A punctuation-only name ("." or ", ") normalizes to nothing and would
    // let the merge step collapse distinct characters together.
    if (typeof c.name !== "string" || !/[\p{L}\p{N}]/u.test(c.name)) {
      err(`${p}.name`, "missing or has no letter/digit");
    }
    if (!Array.isArray(c.aliases)) {
      err(`${p}.aliases`, "not an array");
    } else if (!c.aliases.every((a) => typeof a === "string" && /[\p{L}\p{N}]/u.test(a))) {
      err(`${p}.aliases`, "every alias must be a string with a letter/digit");
    }
    if (typeof c.role !== "string" || !ROLES.includes(c.role)) {
      err(`${p}.role`, `must be one of: ${ROLES.join(", ")}`);
    }
    if (!Array.isArray(c.appearance)) {
      err(`${p}.appearance`, "not an array");
    } else {
      c.appearance.forEach((t: unknown, j: number) => {
        const tp = `${p}.appearance[${j}]`;
        if (!isObj(t)) {
          err(tp, "not an object");
          return;
        }
        if (typeof t.trait !== "string" || t.trait.trim() === "") err(`${tp}.trait`, "missing or empty");
        if (typeof t.quote !== "string") err(`${tp}.quote`, "missing");
        if (t.confidence !== "stated" && t.confidence !== "inferred") {
          err(`${tp}.confidence`, "must be stated or inferred");
        }
      });
    }
    if (!Array.isArray(c.actions)) {
      err(`${p}.actions`, "not an array");
    } else if (!c.actions.every((a) => typeof a === "string")) {
      err(`${p}.actions`, "every action must be a string");
    }
    // Elements are checked, not just the array: the merge step dereferences
    // r.name/r.type/r.evidence, so a null element here would crash it.
    if (!Array.isArray(c.relationships)) {
      err(`${p}.relationships`, "not an array");
    } else {
      c.relationships.forEach((r: unknown, j: number) => {
        const rp = `${p}.relationships[${j}]`;
        if (!isObj(r)) {
          err(rp, "not an object");
          return;
        }
        if (typeof r.name !== "string" || r.name.trim() === "") err(`${rp}.name`, "missing or empty");
        if (typeof r.type !== "string") err(`${rp}.type`, "missing");
        if (typeof r.evidence !== "string") err(`${rp}.evidence`, "missing");
      });
    }
  });

  // Optional: locations and props noted while reading the chunk.
  if (doc.settings !== undefined) {
    if (!Array.isArray(doc.settings)) {
      err("settings", "not an array");
    } else {
      doc.settings.forEach((s: unknown, i: number) => {
        const p = `settings[${i}]`;
        if (!isObj(s)) {
          err(p, "not an object");
          return;
        }
        if (typeof s.name !== "string" || !/[\p{L}\p{N}]/u.test(s.name)) {
          err(`${p}.name`, "missing or has no letter/digit");
        }
        if (s.kind !== "location" && s.kind !== "prop") {
          err(`${p}.kind`, "must be location or prop");
        }
        if (!Array.isArray(s.description)) err(`${p}.description`, "not an array");
      });
    }
  }
  return errors;
}

if (isMain(import.meta)) {
  guard(() => {
    const { positionals, bools } = parseCli(process.argv.slice(2), [], ["rosters"]);
    const input = positionals[0];
    if (input === undefined) {
      throw new Error("usage: validate.ts <characters.json> | validate.ts --rosters <roster.json>");
    }
    const errors = bools.has("rosters")
      ? validateRoster(readJson(input))
      : validateCharacters(readJson(input));
    if (errors.length > 0) {
      console.log(JSON.stringify({ errors }));
      process.exit(1);
    }
    console.log(JSON.stringify({ ok: true }));
  });
}
