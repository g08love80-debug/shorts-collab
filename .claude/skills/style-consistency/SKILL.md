---
name: style-consistency
description: Keep characters, props and worlds on-model across generations in this repo using the smallest-possible-edit workflow (classify request, pick the closest approved reference, prompt only the delta, verify, fix at the cheapest level). Use when generating or editing images/video of a recurring character in 《태양의 밤》 or the shorts channels and the result drifts.
---

# Style Consistency (project-local)

This is a project-local workflow skill. It encodes the operating loop the upstream
`GenielabsOpenSource/style-consistency-ai` skills describe, written for this repository and
for 《태양의 밤》 production. The upstream text is **not** vendored here on purpose: it is
licensed PolyForm Noncommercial 1.0.0, which does not cover commercial, monetized output, and
this repository is public (README rule 6). Install it locally only if you accept those terms:

```bash
./.claude/skills/style-consistency/install-upstream.sh    # git-ignores the upstream copy
```

## Two principles

1. **Smallest fix first.** Start at the lowest rung that plausibly solves the problem and
   climb only when the previous rung demonstrably fails.
2. **Smallest possible edit.** Generate from the reference nearest to the target and describe
   only the delta. Re-describing the art style fights the reference and causes drift.

## Ladder of approaches

| # | Approach | Effort | Use when |
|---|---|---|---|
| 1 | Corrective guidelines | minutes | one recurring error (a missing pendant, a cat-like dog, an extra finger) |
| 2 | Reference image / atlas | an hour | identity drifts broadly; there is at least one approved still |
| 3 | Dataset system (10-20 curated images) | hours | ongoing production with many poses and angles |
| 4 | Pipeline + model routing | hours | identity is fine but collapses in scenes; different models win different jobs |
| 5 | Post-process / training | days | 1-4 applied and specific errors persist |

Never start at 5. In this project the ladder currently sits at **rung 1**, because no golden
reference is approved yet (`taeyang-night/characters/*/references/golden/` is empty).

## Per-generation loop (use every time)

1. **Classify**: text-to-video vs reference-to-video; character alone or in a scene; which
   pose/angle/expression.
2. **Gather conditioning**: the character's `anchor-library/negative-rules.md` and
   `anchor-card.md` (rung 1), plus the closest approved golden reference if one exists
   (rung 2).
3. **Prompt the delta only**: scene, action, camera, sound. Do not re-describe the face you
   already fixed in the anchor card.
4. **Generate** with whatever tool is authorized for this episode (Muse app on the sub phone,
   Google Flow via MCP if the user signs in, Seedance behind the cost gate).
5. **Verify** against the checklist below; name what is on-model and what drifted.
6. **On drift, fix at the cheapest level**: sharpen a rule -> swap the reference -> adjust the
   pipeline -> try another model -> fix the asset.

## 《태양의 밤》 verification checklist

Check in this order, because these are the errors that actually happened:

1. **이루나** is named 이루나, never 한서린. 25-year-old sprinter, hair clip, athletic legs.
2. **태양** is a **Bichon Frise**. A cat (Ragdoll), a poodle or a Maltese is a fail.
3. **태양(사람) and 유환** are both 27 and must not share a face.
4. **금속 목걸이 + 갈색 미니 백팩 + 12cm 검은 빗** present on 태양 (human form).
5. **구민재's right ankle** is the injured one; the fake CCTV walker uses the right foot freely.
6. **빨간 점퍼**: white paint only on the true jacket's right cuff.
7. **박영수's gold rings** on the right ring and little finger.
8. **정보라** appears only as a portrait or a keepsake in part 1; never alive, never a ghost.
9. No burned-in text, subtitles or watermark anywhere. 16:9, 480p, 24fps.

## Where the assets live

- `taeyang-night/characters/<id>/anchor-card.md` - the human-readable source of truth.
- `taeyang-night/characters/<id>/anchor-library/negative-rules.md` - the corrective rules.
- `taeyang-night/characters/<id>/references/golden/` - approved stills (currently empty).
- `taeyang-night/bible/report.html` - the cast bible with quoted evidence and prompts.
