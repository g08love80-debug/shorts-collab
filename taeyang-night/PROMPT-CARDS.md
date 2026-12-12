# 《태양의 밤》 캐릭터 프롬프트 카드 (8명)

`character-anchor`의 `compile_prompt.py`로 앵커 라이브러리를 통과시켜 만든 카드다. 장면 요청은 각 인물의
첫 등장 컷을 기준으로 넣었다. 전체 확장 프롬프트(앵커 전문 포함)는 각 인물 폴더의
`prompt-library/compiled-prompts.jsonl`에 있다.

| id | 이름 | 장면 |
|---|---|---|
| `gu-minjae` | 구민재 (Gu Minjae) | S#4A 체육센터 장비실 앞/밤 |
| `jung-bora` | 정보라 · 보라 (Jung Bora) | S#2A 장례식장 조문실/오후 |
| `jung-yuhwan` | 정유환 (Jung Yuhwan) | S#1 유환의 작업실/밤 |
| `kang-hyun` | 강현 (Kang Hyun) | S#7 체육센터 뒷문/밤 |
| `lee-runa` | 이루나 (Lee Runa) | S#3B 체육센터 실내 트랙/다음 날 저녁 |
| `park-youngsoo` | 박영수 (Park Youngsoo) | S#4B 관리실 CCTV/밤 |
| `taeyang-bichon` | 태양 · 비숑 프리제 (Taeyang, Bichon Frise) | S#2A 장례식장 조문실/오후 |
| `taeyang-human` | 태양 · 사람 형태 (Taeyang, human form) | S#2B 유환의 집/그날 밤 |

## 구민재 (Gu Minjae) (`gu-minjae`)

**장면**: S#4A 체육센터 장비실 앞/밤: 선반 옆 바닥에 쓰러져 숨진 구민재, 빨간 점퍼가 사라진 검정 긴팔 티 차림

**Portrait 프롬프트**:

```text
56-year-old Korean maintenance worker, broad square face, heavy-lidded small tired eyes, short sparse brows, low nose, rough grey stubble, 168cm stocky middle-aged build, red padded jacket with white paint on the right sleeve cuff, black ankle brace on the right foot, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 젊은 얼굴, 근육질 체형, 정장 차림 금지.
- 오른발 부상이 사라지고 두 발로 성큼 걷는 모습 금지(그것은 위장 영상 속 인물이다).
- 과도한 유혈, 공포 영화식 시신 연출 금지.
- 빨간 점퍼에 페인트 얼룩이 없는 상태로 '증거물' 컷을 만드는 것 금지.

## 정보라 · 보라 (Jung Bora) (`jung-bora`)

**장면**: S#2A 장례식장 조문실/오후: 검정 테두리 영정과 흰 국화, 촛불이 흔들리는 영정 사진

**Portrait 프롬프트**:

```text
memorial portrait of a 30-year-old Korean woman, long oval face, softly hooded warm eyes, thin long brows, straight nose, slight gentle smile, hair pulled back neatly, white blouse and dark jacket, black frame with white chrysanthemums, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 살아서 걷거나 말하는 장면 금지(1부).
- 유령, 반투명 잔상, 꿈속 환영 연출 금지.
- 유환과 성별이 섞이는 드리프트, 태양(사람)과 얼굴이 섞이는 드리프트 금지.
- 과장된 애도 메이크업, 붉은 눈물 연출 금지.

## 정유환 (Jung Yuhwan) (`jung-yuhwan`)

**장면**: S#1 유환의 작업실/밤: 모니터 3대 불빛만 켜진 방에서 마우스를 놓고 다크웃 글을 스크롤하다 휴대폰 진동에 손끝이 떨리는 순간

**Portrait 프롬프트**:

```text
27-year-old Korean man, thin long oval face, tired hooded dark eyes with faint under-eye shadows, straight short brows, straight narrow nose, thin slightly downturned lips, narrow jaw, short black hair, charcoal hoodie, teal low-key cinematic realism, 480p 24fps, shallow depth of field, no text
```

**금지(negative)**:

- 근육질 몸, 넓은 어깨, 턱이 넓은 마초 얼굴로 드리프트 금지.
- 아이돌식 미소, 과장된 놀람 표정, 눈을 크게 뜬 만화적 리액션 금지.
- 수염, 안경, 귀걸이 등 각본에 없는 부속 금지.
- 밝은 원색 의상, 화려한 조명 금지.
- 다른 인물(태양·루나)의 얼굴 특징이 섞이는 것 금지.

## 강현 (Kang Hyun) (`kang-hyun`)

**장면**: S#7 체육센터 뒷문/밤: 떨어진 진짜 빨간 점퍼를 증거 봉투에 담는 강현, 손전등 빛이 소매의 흰 페인트 얼룩을 비춘다

**Portrait 프롬프트**:

```text
44-year-old Korean detective, angular square face, deep-set eyes with crow's feet, short straight brows, straight high nose, thin closed lips, short hair with grey at the temples, 180cm lean upright build, dark jacket over shirt without tie, latex gloves and evidence bag, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 제복 경찰, 특수부대 장비, 총기 겨누기 금지.
- 냉소적 코믹 형사(시가 물고 농담하는) 이미지 금지.
- 젊은 얼굴, 근육질 액션 배우 체형 금지.
- 박영수와 얼굴이 섞이는 드리프트 금지(둘 다 40~50대 남성).

## 이루나 (Lee Runa) (`lee-runa`)

**장면**: S#3B 체육센터 실내 트랙/다음 날 저녁: 전력 질주 후 숨을 고르며 통로의 유환과 태양을 발견하는 순간

**Portrait 프롬프트**:

```text
25-year-old Korean female sprinter, oval face, large clear eyes, short thick brows, round jaw, long neck, dark hair tied back with a hair clip, black running tank and tights, athletic build with strong legs, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 모델·배우 같은 마른 체형, 하이힐 워킹, 우아한 손동작 금지.
- 화려한 메이크업, 긴 손톱, 액세서리 과다 금지.
- 지친 중년 여성, 학생, 간호사 등 다른 역할로 드리프트 금지.
- '한서린'이라는 이름표·자막·대사 금지.

## 박영수 (Park Youngsoo) (`park-youngsoo`)

**장면**: S#4B 관리실 CCTV/밤: CCTV 재생바를 멈추고 '민재가 살아서 나갔다'고 말하는 박영수, 금반지 낀 손이 모니터를 가리킨다

**Portrait 프롬프트**:

```text
54-year-old Korean man, broad face with receding hairline, narrow smiling eyes with crow's feet, short thick brows, large nose, thick upturned lips, broad chin, 175cm sturdy middle-aged build, navy zip-up staff jacket, thick gold rings on right ring and little finger, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 조폭·건달 이미지(문신, 금목걸이, 가죽 재킷) 금지.
- 형사·경찰 복장 금지.
- 금반지가 사라지거나 다른 손으로 옮겨가는 것 금지.
- 젊은 얼굴, 날렵한 체형으로 드리프트 금지.

## 태양 · 비숑 프리제 (Taeyang, Bichon Frise) (`taeyang-bichon`)

**장면**: S#2A 장례식장 조문실/오후: 발치 이동장 안에서 소리 없이 영정을 똑바로 바라보는 비숑 태양

**Portrait 프롬프트**:

```text
a small white Bichon Frise dog, round curly white coat, floppy triangular ears, black nose, dark eyes looking straight at camera, silent and still, brown mini backpack on its back, teal low-key cinematic realism, 480p 24fps, shallow depth of field, no text
```

**금지(negative)**:

- 고양이(렉돌·페르시안) 이미지 금지: 고양이 귀, 세로 눈동자, 긴 꼬리, 고양이 수염.
- 푸들·말티즈·코튼 드 툴레아 등 다른 흰 견종으로의 드리프트 금지.
- 회색·크림·갈색 털, 검은 반점 금지(순백).
- 강아지 옷, 리본, 신발 금지.
- 짖는 입, 혀 내밀기, 애교 자세 금지.

## 태양 · 사람 형태 (Taeyang, human form) (`taeyang-human`)

**장면**: S#2B 유환의 집/그날 밤: 보라의 남색 셔츠를 두른 채 방문 앞에 서 있는 첫 등장, 무표정하게 유환을 훑어보는 순간

**Portrait 프롬프트**:

```text
27-year-old Korean man with an animal stillness, long angular face, long dark eyes that rarely blink, thick straight brows, high straight nose, thin closed lips, short black hair, black shirt and black shorts, brown mini backpack, small round metal pendant necklace at the throat, teal low-key cinematic realism, 480p 24fps, no text
```

**금지(negative)**:

- 고양이(렉돌) 귀·꼬리·눈동자 슬릿, 수염, 털이 남은 사람 형태 금지. 태양은 비숑 프리제에서 온 개다.
- 과장된 미소, 이빨 드러내기, 혀 내밀기 같은 의인화된 개 흉내 금지.
- 사람보다 느린 동작, 굼뜬 걸음, 큰 소리 금지.
- 형사·경찰 복장, 목에 거는 신분증 금지.
- 유환과 얼굴이 섞이는 드리프트 금지(둘은 27세 동갑이라 특히 위험).

---

## 공통 스타일 문구 (모든 인물에 붙인다)

```text
teal low-key cinematic realism, Korean sci-fi thriller, 480p 24fps, 16:9, shallow depth of field,
faint film grain, no text, no subtitles, no watermark
```

프로젝트 프리셋 이름: `korean-teal-cinematic-480p` (bible `meta.stylePreset`와 동일).
프리셋은 각본이 비워 둔 부분만 채운다. 각본이 말한 특징(예: 구민재의 빨간 점퍼)이 우선한다.
