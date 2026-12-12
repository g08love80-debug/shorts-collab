# 《태양의 밤》 1부 S#1 · Google Flow 세그먼트 스크립트

- 원본 각본: [`../script-ep01.md`](../script-ep01.md) S#1 "유환의 작업실 / 밤"
- 캐릭터 바이블: [`../bible/report.html`](../bible/report.html) · 앵커: [`../characters/`](../characters/)
- 포맷: Google Flow, Veo 3.1, `references-to-video`, 8초 × 12세그먼트, 16:9
- 검증: `python3 .claude/skills/google-flow-scripting/scripts/validate.py taeyang-night/google-flow/S01-flow-script.md --segment-length 8 --beat-mode coverage --surface flow --model veo-3.1 --mode references-to-video`

## 0. 이 문서를 만든 이유

기존 S#1 완성본(`outputs/taeyang-ep01/S01-FULL-480p.mp4`, 90.3초)은 Muse 앱에서 7.5초 컷 12개로
만들었다. Flow로 다시 뽑거나 이어 만들 때 컷마다 인물이 흔들리지 않도록, 같은 12컷을 Veo의 8초
단위에 맞춰 고정한 것이 이 스크립트다. 8초 × 12 = 96초이므로 실제 90초 컷보다 6초 길다.
편집에서 SEG 1과 SEG 12의 앞뒤 여유를 잘라 쓴다.

## 1. 제작 결정

| 항목 | 값 | 근거 |
|---|---|---|
| 표면(surface) | Google Flow | 사용자 Flow 계정·크레딧이 필요하다. 로그인은 아직 하지 않았다 |
| 모델 | veo-3.1 | Flow에서 쓰는 기본 Veo. references-to-video 모드는 8초만 지원 |
| 모드 | references-to-video | 인물 고정이 목적이라 참조 이미지 기반으로 간다 |
| 세그먼트 | 8초 | 12세그먼트 = 96초 |
| 화면비 | 16:9 | 기존 완성본과 동일 |
| 텍스트 | 화면에 넣지 않음 | 모니터 글자·자막·발신자 이름은 모두 편집에서 올린다. 생성 모델이 글자를 그리면 즉시 폐기 |

**참조 이미지 상태:** `taeyang-night/characters/*/references/golden/`가 비어 있다. 지금은 참조
없이 텍스트만으로 생성되므로 인물 드리프트 위험이 높다. 골든 스틸 4종(정면·좌·우·전신)을
사용자가 승인해 넣은 뒤 이 스크립트를 실행하는 것이 순서다.

## 2. 캐스트와 핸들

| 핸들 | 대상 | 이 씬의 등장 | 고정 참조 |
|---|---|---|---|
| `@JungYuhwan` | 정유환 (27, 개발자) | SEG 1,2,4,6,7,9,10,11,12 | 정면 CU + 전신 (미승인) |
| `@YuhwanWorkroom` | 유환의 작업실 | 전 세그먼트 | 실내 전경 1장 (미승인) |
| `@YuhwanPhone` | 유환의 휴대폰 | SEG 7,8,9,12 | 매크로 1장 (미승인) |

이 씬에는 태양, 이루나, 정보라가 등장하지 않는다. 넣지 않는다.

## 3. 세그먼트

### SEG 1 (0:00-0:08) - 작업실, 모니터 세 대

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanWorkroom
CAMERA: static wide from the doorway, 28mm, the desk in the lower third
VIDEO PROMPT:
NO TEXT IN THE IMAGE. Three monitors on a desk light a small dark workroom from below. A thin
young man sits with his back to camera, shoulders low. Only screen glow and one desk lamp.
[0-2s]: the room holds still, three screens flickering in different rhythms
[2-4s]: @JungYuhwan exhales and his shoulders drop another centimetre
[4-6s]: his hand leaves the mouse and rests on the desk
[6-8s]: he leans back, face still in profile, screen light sliding across his cheek
AUDIO:
  Dialogue: none.
  SFX: a mouse button released, a chair creak.
  Ambient: three monitors humming, a fridge somewhere behind a wall.
FINAL FRAME: the lean young man in profile at the desk, three cold screens in front of him, the
room otherwise black.
HANDOFF IN: OPEN - first segment of the scene.
```

### SEG 2 (0:08-0:16) - 화면을 넘기는 손

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanWorkroom
CAMERA: over-the-shoulder, 50mm, static, monitor edge in the foreground
VIDEO PROMPT:
NO TEXT IN THE IMAGE. A browser window scrolls on the centre monitor, its glyphs blurred into
soft grey lines. The man's forearm is in the foreground, wrist thin.
[0-2s]: the wheel turns and the page slides up
[2-4s]: @JungYuhwan's jaw tightens in the monitor's reflection at the edge of frame
[4-6s]: his finger stops, hovering
[6-8s]: he scrolls again, slower
AUDIO:
  Dialogue: none.
  SFX: mouse wheel clicks, a soft tension hum under the room tone.
  Ambient: monitor hum, distant traffic through glass.
FINAL FRAME: the blurred grey page still scrolling, the man's hand frozen above the wheel.
HANDOFF IN: CUT - new setup, same room and lighting.
```

### SEG 3 (0:16-0:24) - 눈에 비치는 화면

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan
CAMERA: tight close-up on the eyes, 85mm, static
VIDEO PROMPT:
NO TEXT IN THE IMAGE. Extreme close-up of a tired young man's eyes, screen light moving in the
pupils as lines of a page scroll past.
[0-2s]: the eyes track down, following something on the screen
[2-4s]: a line of light slides across the left eye
[4-6s]: he blinks once, slowly
[6-8s]: the eyes stop moving; he is reading the same line again
AUDIO:
  Dialogue: none.
  SFX: one slow blink, cloth shifting at the shoulder.
  Ambient: monitor hum, very low room tone.
FINAL FRAME: the eyes still, screen light caught in both pupils.
HANDOFF IN: CUT - cut in from the shoulder shot to the eyes.
```

### SEG 4 (0:24-0:32) - 짧은 비웃음

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan
CAMERA: medium close-up, 65mm, slight handheld drift
VIDEO PROMPT:
NO TEXT IN THE IMAGE. The young man's face is lit from one side by the monitors. He reads,
then his mouth pulls at one corner.
[0-2s]: he reads, lips slightly parted
[2-4s]: an exhale through the nose, close to a laugh
[4-6s]: the half smile goes flat again
[6-8s]: he rubs one eye with the heel of his hand
AUDIO:
  Dialogue: @JungYuhwan says, "이건 또 무슨 설정이야." - flat, half a laugh, no real question in it.
  SFX: a tired exhale, skin against skin.
  Ambient: monitor hum, one car passing far below.
FINAL FRAME: his hand dropping from his eye, the half smile already gone.
HANDOFF IN: CUT - from eyes to face, same lighting direction.
```

### SEG 5 (0:32-0:40) - 옆 모니터, 뉴스가 흐른다

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @YuhwanWorkroom
CAMERA: insert close-up on the second monitor, 50mm, static, slightly out of focus at the edges
VIDEO PROMPT:
NO TEXT IN THE IMAGE. A second monitor shows a news broadcast: a studio background with a moving
lower band rendered as abstract light, no readable characters. The screen fills most of frame.
[0-2s]: the broadcast cuts to a different shot, light in the room shifts
[2-4s]: the lower band pulses as it scrolls
[4-6s]: the reflection of the man's shoulder appears at the frame edge
[6-8s]: the screen holds on a wide studio shot
AUDIO:
  Dialogue: a news anchor voice, muffled and distant, mid sentence.
  SFX: none.
  Ambient: two monitors humming in slightly different pitches.
FINAL FRAME: the second monitor glowing on an empty studio image, the shoulder still at the edge.
HANDOFF IN: CUT - from the face to the screen he is not watching.
```

### SEG 6 (0:40-0:48) - 고개가 돌아간다

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanWorkroom
CAMERA: medium shot from behind and slightly to the side, 40mm, static
VIDEO PROMPT:
NO TEXT IN THE IMAGE. The young man sits turned toward the second monitor, then a vibration starts
somewhere on the desk and his head begins to turn.
[0-2s]: he faces the second monitor, still
[2-4s]: a low buzz begins, felt more than heard
[4-6s]: his head turns toward the sound
[6-8s]: his eyes drop to the desk where the phone lies face up
AUDIO:
  Dialogue: the news anchor continues, wordless under the room.
  SFX: a phone vibrating against a wooden desk, three pulses.
  Ambient: monitor hum, a chair ticking as it cools.
FINAL FRAME: his face three-quarters toward camera, eyes down at the desk.
HANDOFF IN: CUT - back to the man, phone now audible.
```

### SEG 7 (0:48-0:56) - 발신자 없는 화면

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanPhone
CAMERA: overhead insert, 35mm, static, the phone centered on the desk
VIDEO PROMPT:
NO TEXT IN THE IMAGE. A phone lies face up on a dark desk, its screen lit white with a blurred
caller display, no readable characters. One hand enters frame and stops above it.
[0-2s]: the phone buzzes, the screen brightens
[2-4s]: @JungYuhwan's fingers enter from the top of frame
[4-6s]: the fingertips hover, trembling slightly
[6-8s]: the hand withdraws half a centimetre
AUDIO:
  Dialogue: none.
  SFX: the phone buzzing in three pulses, a fingertip brushing the desk.
  Ambient: monitor hum, the room suddenly quieter.
FINAL FRAME: the hand frozen above the lit phone, fingertips just off the glass.
HANDOFF IN: CUT - cut down to the desk surface.
```

### SEG 8 (0:56-1:04) - 받기 버튼 위의 손끝

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanPhone
CAMERA: macro on the hand and phone, 100mm, very shallow focus
VIDEO PROMPT:
NO TEXT IN THE IMAGE. Macro shot of a thumb hovering over a lit phone screen, the nail bitten
short, the skin pale under white light.
[0-2s]: the thumb lowers a few millimetres
[2-4s]: it trembles and rises again
[4-6s]: the screen light flickers once as the call keeps ringing
[6-8s]: the thumb presses down, and the light on the skin changes
AUDIO:
  Dialogue: none.
  SFX: faint phone speaker hiss, a nail tapping glass.
  Ambient: room tone dropping away, almost silent.
FINAL FRAME: the thumb on the glass, the screen light now steady.
HANDOFF IN: CUT IN - from the overhead insert to the macro.
```

### SEG 9 (1:04-1:12) - "여보세요"

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan
CAMERA: close-up, 85mm, static, phone not in frame
VIDEO PROMPT:
NO TEXT IN THE IMAGE. The young man's face in close-up, monitor light from the left, phone held
to his ear out of frame.
[0-2s]: his throat moves as he swallows
[2-4s]: he speaks, the first word catching in his throat
[4-6s]: he listens, eyes fixed on nothing
[6-8s]: he repeats the word, quieter, waiting
AUDIO:
  Dialogue: @JungYuhwan says, "여보세요." then, after a pause, "여보세요?" - the second one cracked.
  SFX: a breath caught in the throat.
  Ambient: the monitors, very distant.
FINAL FRAME: his mouth still slightly open, eyes unfocused, waiting for an answer.
HANDOFF IN: CUT - from the hand to the face taking the call.
```

### SEG 10 (1:12-1:20) - 듣는 얼굴

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan
CAMERA: close-up, 85mm, very slow push-in
VIDEO PROMPT:
NO TEXT IN THE IMAGE. Close-up, the young man listening. His expression does not change at once;
it arrives in pieces.
[0-2s]: he listens, mouth closed
[2-4s]: his eyes widen a fraction
[4-6s]: his jaw loosens, then sets
[6-8s]: his eyes drop and stay down
AUDIO:
  Dialogue: a woman's voice on the phone, muffled and breaking, too quiet to be understood.
  SFX: a small intake of breath.
  Ambient: room tone, one monitor fan rising.
FINAL FRAME: his face lowered a few degrees, eyes down, jaw set.
HANDOFF IN: CUT - same setup, pushed closer.
```

### SEG 11 (1:20-1:28) - 마우스 위에서 굳는 손

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanPhone
CAMERA: insert, 50mm, static on the desk
VIDEO PROMPT:
NO TEXT IN THE IMAGE. A hand lies on a mouse, lit by screen glow. The phone rests beside it, the
call still connected.
[0-2s]: the hand is open on the mouse, motionless
[2-4s]: the fingers curl slowly without lifting
[4-6s]: the wrist goes still
[6-8s]: nothing moves except the screen light breathing on the skin
AUDIO:
  Dialogue: none. The phone call continues as a wordless murmur.
  SFX: none.
  Ambient: monitor hum, a clock ticking somewhere off screen.
FINAL FRAME: the hand curled on the mouse, phone lit beside it, everything frozen.
HANDOFF IN: CUT - down to the desk.
```

### SEG 12 (1:28-1:36) - 폰을 내린 채

```
LOCATION: @YuhwanWorkroom
REFERENCES TO ATTACH: @JungYuhwan, @YuhwanWorkroom
CAMERA: static wide, same framing as SEG 1, then a slow fade at the end
VIDEO PROMPT:
NO TEXT IN THE IMAGE. The wide workroom frame from the doorway again. The young man sits with the
phone lowered into his lap.
[0-2s]: he holds the phone down, eyes on the desk
[2-4s]: his shoulders drop
[4-6s]: the monitor glow is the only movement in the room
[6-8s]: the image darkens toward black
AUDIO:
  Dialogue: none.
  SFX: a phone set down on a thigh.
  Ambient: three monitors humming, then the hum drops away to silence.
FINAL FRAME: near black, the outline of a seated man just visible against the last screen glow.
HANDOFF IN: CUT - back out to the wide for the scene out point.
```

## 4. 스토리보드 단계

이 스크립트는 세그먼트 프롬프트까지다. 실제 생성 전에는 세그먼트마다 8초 기준 3패널(0초, 4초,
최종 프레임) 콘택트시트를 만들고, 인물이 앵커와 맞는지 사용자가 확인한 뒤 영상으로 넘어간다.
스토리보드 생성 절차와 문구 규칙은 `.claude/skills/google-flow-scripting/prompts/storyboard-contact-sheet.md`
를 따른다.

## 5. 검증

```
$ python3 .claude/skills/google-flow-scripting/scripts/validate.py \
    taeyang-night/google-flow/S01-flow-script.md \
    --segment-length 8 --beat-mode coverage --surface flow --model veo-3.1 --mode references-to-video
```

결과와 남은 경고는 [`validation.txt`](validation.txt)에 저장했다.

## 6. 남은 일

1. 캐릭터 골든 스틸 4종 승인 (없으면 참조 없이 생성되어 드리프트 위험).
2. Google Flow 로그인 (`flow_browser_login`) 과 크레딧 확인. 이 저장소에는 인증 정보가 없다.
3. 모니터 글자·뉴스 자막·발신자 이름은 편집에서 합성. 생성 단계에서는 금지.
