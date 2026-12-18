# 마미꼼 (MamiKkom)

예비맘을 위한 **공개형 정적 웹앱**입니다. 서비스명은 **마미꼼(MamiKkom)**입니다. 출산 예정일을 입력하면 오늘 주수·D-day·태아 크기·주차별 할 일이 자동으로 정리되고, 시기별 영양제, 임신·출산 준비물 체크리스트, 임신축하박스·무료체험·공구 소식을 한 화면에서 볼 수 있어요.

- 순수 HTML / CSS / JavaScript — 빌드 없음, 외부 CDN·라이브러리 없음
- GitHub Pages · Cloudflare Pages에 폴더째 올리면 바로 동작
- 사용자가 입력한 예정일·체크 상태는 **브라우저 localStorage에 저장**하고, 예정일은 **주소 쿼리(`?due=YYYY-MM-DD` 또는 `?lmp=YYYY-MM-DD`)에도 담아** 새로고침·인앱 브라우저에서도 주수가 유지됩니다 (서버 전송 없음)

## 파일 구조

```
mom-care-web/
├─ index.html            화면 구조
├─ styles.css            디자인 (라이트/다크, 모바일·PC 반응형)
├─ app.js                계산·렌더링 로직 + 기본 콘텐츠 데이터
├─ data/
│  └─ events.json        혜택·이벤트 목록 (매주 여기만 갱신)
├─ tests/
│  └─ smoke_test.py      계산·데이터·초기 렌더 스모크 테스트
└─ README.md
```

## 실행

### 그냥 열어 보기

`index.html`을 더블클릭해도 화면은 뜨지만, 브라우저 보안 정책 때문에 `data/events.json`을 읽지 못해 **app.js에 들어 있는 미리보기 데이터**로 표시됩니다(화면에 안내 문구가 나옴).

### 로컬 서버로 열기 (권장)

```bash
cd mom-care-web
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000 열기
```

## 배포

### GitHub Pages

1. 이 폴더를 저장소에 올립니다.
2. Settings → Pages → Build and deployment → Source를 **Deploy from a branch**로 두고, 브랜치와 `/ (root)`를 선택합니다.
3. 저장소 이름을 `<계정>.github.io`로 두면 `https://<계정>.github.io/` 루트 주소로 바로 접속됩니다. (예: `mamikkom/mamikkom.github.io` → https://mamikkom.github.io/)

현재 배포 주소: https://mamikkom.github.io/ (저장소: https://github.com/mamikkom/mamikkom.github.io)

### Cloudflare Pages

1. Pages → Create a project → 저장소 연결(또는 직접 업로드).
2. Build command는 비워 두고, **Build output directory**를 이 폴더로 지정합니다.

두 경우 모두 서버가 `data/events.json`을 그대로 서빙하므로 별도 설정이 필요 없습니다.

## 브랜드명 바꾸기

`app.js` 맨 위 **`CONFIG` 한 곳**만 고치면 됩니다.

```js
var CONFIG = {
  brand: "마미꼼",
  brandEn: "MamiKkom",
  tagline: "예비맘의 한 주를 한 화면에",
  storagePrefix: "mamikkom.v1"
};
```

헤더·푸터·브라우저 탭 제목이 자동으로 바뀝니다. `index.html`의 `<title>`·`og:title`·`og:description`과 `data-brand` 텍스트는 자바스크립트가 로드되기 전 잠깐 보이거나 공유 미리보기에 쓰이는 기본값이므로, 필요하면 함께 바꿔 주세요. 로고 색은 `styles.css`의 `.brand-mark`에서 조정합니다.

> `storagePrefix`를 바꾸면 기존 사용자의 저장 데이터(예정일·체크)가 새 키로 옮겨지지 않습니다. 서비스 중에는 그대로 두세요.

## 혜택·이벤트 갱신 (`data/events.json`)

탭 ④는 이 파일 하나만 고치면 됩니다. 저장 후 새로고침하면 바로 반영됩니다.

```json
{
  "updatedAt": "2026-12-17",
  "disclaimer": "회차·기간은 바뀔 수 있어요.",
  "events": [
    {
      "id": "bebesup-heartbox",
      "type": "welcome",
      "brand": "베베숲",
      "title": "마음박스 53회차",
      "summary": "한 줄 소개",
      "benefit": "제공 혜택",
      "target": "신청 대상",
      "period": "2026.12.01 ~ 12.20",
      "start": "2026-12-01",
      "end": "2026-12-20",
      "link": "https://...",
      "how": "신청 방법",
      "note": "유의사항",
      "tags": ["추첨 100명"]
    }
  ]
}
```

| 필드 | 필수 | 설명 |
| --- | --- | --- |
| `id` | O | 고유 문자열 (중복 금지) |
| `type` | O | `welcome` 임신축하박스 / `tester` 무료 체험 / `event` 이벤트·혜택 / `groupbuy` 공동구매 |
| `brand`, `title`, `summary` | O | 카드에 표시 |
| `benefit`, `target`, `period` | 권장 | 카드 메타 정보 |
| `start`, `end` | 선택 | `YYYY-MM-DD`. 있으면 D-day·마감 상태를 자동 계산 |
| `always` | 선택 | `true`면 “상시”로 표시 (선착순·상시 프로그램) |
| `link` | 선택 | 신청 페이지 URL |
| `how`, `note`, `tags` | 선택 | 신청 방법·유의사항·태그 |
| `sample` | 선택 | `true`면 “예시” 표시 (실제 일정 아님) |

- `start`가 미래면 “D-n 시작”, `end`가 지나면 “종료”로 자동 표시됩니다.
- 마감 7일 이내는 “마감임박(D-n)”, 당일은 “오늘 마감”으로 강조됩니다.
- `data/events.json`을 못 읽는 환경(파일 직접 열기)에서는 `app.js`의 `FALLBACK_EVENTS`가 대신 쓰입니다. **평소 갱신은 JSON만** 하면 되고, 파일 직접 열기용 미리보기까지 맞추려면 같은 내용을 `FALLBACK_EVENTS`에도 반영하세요. 테스트가 둘의 불일치를 잡아 줍니다.
- 처음 들어 있는 **공동구매 예시 카드**(`sample-groupbuy`)는 화면 구성을 보여 주기 위한 것입니다. 실제 공구 일정을 추가하면 이 항목은 지우세요.

### 매주 업데이트 순서 (예시)

1. 지난 회차 `end`가 지난 항목은 그대로 두거나 새 회차로 교체합니다.
2. 새 임신축하박스·체험단·공구를 같은 형식으로 추가합니다.
3. `updatedAt`을 오늘 날짜로 바꿉니다.
4. 새로고침 후 탭 ④에서 상태 배지와 링크를 확인합니다.

## 체크리스트에 제휴 링크 붙이기

`app.js`의 `BABY_ITEMS`·`GOV_ITEMS` 각 항목에 `link`를 넣으면 항목 아래에 “공식 안내 보기 ↗” 링크가 생깁니다.

```js
{ id: "b50", cat: "수유 용품", n: "유리 젖병 2개", note: "브랜드별로 1~2개만 시작해요.",
  link: "https://link.example/affiliate/123" }
```

제휴 링크를 넣을 때는 **화면 어딘가에 제휴 사실을 고지**해야 합니다(예: 탭 ③ 하단 문구를 “일부 링크는 제휴 링크이며 구매 시 수수료가 발생할 수 있어요”로 교체). 쿠팡파트너스 등은 고지 문구와 위치에 자체 규정이 있으니 해당 프로그램의 최신 가이드를 따르세요.

### 핵심 준비물 인기 BEST 3 (쿠팡 파트너스)

핵심 품목 15종에는 `🔥 쿠팡 판매량 TOP 3 (2026.12.18 기준)` 토글이 붙어 있어, 누르면 상품명·추천 포인트·참고가(기준일)·`쿠팡 보기 ↗` 링크가 펼쳐집니다.

- 데이터: `app.js`의 `BEST3` (품목 id → 상품 3개 `{ n, why, price, url }`), 기준일·토글 문구(`label`)·고지 문구는 `BEST3_META`
- `b50 유리 젖병 2개`는 쿠팡 구매 BEST 젖병 순위(2026-12-18, 손잡이형 제외 본품 기준)대로 1위 베베그로우 PPSU → 2위 닥터브라운 옵션스 플러스 PPSU → 3위 더블하트 모유실감 3세대 PPSU 순으로 정리했습니다.
- 링크는 쿠팡 파트너스 `링크 생성`에서 발급한 단축 URL(`https://link.coupang.com/a/...`)만 넣습니다.
- 링크 속성: `target="_blank" rel="noopener noreferrer sponsored"`. 고지 문구(`BEST3_META.disclosure`)는 탭 ③ 상단에 항상 표시됩니다.
- 가격은 **참고가**이며 기준일을 함께 표기합니다. 가격·상품이 바뀌면 `BEST3`와 `BEST3_META.updatedAt`을 갱신하세요.

### 준비 스타일(미니멀·보통·맥시멀) tier

`BABY_ITEMS` 각 항목의 `tier` 값으로 탭 ③ 상단 필터가 동작합니다.

| tier | 누적 범위 | 의미 |
| --- | --- | --- |
| `minimal` | 27종 | 조리원 퇴원 직후 바로 필요한 핵심 |
| `standard` | 65종(미니멀 포함) | 대부분의 부모가 챙기는 표준 구성 |
| `maximal` | 117종(전체) | 미리 풀세팅하는 전체 목록 |

필터를 바꿔도 체크 상태(`mamikkom.v1.checks`)는 그대로 유지됩니다.

## 저장 데이터

| 키 | 내용 |
| --- | --- |
| `mamikkom.v1.profile` | `{ due, lmp, mode, source, savedAt }` — 출산 예정일 |
| `mamikkom.v1.tasks` | `{ [taskId]: true }` — 주차별 할 일 체크 |
| `mamikkom.v1.checks` | `{ [itemId]: true }` — 준비물·정부지원 체크 |

- 브라우저·기기마다 따로 저장되며, 시크릿 모드나 저장 공간이 막힌 환경에서는 저장되지 않을 수 있습니다.
- 사용자가 “입력 지우기”를 누르면 예정일만 지워지고 체크 상태는 남습니다.
- 서버·계정·분석 도구가 없어 운영자가 사용자 데이터를 볼 수 없습니다.

## 주수 링크(URL)로 유지하기 — 회원가입 없음

예정일을 저장하면 주소도 함께 바뀝니다. 새로고침하거나 브라우저 저장소가 막힌 인앱 브라우저에서도 주소에 담긴 예정일로 주수가 유지됩니다.

| 쿼리 | 예 | 언제 |
| --- | --- | --- |
| `due` | `?due=2027-05-27` | 출산 예정일로 입력했을 때 |
| `lmp` | `?lmp=2026-08-20` | 주수로 입력했을 때 (마지막 생리 시작일 = 예정일 − 280일) |
| `mode` | `?lmp=2026-08-20&mode=lmp` | 선택. `due`와 `lmp`가 둘 다 있을 때 어느 쪽을 쓸지 지정 |

- 페이지를 열면 **URL의 `due`/`lmp`를 먼저** 읽어 프로필에 반영하고 `localStorage`에도 동기화합니다. 주소에 유효한 값이 없을 때만 `localStorage` 값을 씁니다.
- 저장·수정·입력 지우기를 할 때마다 `history.replaceState`로 주소를 즉시 갱신합니다. `due`/`lmp`/`mode` 외의 다른 쿼리와 `#해시`는 그대로 둡니다.
- 프로필 요약 아래 **“🔗 내 주수 링크 복사”** 버튼으로 내 주수 상태가 담긴 주소를 복사해 다른 기기에 붙여 넣을 수 있습니다. 링크를 받은 사람에게도 예정일이 보이니 공유 범위를 확인하세요.
- 예: `https://mamikkom.github.io/?due=2027-05-27`

## 콘텐츠 수정 지점

- 주차별 할 일: `app.js` → `TASKS`
- 태아 크기·과일 비교: `app.js` → `WEEK_DATA`
- 주요 검사 일정: `app.js` → `EXAMS`
- 시기별 영양제·주의사항: `app.js` → `PHASES`, `INTERACTIONS`
- 정부지원·준비물: `app.js` → `GOV_ITEMS`, `BABY_ITEMS`, `BABY_WARN`

## 테스트

```bash
python3 tests/smoke_test.py
```

검사 항목:

- `app.js` 문법·실행 오류
- 주수·D-day 계산 (예: 예정일 2027-08-15, 2026-12-17 기준 → 5주 4일 · D-241)
- URL 파라미터 로드·갱신 (`?due=`/`?lmp=` 읽기, 저장 시 주소 갱신, 다른 쿼리·해시 보존, 입력 지우기 시 제거)
- 할 일 필터, 검사 기간, 체크 집계, 이벤트 상태 계산
- 데이터 무결성 (ID 중복, 주차 범위, 카테고리)
- `data/events.json` 형식·날짜·링크 검사 및 `app.js` 미리보기 데이터와의 일치
- 최소 DOM 스텁으로 초기 렌더 경로 실행 및 주요 출력 확인

`quickjs` 파이썬 패키지가 필요합니다(`pip install quickjs`). 없으면 계산 로직만 브라우저 콘솔에서 확인해도 됩니다.

## 콘텐츠 출처·한계

- 영양제 권장량은 **2020 한국인 영양소 섭취기준(보건복지부)**의 임신부·수유부 기준을 참고해 범위로 표기했습니다. 제품 표시량과 담당 의료진의 지시가 우선입니다.
- 이 앱은 **의료 진단·처방 도구가 아닙니다.** 복용·중단·검사 시기는 반드시 담당 의료진과 상의해야 합니다.
- 혜택 목록은 2026-12-17 기준 공개 정보를 예시로 채웠습니다. 회차·기간·대상은 각 브랜드 사정에 따라 바뀌므로 신청 전 공식 페이지 확인이 필요합니다.
- 준비물 목록은 일반적인 기준의 예시이며, 출생 계절·주거 환경·수유 방식에 따라 달라집니다.

## 라이선스·저작권

이 프로토타입의 코드와 문구는 자유롭게 수정해 사용할 수 있습니다. 다만 브랜드명·로고·각 브랜드의 상표와 혜택 정보는 각 권리자에게 있으며, 공개 서비스 전에는 별도 검토가 필요합니다.
