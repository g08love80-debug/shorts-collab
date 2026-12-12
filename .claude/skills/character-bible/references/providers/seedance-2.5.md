# Seedance 2.5 - video generation (fal, Replicate)

## What it is

ByteDance's audio-video joint generation model: one pass produces picture and synchronized sound, up to 30 seconds as a single continuous take, with up to 50 reference assets to pin character, style, motion and voice. This skill uses it for character reference videos: portrait images in, a short character shot out, driven by the six-part prompt from `references/prompts.md`.

## Endpoints and ids (verified 2026-08-10)

- fal: `bytedance/seedance-2.5/text-to-video`, `/image-to-video`, `/reference-to-video` - three endpoints, queue API. Key: `FAL_KEY`.
- Replicate: `bytedance/seedance-2.5` - one model, every mode through one input. Key: `REPLICATE_API_TOKEN`.

## Request shape (from live schemas, verified 2026-08-10)

fal `reference-to-video` input: `prompt`, `image_urls`, `video_urls`, `audio_urls`, `duration`, `aspect_ratio`, `resolution`, `generate_audio`.

Replicate input: `prompt`, `image` (first frame), `last_frame_image`, `reference_images`, `reference_videos`, `reference_audios`, `duration`, `resolution`, `aspect_ratio`, `generate_audio`, `seed`, `watermark`, `output_format`.

Character shot from portraits, Replicate. The prompt comes from book text. **Never interpolate it into the shell, and never hand-paste it into a JSON template** - both are quote-escape traps. In a JSON template a crafted prompt can close the string and inject fields (duration, resolution), silently breaking the approved cost estimate. Build the body with a serializer so the prompt becomes one properly-encoded JSON value.

Write the six seedance fields joined as labeled lines to `prompt.txt` and the portrait reference to `ref.txt`, then let `jq` encode them:

```bash
jq -n --rawfile p prompt.txt --arg ref "$(cat ref.txt)" \
  '{version: "bytedance/seedance-2.5",
    input: {prompt: $p, reference_images: [$ref],
            duration: 5, resolution: "480p", aspect_ratio: "16:9", generate_audio: true}}' \
  > request.json
curl -s -X POST https://api.replicate.com/v1/predictions \
  -H "Authorization: Bearer $REPLICATE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Prefer: wait=60" \
  -d @request.json
```

If `jq` is unavailable, write `request.json` with your file-writing tool, placing the prompt as a single JSON string value you encode yourself - never by concatenating it into the text. Poll `GET /v1/predictions/<id>` until `status` leaves `processing`. Same job on fal: `POST https://queue.fal.run/bytedance/seedance-2.5/reference-to-video` with `Authorization: Key $FAL_KEY` and `image_urls` instead of `reference_images` (again `-d @request.json`, never an inline body), then poll the queue URLs from the response.

## Limits (verified 2026-08-10)

- Output: 480p or 720p only, 24 fps, H.264 + AAC. No 1080p on 2.5.
- Duration 4-30 s; returned length is approximate (a 4 s request measured 4.064 s).
- Prompt up to 2000 characters. References: 30 images + 10 videos + 10 audios.
- An audio reference requires at least one image or video reference alongside it - audio-only is rejected upstream with error `E006` (observed 2026-08-09; the vendor docs claim otherwise and are wrong).
- **Real human faces in reference images are rejected at upload.** Generated portraits pass; photographs of real people do not.
- Moderation: `E005` means input or output flagged as sensitive; failed generations are not charged.

## Billing (verified 2026-08-10)

Token formula: `tokens = (input_video_seconds + output_seconds) x width x height x 24 / 1024`.

- Replicate bills per output second: $0.1028/s at 480p, $0.2312/s at 720p with no video input - the upstream (BytePlus) price passed through at cost. With ANY video in the input the rates jump to $0.4304/s and $0.9676/s: Replicate bills as if the input video were six times the output length, regardless of its real length.
- fal bills $0.0214 per 1000 tokens - exactly 2x Replicate on any no-video-input job. But fal meters the REAL input length on video references, so with an input video shorter than about 2.5x the output duration, fal is the cheaper provider. Image and audio references are never billed on fal.
- Portrait-referenced character shots carry image references only, so the no-video rates apply: 5 s at 480p costs about $0.51 on Replicate and $1.03 on fal; 5 s at 720p about $1.16 and $2.31 (verified 2026-08-10).

## Caveats (observed 2026-08-09)

- **Replicate deletes API prediction outputs after one hour.** Download the file the moment the job completes.
- Replicate's reference runtime is 224 s for a 5 s job, but observed runs include 57 minutes and one job that never returned - and `POST /predictions/<id>/cancel` answered 404 while the job kept reporting `processing`. Set a wall-clock timeout of 15 minutes; past it, report and offer the other provider. Readable anytime from `default_example.metrics` on the model endpoint.
- fal returns in about 140 s but **re-encodes the output to roughly 1/20 of Replicate's bitrate and strips the C2PA provenance boxes**. Flat and stylized material survives this; detailed live-action-looking footage visibly does not. Iterate on fal; render a keeper on Replicate when the shot looks like live action.
- fal accepts invalid input with HTTP 200 and surfaces the error only in the fetched result; Replicate validates synchronously with HTTP 422 before any charge.
- Cheap iteration loop: 480p at 4-6 s to check identity and framing, then the same prompt at 720p full length for the keeper.
