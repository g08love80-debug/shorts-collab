# character-bible

[![CI](https://github.com/smkrv/character-bible/actions/workflows/ci.yml/badge.svg)](https://github.com/smkrv/character-bible/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Runtime](https://img.shields.io/badge/runtime-Deno%20%7C%20Bun%20%7C%20Node%2022.18%2B-3fb950.svg)](#requirements)
[![Dependencies](https://img.shields.io/badge/dependencies-none-3fb950.svg)](#safety-model)
[![TypeScript](https://img.shields.io/badge/TypeScript-erasable-3178c6.svg)](scripts)
[![Claude Code skill](https://img.shields.io/badge/Claude%20Code-skill-8a63d2.svg)](SKILL.md)

A Claude Code skill that turns any novel into a production-ready character bible: design sheets, portraits, and AI-video reference packs (Seedance via fal/Replicate).

Point it at a `.txt` or `.md` book and get:

- `characters.json` - every character with role, arc, relationships, voice profile, and appearance where **every stated trait carries its verbatim quote** and every inferred detail is labeled as inference; plus a **world anchor** (era, place, palette, lighting, style) that keeps shots consistent, and **settings** - locations and props, grounded and prompt-ready;
- `sheets/<name>.md` - one design sheet per character and per setting;
- `report.html` - a self-contained report (no external requests, light and dark), readable anywhere;
- a prompt pack per character: an image-generation portrait prompt and a six-field Seedance video prompt (subject, action, scene, style, camera, sound).

Optionally, after an itemized cost estimate you confirm, it generates portraits (GPT Image 2 on fal) and short character videos (Seedance 2.5 on fal or Replicate) from those prompts.

Who this is for: AI-video creators who need consistent character references, authors who want a continuity bible, and adaptation pre-production (comics, animation, audio drama, games).

## What it looks like

The generated `report.html` is self-contained and theme-aware. It renders here in your GitHub theme:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/media/report-dark.png">
  <img alt="character bible report - title, world anchor, and a character card with an embedded portrait" src="docs/media/report-light.png" width="100%">
</picture>

Every stated trait carries its verbatim quote, and each character ships a portrait prompt and a six-field Seedance prompt:

<img alt="a grounded character card: appearance evidence with quotes, voice profile, and the prompt pack" src="docs/media/report-detail.png" width="100%">

### Generated from the prompt pack

The portrait above and the images below were generated from the bible's own prompts (GPT Image on fal). Characters, locations, and props hold together because every prompt is written against the shared world anchor:

<table>
  <tr>
    <td align="center"><img src="docs/media/gallery/della.jpg" width="200" alt="Della"><br><sub>Della (character)</sub></td>
    <td align="center"><img src="docs/media/gallery/jim.jpg" width="200" alt="Jim"><br><sub>Jim (character)</sub></td>
    <td align="center"><img src="docs/media/gallery/the-flat.jpg" width="200" alt="The flat"><br><sub>The flat (location)</sub></td>
    <td align="center"><img src="docs/media/gallery/the-fob-chain.jpg" width="200" alt="The fob chain"><br><sub>The fob chain (prop)</sub></td>
  </tr>
</table>

<sub>Demo built from the bundled fixture, O. Henry's <em>The Gift of the Magi</em> (1905, public domain).</sub>

## Install

Cloning the files is the whole install - nothing executes, no dependencies, no install scripts, no symlinks:

```bash
git clone https://github.com/smkrv/character-bible ~/.claude/skills/character-bible
```

Or without git:

```bash
mkdir -p ~/.claude/skills/character-bible
curl -sL https://github.com/smkrv/character-bible/archive/refs/heads/main.tar.gz \
  | tar xz --strip-components=1 -C ~/.claude/skills/character-bible
```

## Requirements

- Claude Code (the pipeline runs on its subagents).
- One of: Deno (recommended - the docs show sandboxed invocations), Bun, or Node 22.18+. The bundled utilities are dependency-free TypeScript on `node:` builtins; nothing gets installed.
- Only for optional generation: `FAL_KEY` and/or `REPLICATE_API_TOKEN` in the environment.

## Use

In Claude Code:

```
Build a character bible from ~/books/my-novel.txt
```

The skill chunks the text, extracts characters with parallel subagents (quotes required for every claim), merges duplicates deterministically, validates against a fixed schema, and renders the report. Style presets for prompts: `european-photoreal` (default) and `european-painterly`; the book's own evidence always overrides the preset. Then, if you ask for portraits or videos, it shows the dollar estimate first and waits.

Verify the utilities yourself, offline:

```bash
deno run --allow-read --allow-write=tmp-test scripts/test.ts
```

## Safety model

- **Install is inert.** You copy files; nothing runs.
- **The scripts never touch the network.** No network code, no env reads, no shell-outs; under Deno they run with read/write access to the working folders only. All API calls are explicit, documented curl requests that happen only in the generation step, only after you confirm the cost.
- **Your book is treated as untrusted data.** The extraction protocol instructs agents to ignore instruction-like content inside the text.
- **Keys stay in the environment.** Never printed, never written to outputs. No telemetry of any kind.
- CI runs the offline suite on Deno, Bun, and Node - with no secrets available to it.

## How it stays current

Model facts (endpoints, prices, limits) live only in `references/providers/`, each fact with a verification date and a free re-verification protocol. Adding a new image or video model is one snapshot file; the pipeline does not change.

## License

MIT. The bundled test fixture is O. Henry's The Gift of the Magi (1905, public domain).
