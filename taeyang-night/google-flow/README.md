# Google Flow 연동 준비물 (로그인 전 단계까지)

이 폴더는 《태양의 밤》을 Google Flow(Veo 3.1)로 만들 때 쓰는 준비물이다. **자동 인증은 하지
않았다.** Flow는 사용자의 Google 계정과 Flow 크레딧을 쓰는 비공식 경로라서, 로그인과 첫 생성은
사용자가 직접 확인하고 넘어가야 한다.

## 1. 들어 있는 것

| 경로 | 출처 | 내용 |
|---|---|---|
| `.claude/skills/google-flow-scripting/` | `agbelemi/google-flow-scripting-skill` @ `6e97dbb` (MIT) | Flow/Veo 프롬프트·연속성 워크플로우 + 공식 검증 스크립트 `scripts/validate.py` |
| `vendor/google-flow-mcp/` | `abdureda1999-ai/google-flow-mcp` @ `39cb6c8` (MIT, 96★) | Flow를 MCP로 조작하는 서버 코드 원본 (설치 없이 보관용) |
| `mcp.example.json` | 직접 작성 | Claude Code/Desktop용 MCP 설정 템플릿 |
| `S01-flow-script.md` | 직접 작성 | S#1 12세그먼트 Flow 스크립트 (검증 통과) |
| `validation.txt` | 실행 기록 | `validate.py` 통과 로그 |

## 2. 붙이는 방법 (사용자 손이 필요한 부분)

전제: Chrome, Google Flow 크레딧이 있는 Google 계정, `uv` 설치.

```bash
# 1) uv (한 번만)
curl -LsSf https://astral.sh/uv/install.sh | sh

# 2) Claude Code에 MCP 서버 등록 (이 저장소 루트에서)
claude mcp add google-flow -- uvx --from git+https://github.com/abdureda1999-ai/google-flow-mcp google-flow-mcp

# 3) Flow 로그인 - Chrome 창이 열리면 사용자가 직접 로그인
#    (Claude에게 "flow_browser_login 실행해줘"라고 하면 된다)
```

- 결과물은 `FLOW_MEDIA_DIR`(기본 `~/Downloads/google-flow`)에 저장된다.
- 이 저장소에는 쿠키·비밀번호·API 키를 넣지 않는다. 로그인 상태는 `~/.google-flow-mcp/chrome-profile`
  에만 남는다.

## 3. 크레딧이 나가는 지점

| 도구 | 크레딧 | 메모 |
|---|---|---|
| `flow_generate_frame` (Nano Banana 이미지) | 사용 | 스토리보드 패널 1장 단위 |
| `flow_text_to_video`, `flow_frames_to_video`, `flow_reference_to_video` | 사용 | 8초 클립 1개 단위. 12세그먼트면 최소 12회 |
| `flow_check_video`, `flow_show_latest` | 사용 안 함 | 결과 회수용 |

MCP 서버는 결제 전 매번 `Approve`를 누르는 방식이고, 응답에 `credits_cost`, `credits_before`,
`credits_after`를 남긴다. 12세그먼트를 재시도까지 하면 20~36회 생성이 필요할 수 있으므로,
먼저 SEG 1~3만 뽑아 인물 고정을 확인하고 나머지를 진행하는 편이 안전하다.

## 4. 아직 하지 않은 것

1. **로그인**: 사용자 Google 계정 인증 (대신 할 수 없음).
2. **크레딧 확인**: Flow 화면의 잔여 크레딧. 결제는 사용자 결정 사항.
3. **골든 스틸**: `taeyang-night/characters/*/references/golden/`가 비어 있어 참조 이미지 기반
   생성이 불가능하다. 스틸을 승인해 넣기 전에는 텍스트 프롬프트만으로 생성된다.
4. **Flow에서의 실제 1회 생성**: 위 세 가지가 준비된 뒤에 한다.

## 5. 왜 비공식 경로인가

`vendor/google-flow-mcp/README.md`에도 적혀 있듯이, 이 서버는 Flow 웹사이트를 Chrome으로
자동 조작한다. Google 약관과 충돌할 수 있고, Flow UI가 바뀌면 깨질 수 있다. 공식 Gemini API
경로(`GEMINI_API_KEY`, Veo API)를 쓰려면 크레딧 과금 방식이 다르므로, 어느 쪽으로 갈지는
사용자가 정한다.
