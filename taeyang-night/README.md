# 《태양의 밤》 1부 제작 폴더 · 캐릭터 일관성 시스템

이 폴더는 15분 드라마 《태양의 밤》 1부를 AI 영상으로 만들 때 인물·의상·소품이 컷마다 흔들리지
않게 잡아 두는 작업대다. 클로드 코드(`claude.ai/code`)가 이 저장소를 열면 `.claude/skills/`의
스킬 4종과 아래 데이터를 그대로 쓴다.

- 원본 각본: [`script-ep01.md`](script-ep01.md) (1부 S#1~S#9, 대사 포함)
- 캐릭터 앵커 8개: [`characters/`](characters/)
- 캐릭터 바이블(근거 인용 + 리포트): [`bible/report.html`](bible/report.html)
- 프롬프트 카드 요약: [`PROMPT-CARDS.md`](PROMPT-CARDS.md)
- Google Flow 준비물: [`google-flow/`](google-flow/README.md)
- 검증 로그: [`validation/`](validation/)

## 1. 절대 규칙 (이전 작업에서 실제로 틀렸던 것)

| 항목 | 맞는 값 | 틀린 값 (쓰면 폐기) |
|---|---|---|
| 여주인공 이름 | **이루나** (루나) | 한서린 |
| 태양(개) 견종 | **비숑 프리제**, 흰 곱슬 털 | 렉돌 고양이, 푸들, 말티즈 |
| 태양(사람) | 27세 남성, 개의 감각 | 고양이 귀·꼬리, 사람 미소 |
| 구민재 부상 | **오른발**목 | 왼발 |
| 정보라 | 1부에서 영정·유품으로만 | 살아서 등장, 유령 |
| 화면 텍스트 | 편집에서 합성 | 생성 단계에서 글자 그리기 |

이 규칙은 각 인물의 `anchor-library/negative-rules.md`와
`.claude/skills/style-consistency/SKILL.md`의 검증 체크리스트에 같은 내용으로 들어 있다.

## 2. 설치된 스킬 4종 (실제 코드, 손으로 옮긴 요약본 아님)

| 스킬 | 경로 | 출처 (커밋) | 라이선스 | 이 저장소에서 쓰는 법 |
|---|---|---|---|---|
| character-anchor | `.claude/skills/character-anchor/` | `hechucaixuanzhi/character-anchor-skill` @ `ad91076` | MIT | `scripts/init_character_anchor.py`, `validate_character_anchor.py`, `compile_prompt.py` |
| character-consistency (+ model-integration) | `.claude/skills/style-consistency/` (프로젝트판) | `GenielabsOpenSource/style-consistency-ai` @ `40116a4` | PolyForm NC 1.0.0 | 원문은 라이선스 때문에 커밋하지 않았다. `install-upstream.sh`로 로컬 설치 |
| character-bible | `.claude/skills/character-bible/` | `smkrv/character-bible` @ `80eb0b8` | MIT | `chunk.ts`, `validate.ts`, `merge.ts`, `render.ts` (Node 22.18+) |
| google-flow (스크립팅) | `.claude/skills/google-flow-scripting/` | `agbelemi/google-flow-scripting-skill` @ `6e97dbb` | MIT | `scripts/validate.py`로 Flow 세그먼트 스크립트 기계 검증 |
| google-flow-mcp (서버 코드) | `google-flow/vendor/google-flow-mcp/` | `abdureda1999-ai/google-flow-mcp` @ `39cb6c8` | MIT | 실행은 `uvx`로 원격에서. 여기 코드는 보관용 |

> 참고: `character-anchor/SKILL.md`는 `references/architecture.md` 등을 가리키지만, 원 저장소는 그 문서를
> `docs/`에 둔다. 같은 내용이므로 `docs/`를 읽으면 된다(원본 그대로 두었다).

### style-consistency-ai를 원문으로 설치하려면

```bash
./.claude/skills/style-consistency/install-upstream.sh
```

PolyForm Noncommercial 1.0.0은 **비상업 목적만** 허용한다. 이 저장소는 공개이고, 쇼츠는
수익화 채널에 올라가므로 원문을 그대로 커밋하지 않았다. 상업적으로 쓰려면 저작자에게 별도
라이선스를 받아야 한다. 그 전까지는 `.claude/skills/style-consistency/SKILL.md`(직접 쓴
프로젝트판)가 같은 루프를 수행한다.

## 3. 캐릭터 앵커 8개

| id | 인물 | 상태 | 골든 레퍼런스 |
|---|---|---|---|
| `jung-yuhwan` | 정유환 (27, 개발자) | VALID | 없음 |
| `taeyang-human` | 태양 · 사람 형태 (27) | VALID | 없음 |
| `taeyang-bichon` | 태양 · 비숑 프리제 | VALID | 없음 |
| `lee-runa` | 이루나 (25, 육상선수) | VALID | 없음 |
| `jung-bora` | 정보라 · 보라 (30, 영정) | VALID | 없음 |
| `gu-minjae` | 구민재 (56, 직원) | VALID | 없음 |
| `park-youngsoo` | 박영수 (54, 센터장) | VALID | 없음 |
| `kang-hyun` | 강현 (44, 형사) | VALID | 없음 |

각 폴더 구조(스킬 v1.1 계약):

```
characters/<id>/
  anchor-card.md            사람이 읽는 기준표
  profile.json              wizard_state = golden_incomplete
  consent.json              본인 창작 각본의 가상 인물로 명시
  anchor-library/           identity·face·body·style·temperament·presence·motion
                            ·wardrobe-logic·invariants·allowed-variations·negative-rules
  prompt-library/           raw / compiled / optimized (컴파일 카드 1장씩 생성됨)
  references/{raw,golden,rejected}/  골든 스틸은 아직 없음
  outputs/{approved,candidates,failed,blocked}/
  feedback/, quality/, adapters/, training-package/
```

## 4. 파이프라인을 다시 돌리는 명령

```bash
# 앵커 검증 (8개 전부)
for d in taeyang-night/characters/*/; do
  python3 .claude/skills/character-anchor/scripts/validate_character_anchor.py "$d"
done

# 캐릭터 바이블 재생성 (Node 22.18+)
cd .claude/skills/character-bible && node scripts/test.ts && cd -
node .claude/skills/character-bible/scripts/chunk.ts taeyang-night/script-ep01.md --out taeyang-night/bible
node .claude/skills/character-bible/scripts/validate.ts --rosters taeyang-night/bible/rosters/c001.json
node .claude/skills/character-bible/scripts/merge.ts taeyang-night/bible/rosters --out taeyang-night/bible
node .claude/skills/character-bible/scripts/validate.ts taeyang-night/bible/characters.json
node .claude/skills/character-bible/scripts/render.ts taeyang-night/bible/characters.json --out taeyang-night/bible

# Flow 세그먼트 스크립트 검증
python3 .claude/skills/google-flow-scripting/scripts/validate.py \
  taeyang-night/google-flow/S01-flow-script.md \
  --segment-length 8 --beat-mode coverage --surface flow --model veo-3.1 --mode references-to-video
```

## 5. 검증 결과 (실제 실행 로그)

| 검사 | 결과 | 로그 |
|---|---|---|
| character-anchor `validate_character_anchor.py` × 8 | **VALID 8/8**, 경고는 골든 레퍼런스 4종 누락뿐 | [`validation/anchor-validation.txt`](validation/anchor-validation.txt) |
| character-anchor `compile_prompt.py` × 8 | 성공, `compiled-prompts.jsonl` 8장 | [`PROMPT-CARDS.md`](PROMPT-CARDS.md) |
| character-bible 오프라인 테스트 | `ok 101 assertions` | [`validation/bible-validation.txt`](validation/bible-validation.txt) |
| character-bible roster 검증 | `{"ok":true}` | 같은 파일 |
| character-bible merge | `entities 8, ambiguities 0` | 같은 파일 |
| character-bible characters.json 검증 | `{"ok":true}` | 같은 파일 |
| character-bible render | `report.html` + 시트 20장 | 같은 파일 |
| Google Flow `validate.py` | **11개 검사 전부 PASS** | [`google-flow/validation.txt`](google-flow/validation.txt) |

증거 인용 검사도 따로 돌렸다. `characters.json`과 로스터의 모든 `quote`·`evidence`가 각본
원문의 부분 문자열인지 스크립트로 대조해 불일치 0건을 확인했다.

## 6. 남아 있는 사용자 작업

1. **골든 패널 확인**: 인물별 정면·좌·우 클로즈업·전신 4컷을 승인해야 `anchor_ready`가 된다.
   승인 전에는 문서상 `golden_incomplete`이고, 생성 시 드리프트 위험이 높다.
2. **민재·박영수·강현 시트**: 세 사람은 각본에 외모 묘사가 거의 없어 앵커를 제작진 고정값으로
   채웠다. 실제 배우/생성 스틸과 맞는지 확인이 필요하다.
3. **Google Flow 로그인·크레딧**: `google-flow/README.md`의 2장. 로그인과 첫 생성은 사용자 몫.
4. **S#2~S#9 Flow 스크립트**: 지금은 S#1만 있다. 같은 형식으로 이어서 만들 수 있다.
5. **1부 완성본 검수**: 기존 Muse 완성본 S#1·S#2와 이 앵커가 어긋나는 컷(특히 태양 비숑)이
   있는지 대조.

## 7. 큰 파일 규칙

저장소 규칙(README 4장 6항)에 따라 mp4 원본은 커밋하지 않는다. Flow/Muse 결과물은
`google-flow/media/`(git-ignore)나 릴리스 첨부로 둔다.
