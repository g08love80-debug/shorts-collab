# Prompt construction

How to build the two prompt kinds every character carries: the portrait prompt (image generation) and the Seedance prompt (video generation). Both are stored in `characters.json` and rendered into the report and sheets; generating from them is optional and cost-gated (see SKILL.md).

## Precedence

1. Stated appearance traits, worn clothing, era and place from the book.
2. Inferred traits, marked as such in the card.
3. The style preset - it fills only what 1 and 2 leave open (rendering style, lighting, default look).

A preset never overrides the text. If the book gives a trait the preset contradicts, the trait goes into the prompt and the preset yields.

## Style presets

Two presets ship. Each is a fixed clause appended to every portrait prompt and echoed in the Seedance `style` field. Adding a preset means adding a section here - nothing else changes.

### european-photoreal (default)

```
photorealistic, natural light, shallow depth of field, muted period-accurate
palette, European features
```

### european-painterly

```
painterly illustration, visible brushwork, warm directional light, muted
palette, European features
```

The presets set a default look for characters whose ancestry the book does not state. Book evidence about ancestry, skin, or features belongs to layer 1 and takes precedence like any other stated trait.

## Portrait prompt

One sentence chain, head-and-shoulders framing, built as:

```
Head-and-shoulders portrait of <age + gender noun>, <2-4 stated appearance
traits>, <clothing/era>, <setting hint>, <preset clause>
```

Worked example (Della, european-photoreal):

```
Head-and-shoulders portrait of a young woman in her early twenties,
knee-length brown hair worn up, brilliant shining eyes, plain 1900s
shirtwaist, warm interior light, photorealistic, natural light, shallow
depth of field, muted period-accurate palette, European features
```

Keep it under ~80 words. No character names in the prompt - models attach unwanted priors to famous names; the identity lives in the traits.

## Seedance prompt

Six fields, following ByteDance's official prompt structure for Seedance: subject, action, scene, style, camera, sound. Each field is one clause; together they read as a shot description.

- **subject** - the character as the portrait prompt describes them, compressed.
- **action** - one continuous, filmable action with a beginning and an end. Not a montage.
- **scene** - place, time of day, era, weather.
- **style** - the preset clause, plus genre if the book implies one.
- **camera** - one camera move or a static setup, named plainly (slow push-in, static medium shot, handheld follow).
- **sound** - ambience and at most one foreground sound event. Seedance generates audio in the same pass; an empty sound field wastes that.

Worked example (Jim, european-painterly):

```
subject: a thin, serious young man of twenty-two in a worn overcoat
action: he stops inside the door, motionless, eyes fixed on the woman by the stove
scene: the doorway of a modest flat on a winter evening, 1905
style: painterly illustration, visible brushwork, warm directional light, muted palette, period drama
camera: static medium shot, shallow depth of field
sound: a door clicking shut, muffled city murmur, silence between two people
```

These six fields are what `report.html` and the sheets show, and what a generation run assembles into the final prompt string (fields joined as labeled lines work as-is). When a portrait for the character exists, pass it as a reference image and keep the subject clause anyway - reference plus text beats either alone for identity lock.

## The world anchor

`meta.world` (era, place, palette, lighting, style anchor) is the shot-to-shot consistency contract. Write every character `scene` and `style` and every setting prompt to agree with it: the same era, the same palette words, the same lighting language. A shot whose style clause contradicts the anchor will not cut together with the rest. When the text is silent, the preset fills the look; the anchor then carries that look identically across the whole cast and every location.

## Setting prompts (locations and props)

Each setting carries an `image` prompt and a six-field `seedance` prompt, built like a character's but for a place or object:

- **location** - an establishing or atmosphere shot. `subject` is the place; `action` is ambient (light shifting, curtains moving, an empty room settling); `camera` is usually a slow pan or a static wide.
- **prop** - an insert shot. `subject` is the object; `action` is small (it turns, catches light); `camera` is a macro or static close-up.

Both take their era, palette, and lighting from `meta.world`, so a location and the characters who appear in it share one look. Worked examples live in the golden fixture (`fixtures/golden/characters-valid.json`): the flat as a location, the fob chain as a prop.

## Consistency across a cast

- Reuse the exact stated-trait wording between the portrait and seedance.subject of the same character - paraphrase drift breaks identity between generations.
- Keep one era and one palette vocabulary across all characters of a book, or the cast will not look like it lives in the same story.
- Secondary characters get the same care: a cameo with a wrong-era costume in a group shot ruins the scene the protagonist carries.
