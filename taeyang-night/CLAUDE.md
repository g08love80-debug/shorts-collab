# 《태양의 밤》 작업 규칙 (Claude Code용)

이 폴더에서 영상·이미지를 만들거나 프롬프트를 쓸 때 지킨다. 자세한 근거는 `README.md`와
`bible/report.html`.

## 이름·설정

- 여주인공은 **이루나**(루나)다. `한서린`은 이전 작업의 오기다. 문서·프롬프트·자막에 쓰지 않는다.
- **태양**은 정보라의 반려견 **비숑 프리제**다. 고양이(렉돌)로 만들면 폐기한다.
- 태양은 사람 형태(27세 남성)와 비숑 형태 두 가지가 같은 개체다. 목걸이·갈색 미니 백팩이 연결 표식.
- 정보라(보라)는 1부에서 영정과 유품으로만 존재한다. 살아 있는 장면, 유령 연출 금지.
- 구민재의 부상은 **오른발목**. 왼발로 바꾸면 CCTV 위장 논리가 깨진다.

## 생성 규칙

- 자막·워터마크·화면 글자를 생성 단계에서 만들지 않는다. 모니터 글자, 뉴스 자막, 발신자 이름은
  편집에서 합성한다.
- 16:9, 480p, 24fps. 클립 원본은 720p로 뽑고 480p로 내린다.
- 컴파일된 프롬프트는 각 인물 `prompt-library/compiled-prompts.jsonl`의 최신 것을 쓴다.
  얼굴을 다시 설명하지 말고 장면·행동·카메라·소리만 델타로 쓴다(앵커가 이미 고정한다).
- 인물 검증 순서: 이루나 이름 → 태양 견종 → 유환과 태양(사람) 얼굴 분리 → 목걸이·백팩·빗 →
  구민재 오른발 → 빨간 점퍼 페인트 → 박영수 금반지 → 정보라 등장 방식.

## 검증

```bash
python3 .claude/skills/character-anchor/scripts/validate_character_anchor.py taeyang-night/characters/<id>
python3 .claude/skills/google-flow-scripting/scripts/validate.py taeyang-night/google-flow/S01-flow-script.md \
  --segment-length 8 --beat-mode coverage --surface flow --model veo-3.1 --mode references-to-video
```

새 인물이나 새 씬을 추가하면 검증 스크립트를 돌리고 결과를 `validation/`에 남긴다.

## 하지 말 것

- mp4·zip 같은 큰 파일 커밋 (릴리스 첨부 또는 git-ignore 경로 사용).
- 실제 인물 얼굴 학습·복제, 실명·연락처 기재.
- 비공식 Flow 자동화에 사용자 비밀번호를 넣는 일. 로그인은 사용자가 Chrome에서 직접 한다.
