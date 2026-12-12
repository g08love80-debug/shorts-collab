# Provider snapshots - format and verification protocol

Model facts rot. Endpoints move, prices change, limits shift. This directory quarantines everything volatile so the rest of the skill never has to change when a provider does.

## Rules

1. SKILL.md, the scripts, and the other references contain no model ids, endpoints, prices, or rate limits. Those live only here.
2. Every volatile fact in a snapshot carries a verification date: `(verified YYYY-MM-DD)`. A fact without a date is a bug.
3. **Staleness rule: when the newest verification date in a snapshot is older than about 30 days, re-verify before quoting any number from it** - and always before the first paid call of a session.
4. Verification is free. Schema endpoints, model catalogs, and pricing pages answer without generating anything. Never verify by running a paid job.
5. Prose here follows the repo standard: plain hyphens, no emoji, claims with sources or dates.

## Snapshot format

Each provider file has these sections, in order:

- **What it is** - one paragraph: the model or service and what this skill uses it for.
- **Endpoints and ids** - exact model ids and API routes, dated.
- **Request shape** - the input fields that matter, taken from the provider's own schema, dated. Include one copy-pastable curl recipe.
- **Limits** - resolutions, durations, sizes, moderation behavior, rate limits, retention. Dated.
- **Billing** - the formula or per-unit rates, worked examples, and any billing trap. Dated.
- **Caveats** - observed behavior that differs from documentation, with the date observed.

## How to verify (free checks)

- fal: `GET https://fal.ai/api/openapi/queue/openapi.json?endpoint_id=<id>` returns the live input schema. Model pages carry prices.
- Replicate: `GET https://api.replicate.com/v1/models/<owner>/<name>` (authenticated) returns the schema and the reference runtime under `default_example.metrics`.
- Compare against the dated facts in the snapshot; update the facts and the dates that moved.

## Adding a provider or model

Add one file in this directory following the format above. Nothing else in the repo changes: the SKILL.md generation step routes by what snapshots exist. Keep one file per model-provider surface a run would actually call.

## Keys

Every snapshot names the environment variable its calls need (`FAL_KEY`, `REPLICATE_API_TOKEN`). Keys come from the environment only. Never print a key, never write one into any file, never pass one as a CLI argument that lands in shell history.

Two rules that keep book text and keys out of the shell:

- **Never interpolate a prompt or any book-derived string into a shell command, and never hand-paste it into a JSON template.** Both are quote-escape traps in different contexts. Build the request body with a serializer (`jq -n --rawfile`) or your file-writing tool so the prompt becomes one properly-encoded JSON value, then send it with `curl -d @file.json`. An inline `-d '{...}'` with a prompt inside is a command-injection and key-exfiltration path (a single apostrophe breaks it); a prompt pasted into a JSON string literal can close the string and inject fields like `num_images` or `duration`, silently breaking the approved cost estimate.
- **Never debug these calls with `curl -v`, `--trace` or `--trace-ascii`** - they print the `Authorization` header, exposing the key in output that may be captured. Debug against the response body only.
