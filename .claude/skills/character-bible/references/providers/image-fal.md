# GPT Image 2 on fal - portrait generation

## What it is

The default image model for character portraits: strong prompt adherence, reliable faces, no fine-tuning needed. Any image model can replace it by adding a snapshot per `_protocol.md`; the portrait prompts in `characters.json` are model-agnostic.

## Endpoints and ids (verified 2026-08-10)

- fal: `openai/gpt-image-2`, queue API. Key: `FAL_KEY`.

## Request shape (verified 2026-08-10)

Input fields: `prompt`, `image_size` (preset or `{width, height}`), `quality` (`low` | `medium` | `high`), `num_images`, `output_format`.

Portrait call. The prompt is book-derived. **Never interpolate it into the shell, and never hand-paste it into a JSON template** - both are quote-escape traps. In a JSON template a crafted prompt can close the string and inject fields (`num_images`, `quality`), silently breaking the cost estimate the user approved. Build the body with a serializer so the prompt becomes one properly-encoded JSON value.

Write the prompt (its exact value from `characters.json`) to `prompt.txt`, then let `jq` encode it:

```bash
jq -n --rawfile p prompt.txt \
  '{prompt: $p, image_size: "portrait_4_3", quality: "medium", output_format: "png"}' \
  > portrait.json
curl -s -X POST https://queue.fal.run/openai/gpt-image-2 \
  -H "Authorization: Key $FAL_KEY" \
  -H "Content-Type: application/json" \
  -d @portrait.json
```

If `jq` is unavailable, write `portrait.json` with your file-writing tool, placing the prompt as a single JSON string value you encode yourself - never by concatenating it into the text.

The response carries queue URLs; poll `status_url` until complete, then fetch `response_url` and download the image. Save as `<out>/assets/<id>-portrait.png` and set the character's `portraitFile` to `assets/<id>-portrait.png` before re-rendering the report.

## Limits (verified 2026-08-10)

- Size presets: `square_hd`, `square`, `portrait_4_3`, `portrait_16_9`, `landscape_4_3`, `landscape_16_9`; custom sizes must be multiples of 16, longest side 3840 px, ratio at most 3:1.

## Billing (verified 2026-08-10)

Priced per image by size and quality. At 1024x1024: about $0.006 (low) to $0.211 (high); other sizes sit in similar ranges (1024x1536 tops near $0.165). `medium` lands between the bounds and is the default for portraits - good faces without the high-tier price. A full cast of 10 portraits at medium quality stays in single-digit dollars; compute the exact figure from the model page table for the chosen size before the run.

## Caveats

- Quality tier moves price by roughly 30x between low and high - never generate a cast at `high` without the user asking for it.
- Keep character names out of prompts (see `references/prompts.md`); the model attaches priors to famous names.
