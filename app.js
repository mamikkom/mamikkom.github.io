/* =========================================================
   MamiKkom (마미꼼)
   정적 웹앱 — 순수 JavaScript, 외부 라이브러리 없음
   ---------------------------------------------------------
   · 브랜드명은 아래 CONFIG 한 곳에서 바꿉니다.
   · 혜택/이벤트 목록은 data/events.json 에서 불러옵니다.
   · 사용자 입력(예정일·체크)은 localStorage 에 저장하고,
     예정일은 주소 쿼리(?due=YYYY-MM-DD 또는 ?lmp=YYYY-MM-DD)에도 담아
     새로고침·인앱 브라우저에서도 주수가 유지되게 합니다(서버 전송 없음).
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     0. 브랜드 설정 — 이름을 바꿀 때는 여기만 고치세요.
     --------------------------------------------------------- */
  var CONFIG = {
    brand: "마미꼼",
    brandEn: "MamiKkom",
    tagline: "예비맘의 한 주를 한 화면에",
    storagePrefix: "mamikkom.v1"
  };

  var DAY = 86400000;
  var WD = ["일", "월", "화", "수", "목", "금", "토"];

  /* ---------------------------------------------------------
     1. 주차별 태아 크기
     --------------------------------------------------------- */
  var WEEK_DATA = {
    4:  { len: "0.1cm", wt: "1g 미만", fruit: "양귀비씨", tip: "아직 초음파로 겨우 보이는 크기예요." },
    5:  { len: "0.3cm", wt: "1g 미만", fruit: "참깨", tip: "심장이 뛰기 시작하는 시기예요." },
    6:  { len: "0.6cm", wt: "1g 미만", fruit: "렌틸콩", tip: "눈·귀·코의 윤곽이 잡혀요." },
    7:  { len: "1.3cm", wt: "1g", fruit: "블루베리", tip: "팔다리 싹이 돋아나요." },
    8:  { len: "1.6cm", wt: "2g", fruit: "라즈베리", tip: "손가락 사이가 갈라지기 시작해요." },
    9:  { len: "2.3cm", wt: "2g", fruit: "포도알", tip: "주요 장기가 거의 자리를 잡았어요." },
    10: { len: "3.1cm", wt: "4g", fruit: "금귤", tip: "손가락·발가락이 또렷해져요." },
    11: { len: "4.1cm", wt: "7g", fruit: "무화과", tip: "고개를 들고 몸을 쭉 펴요." },
    12: { len: "5.4cm", wt: "14g", fruit: "라임", tip: "손톱과 반사 움직임이 생겨요." },
    13: { len: "7.4cm", wt: "23g", fruit: "완두콩", tip: "지문이 만들어지기 시작해요." },
    14: { len: "약 9~10cm", wt: "약 100g", fruit: "레몬", tip: "표정을 짓고 손가락을 빨아요. 눈썹과 솜털이 자라요." },
    15: { len: "약 11cm", wt: "약 120g", fruit: "사과", tip: "뼈가 단단해지고 관절이 활발히 움직여요." },
    16: { len: "약 12.5cm", wt: "약 150g", fruit: "아보카도", tip: "태동을 느끼기 시작하는 시기예요." },
    17: { len: "약 14cm", wt: "약 180g", fruit: "배", tip: "청각이 발달해 바깥 소리에 반응해요." },
    18: { len: "약 15.5cm", wt: "약 220g", fruit: "피망", tip: "손으로 탯줄을 잡고 놀기도 해요." },
    19: { len: "약 17cm", wt: "약 270g", fruit: "망고", tip: "피부를 덮는 태지가 생기기 시작해요." },
    20: { len: "약 25cm", wt: "약 300g", fruit: "바나나", tip: "임신 기간의 절반! 초음파로 성별을 확인하는 시기예요." },
    21: { len: "약 27cm", wt: "약 360g", fruit: "당근", tip: "삼키고 소화하는 연습을 해요." },
    22: { len: "약 28cm", wt: "약 430g", fruit: "파파야", tip: "눈썹과 속눈썹이 거의 완성돼요." },
    23: { len: "약 30cm", wt: "약 500g", fruit: "자몽", tip: "폐의 혈관이 발달해요." },
    24: { len: "약 32cm", wt: "약 600g", fruit: "옥수수", tip: "폐가 조금씩 성숙해요." },
    25: { len: "약 34cm", wt: "약 660g", fruit: "콜리플라워", tip: "피부에 주름이 많고 붉은빛이에요." },
    26: { len: "약 36cm", wt: "약 760g", fruit: "상추 한 통", tip: "눈을 뜨고 주변을 살펴요." },
    27: { len: "약 37cm", wt: "약 875g", fruit: "양배추", tip: "뇌가 빠르게 자라는 시기예요." },
    28: { len: "약 38cm", wt: "약 1kg", fruit: "가지", tip: "3분기 시작! 눈을 깜빡이고 꿈도 꿔요." },
    29: { len: "약 39cm", wt: "약 1.15kg", fruit: "단호박", tip: "근육과 폐가 계속 성숙해요." },
    30: { len: "약 40cm", wt: "약 1.35kg", fruit: "양상추", tip: "딸꾹질을 하기도 해요." },
    31: { len: "약 41cm", wt: "약 1.5kg", fruit: "코코넛", tip: "오감이 발달해요." },
    32: { len: "약 42cm", wt: "약 1.7kg", fruit: "셀러리 다발", tip: "피부가 매끈해져요." },
    33: { len: "약 44cm", wt: "약 1.9kg", fruit: "파인애플", tip: "뼈가 단단해지지만 아직 말랑해요." },
    34: { len: "약 45cm", wt: "약 2.15kg", fruit: "멜론", tip: "폐가 거의 완성돼요." },
    35: { len: "약 46cm", wt: "약 2.4kg", fruit: "꿀멜론", tip: "머리가 아래를 향하기 시작해요." },
    36: { len: "약 47cm", wt: "약 2.6kg", fruit: "로메인", tip: "자궁 속 공간이 좁아져 움직임이 둔해져요." },
    37: { len: "약 48cm", wt: "약 2.85kg", fruit: "근대 한 단", tip: "만삭에 가까워져요." },
    38: { len: "약 49cm", wt: "약 3.1kg", fruit: "대파 다발", tip: "폐가 완전히 성숙해요." },
    39: { len: "약 50cm", wt: "약 3.3kg", fruit: "수박", tip: "언제 나올지 모르는 시기예요." },
    40: { len: "약 51cm", wt: "약 3.4kg", fruit: "작은 호박", tip: "만삭이에요. 이제 곧 만나요!" },
    41: { len: "약 51cm", wt: "약 3.5kg", fruit: "작은 호박", tip: "예정일이 지나도 흔해요. 병원 지침을 따라 주세요." }
  };
  var FRUIT_EMOJI = {
    "양귀비씨": "🌾", "참깨": "🌾", "렌틸콩": "🫘", "블루베리": "🫐", "라즈베리": "🍓",
    "포도알": "🍇", "금귤": "🍊", "무화과": "🥝", "라임": "🍋", "완두콩": "🫛",
    "레몬": "🍋", "사과": "🍎", "아보카도": "🥑", "배": "🍐", "피망": "🫑",
    "망고": "🥭", "바나나": "🍌", "당근": "🥕", "파파야": "🥝", "자몽": "🍊",
    "옥수수": "🌽", "콜리플라워": "🥦", "상추 한 통": "🥬", "양배추": "🥬", "가지": "🍆",
    "단호박": "🎃", "양상추": "🥬", "코코넛": "🥥", "셀러리 다발": "🥬", "파인애플": "🍍",
    "멜론": "🍈", "꿀멜론": "🍈", "로메인": "🥬", "근대 한 단": "🥬", "대파 다발": "🌿",
    "수박": "🍉", "작은 호박": "🎃"
  };

  /* ---------------------------------------------------------
     1-b. 히어로 아기 크기 일러스트 — 인라인 SVG (공통 톤)
        viewBox 0 0 100 100 · 그림자(#12947e 12%) · 볼터치(#f7a8b8) · 잎(#7cc47f)
        "배" 등 화면에 쓰는 이름은 FRUIT_DISPLAY_NAME으로 다듬습니다.
     --------------------------------------------------------- */
  var FRUIT_ART = {
    seed: '<ellipse cx="50" cy="88" rx="22" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 26c13 9 21 24 14 37-6 12-23 13-31 3-9-11-2-28 11-39 2-2 4-3 6-1z" fill="#efd6a6"/>' +
      '<path d="M50 26c13 9 21 24 14 37-4 9-16 12-25 8 11-9 13-26 10-45z" fill="#f8e9cd" opacity=".85"/>' +
      '<ellipse cx="39" cy="58" rx="6" ry="9" fill="#f8e9cd" opacity=".55"/>' +
      '<path d="M53 27c1-8 6-14 13-16-1 9-5 15-13 16z" fill="#7cc47f"/>' +
      '<path d="M53 27c1-8 6-14 13-16" fill="none" stroke="#4f9e5c" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="66" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>' +
      '<ellipse cx="59" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>',
    bean: '<ellipse cx="50" cy="88" rx="24" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M30 40c10-14 34-16 44 0 8 13 4 32-8 40-12 8-28 5-34-6-4-7-3-13 3-17-5-6-7-11-5-17z" fill="#d9a066"/>' +
      '<path d="M34 42c8-10 24-13 34-4-12-1-23 3-30 12-3-3-5-5-4-8z" fill="#ecc38f" opacity=".8"/>' +
      '<ellipse cx="47" cy="62" rx="6" ry="9" fill="#b9804c" opacity=".35"/>' +
      '<path d="M56 28c3-8 10-12 18-11-2 8-8 13-18 11z" fill="#7cc47f"/>' +
      '<path d="M56 28c3-8 10-12 18-11" fill="none" stroke="#4f9e5c" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="38" cy="62" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/>' +
      '<ellipse cx="62" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/>',
    blueberry: '<ellipse cx="50" cy="88" rx="28" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="36" cy="50" r="16" fill="#7d90e8"/>' +
      '<circle cx="64" cy="48" r="15" fill="#6c80dc"/>' +
      '<circle cx="50" cy="64" r="18" fill="#5f73d2"/>' +
      '<ellipse cx="43" cy="56" rx="5" ry="7" fill="#fff" opacity=".25"/>' +
      '<path d="M44 55l2-4 4 3 4-3 2 4" fill="none" stroke="#3d4fa8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>' +
      '<path d="M54 36c3-9 11-13 18-12-1 9-8 14-18 12z" fill="#7cc47f"/>' +
      '<path d="M54 36c3-9 11-13 18-12" fill="none" stroke="#4f9e5c" stroke-width="1.6" stroke-linecap="round"/>' +
      '<ellipse cx="42" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>' +
      '<ellipse cx="58" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    raspberry: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 86c-14 0-24-10-24-24 0-12 10-22 24-22s24 10 24 22c0 14-10 24-24 24z" fill="#e8607e"/>' +
      '<circle cx="38" cy="46" r="8" fill="#f2829a"/><circle cx="50" cy="42" r="8" fill="#f2829a"/><circle cx="62" cy="46" r="8" fill="#f2829a"/>' +
      '<circle cx="32" cy="58" r="7" fill="#ef7790"/><circle cx="68" cy="58" r="7" fill="#ef7790"/>' +
      '<circle cx="40" cy="68" r="7" fill="#e25b7b"/><circle cx="60" cy="68" r="7" fill="#e25b7b"/>' +
      '<circle cx="50" cy="76" r="7" fill="#dd5273"/>' +
      '<ellipse cx="43" cy="50" rx="4" ry="5" fill="#fff" opacity=".25"/>' +
      '<path d="M50 42V28" stroke="#4f9e5c" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M50 34c-5-6-11-8-17-6 4 6 10 8 17 6z" fill="#7cc47f"/>' +
      '<path d="M50 34c5-6 11-8 17-6-4 6-10 8-17 6z" fill="#7cc47f"/>' +
      '<ellipse cx="42" cy="70" rx="4" ry="2.5" fill="#f7a8b8" opacity=".7"/>' +
      '<ellipse cx="58" cy="70" rx="4" ry="2.5" fill="#f7a8b8" opacity=".7"/>',
    grape: '<ellipse cx="50" cy="88" rx="22" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 30V18" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M51 26c4-8 12-11 19-9-2 8-9 12-19 9z" fill="#7cc47f"/>' +
      '<circle cx="40" cy="40" r="11" fill="#a27ad6"/><circle cx="60" cy="40" r="11" fill="#9470cc"/>' +
      '<circle cx="50" cy="52" r="11" fill="#9d76d2"/><circle cx="36" cy="56" r="10" fill="#9470cc"/><circle cx="64" cy="56" r="10" fill="#8a66c4"/>' +
      '<circle cx="44" cy="68" r="11" fill="#9d76d2"/><circle cx="58" cy="68" r="11" fill="#9470cc"/><circle cx="50" cy="80" r="9" fill="#8a66c4"/>' +
      '<ellipse cx="42" cy="46" rx="4" ry="5" fill="#fff" opacity=".25"/>' +
      '<ellipse cx="44" cy="77" rx="4" ry="2.4" fill="#f7a8b8" opacity=".8"/><ellipse cx="57" cy="77" rx="4" ry="2.4" fill="#f7a8b8" opacity=".8"/>',
    kumquat: '<ellipse cx="50" cy="86" rx="22" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<ellipse cx="50" cy="58" rx="25" ry="20" fill="#f7a83f"/>' +
      '<ellipse cx="41" cy="49" rx="10" ry="6" fill="#ffcd7d" opacity=".85"/>' +
      '<path d="M50 38V28" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 30c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="39" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/><ellipse cx="61" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>',
    fig: '<ellipse cx="50" cy="88" rx="24" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 24c13 0 24 14 24 31 0 16-10 27-24 27S26 71 26 55c0-17 11-31 24-31z" fill="#8f5cae"/>' +
      '<path d="M50 40c9 0 16 8 16 18 0 9-7 16-16 16s-16-7-16-16c0-10 7-18 16-18z" fill="#c79ad8" opacity=".75"/>' +
      '<path d="M50 24V14" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M51 20c4-7 11-9 17-7-2 7-8 10-17 7z" fill="#7cc47f"/>' +
      '<ellipse cx="41" cy="48" rx="4" ry="5" fill="#fff" opacity=".25"/>' +
      '<ellipse cx="43" cy="68" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="57" cy="68" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    lime: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="56" r="26" fill="#8ccf52"/>' +
      '<circle cx="50" cy="56" r="26" fill="none" stroke="#74b93f" stroke-width="1.5"/>' +
      '<ellipse cx="41" cy="45" rx="10" ry="6" fill="#c9ec9d" opacity=".85"/>' +
      '<path d="M50 30V20" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 24c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#5fae4b"/>' +
      '<ellipse cx="38" cy="63" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/><ellipse cx="62" cy="63" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>',
    pea: '<ellipse cx="50" cy="88" rx="28" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<g transform="rotate(-12 50 62)">' +
        '<ellipse cx="50" cy="62" rx="34" ry="16" fill="#6fb455"/>' +
        '<ellipse cx="50" cy="60" rx="30" ry="11" fill="#8fcc72"/>' +
        '<circle cx="34" cy="59" r="9" fill="#c9ed9b"/><circle cx="50" cy="57" r="10" fill="#d6f2ad"/><circle cx="66" cy="59" r="9" fill="#c9ed9b"/>' +
        '<ellipse cx="44" cy="54" rx="4" ry="2.6" fill="#fff" opacity=".45"/>' +
      '</g>' +
      '<path d="M24 48c-1-6 1-10 5-13" stroke="#4f9e5c" stroke-width="3" stroke-linecap="round" fill="none"/>' +
      '<path d="M28 40c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="42" cy="72" rx="4" ry="2.4" fill="#f7a8b8" opacity=".75"/><ellipse cx="58" cy="72" rx="4" ry="2.4" fill="#f7a8b8" opacity=".75"/>',
    lemon: '<ellipse cx="50" cy="88" rx="28" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M18 58c0-3 4-4 6-5 4-13 14-21 26-21s22 8 26 21c2 1 6 2 6 5s-4 4-6 5c-4 13-14 21-26 21s-22-8-26-21c-2-1-6-2-6-5z" fill="#f7d64d" stroke="#e7c23a" stroke-width="1.5"/>' +
      '<ellipse cx="40" cy="46" rx="10" ry="6" fill="#fdf0a8" opacity=".9"/>' +
      '<path d="M51 33V24" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 30c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="38" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/><ellipse cx="62" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>',
    apple: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 34c-6-5-14-6-20-2-9 7-11 24-4 36 5 9 13 14 20 10 3-2 5-2 8 0 7 4 15-1 20-10 7-12 5-29-4-36-6-4-14-3-20 2z" fill="#f2696b"/>' +
      '<ellipse cx="38" cy="48" rx="7" ry="10" fill="#fff" opacity=".28"/>' +
      '<path d="M50 33c0-6 2-10 5-13" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M52 26c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="36" cy="64" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/><ellipse cx="64" cy="64" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/>',
    avocado: '<ellipse cx="50" cy="88" rx="24" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 22c13 0 25 13 26 31 1 18-9 29-26 29S24 71 25 53c1-18 12-31 25-31z" fill="#6fa84a"/>' +
      '<path d="M50 31c9 0 17 9 18 22 1 13-7 21-18 21s-19-8-18-21c1-13 9-22 18-22z" fill="#d7ea9f"/>' +
      '<circle cx="50" cy="61" r="11" fill="#94603c"/>' +
      '<ellipse cx="46" cy="57" rx="4" ry="3" fill="#b9805a" opacity=".8"/>' +
      '<path d="M50 22V12" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 18c4-7 11-9 17-7-2 7-8 10-17 7z" fill="#7cc47f"/>' +
      '<ellipse cx="34" cy="66" rx="4" ry="2.6" fill="#f7a8b8" opacity=".8"/><ellipse cx="66" cy="66" rx="4" ry="2.6" fill="#f7a8b8" opacity=".8"/>',
    pear: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 23c9 0 15 8 15 17 0 5-2 9 1 14 5 9 8 18 4 26-3 7-11 12-20 12s-17-5-20-12c-4-8-1-17 4-26 3-5 1-9 1-14 0-9 6-17 15-17z" fill="#cfe46f" stroke="#b3d15c" stroke-width="1.5"/>' +
      '<ellipse cx="44" cy="36" rx="5" ry="7" fill="#eef6b8" opacity=".85"/>' +
      '<ellipse cx="38" cy="60" rx="6" ry="9" fill="#eef6b8" opacity=".6"/>' +
      '<path d="M50 24c0-6 2-10 5-13" stroke="#9c6b46" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<path d="M54 15c6-6 14-8 21-6-2 8-9 13-17 12-2 0-3-3-4-6z" fill="#3e9b6e"/>' +
      '<ellipse cx="38" cy="72" rx="5.5" ry="3.5" fill="#f7a8b8" opacity=".9"/><ellipse cx="62" cy="72" rx="5.5" ry="3.5" fill="#f7a8b8" opacity=".9"/>',
    bellpepper: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 34c8-4 19-2 23 6 6 10 6 26-2 36-6 8-15 8-21 4-6 4-15 4-21-4-8-10-8-26-2-36 4-8 15-10 23-6z" fill="#6bbf68"/>' +
      '<path d="M50 40v34" stroke="#4ea65a" stroke-width="2" opacity=".55"/>' +
      '<path d="M38 40c-4 10-4 24 0 34M62 40c4 10 4 24 0 34" stroke="#4ea65a" stroke-width="1.8" fill="none" opacity=".45"/>' +
      '<ellipse cx="40" cy="50" rx="5" ry="8" fill="#fff" opacity=".28"/>' +
      '<path d="M50 34c0-6 2-10 5-13" stroke="#4f9e5c" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="38" cy="68" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/><ellipse cx="62" cy="68" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/>',
    mango: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M27 52c0-17 14-29 31-27 15 2 23 14 21 29-2 18-15 32-31 30-12-2-21-16-21-32z" fill="#f9b84c"/>' +
      '<path d="M57 27c10 3 17 12 16 24-9 2-18-3-22-12-2-5-1-9 6-12z" fill="#f08a52" opacity=".85"/>' +
      '<ellipse cx="40" cy="46" rx="6" ry="9" fill="#fff" opacity=".3"/>' +
      '<path d="M56 28c1-6 4-10 9-13" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<path d="M60 22c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="40" cy="66" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/><ellipse cx="60" cy="68" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/>',
    banana: '<ellipse cx="50" cy="88" rx="28" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M22 34c1 22 14 40 36 45 11 2 20-2 25-9-12 4-27-1-37-12-6-7-10-15-12-25-4-2-9-2-12 1z" fill="#f8d84e" stroke="#e6c13b" stroke-width="1.5"/>' +
      '<path d="M30 44c4 13 14 24 28 29" stroke="#fff" stroke-width="3" opacity=".4" fill="none" stroke-linecap="round"/>' +
      '<path d="M22 34c0-5 2-9 5-12" stroke="#9c6b46" stroke-width="4" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="44" cy="66" rx="4" ry="2.4" fill="#f7a8b8" opacity=".8"/><ellipse cx="56" cy="72" rx="4" ry="2.4" fill="#f7a8b8" opacity=".8"/>',
    carrot: '<ellipse cx="50" cy="88" rx="18" ry="4" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 88c-10-5-24-27-22-47 1-8 8-12 22-12s21 4 22 12c2 20-12 42-22 47z" fill="#f58a3c"/>' +
      '<path d="M38 42c-1 14 4 28 12 40-8-6-16-24-16-40z" fill="#ffb072" opacity=".8"/>' +
      '<path d="M50 30c-2-8-7-13-13-15 2 8 5 13 10 17zM50 30c2-8 7-13 13-15-2 8-5 13-10 17zM50 30c0-8 1-14 0-20-4 7-4 13 0 20z" fill="#7cc47f"/>' +
      '<path d="M40 56h6M44 66h5" stroke="#d9722a" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
      '<ellipse cx="42" cy="48" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/><ellipse cx="58" cy="48" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/>',
    papaya: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="57" r="29" fill="#8fc35c"/>' +
      '<circle cx="50" cy="57" r="23" fill="#f7b45a"/>' +
      '<circle cx="50" cy="58" r="12" fill="#f59c3f" opacity=".55"/>' +
      '<circle cx="46" cy="53" r="2" fill="#5b4636"/><circle cx="54" cy="53" r="2" fill="#5b4636"/><circle cx="43" cy="60" r="2" fill="#5b4636"/><circle cx="50" cy="58" r="2" fill="#5b4636"/><circle cx="57" cy="60" r="2" fill="#5b4636"/><circle cx="47" cy="64" r="2" fill="#5b4636"/><circle cx="54" cy="64" r="2" fill="#5b4636"/>' +
      '<path d="M50 28c2-6 6-10 12-12-1 6-5 11-12 12z" fill="#7cc47f"/>' +
      '<ellipse cx="37" cy="68" rx="4" ry="2.5" fill="#f7a8b8" opacity=".85"/><ellipse cx="63" cy="68" rx="4" ry="2.5" fill="#f7a8b8" opacity=".85"/>',
    grapefruit: '<ellipse cx="50" cy="88" rx="27" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="57" r="27" fill="#f5836b"/>' +
      '<ellipse cx="40" cy="46" rx="10" ry="6" fill="#ffb59e" opacity=".8"/>' +
      '<path d="M50 30V20" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 25c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="38" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/><ellipse cx="62" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/>',
    corn: '<ellipse cx="50" cy="88" rx="22" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M33 46c-8 8-12 20-10 30 8-4 14-12 16-22zM67 46c8 8 12 20 10 30-8-4-14-12-16-22z" fill="#7cc47f"/>' +
      '<ellipse cx="50" cy="55" rx="20" ry="31" fill="#f7d94c"/>' +
      '<path d="M50 25v60M41 29c-4 16-4 36 0 52M59 29c4 16 4 36 0 52" stroke="#e4bf35" stroke-width="1.6" fill="none"/>' +
      '<path d="M31 44h38M30 56h40M32 68h36" stroke="#e4bf35" stroke-width="1.6"/>' +
      '<ellipse cx="40" cy="42" rx="4" ry="7" fill="#fff" opacity=".3"/>' +
      '<ellipse cx="42" cy="68" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="58" cy="68" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    cauliflower: '<ellipse cx="50" cy="88" rx="26" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M27 66c8 10 16 16 23 16s15-6 23-16c-8 4-15 2-23 0-8 2-15 4-23 0z" fill="#7cc47f"/>' +
      '<circle cx="36" cy="46" r="15" fill="#f4f1e3"/><circle cx="64" cy="46" r="15" fill="#f4f1e3"/><circle cx="50" cy="38" r="16" fill="#f8f5ea"/>' +
      '<circle cx="45" cy="58" r="16" fill="#f1edd9"/><circle cx="61" cy="58" r="15" fill="#f4f1e3"/>' +
      '<path d="M50 76v8" stroke="#7cc47f" stroke-width="5" stroke-linecap="round"/>' +
      '<ellipse cx="42" cy="66" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="59" cy="66" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    lettuce: '<ellipse cx="50" cy="88" rx="26" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="34" cy="54" r="15" fill="#9bd06e"/><circle cx="66" cy="54" r="15" fill="#8bc762"/>' +
      '<circle cx="50" cy="40" r="16" fill="#a8d97c"/><circle cx="50" cy="62" r="18" fill="#96cf6b"/>' +
      '<path d="M50 46c-8 4-12 12-10 22M50 46c8 4 12 12 10 22" stroke="#76b550" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/>' +
      '<ellipse cx="40" cy="44" rx="5" ry="7" fill="#fff" opacity=".25"/>' +
      '<ellipse cx="41" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="59" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    cabbage: '<ellipse cx="50" cy="88" rx="27" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="56" r="28" fill="#a9d47c"/>' +
      '<path d="M50 28c-14 8-20 22-14 38M50 28c14 8 20 22 14 38M50 28v52M35 40c-4 8-5 18-2 28M65 40c4 8 5 18 2 28" stroke="#85ba5e" stroke-width="1.8" fill="none" opacity=".7"/>' +
      '<ellipse cx="40" cy="44" rx="7" ry="5" fill="#fff" opacity=".25"/>' +
      '<path d="M50 28V18" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="40" cy="66" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="60" cy="66" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    eggplant: '<ellipse cx="50" cy="88" rx="26" ry="5" fill="#12947e" opacity=".12"/>' +
      '<path d="M64 32c10 5 15 17 11 31-4 16-17 25-29 21-10-4-15-16-11-28 4-14 17-27 29-24z" fill="#7b5bb8"/>' +
      '<path d="M66 34c-1-7 1-13 6-17 1 5 0 9-2 12 5-1 10 1 13 4-6 3-12 3-17 1z" fill="#6fbf73"/>' +
      '<path d="M66 34c0-6 1-10 4-14" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="45" cy="52" rx="7" ry="12" fill="#fff" opacity=".25" transform="rotate(24 45 52)"/>' +
      '<ellipse cx="42" cy="70" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/><ellipse cx="60" cy="70" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".85"/>',
    pumpkin: '<ellipse cx="50" cy="88" rx="30" ry="5" fill="#12947e" opacity=".12"/>' +
      '<ellipse cx="50" cy="61" rx="30" ry="23" fill="#f0993f"/>' +
      '<ellipse cx="50" cy="61" rx="19" ry="23" fill="#f6ab55" opacity=".55"/>' +
      '<path d="M31 61c0-13 8-23 19-23s19 10 19 23-8 23-19 23-19-10-19-23z" fill="none" stroke="#dd842c" stroke-width="1.6" opacity=".55"/>' +
      '<path d="M50 39c0-6 2-10 5-13" stroke="#5c9a52" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      '<path d="M54 29c4-6 11-9 17-7-2 7-8 10-17 7z" fill="#7cc47f"/>' +
      '<ellipse cx="40" cy="52" rx="5" ry="8" fill="#fff" opacity=".28"/>' +
      '<ellipse cx="39" cy="68" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/><ellipse cx="61" cy="68" rx="5" ry="3" fill="#f7a8b8" opacity=".85"/>',
    coconut: '<ellipse cx="50" cy="88" rx="27" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="58" r="27" fill="#a9744c"/>' +
      '<circle cx="50" cy="58" r="27" fill="none" stroke="#8a5b3a" stroke-width="1.5"/>' +
      '<circle cx="42" cy="46" r="2.5" fill="#7a4f31"/><circle cx="56" cy="44" r="2.5" fill="#7a4f31"/><circle cx="50" cy="54" r="2.8" fill="#7a4f31"/>' +
      '<ellipse cx="39" cy="60" rx="7" ry="10" fill="#fff" opacity=".22"/>' +
      '<path d="M50 31c2-7 7-12 14-14-1 7-5 13-12 15z" fill="#7cc47f"/>' +
      '<ellipse cx="40" cy="68" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/><ellipse cx="60" cy="68" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".8"/>',
    celery: '<ellipse cx="50" cy="88" rx="26" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<rect x="30" y="42" width="12" height="46" rx="6" fill="#a9d47c"/>' +
      '<rect x="58" y="42" width="12" height="46" rx="6" fill="#a9d47c"/>' +
      '<rect x="44" y="36" width="12" height="52" rx="6" fill="#b9dd8a"/>' +
      '<path d="M36 42c-5-5-8-11-8-17 6 2 11 7 13 14zM64 42c5-5 8-11 8-17-6 2-11 7-13 14zM50 36c0-7 3-13 8-17-1 7-3 13-8 17z" fill="#6fbf73"/>' +
      '<path d="M50 52v30M36 56v26M64 56v26" stroke="#8cc35f" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
      '<ellipse cx="46" cy="70" rx="4" ry="2.5" fill="#f7a8b8" opacity=".85"/><ellipse cx="55" cy="70" rx="4" ry="2.5" fill="#f7a8b8" opacity=".85"/>',
    pineapple: '<ellipse cx="50" cy="88" rx="24" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M50 30c-4-8-9-12-15-14 2 6 5 11 10 15-6-3-12-4-17-2 4 4 9 6 13 7-4 1-8 3-10 7 7 1 13-1 19-6 6 5 12 7 19 6-2-4-6-6-10-7 4-1 9-3 13-7-5-2-11-1-17 2 5-4 8-9 10-15-6 2-11 6-15 14z" fill="#6fbf73"/>' +
      '<ellipse cx="50" cy="58" rx="21" ry="28" fill="#f4c84a"/>' +
      '<path d="M32 48l36 24M68 48L32 72M36 38l28 20M64 38L36 58M40 76l20-14M60 76L40 62" stroke="#d9a92e" stroke-width="1.5" opacity=".6"/>' +
      '<ellipse cx="40" cy="46" rx="4" ry="9" fill="#fff" opacity=".28"/>' +
      '<ellipse cx="42" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="58" cy="70" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    melon: '<ellipse cx="50" cy="88" rx="28" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="57" r="28" fill="#d9e88a"/>' +
      '<path d="M36 33c-7 14-7 34 0 48M50 29v56M64 33c7 14 7 34 0 48M42 31c-4 15-4 36 0 52M58 31c4 15 4 36 0 52" stroke="#fff" stroke-width="1.6" fill="none" opacity=".65"/>' +
      '<ellipse cx="40" cy="45" rx="8" ry="5" fill="#fff" opacity=".35"/>' +
      '<path d="M50 29V19" stroke="#9c6b46" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M51 24c4-7 11-10 18-8-2 7-9 11-18 8z" fill="#7cc47f"/>' +
      '<ellipse cx="38" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".75"/><ellipse cx="62" cy="64" rx="4.5" ry="2.8" fill="#f7a8b8" opacity=".75"/>',
    greenonion: '<ellipse cx="50" cy="88" rx="22" ry="4.5" fill="#12947e" opacity=".12"/>' +
      '<path d="M42 68c-3-16-3-32 1-46M50 66V20M58 68c3-16 3-32-1-46" stroke="#8fc35c" stroke-width="8" stroke-linecap="round" fill="none"/>' +
      '<path d="M42 68c-3-16-3-32 1-46M50 66V20M58 68c3-16 3-32-1-46" stroke="#7cc47f" stroke-width="3" stroke-linecap="round" fill="none" opacity=".7"/>' +
      '<ellipse cx="50" cy="74" rx="19" ry="14" fill="#f6f7ee"/>' +
      '<ellipse cx="50" cy="74" rx="19" ry="14" fill="none" stroke="#d9dfc6" stroke-width="1.5"/>' +
      '<path d="M44 66v4M56 66v4" stroke="#d9dfc6" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="42" cy="79" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/><ellipse cx="58" cy="79" rx="4.5" ry="2.6" fill="#f7a8b8" opacity=".85"/>',
    watermelon: '<ellipse cx="50" cy="88" rx="27" ry="5" fill="#12947e" opacity=".12"/>' +
      '<circle cx="50" cy="58" r="28" fill="#4fa863"/>' +
      '<path d="M36 34c-6 14-6 34 0 48M50 30v56M64 34c6 14 6 34 0 48" stroke="#2e7d4a" stroke-width="3" fill="none" opacity=".75" stroke-linecap="round"/>' +
      '<path d="M50 30c0-5 0-9-2-13" stroke="#9c6b46" stroke-width="3.5" stroke-linecap="round" fill="none"/>' +
      '<ellipse cx="42" cy="46" rx="7" ry="5" fill="#fff" opacity=".25"/>' +
      '<ellipse cx="38" cy="64" rx="5" ry="3" fill="#f7a8b8" opacity=".8"/><ellipse cx="62" cy="64" rx="5" ry="3" fill="#f7a8b8" opacity=".8"/>'
  };

  /* 주수별 과일 이름 → 일러스트 키 */
  var FRUIT_ART_KEY = {
    "양귀비씨": "seed", "참깨": "seed", "렌틸콩": "bean", "블루베리": "blueberry", "라즈베리": "raspberry",
    "포도알": "grape", "금귤": "kumquat", "무화과": "fig", "라임": "lime", "완두콩": "pea",
    "레몬": "lemon", "사과": "apple", "아보카도": "avocado", "배": "pear", "피망": "bellpepper",
    "망고": "mango", "바나나": "banana", "당근": "carrot", "파파야": "papaya", "자몽": "grapefruit",
    "옥수수": "corn", "콜리플라워": "cauliflower", "상추 한 통": "lettuce", "양배추": "cabbage", "가지": "eggplant",
    "단호박": "pumpkin", "양상추": "lettuce", "코코넛": "coconut", "셀러리 다발": "celery", "파인애플": "pineapple",
    "멜론": "melon", "꿀멜론": "melon", "로메인": "lettuce", "근대 한 단": "lettuce", "대파 다발": "greenonion",
    "수박": "watermelon", "작은 호박": "pumpkin"
  };
  /* 화면에 보여 줄 이름 (제목용) */
  var FRUIT_DISPLAY_NAME = { "배": "서양배" };

  /* 생활 사물 비교 아이콘 (15×15 표시) */
  var CMP_ICON = {
    grain: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><ellipse cx="7" cy="11" rx="4" ry="5.2" fill="#f1d6a3" transform="rotate(-20 7 11)"/><ellipse cx="13.5" cy="9" rx="3.4" ry="4.4" fill="#e6c184" transform="rotate(24 13.5 9)"/></svg>',
    berry: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><circle cx="10" cy="12" r="5.2" fill="#6f82dc"/><path d="M10 8c1-3 3-4 6-4-1 3-3 4-6 4z" fill="#7cc47f"/></svg>',
    buds: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="5" y="5" width="10" height="10" rx="3.2" fill="#f7fcfa" stroke="#12947e" stroke-width="1.5"/><circle cx="8" cy="10" r="1.1" fill="#12947e"/><circle cx="12" cy="10" r="1.1" fill="#12947e"/></svg>',
    card: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><rect x="3" y="5.5" width="14" height="9" rx="2" fill="none" stroke="#12947e" stroke-width="1.5"/><path d="M3.6 8.5h12.8" stroke="#12947e" stroke-width="1.5"/></svg>',
    bottle: '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M8 3h4M8.5 3v3.2c-1.5.8-2.5 2.2-2.5 4V16a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-5.8c0-1.8-1-3.2-2.5-4V3" fill="none" stroke="#12947e" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.4 10.5h7.2" stroke="#c9e7df" stroke-width="1.5"/></svg>'
  };

  /* ---------------------------------------------------------
     2. 임신·출산 단계별 할 일 · 정부지원 (단일 원천)
        · 기존 주차별 할 일(TASKS)·주요 검사 일정(EXAMS)·임신·정부지원(GOV_ITEMS)을
          전수 대조해 같은 항목은 하나로 합쳤습니다.
        · stage: 임신 초기 / 임신 중기 / 임신 후기 / 출산 후 · w: [시작주, 끝주]
        · ongoing: true → 임신 기간 내내 챙기는 습관
        · legacy: 예전 저장 데이터(체크)에서 이어받을 옛 ID
     --------------------------------------------------------- */
  var PLAN_STAGES = ["임신 초기", "임신 중기", "임신 후기", "출산 후"];
  var PLAN_STAGE_EMOJI = { "임신 초기": "🌱", "임신 중기": "🌿", "임신 후기": "🌳", "출산 후": "🍼" };
  var PLAN_STAGE_WEEKS = { "임신 초기": "4~13주", "임신 중기": "14~27주", "임신 후기": "28~40주", "출산 후": "출산 후" };
  var PLAN_CATS = ["검사", "보건소", "정부지원", "건강", "준비", "마음"];
  var PLAN_CAT_EMOJI = { "검사": "🩺", "보건소": "🏥", "정부지원": "🎫", "건강": "🌿", "준비": "🧺", "마음": "💛" };
  var PLAN_ITEMS = [
    /* ── 임신 초기 (4~13주) ── */
    { id: "t01", stage: "임신 초기", w: [4, 6], cat: "건강", n: "임신 확인하고 첫 진료 예약하기", d: "임신 테스트 양성이면 산부인과 첫 진료를 예약해요. 보통 임신 6~8주에 질초음파로 자궁 내 임신과 심박을 확인하고 예정일을 계산하니, 마지막 생리 시작일을 메모해 가요." },
    { id: "t02", stage: "임신 초기", w: [4, 8], cat: "건강", n: "엽산 복용 시작하기", d: "임신 전 3개월~임신 초기 12주까지 하루 400µg 엽산을 먹어요. 이미 임신했다면 확인한 날부터 12주까지 챙기고, 보건소에 등록하면 엽산제를 무료로 받을 수 있어요(임신확인서·신분증 지참)." },
    { id: "t03", stage: "임신 초기", w: [4, 8], cat: "건강", n: "먹는 약·영양제 점검하기", d: "복용 중인 처방약·일반약·건강기능식품 목록을 적어 첫 진료 때 산부인과에 보여 주세요. 비타민A 고함량, 이소트레티노인 등은 임신 중 피해야 하니 임의로 끊지 말고 의료진과 상담해 조정해요." },
    { id: "g02", stage: "임신 초기", w: [5, 13], cat: "정부지원", n: "국민행복카드(임신·출산 진료비 지원) 신청", d: "임신 1회당 100만 원(다태아 140만 원) 바우처를 국민행복카드로 받아요. 산부인과에서 '건강보험 임신·출산 진료비 지급 신청서'를 받아 건강보험공단·카드사·정부24 중 한 곳에서 신청하고, 카드도 따로 발급해요(분만예정일부터 2년까지 사용).", link: "https://www.bokjiro.go.kr", legacy: ["g03"] },
    { id: "g06", stage: "출산 후", cat: "정부지원", n: "다자녀·한부모 가정 지원 (해당 가정만)", d: "다자녀·한부모 등 해당 가정만 받을 수 있는 지원으로, 지자체별로 출산·양육비, 주거·교육비, 상하수도 감면 등이 달라요. 거주지 읍·면·동 행정복지센터나 복지로·정부24 보조금24에서 대상을 확인하고 신청하세요." },
    { id: "t04", stage: "임신 초기", w: [6, 9], cat: "검사", n: "첫 초음파로 심박 확인하기", d: "첫 산부인과 진료에서 질초음파(또는 경복부 초음파)로 태낭·태아·심박동을 확인해요. 이때 마지막 생리 시작일을 알려 예정일을 잡고, 다태아 여부와 자궁 상태도 함께 봐요." },
    { id: "g01", stage: "임신 초기", w: [7, 10], cat: "정부지원", n: "임신확인서 발급", d: "산부인과에서 분만예정일이 적힌 임신확인서를 발급받아요. 보건소 임산부 등록(엽산·철분제), 회사 출산휴가 신청, 각종 바우처 신청에 쓰이니 몇 부 받아 두세요.", legacy: ["t05"] },
    { id: "g04", stage: "임신 초기", w: [8, 14], cat: "보건소", n: "보건소 임산부 등록·엽산·철분제 지원", d: "신분증과 임신확인서(또는 산모수첩)를 들고 주소지 보건소에 임산부 등록을 해요. 임신 12주까지 엽산제, 16주부터 분만 전까지 최대 5개월분 철분제를 무료로 받고, 표준모자보건수첩도 발급받아요(정부24 맘편한 임신으로도 신청).", legacy: ["g05", "t09"], link: "https://www.gov.kr/portal/onestopSvc/fertility" },
    { id: "t06", stage: "임신 초기", w: [8, 11], cat: "건강", n: "입덧 대비하기", d: "한 번에 많이 먹지 말고 조금씩 자주, 공복을 피하고 물을 나눠 마셔요. 물도 못 삼키거나 체중이 줄면 탈수 우려가 있으니 산부인과에서 수액·약 처방을 상담하세요." },
    { id: "e2", stage: "임신 초기", w: [10, 13], cat: "검사", n: "니프티(NIPT) 검사", d: "산모 혈액으로 태아 DNA를 분석해 다운증후군 등 염색체 이상 위험을 보는 선별 검사예요. 임신 10주 이후 가능하고 비급여라 병원별 비용이 달라요. 선택 검사이니 1차 기형아 검사와 함께 상담 후 정하세요.", legacy: ["t08"] },
    { id: "e1", stage: "임신 초기", w: [11, 13], cat: "검사", n: "1차 기형아 선별검사", d: "임신 11~13주(보통 12주 전후)에 목덜미투명대(NT) 초음파와 산모 혈액검사로 다운증후군 등 위험도를 봐요. 초음파 급여 기준은 11~13주 정밀 초음파 1회라, 검사 전 예약이 필요해요.", legacy: ["t07"] },
    { id: "g07", stage: "임신 초기", w: [11, 13], cat: "보건소", n: "산전 검사비 지원", d: "기형아·정밀 초음파·양수검사 등 산전 검사비 지원은 지자체마다 항목·금액·대상이 달라요. 거주지 보건소나 정부24 맘편한 임신에서 지원 내역을 확인하고 해당 서류를 챙기세요." },
    { id: "t10", stage: "임신 초기", w: [11, 14], cat: "마음", n: "회사·가족에 임신 알리는 시점 정하기", d: "회사에는 출산전후휴가·배우자 출산휴가(출산예정일 50일 전부터 사용)를 쓰려면 인사팀에 임신 사실과 예정일을 미리 알려요. 가족·지인에게는 안정기에 알려도 괜찮아요." },
    { id: "t11", stage: "임신 중기", w: [14, 16], cat: "준비", n: "임부복·편한 속옷 준비하기", d: "배가 나오기 시작하는 14~16주쯤부터 허리·복부를 조이지 않는 임부복과 임부팬티(배를 덮지 않는 낮은 디자인), 미끄럼 없는 편한 신발을 준비해요." },

    /* ── 임신 중기 (14~27주) ── */
    { id: "g11", stage: "임신 중기", w: [14, 27], cat: "정부지원", n: "임산부 배려 뱃지 · 주차증 · 교통 할인", d: "지하철 고객안전실·보건소에서 임산부 배려 뱃지 무료 수령, 지자체별 임산부 자동차표지(전용주차구역 이용) 발급, 정부24 맘편한 임신으로 KTX·SRT 임산부 할인 등 신청 (임신확인서·산모수첩 지참)", link: "https://www.gov.kr/portal/onestopSvc/fertility" },
    { id: "t13", stage: "임신 중기", w: [14, 20], cat: "건강", n: "철분제 시작 상담하기", d: "임신 16주 전후부터 철분 필요량이 늘어요. 공복 또는 식후 1시간에 복용하고 커피·녹차와는 2시간 이상 간격을 둬요. 보건소에 등록하면 철분제를 무료로 받을 수 있어요." },
    { id: "e3", stage: "임신 중기", w: [15, 20], cat: "검사", n: "2차 기형아 검사", d: "임신 15~20주(보통 16~18주)에 산모 혈액으로 알파태아단백·β-hCG·에스트리올·인히빈A를 봐 염색체 이상과 신경관 결손 위험을 평가해요. 1차 검사 결과와 함께 산부인과에서 상담하고, 병원에 따라 정밀 초음파로 대체해요.", legacy: ["t12"] },
    { id: "t14", stage: "임신 중기", w: [16, 20], cat: "건강", n: "태동 기록 시작하기", d: "초산부 18~20주(빠르면 16주 후반)부터 첫 태동을 느끼기 시작해요. 이 시기엔 불규칙하니 첫 느낌을 가볍게 메모하고, '2시간 내 10회' 같은 공식 태동 체크는 보통 28주 이후부터 진행해요." },
    { id: "g10", stage: "임신 후기", w: [28, 36], cat: "정부지원", n: "육아용품 대여·중고 지원", d: "거주지 육아종합지원센터·보건소에서 유모차·카시트·아기 침대·장난감 등을 무료 또는 저렴하게 빌려 주는 경우가 있어요. 실제 대여는 출산 직전~출산 후에 진행하니, 후기에는 지자체별 품목·기간·비용·신청 조건과 일정만 미리 확인해 두세요(아이사랑·정부24에서 확인)." },
    { id: "e4", stage: "임신 중기", w: [20, 24], cat: "검사", n: "중기 정밀 초음파", d: "임신 20~24주에 뇌·심장·척추·복부·사지 등 태아 구조를 자세히 확인하고 태반 위치와 양수량도 봐요. 초음파는 정밀 16주 이후 1회, 일반은 20~35주 1회가 급여이고 이를 넘으면 비급여일 수 있어요.", legacy: ["t15"] },
    { id: "t17", stage: "임신 중기", w: [20, 24], cat: "마음", n: "태명·아기 이름 후보 정하기", d: "정밀 초음파 때 성별을 알려 주는지, 언제 확인할 수 있는지는 병원 방침에 따라 달라요. 이름은 출생신고서에 한글 또는 통상 사용되는 한자로 적어야 하니 후보를 미리 정해 둬요." },
    { id: "g09", stage: "임신 초기", w: [8, 12], cat: "정부지원", n: "태아보험·신생아 보험 검토", d: "1차 기형아 검사(11~13주) 결과가 나오기 전에 가입하는 걸 권해요. 검사 이상 소견 후엔 가입이 제한될 수 있어요. 보험사별 태아 특약 최종 마감은 보통 22주이고, 출산 후 신생아 보험 전환·면책 기간·선천성 질환 보장을 비교해 정하세요.", legacy: ["t18"] },
    { id: "g08", stage: "임신 초기", w: [6, 12], cat: "준비", n: "산후조리원 예약", d: "인기 지역은 임신 초기(12주 전)부터 마감돼요. 예약금과 취소·환불 규정, 공동실·단독실, 신생아실 운영 방식, 감염병 예방·면회 기준을 확인하고 미리 계약하세요.", legacy: ["t19"] },
    { id: "e5", stage: "임신 중기", w: [24, 28], cat: "검사", n: "임신성 당뇨·빈혈 검사", d: "임신 24~28주에 포도당 부하 검사(50g 또는 75g)로 임신성 당뇨를, 같은 혈액으로 혈색소를 측정해 빈혈을 확인해요. 검사 전 금식 여부와 방법은 병원에 확인하세요.", legacy: ["t20", "t21"] },

    /* ── 임신 후기 (28~40주) ── */
    { id: "t_nst", stage: "임신 후기", w: [24, 35], cat: "검사", n: "태동검사(비자극검사·NST) 건강보험 적용 확인", d: "태동검사(비자극검사·NST)는 임신 24주 이상부터 건강보험 급여로 받을 수 있어요(보건복지부 고시 제2018-135호, 보통 병원마다 32~35주쯤 시작). 자궁수축 없는 임부는 기본 1회, 만 35세 이상은 1회 추가해 총 2회이며 다태임신도 기본 1회예요. 별도 지원금 신청 없이 수납 시 자동 적용되고 본인부담금만 납부해요. 3회째부터는 전액 본인부담이며 진료비 확인 신청으로도 환급되지 않아요. 급여 대상인데 전액본인부담·비급여로 청구된 경우에만 진료비 계산서·영수증으로 심평원에 진료비 확인을 신청하세요.", link: "https://www.hira.or.kr" },
    { id: "t_tdap_mom", stage: "임신 후기", w: [27, 36], cat: "검사", n: "임신부 백일해(Tdap) 예방접종", d: "매 임신마다 임신 27~36주에 접종해요(질병관리청 권장). 태반을 통해 아기에게 백일해 항체를 전달할 수 있어요. 놓쳤다면 출산 직후 접종하고, Td가 아닌 Tdap 백신인지 확인하세요. 국가예방접종 대상이 아니어서 지자체별 지원 여부를 보건소에 확인하세요.", link: "https://nip.kdca.go.kr" },
    { id: "t_tdap_family", stage: "임신 후기", w: [28, 38], cat: "검사", n: "배우자·조부모 백일해(Tdap) 예방접종", d: "생후 12개월 미만 아기와 자주 만나는 가족 중 Tdap 접종력이 없으면 아기 만나기 최소 2주 전까지 맞아요(항체 형성에 약 2주). Td가 아닌 Tdap 백신인지 확인하고 출산예정일 2주 전까지 미리 완료해 두세요. 국가예방접종 대상이 아니어서 지자체별 지원 여부를 보건소에 확인하세요.", link: "https://nip.kdca.go.kr" },
    { id: "t_olive", stage: "임신 후기", w: [36, 41], cat: "건강", n: "산전 올리브 오일 유두 보습 (36주~ · 랩 밀봉 X)", d: "임신 36주 이후 주치의 OK를 받은 뒤, 엑스트라 버진 올리브 오일 2~3방울을 유두에 얇게 펴 바르는 정도로 가볍게 해요. 출산 후 유두 균열·통증 예방의 보조 수단으로 일부 연구 근거가 있지만 젖량이 늘지는 않고, 1순위는 올바른 깊은 젖 물리기예요. 영상의 화장솜+랩 30분 밀봉 습포와 ‘검은 각질 제거’는 임상 근거가 없고 과습·피부 손상(MASD) 우려가 있어 권하지 않아요. 출처: Healthcare 2026 체계적 문헌고찰·PubMed RCT·HSE 가이드라인.", link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13256436/", linkLabel: "근거 논문 보기" },
    { id: "t23", stage: "임신 후기", w: [28, 32], cat: "건강", n: "임신 후기 몸 상태·혈압 점검", d: "28주 이후 매 진료에서 혈압·체중·소변 단백뇨를 확인해요. 숨참·부종·골반통·다리 저림이 심하면 압박스타킹과 옆으로 누워 자기 등 수면 자세를 조정하고 진료 때 말하세요." },
    { id: "g13", stage: "출산 후", cat: "정부지원", n: "출산축하금·출산장려금 신청", d: "출산축하금·출산장려금은 금액과 신청 시기·거주 조건이 지자체마다 달라요. 보통 출생신고 후 일정 기간 안에 거주지 시·군·구청이나 행정복지센터·정부24 보조금24에서 신청해요." },
    { id: "t24", stage: "임신 후기", w: [28, 34], cat: "준비", n: "출산·모유수유 교육 듣기", d: "병원·보건소·지자체에서 출산 준비, 모유수유, 신생아 돌보기 무료 강좌를 열어요. 임신육아종합포털 아이사랑에서 온라인 강좌도 들을 수 있으니 임신 후기에 미리 들어 두세요." },
    { id: "g14", stage: "임신 후기", w: [33, 40], cat: "정부지원", n: "배우자 출산전후휴가 20일", d: "배우자는 20일 유급 휴가를 출산예정일 50일 전(약 33주)부터 출산 후 120일 이내에 쓸 수 있고, 3회까지 나눠 쓸 수 있어요. 회사에는 사용 날짜와 출산(예정)일을 적은 문서를 미리 내고, 우선지원대상기업은 급여를 출산 후에 고용24에서 신청해요.", link: "https://www.moel.go.kr" },
    { id: "g16", stage: "임신 후기", w: [30, 36], cat: "준비", n: "출산가방 준비", d: "35주 전후로 병원·조리원에서 제공하는 품목을 먼저 확인하고 산모·신생아 용품, 퇴원용 아기옷, 보호자 서류(신분증·국민행복카드·신청서)를 한 가방에 싸 둬요. 카시트·아기침대 같은 큰 품목은 먼저 정해 두세요.", legacy: ["t22", "t25"] },
    { id: "t26", stage: "임신 후기", w: [32, 36], cat: "준비", n: "신생아 옷·용품 세탁하고 정리하기", d: "32~36주에 출생 계절에 맞는 옷 두께를 정하고 신생아 옷·속싸개·수건은 한 번 세탁해요. 세탁 후 헹굼을 한 번 더 하고, 아기 전용·무향 세제로 작은 옷은 세탁망에 넣어요." },
    { id: "g12", stage: "임신 후기", w: [34, 40], cat: "정부지원", n: "산모·신생아 건강관리 지원 신청", d: "출산예정일 40일 전(약 34주)부터 출산일로부터 30일까지 신청해요. 기준중위소득 150% 이하면 기본지원 대상이고, 둘째아 이상 등은 지자체 예외지원 대상이에요. 보건소·복지로·정부24에서 신청하면 5~40일 바우처로 건강관리사가 집으로 와요.", link: "https://www.bokjiro.go.kr", legacy: ["t16"] },
    { id: "t28", stage: "임신 후기", w: [34, 37], cat: "건강", n: "분만 방법(무통·제왕절개) 상담", d: "34~37주에 자연분만·무통분만(경막외마취)·제왕절개 가능 여부를 병원과 상담해요. 무통분만은 시행 시간과 조건이 병원마다 다르니 분만 예정 병원에 미리 확인하세요." },
    { id: "e6", stage: "임신 후기", w: [35, 37], cat: "검사", n: "막달 검사", d: "35~37주에 혈액검사·소변검사·심전도로 분만 전 산모 상태를 점검하고, B군 연쇄상구균(GBS) 검사도 함께 해요. GBS 양성이면 진통 시작 시 항생제를 맞아 신생아 감염을 예방해요(병원별 시행 항목 확인).", legacy: ["t27"] },
    { id: "g15", stage: "임신 후기", w: [32, 36], cat: "정부지원", n: "출산전후휴가·육아휴직 신청", d: "출산전후휴가는 90일(다태아 120일)로 출산 후 45일 이상 써야 하고, 육아휴직은 부모 각 1년(부모 모두 3개월 이상 쓰면 1년 6개월)이에요. 회사에는 예정일 30~40일 전(32~36주)에 휴가·휴직을 미리 신청하고, 급여 청구는 휴가 시작 1개월 후(출산 후)에 고용24에서 해요.", link: "https://www.moel.go.kr", legacy: ["t29"] },
    { id: "t30", stage: "임신 후기", w: [36, 38], cat: "건강", n: "분만실 연락·내원 기준 익히기", d: "병원에서 안내받은 내원 기준을 적어 두세요(예: 진통 간격, 양수 파수, 출혈, 태동 감소). 분만실·응급실 번호를 보호자와 공유하고, 기준에 맞으면 바로 연락해요." },
    { id: "t31", stage: "임신 후기", w: [36, 39], cat: "준비", n: "보호자 연락·이동 계획 세우기", d: "밤·새벽에도 바로 갈 수 있게 병원까지 이동 경로와 걸리는 시간을 미리 확인해요. 보호자 1·2순위 연락처, 출산휴가 시작일, 산후조리원 이동 차량을 정해 둬요." },
    { id: "t32", stage: "임신 후기", w: [37, 40], cat: "검사", n: "37주 이후 주 1회 진찰·태동검사", d: "36주까지는 2주에 1회, 37주부터는 1주에 1회 병원에 가요. 태동검사(NST), 초음파, 내진으로 태아 상태와 분만 준비를 확인해요(36주 이후 일반 초음파 1회 급여)." },
    { id: "t34", stage: "임신 후기", w: [39, 41], cat: "건강", n: "예정일 지나면 2~3일 간격 진찰·유도분만 상담", d: "예정일이 지나도 흔하지만 40주를 넘으면 2~3일 간격으로 진찰과 태동검사를 받아요. 41주 전후 유도분만 일정을 병원과 상담하고, 양수 감소·태동 감소가 있으면 바로 연락하세요." },

    /* ── 출산 후 ── */
    { id: "g17", stage: "출산 후", cat: "정부지원", n: "출생신고", d: "출생 후 1개월 이내에 부모가 읍·면·동 주민센터(가족관계등록 관서)나 대법원 전자가족관계등록 시스템에서 신고해요. 출생증명서와 신고인 신분증이 필요하고, 기한을 넘기면 과태료가 있어요.", link: "https://www.gov.kr", legacy: ["t33"] },
    { id: "g21", stage: "출산 후", cat: "정부지원", n: "첫만남이용권 신청", d: "출생아 1인당 200만 원(둘째 이상 300만 원)을 국민행복카드 포인트로 지급해요. 출생신고 후 출생일부터 2년 이내에 주민센터·복지로·정부24에서 신청하고, 사용 기한도 출생일부터 2년이에요.", link: "https://www.bokjiro.go.kr" },
    { id: "g18", stage: "출산 후", cat: "정부지원", n: "부모급여 신청", d: "2026년 기준 만 0세 월 100만 원, 만 1세 월 50만 원을 줘요(어린이집 이용 시 보육료 차액). 출생일 포함 60일 이내에 신청하면 출생월부터 소급 지급되고, 주민센터·복지로·정부24에서 신청해요.", link: "https://www.bokjiro.go.kr" },
    { id: "g22", stage: "출산 후", cat: "정부지원", n: "아동수당 신청", d: "만 9세 미만 아동에게 월 10~13만 원(수도권 10만 원 기준)을 지급해요. 출생일 포함 60일 이내 신청하면 출생월부터 소급 지급되고, 출생신고 후 주민센터·복지로·정부24에서 신청해요.", link: "https://www.bokjiro.go.kr" },
    { id: "g19", stage: "출산 후", cat: "정부지원", n: "건강보험 자격·피부양자 확인", d: "출산 후 신생아를 건강보험 피부양자로 등록해요. 출생증명서·가족관계증명서·신분증을 챙겨 국민건강보험공단 지사나 The건강보험 앱·정부24에서 신청하면 아이 진료비가 보험 적용돼요.", link: "https://www.nhis.or.kr" },
    { id: "g20", stage: "출산 후", cat: "정부지원", n: "신생아 예방접종 일정 확인", d: "B형간염 1차는 출생 직후 24시간 이내에 맞고, BCG는 출생 후 4주 이내에 접종해요. 국가예방접종은 무료이니 보건소·지정 의료기관에서 예방접종도우미 사이트로 일정을 확인하세요." },

    /* ── 임신 기간 내내 ── */
    { id: "t35", stage: "임신 초기", w: [4, 40], cat: "건강", ongoing: true, n: "물을 갈증 전에 조금씩 마시기", d: "목이 마르기 전에 물을 조금씩 나눠 마셔요. 소변 색이 연한 노란색이면 충분하고, 진하면 물이 부족하다는 신호예요." },
    { id: "t36", stage: "임신 초기", w: [4, 40], cat: "건강", ongoing: true, n: "몸이 편한 날은 30분 산책하기", d: "통증·출혈이 없으면 편한 날 30분 정도 가볍게 걸어요. 출혈·복통·어지럼이 있으면 바로 멈추고 산부인과에 문의해요." }
  ];

  /* 예전 저장 데이터(체크)에서 새 항목으로 이어받을 옛 ID → 새 ID */
  var LEGACY_PLAN_ALIAS = {
    t05: ["g01"], t07: ["e1"], t08: ["e2"], t09: ["g04"], t12: ["e3"], t15: ["e4"], t16: ["g12"],
    t18: ["g09"], t19: ["g08"], t20: ["e5"], t21: ["e5"], t22: ["g16"], t25: ["g16"], t27: ["e6"],
    t29: ["g15"], t33: ["g17"], g03: ["g02"], g05: ["g04"], g18: ["g18", "g22"]
  };

  /* ---------------------------------------------------------
     3. 시기별 영양제
     --------------------------------------------------------- */
  var PHASES = [
    {
      key: "prep", emoji: "🌱", title: "임신 준비기", weeks: "임신 3개월 전 ~ 임신 확인",
      intro: "임신을 준비한다면 최소 3개월 전부터 엽산을 챙기는 것이 가장 근거가 확실해요.",
      items: [
        { n: "엽산", level: "must", amount: "400µg/일", meta: "가임기 여성에게 권장되는 보충량이에요.", tip: "신경관 결손 위험을 낮추는 데 도움이 돼요." },
        { n: "비타민D", level: "rec", amount: "10µg (400IU)", meta: "실내 생활이 많거나 햇빛을 적게 쬔다면 보충을 고려해요.", tip: "지용성이라 과량은 피하고 제품 표시량을 확인해요." },
        { n: "유산균", level: "opt", amount: "제품 표시량", meta: "제품별 균주와 보관법이 달라요.", tip: "변비·설사가 잦다면 상담 후 선택하세요." },
        { n: "오메가3", level: "opt", amount: "DHA 200mg 내외", meta: "등푸른생선을 주 2회 먹기 어려울 때 고려해요.", tip: "EPA+DHA 함량과 산패 여부를 확인해요." },
        { n: "배우자와 함께", level: "rec", amount: "금주·금연", meta: "임신 준비는 두 사람이 함께하는 일이에요.", tip: "배우자의 생활 습관도 임신 준비에 영향을 줘요." }
      ],
      note: "임신 확인 전부터 엽산을 먹어 두면 초기 신경관 발달에 도움이 돼요."
    },
    {
      key: "early", emoji: "💊", title: "임신 초기", weeks: "0 ~ 13주",
      intro: "입덧으로 식사가 어려운 시기예요. 엽산은 꼭 챙기고, 못 먹겠으면 진료 때 상담하세요.",
      items: [
        { n: "엽산", level: "must", amount: "400µg (보충제)", meta: "식품 포함 임신부 권장량은 620µg DFE예요. 보충제로는 400µg를 기본으로 챙겨요.", tip: "최소 임신 12주까지. 여러 제품을 함께 먹으면 중복되지 않게 함량을 확인해요." },
        { n: "비타민D", level: "rec", amount: "10µg (400IU)", meta: "뼈와 칼슘 흡수를 위해 기본으로 챙겨요.", tip: "햇빛을 15분 정도 쬐는 것도 도움이 돼요." },
        { n: "유산균", level: "opt", amount: "제품 표시량", meta: "장 건강이 편할 때 선택해요.", tip: "고열이나 심한 설사가 있으면 상담 후 중단하세요." },
        { n: "오메가3", level: "opt", amount: "DHA 200mg 내외", meta: "태아 뇌·눈 발달을 위한 선택 영양소예요.", tip: "비린내가 힘들면 냄새가 적은 제품으로." },
        { n: "비타민B6", level: "opt", amount: "의료진 판단", meta: "입덧이 심할 때 보조적으로 사용해요.", tip: "고함량을 임의로 먹지 말고 진료 때 상담하세요." }
      ],
      note: "철분제는 보통 16주 이후에 시작해요. 초기에 임의로 시작하지 않아도 돼요."
    },
    {
      key: "mid", emoji: "🩸", title: "임신 중기", weeks: "14 ~ 27주",
      intro: "철분 필요량이 늘고 태아 뼈가 자라는 시기예요. 철분·칼슘·비타민D를 함께 봐요.",
      items: [
        { n: "철분", level: "must", amount: "24mg/일", meta: "16주 전후부터 시작해요. 공복 또는 식후 1시간이 흡수에 좋아요.", tip: "위가 불편하면 식후에 복용하고, 변비가 심하면 진료 때 조정해요." },
        { n: "칼슘", level: "rec", amount: "700mg (식품 포함)", meta: "우유·요구르트·두부·멸치로 채우고 부족한 만큼만 보충해요.", tip: "철분제와는 2시간 간격을 두세요." },
        { n: "비타민D", level: "rec", amount: "10µg (400IU)", meta: "칼슘 흡수를 도와요.", tip: "칼슘제에 비타민D가 포함됐는지 확인해 중복을 피해요." },
        { n: "오메가3", level: "rec", amount: "DHA 200mg 내외", meta: "태아 뇌·눈 발달에 도움을 줘요.", tip: "제품의 실제 EPA+DHA 함량을 확인하세요." },
        { n: "유산균", level: "opt", amount: "제품 표시량", meta: "변비가 잦을 때 상담 후 선택해요.", tip: "균주와 보관 조건이 제품마다 달라요." },
        { n: "마그네슘", level: "opt", amount: "상담 후", meta: "다리 저림·근육 경련이 있을 때 고려해요.", tip: "신장 질환이 있으면 임의로 복용하지 마세요." }
      ],
      note: "철분제와 칼슘제는 2시간 간격을 두고, 커피·녹차는 철분 복용과 2시간 이상 떨어뜨려요."
    },
    {
      key: "late", emoji: "🍼", title: "임신 후기", weeks: "28 ~ 40주",
      intro: "출산이 가까워질수록 철분과 칼슘을 꾸준히 챙겨요. 오메가3 중단 여부는 분만 병원 지침을 확인하세요.",
      items: [
        { n: "철분", level: "must", amount: "24mg/일", meta: "출산 전까지 유지해요.", tip: "변비가 심해지면 수분·식이섬유를 늘리고 진료 때 상담하세요." },
        { n: "칼슘", level: "rec", amount: "700mg (식품 포함)", meta: "태아 뼈 성장과 엄마의 골밀도를 위해 필요해요.", tip: "유제품을 먹기 어렵다면 보충제로 부족분을 채워요." },
        { n: "비타민D", level: "rec", amount: "10µg (400IU)", meta: "칼슘과 함께 챙겨요.", tip: "겨울철 실내 생활이 길면 더 신경 써요." },
        { n: "오메가3", level: "rec", amount: "DHA 200mg 내외", meta: "출산 2주 전 중단을 권하는 병원도 있어요.", tip: "분만 예정 병원의 지침을 먼저 확인하세요." },
        { n: "유산균", level: "opt", amount: "제품 표시량", meta: "장 상태가 편할 때 유지해요.", tip: "출산 전후 변비·설사가 잦다면 상담하세요." }
      ],
      note: "막달에는 검사 결과에 따라 철분제 용량이 조정될 수 있어요."
    },
    {
      key: "post", emoji: "🤱", title: "수유기", weeks: "출산 후 ~ 수유 기간",
      intro: "수유 중에도 엄마의 영양이 회복과 모유에 영향을 줘요. 출혈 후 빈혈 검사도 챙기세요.",
      items: [
        { n: "철분", level: "rec", amount: "검사 결과에 따라", meta: "출산 후 6~8주 빈혈 검사 결과로 보충 여부를 정해요.", tip: "어지럽거나 숨이 차면 진료를 받아요." },
        { n: "칼슘", level: "rec", amount: "700mg (식품 포함)", meta: "수유 중 골밀도 보호를 위해 꾸준히 챙겨요.", tip: "커피를 마신다면 칼슘 섭취를 더 신경 써요." },
        { n: "비타민D", level: "rec", amount: "10µg (400IU)", meta: "칼슘 흡수와 면역에 도움을 줘요.", tip: "아기의 비타민D 보충은 소아과 지침을 따라요." },
        { n: "오메가3", level: "rec", amount: "DHA 200mg 내외", meta: "모유로 전달돼요.", tip: "제품 표시량과 원료를 확인해요." },
        { n: "유산균", level: "opt", amount: "제품 표시량", meta: "산후 장 건강 관리에 도움이 될 수 있어요.", tip: "아기가 보채면 섭취 후 반응을 살펴보세요." }
      ],
      note: "카페인은 하루 200mg 이하로 줄이고, 아기가 잠을 못 자면 섭취 시간을 조정해 보세요."
    }
  ];
  var LEVEL_LABEL = { must: "필수", rec: "권장", opt: "선택" };

  var INTERACTIONS = [
    { t: "철분 × 칼슘·유제품", d: "최소 2시간 간격. 같이 먹으면 철분 흡수가 떨어져요. 아침 철분, 저녁 칼슘처럼 나눠 드세요." },
    { t: "철분 × 커피·녹차·홍차", d: "2시간 이상 간격. 탄닌이 철분 흡수를 방해해요." },
    { t: "철분 × 비타민C", d: "함께 먹으면 흡수에 도움이 돼요. 오렌지주스나 과일과 함께 드세요." },
    { t: "엽산", d: "보충제 기준 상한은 1,000µg이에요. 여러 제품을 함께 먹을 때 중복을 확인하세요." },
    { t: "비타민A", d: "임신 중 레티놀 3,000µg RAE 이상은 피해요. 고함량 레티놀·이소트레티노인은 사용하지 않아요." },
    { t: "비타민D", d: "상한은 100µg(4,000IU)이에요. 지용성이라 과량 섭취를 주의하세요." },
    { t: "오메가3", d: "출혈 경향이 있거나 수술·시술을 앞뒀다면 의료진과 상의하세요." },
    { t: "유산균", d: "제품별 균주가 달라요. 고열·심한 설사가 있을 때는 상담 후 중단하세요." }
  ];

  /* ---------------------------------------------------------
     4. (통합됨) 임신·정부지원 체크리스트
        → 2번 PLAN_ITEMS로 1번 탭(내 주수·할 일)에 합쳤습니다.
           같은 항목은 하나로 병합했고, 예전 ID는 LEGACY_PLAN_ALIAS로 이어받습니다.
     --------------------------------------------------------- */

  /* ---------------------------------------------------------
     5. 출산·신생아 준비물 (link 필드에 제휴 링크를 넣을 수 있어요)
     --------------------------------------------------------- */
  var BABY_CATS = ["산모 용품", "의류", "침구", "수유 용품", "위생 용품", "목욕", "세탁·정리", "외출", "장난감·놀이", "기타"];
  var BABY_CAT_EMOJI = { "산모 용품": "🤱", "의류": "👕", "침구": "🛏️", "수유 용품": "🍼", "위생 용품": "🧼", "목욕": "🛁", "세탁·정리": "🧺", "외출": "🚼", "장난감·놀이": "🧸", "기타": "📦" };
  var BABY_ITEMS = [
    /* 산모 용품 */
    { id: "b01", tier: "standard", cat: "산모 용품", n: "수유 브라", note: "모유수유 계획이면 준비해요. 분유 수유라면 생략할 수 있어요." },
    { id: "b02", tier: "maximal", cat: "산모 용품", n: "수유 나시", note: "브라와 나시 중 편한 쪽으로 1~2개." },
    { id: "b03", tier: "maximal", cat: "산모 용품", n: "수유 패드", note: "수유 초기에는 모유수유 여부와 상관없이 필요할 수 있어요." },
    { id: "b04", tier: "standard", cat: "산모 용품", n: "유두 보호크림", note: "아기 입에 닿아도 되는 성분인지 확인하세요." },
    { id: "b05", tier: "standard", cat: "산모 용품", n: "수유 쿠션", note: "신생아 때는 C자형, 아기가 크면 D자형이 편해요." },
    { id: "b06", tier: "standard", cat: "산모 용품", n: "유축기", note: "출산 후 필요할 때 사도 늦지 않아요. 보건소 대여도 확인해 보세요." },
    { id: "b07", tier: "standard", cat: "산모 용품", n: "모유 저장팩", note: "유축할 계획이면 준비해요." },
    { id: "b08", tier: "minimal", cat: "산모 용품", n: "맘스 안심팬티", note: "조리원에서 패드를 제공하는지 먼저 확인하세요." },
    { id: "b09", tier: "minimal", cat: "산모 용품", n: "산모 패드", note: "병원 제공 여부를 확인하고 1팩 정도 준비해요." },
    { id: "b10", tier: "minimal", cat: "산모 용품", n: "입는 오버나이트", note: "출산 직후 많은 양의 생리혈에 대비해요." },
    { id: "b11", tier: "minimal", cat: "산모 용품", n: "주름 빨대", note: "누워서 물을 마실 때 편해요. 개별 포장이 위생적이에요." },
    { id: "b12", tier: "maximal", cat: "산모 용품", n: "가슴팩 (쿨링·온열)", note: "젖몸살이 심할 때 완화에 도움이 돼요." },
    { id: "b13", tier: "standard", cat: "산모 용품", n: "임산부 바디필로우", note: "옆으로 누울 때 허리와 배를 받쳐 줘요." },
    { id: "b14", tier: "standard", cat: "산모 용품", n: "튼살 오일·크림", note: "무향·저자극 제품으로 꾸준히 발라요." },
    { id: "b15", tier: "maximal", cat: "산모 용품", n: "손목 보호대", note: "손목 통증이 있을 때 진료 후 사용해요." },
    { id: "b16", tier: "minimal", cat: "산모 용품", n: "임부팬티", note: "배를 덮지 않는 낮은 디자인이 편해요." },
    { id: "b17", tier: "maximal", cat: "산모 용품", n: "수유 티셔츠", note: "수유 계획에 맞춰 1~2벌." },
    { id: "b18", tier: "maximal", cat: "산모 용품", n: "디데이 달력", note: "예정일과 검사 일정을 눈에 보이게 적어 두면 좋아요." },

    /* 의류 */
    { id: "b20", tier: "minimal", cat: "의류", n: "배냇저고리 2벌", note: "병원에서 주는 경우가 많아 많이 필요하지 않아요." },
    { id: "b21", tier: "minimal", cat: "의류", n: "실내 바디슈트 4~6벌", note: "출생 계절에 맞는 소재로 준비해요." },
    { id: "b22", tier: "minimal", cat: "의류", n: "손싸개", note: "피부 보호용이에요. 50일 전후로는 벗겨 주세요." },
    { id: "b23", tier: "minimal", cat: "의류", n: "양말 4켤레", note: "딸꾹질할 때 자주 씌워요." },
    { id: "b24", tier: "minimal", cat: "의류", n: "신생아 모자", note: "체온 조절과 외출 시 필요해요." },
    { id: "b25", tier: "maximal", cat: "의류", n: "턱받이", note: "2~3개월 이후부터 본격적으로 사용해요." },
    { id: "b26", tier: "maximal", cat: "의류", n: "내복", note: "겨울 출생이거나 냉방이 강한 집이라면 준비해요." },
    { id: "b27", tier: "minimal", cat: "의류", n: "속싸개", note: "목욕타올이나 천 기저귀로 대체할 수 있어요." },
    { id: "b28", tier: "standard", cat: "의류", n: "겉싸개", note: "추운 계절 외출 시 필요해요." },
    { id: "b29", tier: "standard", cat: "의류", n: "우주복", note: "외출 시 입혀요. 출생 계절에 맞춰 준비해요." },
    { id: "b30", tier: "standard", cat: "의류", n: "스와들 파우치", note: "모로반사 대비용이에요. 아기마다 호불호가 갈려요." },

    /* 침구 */
    { id: "b40", tier: "standard", cat: "침구", n: "아기침대", note: "수면 안전 기준을 확인하고 단단한 매트를 사용해요." },
    { id: "b41", tier: "standard", cat: "침구", n: "침대 패드", note: "침대 사이즈에 맞는 것을 골라요." },
    { id: "b42", tier: "standard", cat: "침구", n: "방수 패드 2장", note: "기저귀 갈이대와 침대용으로 나눠 준비해요." },
    { id: "b43", tier: "standard", cat: "침구", n: "방수 매트", note: "방수 패드 아래에 깔 두툼한 매트." },
    { id: "b44", tier: "standard", cat: "침구", n: "블랭킷", note: "외출·에어컨 바람 막기 등 다용도로 써요." },
    { id: "b45", tier: "maximal", cat: "침구", n: "낮잠 패드", note: "외출할 때 휴대용으로 챙기기 좋아요." },
    { id: "b46", tier: "maximal", cat: "침구", n: "모로반사 방지 이불", note: "스와들 파우치로 대체할 수 있어요. 수면 안전 수칙을 우선해요." },

    /* 수유 용품 */
    { id: "b50", tier: "minimal", cat: "수유 용품", n: "유리 젖병 2개", note: "브랜드별로 1~2개만 시작하고 아기에게 맞는 것으로 늘려요." },
    { id: "b51", tier: "minimal", cat: "수유 용품", n: "젖꼭지", note: "젖병과 호환되는 규격인지 확인해요." },
    { id: "b52", tier: "standard", cat: "수유 용품", n: "젖병 소독기", note: "열탕·스팀·자외선 방식의 장단점을 비교해요." },
    { id: "b53", tier: "standard", cat: "수유 용품", n: "젖병 건조대", note: "부피가 크지 않은 제품이 편해요." },
    { id: "b54", tier: "minimal", cat: "수유 용품", n: "젖병 솔·집게", note: "스펀지는 주기적으로 교체해요." },
    { id: "b55", tier: "standard", cat: "수유 용품", n: "젖병 세제", note: "성분 등급과 잔류 여부를 확인해요." },
    { id: "b56", tier: "maximal", cat: "수유 용품", n: "분유 포트", note: "외출 시 정량 분유를 담아 가요." },
    { id: "b57", tier: "standard", cat: "수유 용품", n: "분유포트·분유 제조기", note: "세척이 번거롭지만 보챌 때 편해요." },
    { id: "b58", tier: "minimal", cat: "수유 용품", n: "분유", note: "조리원에서 사용하는 브랜드를 확인한 뒤 소량으로 시작해요." },
    { id: "b59", tier: "standard", cat: "수유 용품", n: "쪽쪽이", note: "올실리콘 1개로 시작하고 아기가 물면 늘려요." },
    { id: "b60", tier: "maximal", cat: "수유 용품", n: "휴대용 쪽쪽이 살균기", note: "외출 시 위생 관리용이에요." },
    { id: "b61", tier: "maximal", cat: "수유 용품", n: "치발기", note: "2~3개월부터 줘도 괜찮아요." },
    { id: "b62", tier: "standard", cat: "수유 용품", n: "수유 시트", note: "모유수유라면 자세 잡기에 도움이 돼요." },
    { id: "b63", tier: "maximal", cat: "수유 용품", n: "수유등", note: "밤 수유와 수면 의식에 사용해요." },
    { id: "b64", tier: "maximal", cat: "수유 용품", n: "백색소음기", note: "수면 의식용이에요. 볼륨은 낮게." },
    { id: "b65", tier: "maximal", cat: "수유 용품", n: "분유 쉐이커", note: "분유 제조기를 쓰지 않는다면 준비해요." },
    { id: "b66", tier: "maximal", cat: "수유 용품", n: "엄마 턱받이", note: "수유할 때 옷을 보호해요." },
    { id: "b67", tier: "maximal", cat: "수유 용품", n: "열탕소독용 냄비", note: "스테인리스 재질이 좋아요." },
    { id: "b68", tier: "maximal", cat: "수유 용품", n: "보온병", note: "외출 시 따뜻한 물을 담아 가요." },

    /* 위생 용품 */
    { id: "b70", tier: "minimal", cat: "위생 용품", n: "거즈손수건 20장", note: "얼굴과 입 주변처럼 예민한 곳에 사용해요." },
    { id: "b71", tier: "standard", cat: "위생 용품", n: "엠보손수건 10장", note: "엉덩이와 몸을 닦을 때 사용해요." },
    { id: "b72", tier: "maximal", cat: "위생 용품", n: "천 기저귀 5장", note: "목욕타올·속싸개·이불 등 다용도로 써요." },
    { id: "b73", tier: "minimal", cat: "위생 용품", n: "기저귀 1단계", note: "조리원에서 쓰는 사이즈를 확인하고 소량만 준비해요." },
    { id: "b74", tier: "minimal", cat: "위생 용품", n: "체온계", note: "비접촉·귀 체온계의 사용 편의를 비교해요." },
    { id: "b75", tier: "standard", cat: "위생 용품", n: "온습도계", note: "거실과 아기방에 하나씩 두면 좋아요." },
    { id: "b76", tier: "minimal", cat: "위생 용품", n: "신생아 손톱가위", note: "둥근 끝 제품으로 안전하게." },
    { id: "b77", tier: "standard", cat: "위생 용품", n: "신생아 면봉", note: "안전면봉·점착면봉을 구분해 사용해요." },
    { id: "b78", tier: "maximal", cat: "위생 용품", n: "건티슈", note: "따뜻한 물에 적셔 쓰면 워머가 없어도 돼요." },
    { id: "b79", tier: "minimal", cat: "위생 용품", n: "물티슈", note: "성분 등급과 두께를 확인해요." },
    { id: "b80", tier: "maximal", cat: "위생 용품", n: "지퍼백", note: "의류·소품 보관과 외출용으로 여러 사이즈." },
    { id: "b81", tier: "maximal", cat: "위생 용품", n: "소독 스프레이", note: "전성분과 사용 대상(장난감·가구)을 확인해요." },
    { id: "b82", tier: "maximal", cat: "위생 용품", n: "소독 티슈", note: "젖병·쪽쪽이에는 알코올 성분을 쓰지 않아요." },
    { id: "b83", tier: "standard", cat: "위생 용품", n: "기저귀 쓰레기통", note: "냄새 차단과 종량제 봉투 호환을 확인해요." },
    { id: "b84", tier: "standard", cat: "위생 용품", n: "콧물 흡입기", note: "신생아 때는 면봉·식염수 코세척이 더 쉬울 수 있어요." },

    /* 목욕 */
    { id: "b90", tier: "minimal", cat: "목욕", n: "아기 욕조", note: "미끄럼 방지와 배수 편의를 확인해요." },
    { id: "b91", tier: "maximal", cat: "목욕", n: "헹굼용 욕조", note: "작은 대야로 대체할 수 있어요." },
    { id: "b92", tier: "standard", cat: "목욕", n: "목욕 의자", note: "바닥에서 씻을 때 허리를 보호해요." },
    { id: "b93", tier: "standard", cat: "목욕", n: "아기 수전", note: "엉덩이 세척용으로 필터 포함 여부를 확인해요." },
    { id: "b94", tier: "maximal", cat: "목욕", n: "아기 비데", note: "세면대 두께와 설치 가능 여부를 먼저 확인해요." },
    { id: "b95", tier: "minimal", cat: "목욕", n: "바디워시·샴푸", note: "저자극·약산성 제품으로." },
    { id: "b96", tier: "minimal", cat: "목욕", n: "로션·크림", note: "무향·저자극으로 얼굴과 몸에 사용해요." },
    { id: "b97", tier: "maximal", cat: "목욕", n: "수딩젤", note: "태열·열감이 있을 때 진정용으로." },
    { id: "b98", tier: "maximal", cat: "목욕", n: "엉덩이 클렌저", note: "잔여물 제거용이에요. 물로 잘 닦이는 제품도 좋아요." },
    { id: "b99", tier: "standard", cat: "목욕", n: "탕온계", note: "목욕 물 온도를 맞출 때 유용해요." },
    { id: "b100", tier: "maximal", cat: "목욕", n: "아기 오일", note: "건조한 계절에 대비해요." },
    { id: "b101", tier: "minimal", cat: "목욕", n: "목욕타올", note: "천 기저귀로 대체할 수 있어요. 추운 계절엔 두꺼운 것으로." },

    /* 세탁·정리 */
    { id: "b110", tier: "minimal", cat: "세탁·정리", n: "유아세탁세제", note: "성분 등급과 세탁 횟수를 고려해 넉넉히 준비해요." },
    { id: "b111", tier: "maximal", cat: "세탁·정리", n: "섬유유연제 (무향)", note: "신생아 시기에는 무향 제품을 권장해요." },
    { id: "b112", tier: "minimal", cat: "세탁·정리", n: "아기세탁망", note: "작은 옷과 양말을 따로 세탁해요." },
    { id: "b113", tier: "standard", cat: "세탁·정리", n: "세탁비누", note: "똥·얼룩 애벌빨래용이에요." },
    { id: "b114", tier: "maximal", cat: "세탁·정리", n: "애벌빨래판", note: "세면대에 고정하는 형태가 편해요." },
    { id: "b115", tier: "maximal", cat: "세탁·정리", n: "욕조·욕실 세정제", note: "아기 욕조와 비데 청소용이에요." },
    { id: "b116", tier: "standard", cat: "세탁·정리", n: "기저귀 갈이대", note: "허리를 보호하고 수납 공간이 있는 제품이 편해요." },
    { id: "b117", tier: "maximal", cat: "세탁·정리", n: "베이비장", note: "옷장·서랍 구조와 방 크기를 확인해요." },
    { id: "b118", tier: "maximal", cat: "세탁·정리", n: "수납함", note: "베이비장 치수에 맞춰 사이즈를 정해요." },
    { id: "b119", tier: "maximal", cat: "세탁·정리", n: "트롤리", note: "기저귀 갈이대 옆 소품 수납에 편해요." },

    /* 외출 */
    { id: "b120", tier: "standard", cat: "외출", n: "신생아 아기띠", note: "신생아부터 사용 가능한지, 허리 지지대가 있는지 확인해요." },
    { id: "b121", tier: "minimal", cat: "외출", n: "카시트", note: "신생아용 인증과 설치 방식(ISOFIX 등)을 확인해요." },
    { id: "b122", tier: "maximal", cat: "외출", n: "유모차 (디럭스)", note: "신생아는 안정성 때문에 디럭스를 많이 써요. 사용 기간이 짧아 중고·대여도 좋아요." },
    { id: "b123", tier: "maximal", cat: "외출", n: "유모차 (휴대용)", note: "6개월 이후 구매해도 늦지 않아요." },
    { id: "b124", tier: "maximal", cat: "외출", n: "휴대용 분유포트", note: "외출 시 분유 먹일 때 편해요." },
    { id: "b125", tier: "standard", cat: "외출", n: "기저귀 가방", note: "수납 칸과 무게를 확인해요." },
    { id: "b126", tier: "standard", cat: "외출", n: "아기 담요", note: "계절과 실내외 온도차에 대비해요." },
    { id: "b127", tier: "maximal", cat: "외출", n: "유모차 시트 커버", note: "출생 계절에 맞춰 준비해요." },

    /* 장난감·놀이 */
    { id: "b130", tier: "maximal", cat: "장난감·놀이", n: "모빌", note: "시각·청각 자극용이에요. 안전한 고정을 확인해요." },
    { id: "b131", tier: "maximal", cat: "장난감·놀이", n: "아기체육관", note: "신생아 때 초점 놀이, 이후 잡기 놀이로 써요." },
    { id: "b132", tier: "standard", cat: "장난감·놀이", n: "흑백 초점책", note: "신생아 시각 발달에 맞는 대비가 강한 책이에요." },
    { id: "b133", tier: "maximal", cat: "장난감·놀이", n: "촉감책", note: "입에 닿으므로 세탁 가능한 소재인지 확인해요." },
    { id: "b134", tier: "maximal", cat: "장난감·놀이", n: "사운드북", note: "소리가 너무 크지 않은 제품으로." },
    { id: "b135", tier: "maximal", cat: "장난감·놀이", n: "딸랑이", note: "가볍고 잡기 쉬운 것으로 1~2개." },
    { id: "b136", tier: "maximal", cat: "장난감·놀이", n: "애착 인형", note: "후보: 젤리캣 / 커들앤카인드 / 메리마이어 태기스 셔벗 램. 세탁이 쉽고 소재 안전성을 확인해요." },
    { id: "b137", tier: "maximal", cat: "장난감·놀이", n: "놀이매트", note: "뒤집기 시작할 때 필요해요. 두께와 소재를 확인해요." },
    { id: "b138", tier: "maximal", cat: "장난감·놀이", n: "범보의자", note: "6개월 이후 허리를 가눌 수 있을 때 사용해요." },

    /* 기타 */
    { id: "b140", tier: "maximal", cat: "기타", n: "베이비캠", note: "화질과 보안(2단계 인증·암호화)을 함께 비교해요." },
    { id: "b141", tier: "maximal", cat: "기타", n: "하이체어", note: "이유식 시작 전에 준비해요." },
    { id: "b142", tier: "maximal", cat: "기타", n: "아기 병풍", note: "수유·수면 공간을 나눌 때 사용해요." },
    { id: "b143", tier: "maximal", cat: "기타", n: "개월수 사진 소품", note: "매달 같은 구도로 찍으면 성장 기록이 돼요." },
    { id: "b144", tier: "standard", cat: "기타", n: "가습기", note: "세척이 쉬운 제품으로. 물때 관리가 중요해요." },
    { id: "b145", tier: "standard", cat: "기타", n: "공기청정기", note: "필터 교체 주기와 소음을 확인해요." },
    { id: "b146", tier: "maximal", cat: "기타", n: "안전게이트", note: "기어다니기 시작할 때 계단·주방 입구에 설치해요." },
    { id: "b147", tier: "standard", cat: "기타", n: "이름 후보 메모", note: "가족과 상의해 후보를 적어 두고 출생신고 전에 정해요." }
  ];

  /* ---------------------------------------------------------
     5-2. 핵심 준비물 인기 BEST 3 (쿠팡 파트너스 제휴 링크)
     --------------------------------------------------------- */
  var BEST3_META = {
    updatedAt: "2026-12-18",
    label: "🔥 쿠팡 판매량 TOP 3 (2026.12.18 기준)",
    disclosure: "이 서비스의 쿠팡 상품 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다."
  };
  var TIER_LABELS = { maximal: "전체(맥시멀)", standard: "보통", minimal: "미니멀" };
  var TIER_ORDER = { minimal: 1, standard: 2, maximal: 3 }; /* 5-3. 전 품목 쿠팡 판매량 1위 (쿠팡 파트너스 제휴 링크, 2026-12-21) */ var TOP1_META = { updatedAt: "2026-12-21", label: "🏆 쿠팡 판매량 1위 (2026.12.21 기준)", disclosure: BEST3_META.disclosure }; var TOP1 = { b02: { n: "모띠마마 임부용 수유 심플런닝", why: "후기 760여 개·9,900원으로 부담 없는 수유 나시 기본템", price: 9900, url: "https://link.coupang.com/a/jEloVcdtNA" }, b03: { n: "마더케이 1mm 씬 일반형 수유패드, 32개입, 1개", why: "후기 1만 4천 개의 국민 수유패드 — 얇은 1mm 씬 일반형", price: 5900, url: "https://link.coupang.com/a/jElxseZ9j2" }, b04: { n: "나뚜라하우스 마미꾸찌올로 수딩 니플 크림, 1개, 50ml", why: "쿠팡랭킹 1위 수딩 니플 크림 — 50ml 넉넉한 용량", price: 20880, url: "https://link.coupang.com/a/jElAGRULHU" }, b07: { n: "해님 일회용 변온 모유저장팩 이지컷 180ml, 30개입, 1개", why: "쿠팡랭킹 1위 변온 모유저장팩 — 이지컷 180ml 30매 6,000원", price: 6000, url: "https://link.coupang.com/a/jElEwF98Kq" }, b09: { n: "Pogny 여성용 성인기저귀 일자형, 대형, 10개입, 10개", why: "쿠팡랭킹 1위 일자형 패드 — 대형 10개입 10팩", price: 19900, url: "https://link.coupang.com/a/jElMi5iKeO" }, b10: { n: "좋은느낌 입는 오버나이트, 대형, 8개입, 2개", why: "후기 11만 개 이상의 스테디셀러 입는 오버나이트 — 대형 8개입 2팩", price: 12750, url: "https://link.coupang.com/a/jElPeHjK7E" }, b11: { n: "보니팩 개별포장 자바라빨대 투명 스트로우 7x30cm 4팩 2000개, 4세트, 500개", why: "쿠팡랭킹 1위 개별포장 주름빨대 — 위생적인 개별 포장 2000개", price: 40200, url: "https://link.coupang.com/a/jElSO9IXmu" }, b12: { n: "튼튼맘스 가슴핏 냉 찜질팩 (젖몸살 단유관리), 2개, 오리지널", why: "쿠팡랭킹 1위 냉 찜질 가슴팩 — 젖몸살·단유 관리용", price: 18900, url: "https://link.coupang.com/a/jElU6xwm7g" }, b13: { n: "문피스 임산부 바디필로우 친환경 오가닉 U자형, 오가닉스트라이프", why: "쿠팡랭킹 1위 임산부 바디필로우 — 오가닉 U자형 115,000원", price: 115000, url: "https://link.coupang.com/a/jElXStFOuq" }, b15: { n: "4WIN 포윈 베네플렉 손목보호대 2종, 1개, 블랙", why: "쿠팡랭킹 1위 손목보호대 — 분리형 베네플렉 2종 구성", price: 25000, url: "https://link.coupang.com/a/jElZ3JbTB6" }, b17: { n: "블룸마터니티 베이직 수유 티셔츠", why: "쿠팡랭킹 1위 수유티셔츠 — 데일리 베이직 15,150원", price: 15150, url: "https://link.coupang.com/a/jEl4qnRnhI" }, b18: { n: "말랑하니 신생아 디데이달력 4칸, 밀크베이지, 1개", why: "쿠팡랭킹 1위 신생아 디데이달력 — 후기 2,500여 개", price: 9900, url: "https://link.coupang.com/a/jEl7I3S9uK" }, b20: { n: "25FW신제품 밍크뮤 뮤뮤 배냇저고리 손싸개 신생아 출산선물세트", why: "쿠팡랭킹 1위 배냇저고리 — 손싸개 포함 출산선물세트", price: 62000, url: "https://link.coupang.com/a/jEmaoBOB5w" }, b21: { n: "오가닉붐 신생아용 아일렛 자카드 스냅 배냇 바디슈트", why: "바디슈트 검색 상위 오가닉붐 신생아 바디슈트 — 후기 330여 개", price: 15940, url: "https://link.coupang.com/a/jEmc3xYJK8" }, b22: { n: "피셔프라이스 면 손싸개 3개 세트", why: "손싸개 검색 상위 피셔프라이스 면 손싸개 3개세트 — 후기 4,300여 개", price: 8700, url: "https://link.coupang.com/a/jEmfzntx24" }, b23: { n: "윌리엄리 신생아 오가닉 양말 6켤레", why: "신생아 검색 상위 오가닉 양말 6켤레 — 61% 할인 7,700원", price: 7700, url: "https://link.coupang.com/a/jEmiv7J72i" }, b24: { n: "오가닉붐 베이직 사계절 곰돌이모", why: "신생아 검색 상위 오가닉붐 곰돌이모 — 후기 1,600여 개·6,340원", price: 6340, url: "https://link.coupang.com/a/jEmlkZVig0" }, b25: { n: "아기 턱받이 실리콘 방수 자기주도 이유식 어린이집 코니 더마더 특허 침받이 무쉬, A타입-그레이자동차, 1개", why: "쿠팡랭킹 1위 실리콘 방수 턱받이 — 후기 3,000여 개·6,550원", price: 6550, url: "https://link.coupang.com/a/jEmnMAQ9fg" }, b26: { n: "멜리스 국내생산 모달골지 9부 실내복 내의 상하세트", why: "쿠팡랭킹 1위 유아 내복 — 국내생산 모달골지 9부 상하세트", price: 15900, url: "https://link.coupang.com/a/jEmqubxpTg" }, b27: { n: "머미쿨쿨 메쉬 무소음 스와들 스트랩 수트 속싸개 국내생산", why: "쿠팡랭킹 1위 속싸개 — 메쉬 무소음 스와들 스트랩 수트", price: 30900, url: "https://link.coupang.com/a/jEms98Ja3M" }, b28: { n: "준앤종 프리미엄 순면 신생아 누비 겉싸개", why: "쿠팡랭킹 1위 겉싸개 — 순면 누비 신생아 겉싸개", price: 26010, url: "https://link.coupang.com/a/jEmvLLujJs" }, b29: { n: "로을 신생아 겨울외출복 패딩 퀄팅 0-12개월 방한 후드 패딩우주복", why: "쿠팡랭킹 1위 아기 우주복 — 0-12개월 방한 후드 패딩우주복", price: 39000, url: "https://link.coupang.com/a/jEmx2zpFVk" }, b41: { n: "어텀31 양면 아기 침대패드+베개패드, 인견 / 누빔 패드 세트", why: "쿠팡랭킹 1위 아기 침대패드 — 양면 누빔 패드+베개패드 세트", price: 38900, url: "https://link.coupang.com/a/jEmAMoTNaS" }, b43: { n: "모잠 영유아KC인증 뱀부 진드기차단 방수 아기 침대 패드일체형 매트리스커버", why: "방수매트 검색 상위 모잠 KC인증 뱀부 방수 매트리스커버", price: 43900, url: "https://link.coupang.com/a/jEmDanck5k" }, b44: { n: "어텀31 사계절 아기 거즈 블랭킷, 화이트", why: "쿠팡랭킹 1위 아기 블랭킷 — 사계절 거즈 블랭킷", price: 28900, url: "https://link.coupang.com/a/jEmFf8gaMC" }, b45: { n: "누비지오 미피 모달 듀라론 양면 낮잠 패드 + 베개솜 세트, 크림", why: "쿠팡랭킹 1위 낮잠패드 — 모달 듀라론 양면 패드+베개솜 세트", price: 112500, url: "https://link.coupang.com/a/jEmHKibroG" }, b46: { n: "머미쿨쿨 유아용 올인원 거즈 모로반사 좁쌀 이불, 내가그린기린", why: "쿠팡랭킹 1위 모로반사 이불 — 올인원 거즈 좁쌀 이불", price: 68900, url: "https://link.coupang.com/a/jEmKkhZd3k" }, b51: { n: "베베그로우 젖꼭지 2p, M(3~6개월), 1개", why: "젖꼭지 검색 상위 베베그로우 젖꼭지 — 후기 1만 9천 개", price: 10900, url: "https://link.coupang.com/a/jEmNG4uxXM" }, b53: { n: "대용량 분리형 수직 젖병 건조대, 분홍색, 단일 품목", why: "쿠팡랭킹 1위 젖병 건조대 — 대용량 분리형 수직 건조대", price: 18900, url: "https://link.coupang.com/a/jEmQacG1sW" }, b54: { n: "엘스 엠보스펀지 회전젖병솔3종세트2set(젖병솔2개+젖꼭지솔2개+17cm빨대솔4개), 베이지, 2개", why: "쿠팡랭킹 1위 젖병솔 — 젖병솔·젖꼭지솔·빨대솔 3종 2세트", price: 8900, url: "https://link.coupang.com/a/jEmSF5JFh6" }, b55: { n: "아토앤오투 젖병&주방세제 무향, 480g, 1개", why: "쿠팡랭킹 1위 젖병 세정제 — 무향·후기 4,800여 개", price: 8900, url: "https://link.coupang.com/a/jEmUZ119YO" }, b56: { n: "하이비 5단 유아용 칸칸 분유케이스, 샌드, 1개", why: "분유케이스 검색 상위 하이비 5단 칸칸 분유케이스 — 15,600원", price: 15600, url: "https://link.coupang.com/a/jEmXXhp06m" }, b59: { n: "필립스아벤트 울트라 에어 야광 노리개 젖꼭지 2종 세트, 6~18개월, 별 + 드림, 1세트", why: "쿠팡랭킹 1위 쪽쪽이 — 후기 1만 2천 개 필립스아벤트 야광 2종 세트", price: 13200, url: "https://link.coupang.com/a/jEm1TlIusu" }, b60: { n: "보아르 아가맘마 쪽쪽이 살균기 VST-008BE, 베이지", why: "쿠팡랭킹 1위 쪽쪽이 살균기 — 후기 840여 개 보아르 아가맘마", price: 32900, url: "https://link.coupang.com/a/jEm36GLvbw" }, b61: { n: "심통 실리콘 국민 손목 아기 큐피드 치발기 보관케이스포함, 베이비블루, 1개", why: "쿠팡랭킹 1위 치발기 — 국민 손목 치발기, 보관케이스 포함", price: 13380, url: "https://link.coupang.com/a/jEm56EkweG" }, b62: { n: "알프레미오 유아 수유시트 VER.2, 아이보리, 메쉬", why: "쿠팡랭킹 1위 수유시트 — 후기 8,900여 개 알프레미오 VER.2", price: 30890, url: "https://link.coupang.com/a/jEm8t0Y01k" }, b63: { n: "말랑하니 뒤집으면 꺼지는 국민 수유등, 우드 + 주광색", why: "쿠팡랭킹 1위 수유등 — 후기 6,800여 개 국민 수유등", price: 18900, url: "https://link.coupang.com/a/jEna2lg3um" }, b64: { n: "말랑하니 휴대용 신생아 백색소음기 아기 수면교육, 내츄럴우드, 1개", why: "쿠팡랭킹 1위 백색소음기 — 후기 2,400여 개 말랑하니 휴대용", price: 39900, url: "https://link.coupang.com/a/jEndrrrI5c" }, b65: { n: "디디베베 분유 젖병 쉐이커 아기 분유포트 워머 저소음 보온 LED 믹서기, OH-PS01", why: "쿠팡랭킹 1위 분유 쉐이커 — 보온·LED 믹서기 35,900원", price: 35900, url: "https://link.coupang.com/a/jEnf5odkZw" }, b66: { n: "이몽 뜨왈드주이 엄마 턱받이 앞치마, 그레이, 1개입, 1개", why: "쿠팡랭킹 1위 엄마 턱받이 — 수유 앞치마형", price: 37500, url: "https://link.coupang.com/a/jEniB2LTTo" }, b67: { n: "파쿠젠 3중바닥 IH 인덕션 스텐 냄비 젖병 소독냄비 24cm, 스테인레스, 1개", why: "열탕소독 냄비 검색 상위 파쿠젠 IH 스텐 젖병 소독냄비 24cm", price: 17010, url: "https://link.coupang.com/a/jEnk9GXsOW" }, b68: { n: "카이로스 나우 원터치 텀블러, 1개, 500ml, 딥로즈", why: "쿠팡랭킹 1위 보온병 — 원터치 텀블러 500ml", price: 22800, url: "https://link.coupang.com/a/jEnnFhYJtA" }, b70: { n: "오즈맘 유아동용 가제손수건 10p", why: "쿠팡랭킹 1위 거즈손수건 — 후기 1만 개 이상의 가제손수건 10p", price: 6700, url: "https://link.coupang.com/a/jEnp9pSLnw" }, b71: { n: "베이비앙 국내산 순면 엠보손수건 30장~50장", why: "쿠팡랭킹 1위 엠보손수건 — 국내산 순면 30~50장", price: 27900, url: "https://link.coupang.com/a/jEnsPmR45k" }, b72: { n: "버니데이 와이드 무형광 순수순면 천기저귀, 10개", why: "쿠팡랭킹 1위 천기저귀 — 무형광 순수 순면 와이드 10개", price: 32900, url: "https://link.coupang.com/a/jEnu8ZbKjA" }, b73: { n: "라스칼프렌즈 프리미엄 밴드형 기저귀, 54매, 1단계", why: "쿠팡랭킹 1위 기저귀 1단계 — 후기 800여 개 밴드형 54매", price: 20270, url: "https://link.coupang.com/a/jEnxs6mQeG" }, b74: { n: "아이사랑 비접촉 적외선방식 가정용 온도계, 1개, 화이트", why: "체온계 검색 1순위(총 2건) — 비접촉 적외선 체온계 9,900원", price: 9900, url: "https://link.coupang.com/a/jEnzVYqY0G" }, b75: { n: "아이리버 디지털 미니 온습도계 ITH-100, 1개, 화이트", why: "온습도계 검색 상위 아이리버 미니 온습도계 — 후기 1,000여 개", price: 9900, url: "https://link.coupang.com/a/jEnB3jBqxw" }, b77: { n: "네이쳐러브메레 신생아 면봉, 600개입, 2개", why: "신생아 면봉 상위 네이쳐러브메레 600개입 2개 — 후기 7,000여 개", price: 10760, url: "https://link.coupang.com/a/jEnEOGsLuK" }, b78: { n: "메르슈 대용량 무표백 건티슈 70매x20묶음(1 400매), 20개, 70매, 55g", why: "쿠팡랭킹 1위 건티슈 — 무표백 1400매 대용량", price: 63900, url: "https://link.coupang.com/a/jEnG6EaANg" }, b80: { n: "폴리백닷컴 PE 지퍼백 30종 미니 소형 대형 중형, 1개입, 1000개", why: "쿠팡랭킹 1위 지퍼백 — 후기 1,300여 개 PE 지퍼백 30종", price: 17900, url: "https://link.coupang.com/a/jEnJHygNuC" }, b81: { n: "랩신 V3 항균 스프레이 살균제, 410ml, 2개", why: "쿠팡랭킹 1위 소독 스프레이 — 후기 3만 2천 개 랩신 V3 2개", price: 12330, url: "https://link.coupang.com/a/jEnLYintT2" }, b82: { n: "이디와입스 플러스 캡형, 10개, 100개입, 50g", why: "쿠팡랭킹 1위 소독티슈 — 캡형 100매 10개", price: 65850, url: "https://link.coupang.com/a/jEnOoQANdA" }, b83: { n: "엘페코 살균탈취 냄새차단 스마트 자동 센서 휴지통 20L 베이직, 실버, EP2301-20 베이직", why: "쿠팡랭킹 1위 기저귀 쓰레기통 — 살균탈취 냄새차단 자동 센서 20L", price: 84160, url: "https://link.coupang.com/a/jEnQJiKr4S" }, b91: { n: "말랑하니 신생아 헹굼 다용도 욕조, 피스타치오, 1개", why: "쿠팡랭킹 1위 헹굼용 욕조 — 후기 2,400여 개 말랑하니 8,700원", price: 8700, url: "https://link.coupang.com/a/jEnVeiSFR6" }, b92: { n: "[KC인증] 토몽 아기 목욕 의자 유아 논슬립 욕실 미끄럼방지, 화이트, 1개", why: "쿠팡랭킹 1위 아기 목욕 의자 — KC인증 논슬립 9,000원", price: 9000, url: "https://link.coupang.com/a/jEnXvPJcZg" }, b93: { n: "코코탭 아기 신생아 비데 수전 양치수전 워터탭, 옵션3 코코탭×2개 + 필터 1년분, 1개", why: "쿠팡랭킹 1위 아기 수전 — 비데·양치수전 워터탭 2개+필터 1년분", price: 62500, url: "https://link.coupang.com/a/jEnZJVkq2S" }, b94: { n: "리틀클라우드 손편한 아기 비데 + 벽걸이용 걸이, 베이지(비데)", why: "아기 비데 검색 상위 리틀클라우드 아기 비데 — 후기 900여 개·12,900원", price: 12900, url: "https://link.coupang.com/a/jEn1UEx2Ps" }, b95: { n: "아토앤오투 유아용 2세대 옥시젠 세라오 바스 앤 샴푸 버블폼, 300g, 1개", why: "쿠팡랭킹 1위 아기 바디워시 — 아토앤오투 버블폼 300g", price: 24300, url: "https://link.coupang.com/a/jEn4gvi620" }, b96: { n: "동국 벨프리모 히알베리어 아토로션, 200ml, 3개", why: "쿠팡랭킹 1위 아기 로션 — 동국 벨프리모 히알베리어 아토로션 200ml 3개", price: 48600, url: "https://link.coupang.com/a/jEn500Hxro" }, b97: { n: "아토앤오투 2세대 옥시젠 수딩젤, 160g, 1개", why: "쿠팡랭킹 1위 아기 수딩젤 — 후기 5,700여 개 아토앤오투 수딩젤", price: 20000, url: "https://link.coupang.com/a/jEn75fTZng" }, b98: { n: "아토팜 베이비 힙 클렌저, 200ml, 1개", why: "엉덩이 클렌저 검색 상위 아토팜 베이비 힙 클렌저 — 후기 840여 개·12,000원", price: 12000, url: "https://link.coupang.com/a/jEn95begbA" }, b99: { n: "말랑하니 디지털 아기오리 탕온계, 옐로우", why: "쿠팡랭킹 1위 탕온계 — 후기 1,000여 개 말랑하니 아기오리 탕온계", price: 14310, url: "https://link.coupang.com/a/jEob6k8qC4" }, b100: { n: "오가본 아기 베이비 유기농 바디오일 마사지 오일, 110ml, 2개", why: "쿠팡랭킹 1위 아기 오일 — 유기농 바디오일 110ml 2개", price: 40620, url: "https://link.coupang.com/a/jEod6pBE5I" }, b101: { n: "도담도담오가닉 무형광 아기 목욕 손타올 3개, 1개, 3개입, 베이지", why: "쿠팡랭킹 1위 아기 목욕타올 — 무형광 오가닉 손타올 3개입", price: 19800, url: "https://link.coupang.com/a/jEogibcpUG" }, b111: { n: "화인 tnc 고농축 섬유유연제 웨이브 무향 10L 정전기방지 광택 고급 섬유유연 마무리, 1개", why: "쿠팡랭킹 1위 무향 섬유유연제 — 고농축 무향 10L", price: 21020, url: "https://link.coupang.com/a/jEoixukHf2" }, b112: { n: "도크민 이중필터 세탁망 6종 세트 무형광 아기빨래, 6개, 웜베이지", why: "쿠팡랭킹 1위 아기 세탁망 — 도크민 무형광 이중필터 6종 세트", price: 43000, url: "https://link.coupang.com/a/jEokslezCe" }, b113: { n: "DYC비누 찌든 때도 말끔하게 세척 세탁 빨래비누 200g 20개", why: "쿠팡랭킹 1위 세탁비누 — 200g 20개 12,500원", price: 12500, url: "https://link.coupang.com/a/jEomrWkawC" }, b114: { n: "비스토어 가정용 소나무 빨래판, 1개", why: "쿠팡랭킹 1위 빨래판 — 가정용 소나무 빨래판 10,680원", price: 10680, url: "https://link.coupang.com/a/jEooweOwdU" }, b115: { n: "홈스타 핑크파워 욕실 찌든때 클리너, 750ml, 2개", why: "쿠팡랭킹 1위 욕실 세정제 — 후기 2만 5천여 개 홈스타 핑크파워 2개", price: 10700, url: "https://link.coupang.com/a/jEoqDf62Ee" }, b116: { n: "핫버튼 기저귀 갈이대 교환대 접이식 귀저기갈이대, 단품, 1개", why: "쿠팡랭킹 1위 기저귀 갈이대 — 접이식 교환대 40,830원", price: 40830, url: "https://link.coupang.com/a/jEosvb17OC" }, b117: { n: "키들 아기 옷장 서랍장 행거, 화이트", why: "쿠팡랭킹 1위 베이비장 — 키들 아기 옷장·서랍장·행거 147,900원", price: 147900, url: "https://link.coupang.com/a/jEouCiWPlY" }, b118: { n: "코멕스 네오박스 리빙박스 정리수납함, 반투명(190), 4개", why: "쿠팡랭킹 1위 수납함 — 후기 2만 6천여 개 코멕스 네오박스 4개", price: 48780, url: "https://link.coupang.com/a/jEowtCcYwu" }, b119: { n: "이동식 틈새 트롤리, 화이트, 3단", why: "트롤리 검색 상위 이동식 틈새 트롤리 3단 — 후기 1,200여 개·5,870원", price: 5870, url: "https://link.coupang.com/a/jEoys9xZfM" }, b120: { n: "케라타 메쉬형 베이비슬링, 민트그린", why: "쿠팡랭킹 1위 신생아 아기띠 — 후기 1,800여 개 케라타 메쉬 베이비슬링", price: 32500, url: "https://link.coupang.com/a/jEoAzduiGW" }, b123: { n: "하우스오브몽키 이지라이더 초경량 기내반입 여행용 휴대용 유모차, 바닐라 크림", why: "쿠팡랭킹 1위 휴대용 유모차 — 초경량 기내반입 여행용 359,000원", price: 359000, url: "https://link.coupang.com/a/jEoCzh4JCC" }, b124: { n: "코넘 99%살균기능 휴대용 분유포트 국산배터리 탑재, 크림, NEW Pro 2세대", why: "쿠팡랭킹 1위 휴대용 분유포트 — 99% 살균·국산배터리 NEW Pro 2세대", price: 59000, url: "https://link.coupang.com/a/jEoEzeaD9M" }, b125: { n: "랑고 로아미 2단분리 보온보냉 백팩 다용도 쿨러 기저귀 가방, 블랙", why: "쿠팡랭킹 1위 기저귀 가방 — 2단분리 보온보냉 백팩", price: 62800, url: "https://link.coupang.com/a/jEoGIaYilg" }, b126: { n: "돗투돗 코지 밍크 극세사 아기 블랭킷 겨울 담요, 돗람이(아이보리)", why: "아기 담요 상위 돗투돗 코지 밍크 극세사 겨울 담요 — 후기 490여 개·11,900원", price: 11900, url: "https://link.coupang.com/a/jEoIKnjpjo" }, b127: { n: "호호아줌마 사계절 더블 라이너, 슈슈도트 아이보리, 1개", why: "쿠팡랭킹 1위 유모차 시트커버 — 후기 570여 개 사계절 더블 라이너", price: 32800, url: "https://link.coupang.com/a/jEoKrX5Njo" }, b130: { n: "코니스 수아브 아기 모빌(흑백인형포함), 1개, 흑백", why: "쿠팡랭킹 1위 아기 모빌 — 흑백 인형 포함 코니스 수아브", price: 93900, url: "https://link.coupang.com/a/jEoMmjWb1w" }, b131: { n: "보니버스 유아용 아기체육관 7in1 멀티체육관, 1박스, 혼합색상", why: "쿠팡랭킹 1위 아기체육관 — 7in1 멀티체육관 61,040원", price: 61040, url: "https://link.coupang.com/a/jEoOmtcQ0G" }, b132: { n: "베이비아트북 흑백 초점책, 바바북스", why: "쿠팡랭킹 1위 흑백 초점책 — 베이비아트북 8,820원", price: 8820, url: "https://link.coupang.com/a/jEoQfQX8q4" }, b133: { n: "Jollybaby 꼬리책, 정글테일즈, 1개", why: "촉감책 검색 상위 Jollybaby 꼬리책 — 후기 3,800여 개 촉감 헝겊책", price: 8900, url: "https://link.coupang.com/a/jEoR7Z1VfM" }, b134: { n: "요미몬 사운드북 그린 + 오렌지 + 옐로우 전3권 세트, 혼합색상", why: "쿠팡랭킹 1위 사운드북 — 요미몬 3권 세트 49,800원", price: 49800, url: "https://link.coupang.com/a/jEoUc4A46K" }, b135: { n: "키저스 빙글빙글 스핀팝 딸랑이 장난감 3종 세트, 혼합색상, 1개", why: "쿠팡랭킹 1위 딸랑이 — 후기 6,900여 개 스핀팝 딸랑이 3종 세트", price: 8840, url: "https://link.coupang.com/a/jEoV7aFPCS" }, b136: { n: "베베코지 오가닉 애착 인형 촉감 자극 아기 신생아 곰 곰돌이 토끼, 곰 애착인형, 1개, 아이보리", why: "애착인형 검색 상위 베베코지 오가닉 애착인형 — 신생아 촉감 인형", price: 14500, url: "https://link.coupang.com/a/jEoXW78vV7" }, b137: { n: "미마루 아기 원형 러그 곰돌이 자수 유아용 착한 놀이매트 100cm, 아이보리, 1개", why: "쿠팡랭킹 1위 놀이매트 — 원형 러그형 100cm 29,800원", price: 29800, url: "https://link.coupang.com/a/jEoZSYgAIS" }, b138: { n: "에시앙 범보의자 P에디션 + 크라운 2종 풀세트, 바닐라 + 바닐라 + 도트아이보리", why: "쿠팡랭킹 1위 범보의자 — 후기 1,300여 개 에시앙 P에디션 풀세트", price: 169000, url: "https://link.coupang.com/a/jEo10crFaS" }, b140: { n: "폐쇄형 안심 베이비모니터 캠 세트 3.2인치 신생아 베이비 아기 휴대용 홈캠 차량용, 1세트, SM30", why: "쿠팡랭킹 1위 베이비캠 — 폐쇄형 안심 3.2인치 모니터 세트", price: 79000, url: "https://link.coupang.com/a/jEo3XYJUgS" }, b141: { n: "원더파파 높이조절 가능한 발받침 유아용 하이체어, 베이지크림", why: "쿠팡랭킹 1위 하이체어 — 후기 3,000여 개 원더파파 32,200원", price: 32200, url: "https://link.coupang.com/a/jEo5YJUVA4" }, b142: { n: "아띠래빗 까꿍놀이 아기 병풍 + 토끼 거울 세트, 프리미엄 (8장)", why: "쿠팡랭킹 1위 아기 병풍 — 후기 1,400여 개 아띠래빗 8장+거울 세트", price: 37900, url: "https://link.coupang.com/a/jEo7QBYPpA" }, b143: { n: "로바나 페브릭 개월수왕관 50일 100일 아기 셀프촬영 성장기록, 1개, 플로럴", why: "개월수 사진 소품 검색 상위 로바나 개월수왕관 — 셀프촬영 성장기록", price: 33000, url: "https://link.coupang.com/a/jEpabW8zT2" }, b144: { n: "백화점 입점 풀라스 복합식 가습기 7L 대용량 100도 가열 살균 무소음 자동 습도조절 가정용 사무실 대형 통세척 온열 무드등 신생아 아기 가열식 초음파 humidifier, 화이트, FL-HF5000", why: "쿠팡랭킹 1위 가습기 — 100도 가열 살균 7L 복합식", price: 139780, url: "https://link.coupang.com/a/jEpcqaYaJw" }, b145: { n: "샤오미 스마트 공기청정기4 컴팩트 48㎡, AC-M18-SC", why: "쿠팡랭킹 1위 공기청정기 — 샤오미 스마트 공기청정기4 컴팩트 48㎡", price: 117800, url: "https://link.coupang.com/a/jEpeEkzxiC" }, b146: { n: "네이쳐러브메레 베이비가드 안전문 + 미니스패너, 혼합색상", why: "안전게이트 검색 상위 베이비가드 안전문 — 후기 160여 개 31,900원", price: 31900, url: "https://link.coupang.com/a/jEpjv7LKhw" }, };
  var BEST3 = {
    b50: [
      { n: "베베그로우 PPSU 노꼭지 젖병 트윈팩 크림+베이지 160ml 1세트", why: "국내 제조 PPSU·양쪽 에어밸브로 배앓이 걱정 줄인 가성비 트윈팩", price: 25080, url: "https://link.coupang.com/a/jzMVrxccea" },
      { n: "닥터브라운 옵션스 플러스 PPSU 와이드넥 젖병, 혼합색상, 150ml, 2개", why: "배앓이 방지 통기 시스템의 닥터브라운 — PPSU 와이드넥 150ml 2개입", price: 48800, url: "https://link.coupang.com/a/jzP8vCWwkC" },
      { n: "더블하트 모유실감 3세대 PPSU 베이직 트윈팩 160ml + 젖꼭지 2입", why: "돌고 돌아 더블하트 — 7단계 젖꼭지로 월령별 교체가 촘촘한 국민 젖병", price: 42500, url: "https://link.coupang.com/a/jzMUrv2j5o" }
    ],
    b52: [
      { n: "유팡 시그니처2 플러스 젖병 소독기 UP920A, 밀크화이트", why: "UV 젖병소독기 판매 1위 브랜드, 살균·건조 올인원", price: 319660, url: "https://link.coupang.com/a/jzMYzsPgOa" },
      { n: "필립스아벤트 3 in 1 스팀 건조 일체형 젖병소독기 SCF293/00, 화이트", why: "후기 가장 많은 스팀 일체형, 좁은 주방에 딱", price: 126000, url: "https://link.coupang.com/a/jzMZGBzrau" },
      { n: "해님 UV LED 젖병소독기 4세대 플러스 HN-04L, 화이트골드", why: "국내 제조 UV LED, 유팡보다 한 치수 작은 크기", price: 238000, url: "https://link.coupang.com/a/jzM0MfRwM8" }
    ],
    b57: [
      { n: "보르르 출수형 분유포트, B31", why: "분유포트 맘카페 1순위 보르르의 버튼식 출수형", price: 169000, url: "https://link.coupang.com/a/jzM3JNEXn2" },
      { n: "국민 분유포트 브라비 스마트 분유포트기", why: "10ml 단위 온도·수량 조절로 새벽 수유가 간편", price: 95000, url: "https://link.coupang.com/a/jzM4WffX2a" },
      { n: "보아르 아가맘마 통유리 보온 퓨어 분유포트, VPT-006WH", why: "통유리 포트로 세척이 쉽고 가격 부담이 적은 실속형", price: 69000, url: "https://link.coupang.com/a/jzM57nvXjg" }
    ],
    b06: [
      { n: "스펙트라 S2 Pro 전동식 유축기, 혼합색상, 1개", why: "흡입력·조용함으로 완모 후기가 많은 맘맘 랭킹 1위", price: 148000, url: "https://link.coupang.com/a/jzM729n284" },
      { n: "스펙트라 웨어러블 2 전동식 모유착유기, 화이트", why: "손이 자유로운 핸즈프리 2세대, 집안일하며 유축", price: 140600, url: "https://link.coupang.com/a/jzM8YQu2j6" },
      { n: "시밀레 프리티2 에코 휴대용 핸즈프리 전동식 유축기, 화이트", why: "휴대용 핸즈프리 중 후기 많은 가성비 모델", price: 128000, url: "https://link.coupang.com/a/jzM9U6OhC9" }
    ],
    b05: [
      { n: "마더스베이비 유아용 와플 D자형 수유쿠션, 베이지", why: "맘맘 랭킹 1위 국민 수유쿠션, 허리벨트로 밀착 고정", price: 57850, url: "https://link.coupang.com/a/jzNbLzgJqu" },
      { n: "베이비스텔라 양손프리 높은 수유쿠션 (하드쿠션 High), 베이지", why: "높이를 골라 허리 부담을 줄이는 높은형", price: 84900, url: "https://link.coupang.com/a/jzNcFR5E3U" },
      { n: "이몽 EPP 달숨 바른자세 M자형 수유쿠션, 100수 토끼", why: "EPP 입자를 채워 꺼짐이 적은 바른자세 쿠션", price: 73000, url: "https://link.coupang.com/a/jzNdKA1qeq" }
    ],
    b40: [
      { n: "리안 드림콧 아기침대, 퓨어 아이보리", why: "맘맘 랭킹 1위, 높낮이 조절되는 대표 원목 아기침대", price: 258000, url: "https://link.coupang.com/a/jzNfd0vEVU" },
      { n: "벨라 원목 아기침대 + 코코넛 매트리스, 베어프렌즈(범퍼)", why: "매트리스·범퍼까지 세트로, 가격 부담이 적은 원목 침대", price: 142500, url: "https://link.coupang.com/a/jzNf9sRvlA" },
      { n: "헬로디노 아기침대 휴대용 이동식 신생아 접이식 애기 침대, 아이보리", why: "접이식이라 조리원·본가 이동이 편한 휴대용", price: 94900, url: "https://link.coupang.com/a/jzNhcXWXN6" }
    ],
    b30: [
      { n: "스와들미 기적의속싸개 벨크로형 1종", why: "첫 달 모로반사 잡는 대표 속싸개, 벨크로라 감기 쉬움", price: 18900, url: "https://link.coupang.com/a/jzNiRaoAqi" },
      { n: "스와들업 신생아용 뱀부 라이트 속싸개 Stage 1 S", why: "대나무 원단으로 얇고 시원해 태열 있는 아기에게", price: 39800, url: "https://link.coupang.com/a/jzNjSr5Np6" },
      { n: "엘라바 무소음 스트랩 수트", why: "벨크로 소리 없는 무소음 스트랩, 후기 분석 1위", price: 28400, url: "https://link.coupang.com/a/jzNkT1XkJ2" }
    ],
    b42: [
      { n: "쁘리엘르 허밍 순면 유아 누비 방수 패드, 아이보리, 1개", why: "후기 5천 개 넘는 순면 누비 방수패드, 침대·갈이대 겸용", price: 11900, url: "https://link.coupang.com/a/jzNmLzxFSK" },
      { n: "소베맘 기저귀교환대 전용 코튼 리버시블 방수패드, 곰돌이, 1개", why: "기저귀 갈이대에 딱 맞는 사이즈, 후기 분석 1위", price: 13900, url: "https://link.coupang.com/a/jzNnL8AHM4" },
      { n: "아가짱 유아용 논슬립 순면 방수요, 곰돌이, 1개", why: "뒷면 실리콘 논슬립으로 패드가 말리지 않아요", price: 13900, url: "https://link.coupang.com/a/jzNoNoFtFQ" }
    ],
    b90: [
      { n: "슈너글 아기욕조, 라떼", why: "맘맘 랭킹 1위, 후기 1만 개 육박하는 스테디셀러", price: 40900, url: "https://link.coupang.com/a/jzNqrj5yZE" },
      { n: "오케이베이비 온다베이비 플러스 아기욕조, 크림", why: "받침대 일체형으로 허리 부담을 줄인 국민 욕조", price: 45900, url: "https://link.coupang.com/a/jzNrrSho0i" },
      { n: "프롬유 샤워핸들, 아몬드", why: "샤워기 헤드로 물을 뿌리는 방식, 좁은 사회실에서 편해요", price: 53820, url: "https://link.coupang.com/a/jzNsnJHu2u" }
    ],
    b79: [
      { n: "베베숲 오리진 유아물티슈 캡형, 50g, 100매, 10개", why: "베베숲 대표 라인, 두께·수분감으로 후기가 많은 기본템", price: 12900, url: "https://link.coupang.com/a/jzNAhgmUrk" },
      { n: "Bebeen 120 유아물티슈 캡형, 50g, 120매, 10개", why: "120매 도톰한 캡형, 장당 가격이 저렴한 실속형", price: 12500, url: "https://link.coupang.com/a/jzNBcnQ5cG" },
      { n: "깨끗한지 99% 초순수 저자극 엠보싱 도톰한 아기 물티슈 캡형, 10개, 70매, 75g", why: "초순수·99% 순수성분 강조한 고평량 엠보싱", price: 19550, url: "https://link.coupang.com/a/jzNB73pPgq" }
    ],
    b110: [
      { n: "블랑101 유아 세탁 세제 시그니처, 1L, 1개", why: "맘맘 랭킹 1위 저자극 유아 세탁세제", price: 22470, url: "https://link.coupang.com/a/jzNDRFEwfs" },
      { n: "레드루트 유아 세탁세제 무향 플러스 본품, 1L, 1개", why: "무향 제품 선호 시, 피부 저자극으로 후기 많은 2위", price: 17870, url: "https://link.coupang.com/a/jzNEHfxpEi" },
      { n: "네이쳐러브메레 아기 오리지널 세탁세제 용기형 허브가든향, 1.8L, 1개", why: "후기 1만 개 가까운 가성비 스테디셀러", price: 8080, url: "https://link.coupang.com/a/jzNFyhpxM4" }
    ],
    b14: [
      { n: "클라랑스 바디 파트너 예비맘 크림, 1개, 175ml", why: "맘맘 랭킹 2위 프리미엄, 임신선 예방 목적으로 후기 많은 크림", price: 75650, url: "https://link.coupang.com/a/jzNHlYb4Sa" },
      { n: "일리윤 튼살크림, 330ml, 1개", why: "대용량으로 꾸준히 바르기 좋은 맘맘 3위", price: 26400, url: "https://link.coupang.com/a/jzNIjKf6LQ" },
      { n: "아토팜 매터니티 케어 스트레치 마크 크림, 150ml, 1개", why: "저자극으로 맘카페 언급 많은 가성비 튼살크림", price: 15870, url: "https://link.coupang.com/a/jzNJekA0NU" }
    ],
    b76: [
      { n: "마더케이 영유아 손톱깎이, 민트, 1개", why: "둥근 날끝의 손톱가위·핀셋 세트로 후기 1만 개 가까이 쌓인 스테디셀러", price: 8700, url: "https://link.coupang.com/a/jzNKYv2mqq" },
      { n: "더블하트 유아용 손톱깎기, 흰색, 1개", why: "일자날·보호캡이 있어 손톱이 두꺼워진 뒤에도 쓰기 좋아요", price: 9700, url: "https://link.coupang.com/a/jzNLVnTOzk" },
      { n: "말랑하니 아기 영유아 핀셋 네일케어 손톱깎이 4종세트, 1개, 밀크베이지", why: "가위·깎이·핀셋·파일 4종을 한 번에 담은 실속 세트", price: 9900, url: "https://link.coupang.com/a/jzNMUiHsaa" }
    ],
    b121: [
      { n: "다이치 블리바 360 시즌2 i-SIZE 카시트 ISOFIX + 선바이저 + 베이스 세트, 블랙", why: "맘맘 랭킹 2위, 신생아부터 회전형으로 쓰는 인기 카시트", price: 489000, url: "https://link.coupang.com/a/jzNOHsVFsG" },
      { n: "조이 아이스핀360 메쉬 신생아 카시트 회전형, 블랙", why: "맘맘 랭킹 3위 프리미엄 회전형, 통기성 메쉬 소재", price: 698000, url: "https://link.coupang.com/a/jzNPCYbiFg" },
      { n: "폴레드 올에이지 360 회전확장형 카시트 고정형 + 락킹벨트, 멜로우베이지", why: "후기 5천 개 육박, 돌까지 아우르는 회전확장형", price: 379050, url: "https://link.coupang.com/a/jzNQwyrcSy" }
    ],
    b122: [
      { n: "에어보스 뷰텍 디럭스 유모차, 로얄 네이비", why: "국민 디럭스 유모차, 양대면·신생아 모드로 가성비 좋은 입문", price: 283000, url: "https://link.coupang.com/a/jzNSmpWjsq" },
      { n: "스토케 익스플로리 엑스 디럭스 유모차, 모던 그레이", why: "맘맘 랭킹 3위 프리미엄, 흔들림 없는 승차감", price: 1293290, url: "https://link.coupang.com/a/jzNTfRYfpk" },
      { n: "에그 디럭스 브론즈에디션 유모차, 브론즈 헌터그린", why: "맘맘 랭킹 4위, 디자인과 수납력으로 인기 있는 프리미엄", price: 1851540, url: "https://link.coupang.com/a/jzNUcMR8jA" }
    ],
  };

  var BABY_WARN = [
    { n: "역류방지쿠션", alt: "질식·자세 위험 논란이 있어요. 사용한다면 보호자가 항상 곁에 있어요." },
    { n: "좁쌀이불", alt: "무겁고 질식 위험이 있어요. 가벼운 담요나 수면조끼가 안전해요." },
    { n: "두상·옆잠 베개", alt: "신생아 수면에는 베개를 사용하지 않아요." },
    { n: "플라스틱 젖병", alt: "유리·PPSU 등 소재와 교체 주기를 비교해요." },
    { n: "코 뚫어주는 기계", alt: "식염수 코세척과 흡입기로 대체해요." },
    { n: "보행기", alt: "걸음마기 발달·안전 우려가 있어요. 사용 시기를 소아과와 상의해요." }
  ];

  /* ---------------------------------------------------------
     6. 혜택 데이터 (data/events.json을 못 읽을 때의 미리보기)
     --------------------------------------------------------- */
  var FALLBACK_EVENTS = {
  "updatedAt": "2026-12-17",
  "disclaimer": "회차·기간·대상은 브랜드 사정에 따라 바뀔 수 있어요. 신청 전에 공식 페이지에서 꼭 확인해 주세요.",
  "events": [
    {
      "id": "bebesup-heartbox",
      "type": "welcome",
      "brand": "베베숲",
      "title": "마음박스 53회차",
      "summary": "물티슈·스킨케어·세제 등 육아용품 패키지를 추첨으로 100명에게 무료로 선물해요.",
      "benefit": "육아용품 패키지 (협업 브랜드 제품 포함)",
      "target": "출산 예정일 5개월 전 ~ 출산 후 6개월",
      "period": "2026.12.01 ~ 12.20",
      "start": "2026-12-01",
      "end": "2026-12-20",
      "link": "https://www.bebesup.co.kr/proc/heartbox",
      "how": "베베숲 공식 홈페이지에서 신청",
      "note": "매월 1일~20일 접수예요. 다음 회차는 1월 1일 시작 예정이에요.",
      "tags": [
        "추첨 100명",
        "매월 1~20일"
      ]
    },
    {
      "id": "motherk-firstbox",
      "type": "welcome",
      "brand": "마더케이",
      "title": "처음박스",
      "summary": "젖병·젖꼭지·수유패드·쪽쪽이 등 마더케이 인기 제품을 담은 임신축하박스를 매월 50명에게 보내요.",
      "benefit": "마더케이 본품 중심 박스 (배송비 무료)",
      "target": "임신 확인 ~ 출산 전 마더케이몰 회원",
      "period": "매월 1일 ~ 말일",
      "start": "2026-12-01",
      "end": "2026-12-31",
      "link": "https://www.motherkmall.co.kr/event/detail.html?product_no=983&cate_no=88&display_group=1",
      "how": "마더케이몰 회원가입 후 신청 폼 작성",
      "note": "당첨자는 다음 달 셋째 주 수요일에 공지되고, 목요일에 일괄 배송돼요.",
      "tags": [
        "추첨 50명",
        "매월 반복"
      ]
    },
    {
      "id": "mamsholic-box",
      "type": "welcome",
      "brand": "맘스홀릭베이비",
      "title": "12월 임신축하박스",
      "summary": "28종 육아용품 박스와 유모차·아기체육관 등 스페셜 선물 추첨을 함께 진행해요.",
      "benefit": "육아용품 28종 + 스페셜 선물 추첨 (100명)",
      "target": "임산부 누구나",
      "period": "2026.12.01 ~ 2027.01.03",
      "start": "2026-12-01",
      "end": "2027-01-03",
      "link": "https://cafe.naver.com/imsanbu",
      "how": "맘스홀릭베이비 카페 가입 후 이벤트 게시판에서 응모",
      "note": "산모수첩 또는 임신확인서 사진이 필요해요. 개인정보가 보이는 부분은 가리고 올려 주세요.",
      "tags": [
        "추첨 100명",
        "카페 응모"
      ]
    },
    {
      "id": "rubymoms",
      "type": "tester",
      "brand": "루비락",
      "title": "루비맘스 임산부 축하선물",
      "summary": "탕온계·면봉·노크자석 등 기본 구성에 주차별 선착순 랜덤 선물을 더해 줘요.",
      "benefit": "기본 구성 + 주 1회 선착순 랜덤 선물",
      "target": "출산 예정일 183일 전 ~ 출산 후 6개월",
      "period": "상시 (주 1회 선착순)",
      "always": true,
      "link": "https://www.roobeelac.com",
      "how": "루비락 홈페이지에서 일반 회원가입",
      "note": "1인 1회, 재고가 소진되면 조기에 마감돼요. 카카오 간편가입은 혜택 대상이 아닐 수 있어요.",
      "tags": [
        "선착순",
        "배송비 무료"
      ]
    },
    {
      "id": "huggies-hugbox",
      "type": "tester",
      "brand": "하기스 · 맘큐",
      "title": "허그박스",
      "summary": "기저귀 여러 종류와 젖꼭지·더마크림·산모 라이너를 한 박스에 담아 보내줘요.",
      "benefit": "기저귀 샘플 3종 + 젖꼭지·크림·산모용품",
      "target": "임신 중 ~ 출산 3개월 이내",
      "period": "상시 (조기 마감 가능)",
      "always": true,
      "link": "https://www.momq.co.kr/event/202004180005",
      "how": "맘큐 회원가입 후 산모수첩·출생증명서 사진 등록",
      "note": "배송비 3,500원이 있고, 후기를 쓰면 쇼핑지원금으로 돌려받을 수 있어요. 한 가정 1회.",
      "tags": [
        "배송비 3,500원",
        "한 가정 1회"
      ]
    },
    {
      "id": "aptaclub-welcome",
      "type": "event",
      "brand": "압타클럽",
      "title": "임산부 웰컴 기프트",
      "summary": "임신부와 출산 초기 가정에 네이버페이 등 웰컴 기프트를 한 가지 골라 줘요.",
      "benefit": "네이버페이 5,000원 등 택 1",
      "target": "임신부 ~ 생후 120일",
      "period": "상시",
      "always": true,
      "link": "https://www.aptaclub.co.kr",
      "how": "압타클럽 가입 후 산모수첩 인증",
      "note": "한 가정 1회, 승인에 1~2일 걸려요.",
      "tags": [
        "택 1",
        "한 가정 1회"
      ]
    },
    {
      "id": "sample-groupbuy",
      "type": "groupbuy",
      "brand": "예시 브랜드",
      "title": "주간 공동구매 일정 자리",
      "summary": "브랜드 공동구매·인스타그램 공구 일정이 이 자리에 올라와요. 실제 일정이 확정되면 브랜드·기간·혜택을 채워 넣습니다.",
      "benefit": "공구가·사은품 (일정마다 다름)",
      "target": "임산부·출산 가정",
      "period": "예시 데이터",
      "sample": true,
      "note": "이 카드는 화면 구성을 보여 주기 위한 예시예요. 실제 진행 중인 공구가 아니에요.",
      "tags": [
        "예시",
        "매주 업데이트"
      ]
    }
  ]
};

  /* ---------------------------------------------------------
     7. 저장소
     --------------------------------------------------------- */
  var K = {
    profile: CONFIG.storagePrefix + ".profile",
    tasks: CONFIG.storagePrefix + ".tasks",     /* 예전 주차별 할 일 체크(이전 호환용) */
    checks: CONFIG.storagePrefix + ".checks",   /* 준비물 체크 */
    plan: CONFIG.storagePrefix + ".plan"        /* 1번 탭: 단계별 할 일·정부지원 체크 */
  };

  function readStore(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }
  function writeStore(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------------------------------------------------------
     7-0. 1번 탭 체크 저장 — 예전 키(mamikkom.v1.tasks · checks의 g 항목)에서
          한 번 이어받고, 지금은 mamikkom.v1.plan 하나에 저장합니다.
     --------------------------------------------------------- */
  function planItemById(id) {
    for (var i = 0; i < PLAN_ITEMS.length; i++) if (PLAN_ITEMS[i].id === id) return PLAN_ITEMS[i];
    return null;
  }

  function migrateLegacyPlan(tasksDone, checks) {
    var out = {};
    function addLegacy(id) {
      var targets = LEGACY_PLAN_ALIAS[id] || [id];
      for (var j = 0; j < targets.length; j++) {
        if (planItemById(targets[j])) out[targets[j]] = true;
      }
    }
    Object.keys(tasksDone || {}).forEach(function (id) { if (tasksDone[id]) addLegacy(id); });
    Object.keys(checks || {}).forEach(function (id) { if (checks[id] && /^g/.test(id)) addLegacy(id); });
    return out;
  }

  function loadPlan() {
    var stored = readStore(K.plan, null);
    if (stored && typeof stored === "object") {
      var clean = {};
      Object.keys(stored).forEach(function (id) { if (stored[id] && planItemById(id)) clean[id] = true; });
      return clean;
    }
    var migrated = migrateLegacyPlan(readStore(K.tasks, {}) || {}, readStore(K.checks, {}) || {});
    writeStore(K.plan, migrated);
    return migrated;
  }

  /* ---------------------------------------------------------
     7-1. 주수 링크(URL) — 회원가입 없이 새로고침해도 예정일 유지
     · 주소 쿼리에 due(출산예정일) 또는 lmp(마지막 생리 시작일)를 담습니다.
     · 다른 쿼리·해시는 그대로 두고, 쓰지 않는 값은 비워 두지 않고 뺍니다.
     --------------------------------------------------------- */
  function lmpFromDueMs(dueMs) { return isoOf(dueMs - 280 * DAY); }

  function makeProfileDue(dueISO) {
    var ms = parseDate(dueISO);
    if (ms === null) return null;
    return {
      due: isoOf(ms),
      lmp: lmpFromDueMs(ms),
      mode: "due",
      source: "due",
      savedAt: new Date().toISOString()
    };
  }

  function makeProfileLmp(lmpISO) {
    var ms = parseDate(lmpISO);
    if (ms === null) return null;
    return {
      due: isoOf(ms + 280 * DAY),
      lmp: isoOf(ms),
      mode: "lmp",
      source: "week",
      savedAt: new Date().toISOString()
    };
  }

  function normalizeProfile(p) {
    if (!p || typeof p !== "object") return null;
    var dueMs = parseDate(p.due);
    if (dueMs === null) return null;
    var lmpMs = parseDate(p.lmp);
    var mode = p.mode === "lmp" ? "lmp" : (p.mode === "due" ? "due" : (p.source === "week" ? "lmp" : "due"));
    return {
      due: isoOf(dueMs),
      lmp: lmpMs !== null ? isoOf(lmpMs) : lmpFromDueMs(dueMs),
      mode: mode,
      source: p.source || (mode === "lmp" ? "week" : "due"),
      savedAt: p.savedAt || null
    };
  }

  function profileFromSearch(search) {
    if (typeof URLSearchParams === "undefined") return null;
    var sp = new URLSearchParams(search || "");
    var mode = String(sp.get("mode") || "").toLowerCase();
    var dueMs = parseDate(sp.get("due"));
    var lmpMs = parseDate(sp.get("lmp"));
    if (mode === "lmp" && lmpMs !== null) return makeProfileLmp(isoOf(lmpMs));
    if (dueMs !== null) return makeProfileDue(isoOf(dueMs));
    if (lmpMs !== null) return makeProfileLmp(isoOf(lmpMs));
    return null;
  }

  function searchWithProfile(search, profile) {
    if (typeof URLSearchParams === "undefined") return search || "";
    var sp = new URLSearchParams(search || "");
    sp.delete("due");
    sp.delete("lmp");
    sp.delete("mode");
    var p = normalizeProfile(profile);
    if (p) {
      if (p.mode === "lmp") sp.set("lmp", p.lmp);
      else sp.set("due", p.due);
    }
    var qs = sp.toString();
    return qs ? "?" + qs : "";
  }

  function syncProfileToUrl(profile) {
    try {
      if (!window.history || typeof window.history.replaceState !== "function") return;
      var loc = window.location || {};
      var next = (loc.pathname || "/") + searchWithProfile(loc.search || "", profile) + (loc.hash || "");
      window.history.replaceState(null, "", next);
    } catch (e) { /* file:// 등 */ }
  }

  function shareUrlForProfile(profile) {
    var href = String((window.location && window.location.href) || "");
    var base = href.split("#")[0].split("?")[0];
    return base + searchWithProfile("", profile);
  }

  /* ---------------------------------------------------------
     8. 날짜 도우미
     --------------------------------------------------------- */
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  function todayUTC() {
    var d = new Date();
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  }

  function parseDate(value) {
    if (!value) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value).trim());
    if (!m) return null;
    var y = +m[1], mo = +m[2], da = +m[3];
    if (mo < 1 || mo > 12 || da < 1 || da > 31) return null;
    var ms = Date.UTC(y, mo - 1, da);
    var d = new Date(ms);
    if (d.getUTCFullYear() !== y || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== da) return null;
    return ms;
  }

  function isoOf(ms) {
    var d = new Date(ms);
    return d.getUTCFullYear() + "-" + pad2(d.getUTCMonth() + 1) + "-" + pad2(d.getUTCDate());
  }

  function fmtKo(ms, weekday) {
    var d = new Date(ms);
    var s = d.getUTCFullYear() + ". " + (d.getUTCMonth() + 1) + ". " + d.getUTCDate() + ".";
    if (weekday) s += "(" + WD[d.getUTCDay()] + ")";
    return s;
  }

  function fmtMD(ms) {
    var d = new Date(ms);
    return (d.getUTCMonth() + 1) + ". " + d.getUTCDate() + ".";
  }

  function fmtRange(start, end) {
    return fmtMD(start) + " ~ " + fmtMD(end);
  }

  /* 기한 표기용 짧은 날짜 — “~1.13까지” */
  function fmtMDShort(ms) {
    var d = new Date(ms);
    return (d.getUTCMonth() + 1) + "." + d.getUTCDate();
  }

  /* ---------------------------------------------------------
     9. 핵심 계산 (순수 함수)
     --------------------------------------------------------- */
  function gestation(dueISO, todayMs) {
    var due = parseDate(dueISO);
    if (due === null) return null;
    var t = (todayMs == null) ? todayUTC() : todayMs;
    var dday = Math.round((due - t) / DAY);
    var days = 280 - dday;
    var state = "pregnant";
    if (days < 0) state = "pre";
    else if (days > 294) state = "post";
    var week = Math.floor(days / 7);
    var day = days - week * 7;
    return {
      ok: true,
      due: due,
      dueISO: isoOf(due),
      today: t,
      dday: dday,
      days: days,
      week: week,
      day: day,
      state: state
    };
  }

  function ddayLabel(dday) {
    if (dday === 0) return "D-day";
    return dday > 0 ? "D-" + dday : "D+" + (-dday);
  }

  /* 한국 산부인과 표준 임신 개월: 1~4주 1개월, 5~8주 2개월 … 37주~ 10개월(0주는 1개월) */
  function monthOfWeek(week) {
    var w = Number(week) || 0;
    return Math.max(1, Math.min(10, Math.floor((w - 1) / 4) + 1));
  }
  function monthWord(week) { return monthOfWeek(week) + "개월차"; }
  /* 주수 뒤에 붙는 ' · N개월차' (임신 중에만, 임신 전·출산 후는 빈 문자열) */
  function monthSuffix(g) {
    if (!g || !g.ok || g.state === "pre" || g.state === "post") return "";
    return " · " + monthWord(g.week);
  }

  function weekData(week) {
    if (week < 4) return WEEK_DATA[4];
    if (week > 41) return WEEK_DATA[41];
    return WEEK_DATA[week] || WEEK_DATA[40];
  }

  /* --- 히어로 아기 크기: 길이 파싱 · 생활 사물 비교 · SVG 렌더 --- */
  function parseLenCm(lenText) {
    var cleaned = String(lenText == null ? "" : lenText).replace(/약/g, "").replace(/cm/g, "").replace(/\s/g, "");
    var nums = cleaned.match(/\d+(?:\.\d+)?/g);
    if (!nums || !nums.length) return 0;
    if (nums.length > 1) return (parseFloat(nums[0]) + parseFloat(nums[1])) / 2;
    return parseFloat(nums[0]);
  }

  function oneDecimal(x) {
    return (Math.round(x * 10) / 10).toFixed(1);
  }

  /* 주수 크기(cm) → 한국 생활 사물 비교 pill (아이콘 종류 + 문구) */
  function sizeCompare(cm) {
    cm = Number(cm) || 0;
    if (cm < 3) {
      if (cm < 1.5) return { kind: "grain", text: "쌀알·콩알만 한 크기" };
      return { kind: "berry", text: "블루베리 지름과 비슷해요" };
    }
    if (cm < 7) {
      var buds = cm / 6;
      if (buds >= 0.93 && buds <= 1.07) return { kind: "buds", text: "에어팟 케이스(6cm)와 비슷해요" };
      return { kind: "buds", text: "에어팟 케이스(6cm)의 " + oneDecimal(buds) + "배" };
    }
    if (cm < 10) {
      var card = cm / 8.6;
      if (card >= 0.8 && card <= 1.2) return { kind: "card", text: "신용카드(8.6cm)와 비슷해요" };
      return { kind: "card", text: "신용카드(8.6cm)의 " + oneDecimal(card) + "배" };
    }
    if (cm < 20) {
      return { kind: "card", text: "신용카드(8.6cm)의 " + oneDecimal(cm / 8.6) + "배" };
    }
    if (cm < 32) {
      var bottle = cm / 21;
      if (bottle >= 0.93 && bottle <= 1.07) return { kind: "bottle", text: "500ml 생수병(21cm)과 비슷해요" };
      return { kind: "bottle", text: "500ml 생수병(21cm)의 " + oneDecimal(bottle) + "배" };
    }
    var big = cm / 31;
    if (big >= 0.93 && big <= 1.07) return { kind: "bottle", text: "2L 생수병(31cm)과 비슷해요" };
    return { kind: "bottle", text: "2L 생수병(31cm)의 " + oneDecimal(big) + "배" };
  }

  function withApprox(v) {
    var s = String(v == null ? "" : v);
    if (!s) return "";
    if (s.indexOf("약") === 0 || s.indexOf("미만") >= 0) return s;
    return "약 " + s;
  }

  /* 주수(4~41) → 히어로 아기 크기 표시에 필요한 값 전부 */
  function heroFruit(week) {
    var wd = weekData(week);
    var key = FRUIT_ART_KEY[wd.fruit] || "seed";
    var cm = parseLenCm(wd.len);
    var cmp = sizeCompare(cm);
    var name = FRUIT_DISPLAY_NAME[wd.fruit] || wd.fruit;
    return {
      fruit: wd.fruit,
      key: key,
      title: name + "만큼 컸어요",
      len: withApprox(wd.len),
      wt: withApprox(wd.wt),
      lenCm: cm,
      cmpKind: cmp.kind,
      cmpText: cmp.text
    };
  }

  function fruitSvgHtml(key) {
    var inner = FRUIT_ART[key] || FRUIT_ART.seed;
    return '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' + inner + "</svg>";
  }

  function renderFruit(week) {
    var f = heroFruit(week);
    var art = $("#fruitIcon");
    if (art) art.innerHTML = fruitSvgHtml(f.key);
    var nameEl = $("#fruitName");
    if (nameEl) nameEl.textContent = f.title;
    var lenEl = $("#fruitSize");
    if (lenEl) lenEl.textContent = f.len;
    var wtEl = $("#fruitWeight");
    if (wtEl) wtEl.textContent = f.wt;
    var cmpEl = $("#sizeCompare");
    if (cmpEl) cmpEl.textContent = f.cmpText;
    var icoEl = $("#sizeCompareIcon");
    if (icoEl) icoEl.innerHTML = CMP_ICON[f.cmpKind] || CMP_ICON.card;
    return f;
  }

  function phaseKeyFor(g) {
    if (!g || !g.ok || g.state === "pre") return "prep";
    if (g.state === "post") return "post";
    if (g.week < 14) return "early";
    if (g.week < 28) return "mid";
    return "late";
  }

  function phaseInfo(key) {
    for (var i = 0; i < PHASES.length; i++) if (PHASES[i].key === key) return PHASES[i];
    return PHASES[0];
  }

  function inPlanWeek(item, week) {
    if (item.ongoing) return true;
    return !!(item.w && week >= item.w[0] && week <= item.w[1]);
  }

  function planWindow(item, dueMs) {
    if (!item || !item.w) return null;
    var start = dueMs - (280 - item.w[0] * 7) * DAY;
    var end = dueMs - (280 - (item.w[1] * 7 + 6)) * DAY;
    return { start: start, end: end };
  }

  function planItemsForWeek(week) {
    return PLAN_ITEMS.filter(function (it) { return inPlanWeek(it, week); });
  }

  function planMissedItems(week, done) {
    done = done || {};
    return PLAN_ITEMS.filter(function (it) {
      return !it.ongoing && it.w && it.w[1] < week && !done[it.id];
    }).sort(function (a, b) { return a.w[0] - b.w[0] || a.w[1] - b.w[1]; });
  }

  function planPostItems() {
    return PLAN_ITEMS.filter(function (it) { return it.stage === "출산 후"; });
  }

  function planWeekLabel(item) {
    if (item.ongoing) return "임신 기간 내내";
    if (!item.w) return "출산 후";
    return item.w[0] === item.w[1] ? item.w[0] + "주" : item.w[0] + "~" + item.w[1] + "주";
  }

  function planDeadlineLabel(item, dueMs) {
    var win = planWindow(item, dueMs);
    return win ? "~" + fmtMDShort(win.end) + "까지" : "";
  }

  /* 건강·마음·매주 습관은 ‘기한 있는 일’과 나눠 아래에 모은다 */
  var HABIT_CATS = { "건강": 1, "마음": 1 };
  function isHabitItem(item) {
    return !!(item && (item.ongoing || HABIT_CATS[item.cat]));
  }

  /* 지금 주수에 해당하는 단계 키 */
  function currentStageKey(gest) {
    var g = gest === undefined ? state.gest : gest;
    if (!g || !g.ok || g.state === "pre") return null;
    if (g.state === "post") return "출산 후";
    if (g.week < 14) return "임신 초기";
    if (g.week < 28) return "임신 중기";
    return "임신 후기";
  }
  var STAGE_ID_KEYS = { "임신 초기": "early", "임신 중기": "mid", "임신 후기": "late", "출산 후": "post" };

  function checkStats(items, checks) {
    var done = 0;
    for (var i = 0; i < items.length; i++) if (checks[items[i].id]) done++;
    return { total: items.length, done: done, pct: items.length ? Math.round(done / items.length * 100) : 0 };
  }

  function eventStatus(ev, todayMs) {
    var t = (todayMs == null) ? todayUTC() : todayMs;
    if (ev.sample) return { key: "sample", label: "예시", tone: "ended", days: null };
    if (ev.always) return { key: "always", label: "상시", tone: "always", days: null };
    var start = parseDate(ev.start);
    var end = parseDate(ev.end);
    if (start !== null && t < start) {
      var ds = Math.round((start - t) / DAY);
      return { key: "upcoming", label: "D-" + ds + " 시작", tone: "upcoming", days: ds };
    }
    if (end !== null) {
      var d = Math.round((end - t) / DAY);
      if (d < 0) return { key: "ended", label: "종료", tone: "ended", days: d };
      if (d === 0) return { key: "soon", label: "오늘 마감", tone: "soon", days: 0 };
      if (d <= 7) return { key: "soon", label: "D-" + d, tone: "soon", days: d };
      return { key: "open", label: "D-" + d, tone: "open", days: d };
    }
    return { key: "open", label: "진행 중", tone: "open", days: null };
  }

  function isEventOpen(st) {
    return st.key === "open" || st.key === "soon" || st.key === "always";
  }

  /* ---------------------------------------------------------
     10. 상태와 DOM
     --------------------------------------------------------- */
  var state = {
    profile: null,
    gest: null,
    planDone: {},
    weekView: "now",
    planCat: "all",
    planQuery: "",
    planUndone: false,
    planOpen: {},
    missedOpen: false,
    checks: {},
    chkCat: "all",
    chkQuery: "",
    chkUndone: false,
    chkTier: "maximal",
    bestOpen: {}, top1Open: {},
    evType: "all",
    evOnlyOpen: false,
    events: null,
    eventsFallback: false,
    eventsUpdatedAt: "",
    tab: "week",
    warnOpen: false,
    today: null
  };

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function safeUrl(u) {
    var s = String(u == null ? "" : u).trim();
    return /^https?:\/\//i.test(s) ? s : "";
  }

  var toastTimer = null;
  var toastAction = null;
  function toast(msg, action) {
    var t = $("#toast");
    if (!t) return;
    clearTimeout(toastTimer);
    toastAction = typeof action === "function" ? action : null;
    if (toastAction) {
      t.innerHTML = '<span>' + esc(msg) + '</span> <button class="toast-act" type="button" id="toastUndo">되돌리기</button>';
      var btn = $("#toastUndo");
      if (btn) {
        btn.addEventListener("click", function () {
          var fn = toastAction;
          toastAction = null;
          clearTimeout(toastTimer);
          t.classList.remove("on");
          if (fn) fn();
        });
      }
    } else {
      t.textContent = msg;
    }
    t.classList.add("on");
    toastTimer = setTimeout(function () {
      t.classList.remove("on");
      toastAction = null;
    }, toastAction ? 5000 : 2400);
  }

  function applyBrand() {
    $$("[data-brand]").forEach(function (n) { n.textContent = CONFIG.brand; });
    $$("[data-brand-en]").forEach(function (n) { n.textContent = CONFIG.brandEn; });
    var mark = $(".brand-mark");
    if (mark) mark.textContent = (CONFIG.brand || CONFIG.brandEn || "M").charAt(0);
    document.title = CONFIG.brand + " (" + CONFIG.brandEn + ") — 예비맘 주차별 케어";
  }

  /* ---------------- 탭 ---------------- */
  var TABS = ["week", "supplements", "checklist", "events"];

  function setTab(name, opts) {
    if (TABS.indexOf(name) < 0) name = "week";
    state.tab = name;
    $$(".panel").forEach(function (p) { p.classList.toggle("on", p.id === "panel-" + name); p.hidden = p.id !== "panel-" + name; });
    $$("[data-tab]").forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("on", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (!opts || !opts.silent) {
      try { history.replaceState(null, "", "#" + name); } catch (e) { /* file:// 등 */ }
      window.scrollTo(0, 0);
    }
    if (name === "checklist") renderChecklist();
    if (name === "events") renderEvents();
  }

  function initTabs() {
    $$("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () { setTab(b.getAttribute("data-tab")); });
    });
    var brand = $(".brand");
    if (brand) brand.addEventListener("click", function (e) { e.preventDefault(); setTab("week"); });
    var hash = (location.hash || "").replace("#", "");
    if (hash === "prep") hash = "checklist";
    setTab(TABS.indexOf(hash) >= 0 ? hash : "week", { silent: true });
  }

  /* ---------------- 프로필 ---------------- */
  function loadProfile() {
    return normalizeProfile(readStore(K.profile, null));
  }

  function loadInitialProfile() {
    var fromUrl = null;
    try { fromUrl = profileFromSearch(window.location.search || ""); } catch (e) { fromUrl = null; }
    if (fromUrl) {
      writeStore(K.profile, fromUrl);
      return fromUrl;
    }
    return loadProfile();
  }

  function openProfile(open) {
    var body = $("#profileBody");
    var toggle = $("#profileToggle");
    if (!body || !toggle) return;
    var willOpen = (open == null) ? body.hidden : !!open;
    body.hidden = !willOpen;
    toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
    toggle.textContent = willOpen ? "닫기" : (state.profile ? "수정" : "설정하기");
    if (willOpen) prefillProfileForm();
  }

  function prefillProfileForm() {
    var due = $("#dueInput");
    if (due) due.value = state.profile ? state.profile.due : "";
    if (state.gest && state.gest.ok) {
      var w = $("#weekInput"), d = $("#dayInput");
      if (w) w.value = Math.max(0, Math.min(42, state.gest.week));
      if (d) d.value = Math.max(0, Math.min(6, state.gest.day));
    } else {
      var w2 = $("#weekInput"), d2 = $("#dayInput");
      if (w2) w2.value = "";
      if (d2) d2.value = "";
    }
  }

  function setProfileMode(mode) {
    var isDue = mode === "due";
    $("#modeDue").classList.toggle("on", isDue);
    $("#modeWeek").classList.toggle("on", !isDue);
    $("#modeDue").setAttribute("aria-selected", isDue ? "true" : "false");
    $("#modeWeek").setAttribute("aria-selected", !isDue ? "true" : "false");
    $("#dueModeBox").hidden = !isDue;
    $("#weekModeBox").hidden = isDue;
    $("#profileError").hidden = true;
  }

  function showProfileError(msg) {
    var e = $("#profileError");
    if (!e) return;
    e.textContent = msg;
    e.hidden = false;
  }

  function saveProfileFromForm(ev) {
    if (ev) ev.preventDefault();
    var dueISO;
    var dueModeOn = !$("#dueModeBox").hidden;
    if (dueModeOn) {
      dueISO = $("#dueInput").value;
      if (!dueISO || parseDate(dueISO) === null) {
        showProfileError("출산 예정일을 선택해 주세요.");
        return;
      }
    } else {
      var w = parseInt($("#weekInput").value, 10);
      var d = parseInt($("#dayInput").value || "0", 10);
      if (isNaN(w) || w < 0 || w > 42) { showProfileError("주수는 0~42 사이로 입력해 주세요."); return; }
      if (isNaN(d) || d < 0 || d > 6) { showProfileError("일수는 0~6 사이로 입력해 주세요."); return; }
      dueISO = isoOf(todayUTC() + (280 - (w * 7 + d)) * DAY);
    }
    var dueMs = parseDate(dueISO);
    var diff = Math.round((dueMs - todayUTC()) / DAY);
    if (diff > 400) {
      showProfileError("예정일이 너무 멀어요. 날짜를 다시 확인해 주세요.");
      return;
    }
    if (diff < -365) {
      showProfileError("예정일이 1년 이상 지났어요. 날짜를 다시 확인해 주세요.");
      return;
    }
    var nextProfile = dueModeOn ? makeProfileDue(dueISO) : makeProfileLmp(isoOf(dueMs - 280 * DAY));
    if (!nextProfile) { showProfileError("출산 예정일을 선택해 주세요."); return; }
    state.profile = nextProfile;
    var stored = writeStore(K.profile, state.profile);
    syncProfileToUrl(state.profile);
    if (!stored) toast("저장 공간을 쓸 수 없어 주소에 예정일을 담았어요");
    else toast("출산 예정일을 저장했어요");
    $("#profileError").hidden = true;
    renderAll();
    openProfile(false);
  }

  function resetProfile() {
    if (!window.confirm("입력한 예정일을 지울까요? 체크리스트와 할 일 체크는 그대로 남아요.")) return;
    try { window.localStorage.removeItem(K.profile); } catch (e) { /* noop */ }
    state.profile = null;
    state.gest = null;
    syncProfileToUrl(null);
    renderAll();
    openProfile(false);
    toast("예정일을 지웠어요");
  }

  function copyTextFallback(text) {
    try {
      var ta = document.createElement("textarea");
      if (!ta || !document.body) return false;
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      if (typeof ta.select === "function") ta.select();
      if (typeof ta.setSelectionRange === "function") ta.setSelectionRange(0, text.length);
      var ok = typeof document.execCommand === "function" && document.execCommand("copy");
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) {
      return false;
    }
  }

  function copyText(text) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return copyTextFallback(text); });
      }
    } catch (e) { /* fallback */ }
    return Promise.resolve(copyTextFallback(text));
  }

  function copyShareLink() {
    if (!state.profile) { toast("먼저 출산 예정일을 입력해 주세요"); return; }
    syncProfileToUrl(state.profile);
    var url = shareUrlForProfile(state.profile);
    copyText(url).then(function (ok) {
      toast(ok ? "주수 링크를 복사했어요 (체크 기록은 각 기기에 저장돼요)" : "복사하지 못했어요. 주소창의 링크를 복사해 주세요");
    });
  }

  function initProfile() {
    $("#profileToggle").addEventListener("click", function () { openProfile(); });
    $("#cancelProfile").addEventListener("click", function () { openProfile(false); });
    $("#resetProfile").addEventListener("click", resetProfile);
    $("#modeDue").addEventListener("click", function () { setProfileMode("due"); });
    $("#modeWeek").addEventListener("click", function () { setProfileMode("week"); });
    $("#profileForm").addEventListener("submit", saveProfileFromForm);
    var copyBtn = $("#copyShareLink");
    if (copyBtn) copyBtn.addEventListener("click", copyShareLink);
    $("#emptySetupBtn").addEventListener("click", function () { openProfile(true); $("#profileCard").scrollIntoView({ behavior: "smooth", block: "start" }); });
    $("#hdrEdit").addEventListener("click", function () {
      setTab("week");
      openProfile(true);
      $("#profileCard").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    setProfileMode("due");
    openProfile(!state.profile);
  }

  /* ---------------- 히어로 ---------------- */
  function renderHeader() {
    var pill = $("#hdrWeek");
    if (!pill) return;
    var g = state.gest;
    if (!state.profile || !g || !g.ok) {
      pill.textContent = "주수 미설정";
    } else if (g.state === "pre") {
      pill.textContent = "임신 준비 중";
    } else if (g.state === "post") {
      pill.textContent = "출산 후 " + (g.days - 280) + "일";
    } else {
      pill.textContent = "임신 " + g.week + "주 " + g.day + "일" + monthSuffix(g);
    }
  }

  function updateProfileSummary() {
    var el = $("#profileSummary");
    var btn = $("#profileToggle");
    var shareBtn = $("#copyShareLink");
    var g = state.gest;
    var hasHero = !!(state.profile && g && g.ok && g.state !== "pre");
    if (shareBtn) shareBtn.hidden = !hasHero;
    if (btn && $("#profileBody") && $("#profileBody").hidden) btn.textContent = (hasHero || state.profile) ? "수정" : "설정하기";
    if (el) {
      el.hidden = hasHero;
      if (!state.profile || !g || !g.ok) el.textContent = "아직 입력하지 않았어요";
      else if (g.state === "pre") el.textContent = fmtKo(g.due, true) + " · 아직 임신 전 일정이에요";
      else el.textContent = fmtKo(g.due, true) + " · " + g.week + "주 " + g.day + "일" + monthSuffix(g);
    }
  }

  function renderHero() {
    var content = $("#weekContent");
    var empty = $("#heroEmpty");
    var card = $("#profileCard");
    var g = state.gest;
    var hasHero = !!(state.profile && g && g.ok && g.state !== "pre");
    var dueEl = $("#dueText");
    var sizeBox = $("#sizeBox");
    var stagePill = $("#heroStage");

    if (card) card.classList.toggle("is-empty", !hasHero);

    if (!hasHero) {
      if (content) content.hidden = true;
      if (sizeBox) sizeBox.hidden = false;
      if (stagePill) { stagePill.textContent = ""; stagePill.hidden = true; }
      if (dueEl) {
        dueEl.textContent = (state.profile && g && g.ok)
          ? "출산 예정일 " + fmtKo(g.due, true)
          : "출산 예정일을 입력해 주세요";
      }
      if (empty) {
        if (state.profile && g && g.ok && g.state === "pre") {
          empty.hidden = false;
          $("#heroEmpty h2").textContent = "아직 임신 전 일정이에요";
          $("#heroEmpty p").textContent = "예정일이 오늘보다 너무 멀어요. 병원에서 받은 예정일을 다시 확인해 주세요.";
          $("#heroEmpty .btn").textContent = "예정일 수정하기";
        } else {
          empty.hidden = true;
        }
      }
      return;
    }

    if (content) content.hidden = false;
    if (empty) empty.hidden = true;

    var isPost = g.state === "post";
    var week = Math.max(4, Math.min(41, g.week));
    var due = g.due;

    if (isPost) {
      $("#heroWeek").textContent = String(g.days - 280);
      $("#heroWeekUnit").textContent = "일";
      $("#heroDay").textContent = "경과";
    } else {
      $("#heroWeek").textContent = String(g.week);
      $("#heroWeekUnit").textContent = "주";
      $("#heroDay").textContent = g.day + "일차";
    }
    var monthEl = $("#heroMonth");
    if (monthEl) {
      var showMonth = g.state === "pregnant";
      monthEl.textContent = showMonth ? "· " + monthWord(g.week) : "";
      monthEl.hidden = !showMonth;
    }
    if (stagePill) {
      var stageKey = isPost ? "" : (currentStageKey(g) || "");
      stagePill.textContent = stageKey;
      stagePill.hidden = isPost || !stageKey;
    }
    $("#heroDday").textContent = ddayLabel(g.dday);

    var pct = Math.max(0, Math.min(100, Math.round(g.days / 280 * 100)));
    var passed = Math.max(0, Math.min(280, g.days));
    $("#heroPct").textContent = pct + "%";
    $("#heroDays").textContent = passed;
    $("#heroBar").style.width = pct + "%";
    $("#heroTrack").setAttribute("aria-valuenow", passed);

    if (sizeBox) sizeBox.hidden = isPost;
    if (!isPost) renderFruit(week);
    if (dueEl) dueEl.textContent = "출산 예정일 " + fmtKo(due, true);
  }

  /* ---------------- 1번 탭: 지금 주수 / 전체 단계별 ---------------- */
  var PLAN_CAT_ORDER = { "검사": 1, "보건소": 2, "정부지원": 3, "건강": 4, "준비": 5, "마음": 6 };
  var WEEK_VIEWS = ["now", "all"];

  function planRowHtml(it, opts) {
    opts = opts || {};
    var done = !!state.planDone[it.id];
    var g = state.gest;
    var isNow = !!(g && g.ok && g.state !== "post" && g.state !== "pre" && inPlanWeek(it, g.week));
    var weekText = planWeekLabel(it);
    var inputId = "plan-" + it.id;
    var link = safeUrl(it.link);
    var tags = '<span class="plan-tag cat">' + (PLAN_CAT_EMOJI[it.cat] || "") + " " + esc(it.cat) + "</span>" +
      '<span class="plan-tag week">' + esc(weekText) + "</span>" +
      (isNow && opts.showNow ? '<span class="plan-tag now">이번 주</span>' : "") +
      (done ? '<span class="plan-tag done-tag">완료</span>' : "");
    var dateRange = "";
    if (g && g.ok && g.state !== "post" && g.state !== "pre" && it.w) {
      var deadline = planDeadlineLabel(it, g.due);
      if (deadline) dateRange = '<p class="plan-date">' + esc(deadline) + "</p>";
    }
    return '<div class="plan-row' + (done ? " done" : "") + '">' +
      '<input class="chk-box" type="checkbox" id="' + inputId + '" data-plan="' + esc(it.id) + '"' + (done ? " checked" : "") + '>' +
      '<div class="plan-body">' +
        '<label class="plan-name" for="' + inputId + '">' + esc(it.n) + '</label>' +
        '<div class="plan-tags">' + tags + '</div>' +
        '<p class="plan-note">' + esc(it.d) + '</p>' +
        dateRange +
        (link ? '<a class="chk-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">' + esc(it.linkLabel || "공식 안내 보기") + ' <span aria-hidden="true">↗</span></a>' : "") +
      '</div>' +
    '</div>';
  }

  function renderNowView() {
    var g = state.gest;
    var stageBadge = $("#nowStage");
    var showStage = !!(state.profile && g && g.ok && g.state === "pregnant");
    if (stageBadge) {
      var stageName = showStage ? (currentStageKey(g) || "") : "";
      stageBadge.textContent = stageName;
      stageBadge.hidden = !stageName;
    }
    if (!state.profile || !g || !g.ok || g.state === "pre") return;
    var box = $("#nowList");
    if (!box) return;
    var isPost = g.state === "post";
    var list, missed;
    if (isPost) {
      list = planPostItems();
      missed = PLAN_ITEMS.filter(function (it) { return !!it.w && !it.ongoing && !state.planDone[it.id]; });
    } else {
      list = planItemsForWeek(g.week);
      missed = planMissedItems(g.week, state.planDone);
    }
    list = list.slice().sort(function (a, b) {
      var ao = isHabitItem(a) ? 1 : 0, bo = isHabitItem(b) ? 1 : 0;
      if (ao !== bo) return ao - bo;
      var ac = PLAN_CAT_ORDER[a.cat] || 9, bc = PLAN_CAT_ORDER[b.cat] || 9;
      if (ac !== bc) return ac - bc;
      if (a.w && b.w && a.w[0] !== b.w[0]) return a.w[0] - b.w[0];
      return 0;
    });

    var titleEl = $("#nowTitle");
    if (titleEl) titleEl.textContent = isPost ? "출산 후 챙길 일" : "이번 주 챙길 일";
    var doneNow = list.filter(function (it) { return state.planDone[it.id]; }).length;
    if ($("#nowCount")) $("#nowCount").textContent = list.length ? (list.length - doneNow) + "개 남음 · " + list.length + "개" : "";
    var note = $("#nowNote");
    if (note) {
      note.textContent = isPost
        ? "출산 후 지금 챙길 일만 모았어요."
        : g.week + "주 " + g.day + "일 차(" + monthWord(g.week) + ")에 해당하는 할 일이에요.";
    }
    var empty = $("#nowEmpty");
    if (!list.length) {
      box.innerHTML = "";
      if (empty) { empty.hidden = false; empty.textContent = "이번 주에 해당하는 항목이 없어요. '전체 단계별'에서 모든 단계를 확인해 보세요."; }
    } else {
      if (empty) empty.hidden = true;
      var dated = list.filter(function (it) { return !isHabitItem(it); });
      var habits = list.filter(function (it) { return isHabitItem(it); });
      if (dated.length && habits.length) {
        box.innerHTML =
          '<p class="plan-subhead">기한 있는 일 <small>' + dated.length + '</small></p>' +
          dated.map(function (it) { return planRowHtml(it, { showNow: true }); }).join("") +
          '<p class="plan-subhead">건강·마음 습관 <small>' + habits.length + '</small></p>' +
          habits.map(function (it) { return planRowHtml(it, { showNow: true }); }).join("");
      } else {
        box.innerHTML = list.map(function (it) { return planRowHtml(it, { showNow: true }); }).join("");
      }
    }

    var mBox = $("#missedBox");
    if (mBox) {
      if (missed.length) {
        mBox.hidden = false;
        $("#missedSummary").textContent = "지난 주수 항목 " + missed.length + "개 · 이미 챙기셨나요?";
        $("#missedList").innerHTML = missed.map(function (it) { return planRowHtml(it); }).join("");
        mBox.open = !!state.missedOpen;
      } else {
        mBox.hidden = true;
        mBox.open = false;
        $("#missedList").innerHTML = "";
      }
    }
    var hint = $("#postHint");
    if (hint) {
      hint.hidden = isPost;
      hint.textContent = "출산 후에는 출생신고 · 첫만남이용권 · 부모급여 · 아동수당이 기다려요. '전체 단계별'에서 미리 볼 수 있어요.";
    }
  }

  function missedItemsForCurrent() {
    var g = state.gest;
    if (!g || !g.ok || g.state === "pre") return [];
    if (g.state === "post") return PLAN_ITEMS.filter(function (it) { return !!it.w && !it.ongoing && !state.planDone[it.id]; });
    return planMissedItems(g.week, state.planDone);
  }

  function completeMissed() {
    var missed = missedItemsForCurrent();
    if (!missed.length) return;
    var ids = missed.map(function (it) { return it.id; });
    ids.forEach(function (id) { state.planDone[id] = true; });
    var stored = writeStore(K.plan, state.planDone);
    state.missedOpen = false;
    renderPlanViews();
    toast("지난 항목 " + ids.length + "개를 완료로 옮겼어요" + (stored ? "" : " (이번 화면에만 적용)"), function () {
      ids.forEach(function (id) { delete state.planDone[id]; });
      writeStore(K.plan, state.planDone);
      state.missedOpen = true;
      renderPlanViews();
      toast("지난 항목 " + ids.length + "개를 되돌렸어요");
    });
  }

  function renderAllView() {
    var box = $("#planList");
    if (!box) return;
    var s = checkStats(PLAN_ITEMS, state.planDone);
    if ($("#planPct")) $("#planPct").textContent = s.pct + "%";
    if ($("#planDone")) $("#planDone").textContent = "완료 " + s.done + " / " + s.total;
    if ($("#planLeft")) $("#planLeft").textContent = "남은 " + (s.total - s.done) + "개";
    if ($("#planBar")) $("#planBar").style.width = s.pct + "%";

    var cats = $("#planCats");
    if (cats) {
      var catsHtml = '<button class="chip' + (state.planCat === "all" ? " on" : "") + '" type="button" data-plan-cat="all">전체 <small style="opacity:.65">' + PLAN_ITEMS.length + "</small></button>";
      PLAN_CATS.forEach(function (c) {
        var n = PLAN_ITEMS.filter(function (it) { return it.cat === c; }).length;
        catsHtml += '<button class="chip' + (state.planCat === c ? " on" : "") + '" type="button" data-plan-cat="' + esc(c) + '">' + (PLAN_CAT_EMOJI[c] || "") + " " + esc(c) + ' <small style="opacity:.65">' + n + "</small></button>";
      });
      cats.innerHTML = catsHtml;
    }

    var q = state.planQuery.trim().toLowerCase();
    var filtered = PLAN_ITEMS.filter(function (it) {
      if (state.planCat !== "all" && it.cat !== state.planCat) return false;
      if (state.planUndone && state.planDone[it.id]) return false;
      if (q && (it.n + " " + it.d + " " + it.cat + " " + planWeekLabel(it)).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    var groups = [];
    PLAN_STAGES.forEach(function (st) {
      var list = filtered.filter(function (it) { return it.stage === st && !it.ongoing; });
      if (list.length) {
        groups.push({
          key: st, title: st, weeks: PLAN_STAGE_WEEKS[st], emoji: PLAN_STAGE_EMOJI[st], list: list,
          total: PLAN_ITEMS.filter(function (it) { return it.stage === st && !it.ongoing; }).length
        });
      }
    });
    var ongoingList = filtered.filter(function (it) { return !!it.ongoing; });
    if (ongoingList.length) {
      groups.push({
        key: "ongoing", title: "임신 기간 내내", weeks: "매주 챙기면 좋은 습관", emoji: "💧", list: ongoingList,
        total: PLAN_ITEMS.filter(function (it) { return !!it.ongoing; }).length
      });
    }

    var filtering = !!(q || state.planCat !== "all" || state.planUndone);
    box.innerHTML = groups.map(function (grp) {
      var allItems = PLAN_ITEMS.filter(function (it) {
        return grp.key === "ongoing" ? !!it.ongoing : (it.stage === grp.key && !it.ongoing);
      });
      var done = allItems.filter(function (it) { return !!state.planDone[it.id]; }).length;
      /* 기본 진입 시 5개 단계 모두 접힘 — 직접 클릭하거나 필터가 걸렸을 때만 펼침 */
      var open = filtering ? true : (Object.prototype.hasOwnProperty.call(state.planOpen, grp.key) ? !!state.planOpen[grp.key] : false);
      var bodyId = "plan-stage-" + (STAGE_ID_KEYS[grp.key] || "ongoing");
      return '<section class="plan-group' + (open ? " open" : "") + '" data-stage="' + esc(grp.key) + '" aria-label="' + esc(grp.title) + '">' +
        '<button class="plan-group-head" type="button" data-stage-toggle="' + esc(grp.key) + '" aria-expanded="' + (open ? "true" : "false") + '" aria-controls="' + bodyId + '">' +
          '<span class="plan-group-emoji" aria-hidden="true">' + grp.emoji + '</span>' +
          '<span class="plan-group-title-wrap"><span class="plan-group-title">' + esc(grp.title) + '</span>' +
          '<span class="plan-group-weeks">' + esc(grp.weeks) + '</span></span>' +
          '<span class="plan-group-meta">완료 ' + done + "/" + grp.total + ' <span class="plan-group-arrow" aria-hidden="true">▾</span></span>' +
        '</button>' +
        '<div class="plan-group-body" id="' + bodyId + '"' + (open ? "" : " hidden") + '>' +
        grp.list.map(function (it) { return planRowHtml(it); }).join("") +
        '</div>' +
      '</section>';
    }).join("");

    if ($("#planEmpty")) $("#planEmpty").hidden = filtered.length > 0;
    if ($("#planCount")) $("#planCount").textContent = filtered.length + "개 표시 · 전체 " + PLAN_ITEMS.length + "개";
  }

  function renderPlanViews() {
    renderNowView();
    renderAllView();
  }

  function setWeekView(view) {
    if (WEEK_VIEWS.indexOf(view) < 0) view = "now";
    state.weekView = view;
    var isNow = view === "now";
    var nowBtn = $("#viewNow"), allBtn = $("#viewAll");
    if (nowBtn) { nowBtn.classList.toggle("on", isNow); nowBtn.setAttribute("aria-selected", isNow ? "true" : "false"); }
    if (allBtn) { allBtn.classList.toggle("on", !isNow); allBtn.setAttribute("aria-selected", !isNow ? "true" : "false"); }
    var nowPanel = $("#weekNowPanel"), allPanel = $("#weekAllPanel");
    if (nowPanel) nowPanel.hidden = !isNow;
    if (allPanel) allPanel.hidden = isNow;
  }

  function togglePlanDone(id, checked) {
    if (checked) state.planDone[id] = true; else delete state.planDone[id];
    if (!writeStore(K.plan, state.planDone)) toast("저장 공간을 쓸 수 없어 이번 화면에만 적용돼요");
    renderPlanViews();
  }

  function initPlanViews() {
    var nowBtn = $("#viewNow"), allBtn = $("#viewAll");
    if (nowBtn) nowBtn.addEventListener("click", function () { setWeekView("now"); });
    if (allBtn) allBtn.addEventListener("click", function () { setWeekView("all"); });
    ["#nowList", "#missedList", "#planList"].forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      el.addEventListener("change", function (e) {
        var cb = e.target.closest("[data-plan]");
        if (!cb) return;
        togglePlanDone(cb.getAttribute("data-plan"), cb.checked);
      });
    });
    var missed = $("#missedBox");
    if (missed) missed.addEventListener("toggle", function () { state.missedOpen = missed.open; });
    var missedComplete = $("#missedComplete");
    if (missedComplete) missedComplete.addEventListener("click", completeMissed);
    var planList = $("#planList");
    if (planList) planList.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-stage-toggle]") : null;
      if (!btn) return;
      var key = btn.getAttribute("data-stage-toggle");
      var currentlyOpen = btn.getAttribute("aria-expanded") === "true";
      state.planOpen[key] = !currentlyOpen;
      renderAllView();
    });
    var cats = $("#planCats");
    if (cats) cats.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-plan-cat]");
      if (!btn) return;
      state.planCat = btn.getAttribute("data-plan-cat");
      renderAllView();
    });
    var search = $("#planSearch");
    if (search) search.addEventListener("input", function (e) { state.planQuery = e.target.value; renderAllView(); });
    var undone = $("#planUndone");
    if (undone) undone.addEventListener("change", function (e) { state.planUndone = e.target.checked; renderAllView(); });
    setWeekView(state.weekView);
  }

  /* ---------------- 영양제 ---------------- */
  function renderSupplements() {
    var box = $("#suppList");
    if (!box) return;
    var g = state.gest;
    var hasProfile = !!(state.profile && g && g.ok);
    var currentKey = phaseKeyFor(g);
    var current = phaseInfo(currentKey);
    var now = $("#phaseNow");
    if (now) now.textContent = hasProfile ? "현재: " + current.title : "현재: 미설정";

    var note = $("#phaseNote");
    if (note) {
      if (!state.profile) note.textContent = "예정일을 입력하면 지금 시기를 자동으로 표시해요. 아래에서 시기별로 미리 볼 수 있어요.";
      else note.textContent = "지금은 " + current.title + "(" + current.weeks + ")예요. 칩을 누르면 해당 시기로 이동해요.";
    }

    $$("#phaseChips .chip").forEach(function (c) {
      c.classList.toggle("on", hasProfile && c.getAttribute("data-phase") === currentKey);
    });

    box.innerHTML = PHASES.map(function (p) {
      var isCurrent = hasProfile && p.key === currentKey;
      return '<article class="phase' + (isCurrent ? " current" : "") + '" id="phase-' + p.key + '">' +
        '<div class="phase-head">' +
          '<span class="phase-emoji" aria-hidden="true">' + p.emoji + '</span>' +
          '<div><h3 class="phase-title">' + esc(p.title) + '</h3><p class="phase-weeks">' + esc(p.weeks) + '</p></div>' +
          (isCurrent ? '<span class="phase-badge">지금</span>' : "") +
        '</div>' +
        '<p class="phase-note">' + esc(p.intro) + '</p>' +
        p.items.map(function (it) {
          return '<div class="supp-item">' +
            '<div class="supp-top"><span class="supp-name">' + esc(it.n) + '</span>' +
              '<span class="level ' + it.level + '">' + LEVEL_LABEL[it.level] + '</span>' +
              '<span class="supp-amount">' + esc(it.amount) + '</span></div>' +
            '<p class="supp-meta">' + esc(it.meta) + '</p>' +
            '<p class="supp-tip">' + esc(it.tip) + '</p>' +
          '</div>';
        }).join("") +
        '<p class="phase-note" style="margin:10px 0 0">' + esc(p.note) + '</p>' +
      '</article>';
    }).join("");

    var mix = $("#interactionList");
    if (mix) {
      mix.innerHTML = INTERACTIONS.map(function (x) {
        return "<li><strong>" + esc(x.t) + "</strong>" + esc(x.d) + "</li>";
      }).join("");
    }
  }

  function initSupplements() {
    $("#phaseChips").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-phase]");
      if (!btn) return;
      var key = btn.getAttribute("data-phase");
      var target = document.getElementById("phase-" + key);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      $$("#phaseChips .chip").forEach(function (c) { c.classList.toggle("on", c === btn); });
      $$(".phase").forEach(function (p) { p.classList.toggle("focus", p.id === "phase-" + key); });
    });
  }

  /* ---------------- 3번 탭: 출산·신생아 준비물 체크리스트 ---------------- */
  function tierRank(t) { return TIER_ORDER[t] || 3; }
  function tierAllowed(it) { return tierRank(it.tier) <= (TIER_ORDER[state.chkTier] || 3); }
  function tierItems() { return BABY_ITEMS.filter(tierAllowed); }
  function fmtWon(n) {
    var s = String(Math.round(n));
    var out = "";
    for (var i = 0; i < s.length; i++) {
      if (i > 0 && (s.length - i) % 3 === 0) out += ",";
      out += s.charAt(i);
    }
    return out;
  }
  function renderBest3(id, list, open) {
    var rows = list.map(function (p, i) {
      var url = safeUrl(p.url);
      return '<div class="best3-item">' +
        '<span class="best3-rank" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div class="best3-main">' +
          '<strong class="best3-name">' + esc(p.n) + '</strong>' +
          '<span class="best3-why">' + esc(p.why) + '</span>' +
          '<span class="best3-price">참고가 ' + fmtWon(p.price) + '원 <small>(' + esc(BEST3_META.updatedAt) + ' 기준·실제 판매가와 다를 수 있어요)</small></span>' +
        '</div>' +
        (url ? '<a class="best3-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer sponsored">쿠팡 보기 <span aria-hidden="true">↗</span></a>' : "") +
      '</div>';
    }).join("");
    return '<button class="best3-toggle' + (open ? " open" : "") + '" type="button" data-best3="' + esc(id) + '" aria-expanded="' + (open ? "true" : "false") + '" aria-controls="best3-' + esc(id) + '">' + esc(BEST3_META.label) + ' <span class="best3-arrow" aria-hidden="true">▾</span></button>' +
      '<div class="best3-panel" id="best3-' + esc(id) + '"' + (open ? "" : " hidden") + '>' + rows +
      '<p class="best3-note">쿠팡 파트너스 활동의 일환으로 수수료를 받을 수 있는 링크예요. 가격은 ' + esc(BEST3_META.updatedAt) + ' 기준이에요.</p></div>';
  }

  function renderTop1(id, p, open) { var url = safeUrl(p.url); var row = '<div class="top1-item">' + '<div class="top1-main">' + '<strong class="top1-name">' + esc(p.n) + '</strong>' + '<span class="top1-why">' + esc(p.why) + '</span>' + '<span class="top1-price">참고가 ' + fmtWon(p.price) + '원 <small>(' + esc(TOP1_META.updatedAt) + ' 기준·실제 판매가와 다를 수 있어요)</small></span>' + '</div>' + (url ? '<a class="top1-link" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer sponsored">쿠팡 보기 <span aria-hidden="true">↗</span></a>' : "") + '</div>'; return '<button class="top1-toggle' + (open ? " open" : "") + '" type="button" data-top1="' + esc(id) + '" aria-expanded="' + (open ? "true" : "false") + '" aria-controls="top1-' + esc(id) + '">' + esc(TOP1_META.label) + ' <span class="top1-arrow" aria-hidden="true">▾</span></button>' + '<div class="top1-panel" id="top1-' + esc(id) + '"' + (open ? "" : " hidden") + '>' + row + '<p class="top1-note">쿠팡 파트너스 활동의 일환으로 수수료를 받을 수 있는 링크예요. 가격은 ' + esc(TOP1_META.updatedAt) + ' 기준이에요.</p></div>'; }

  function updateChkStats() {
    var items = tierItems();
    var s = checkStats(items, state.checks);
    $("#chkPct").textContent = s.pct + "%";
    $("#chkDone").textContent = "완료 " + s.done + " / " + s.total;
    $("#chkLeft").textContent = "남은 " + (s.total - s.done) + "개";
    $("#chkBar").style.width = s.pct + "%";
  }

  function renderChkFilters() {
    var items = tierItems();
    var html = '<button class="chip' + (state.chkCat === "all" ? " on" : "") + '" type="button" data-cat="all">전체 <small style="opacity:.65">' + items.length + '</small></button>';
    BABY_CATS.forEach(function (cat) {
      var total = items.filter(function (i) { return i.cat === cat; }).length;
      html += '<button class="chip' + (state.chkCat === cat ? " on" : "") + '" type="button" data-cat="' + esc(cat) + '">' + esc(cat) + ' <small style="opacity:.65">' + total + '</small></button>';
    });
    $("#chkCats").innerHTML = html;
  }

  function renderChecklist() {
    if (!$("#chkList")) return;
    var items = BABY_ITEMS;
    var scoped = tierItems();
    updateChkStats();
    renderChkFilters();

    $("#chkSub").textContent = state.chkTier === "maximal" ? ("총 " + BABY_ITEMS.length + "개") : (TIER_LABELS[state.chkTier] + " " + scoped.length + "개 · 전체 " + BABY_ITEMS.length + "개");
    $("#chkSearch").placeholder = "품목으로 찾기 (예: 젖병, 기저귀, 아기띠)";

    var tierBox = $("#chkTiers");
    if (tierBox) {
      var tierList = ["maximal", "standard", "minimal"];
      var tierIcon = { maximal: "✨", standard: "⚖️", minimal: "🪶" };
      tierBox.innerHTML = tierList.map(function (t) {
        var on = state.chkTier === t;
        return '<button class="chip tier-chip' + (on ? " on" : "") + '" type="button" data-tier="' + t + '" aria-pressed="' + (on ? "true" : "false") + '">' + tierIcon[t] + ' ' + esc(TIER_LABELS[t]) + '</button>';
      }).join("");
    }
    if ($("#chkAffil")) $("#chkAffil").textContent = BEST3_META.disclosure;

    var q = state.chkQuery.trim().toLowerCase();
    var filtered = scoped.filter(function (it) {
      if (state.chkCat !== "all" && it.cat !== state.chkCat) return false;
      if (state.chkUndone && state.checks[it.id]) return false;
      if (q && (it.n + " " + it.note).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    var groups = [];
    BABY_CATS.forEach(function (cat) {
      var list = filtered.filter(function (it) { return it.cat === cat; });
      if (list.length) groups.push({ cat: cat, list: list, total: scoped.filter(function (it) { return it.cat === cat; }).length });
    });

    var box = $("#chkList");
    box.innerHTML = groups.map(function (grp) {
      var done = grp.list.filter(function (it) { return state.checks[it.id]; }).length;
      return '<section class="chk-group" data-cat="' + esc(grp.cat) + '" aria-label="' + esc(grp.cat) + '">' +
        '<div class="chk-group-head"><span class="chk-group-emoji" aria-hidden="true">' + BABY_CAT_EMOJI[grp.cat] + '</span>' +
          '<h3 class="chk-group-title">' + esc(grp.cat) + '</h3>' +
          '<span class="chk-group-meta">' + done + " / " + grp.total + '</span></div>' +
        grp.list.map(function (it) {
          var on = !!state.checks[it.id];
          var inputId = "chk-" + it.id;
          var link = safeUrl(it.link);
          var best = BEST3[it.id] ? BEST3[it.id] : null;
          var open = !!(best && state.bestOpen[it.id]);
          var top1 = (!best && TOP1[it.id]) ? TOP1[it.id] : null;
          var open1 = !!(top1 && state.top1Open[it.id]);
          return '<div class="chk-row' + (on ? " done" : "") + '">' +
            '<input class="chk-box" type="checkbox" id="' + inputId + '" data-check="' + esc(it.id) + '"' + (on ? " checked" : "") + '>' +
            '<div class="chk-body">' +
              '<label class="chk-name" for="' + inputId + '">' + esc(it.n) + '</label>' +
              '<p class="chk-note">' + esc(it.note) + '</p>' +
              (link ? '<a class="chk-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">공식 안내 보기 <span aria-hidden="true">↗</span></a>' : "") +
              (best ? renderBest3(it.id, best, open) : (top1 ? renderTop1(it.id, top1, open1) : "")) +
            '</div>' +
          '</div>';
        }).join("") +
      '</section>';
    }).join("");

    $("#chkEmpty").hidden = filtered.length > 0;
    $("#chkCount").textContent = filtered.length + "개 표시 · 전체 " + items.length + "개";
    renderWarnings();
  }

  function renderWarnings() {
    var body = $("#chkWarnBody");
    if (!body) return;
    body.innerHTML = BABY_WARN.map(function (w) {
      return '<div class="warn-item"><strong>' + esc(w.n) + '</strong><span>' + esc(w.alt) + '</span></div>';
    }).join("");
    body.hidden = !state.warnOpen;
    $("#chkWarnBtn").setAttribute("aria-expanded", state.warnOpen ? "true" : "false");
  }

  function initChecklist() {
    $("#chkTiers").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-tier]");
      if (!btn) return;
      state.chkTier = btn.getAttribute("data-tier");
      renderChecklist();
    });
    $("#chkCats").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cat]");
      if (!btn) return;
      state.chkCat = btn.getAttribute("data-cat");
      renderChecklist();
    });
    $("#chkSearch").addEventListener("input", function (e) {
      state.chkQuery = e.target.value;
      renderChecklist();
    });
    $("#chkUndone").addEventListener("change", function (e) {
      state.chkUndone = e.target.checked;
      renderChecklist();
    });
    $("#chkList").addEventListener("change", function (e) {
      var cb = e.target.closest("[data-check]");
      if (!cb) return;
      var id = cb.getAttribute("data-check");
      if (cb.checked) state.checks[id] = true; else delete state.checks[id];
      if (!writeStore(K.checks, state.checks)) toast("저장 공간을 쓸 수 없어 이번 화면에만 적용돼요");
      var row = cb.closest(".chk-row");
      if (row) row.classList.toggle("done", cb.checked);
      updateChkStats();
      var group = cb.closest(".chk-group");
      if (group) {
        var catName = group.getAttribute("data-cat");
        var items = BABY_ITEMS;
        var total = 0, doneCount = 0;
        for (var i = 0; i < items.length; i++) {
          var c = items[i].cat;
          if (c !== catName) continue;
          total++;
          if (state.checks[items[i].id]) doneCount++;
        }
        var meta = $(".chk-group-meta", group);
        if (meta) meta.textContent = doneCount + " / " + total;
      }
      if (state.chkUndone) renderChecklist();
    });
    $("#chkList").addEventListener("click", function (e) {
      var b3 = e.target.closest("[data-best3]");
      if (b3) {
        var bid = b3.getAttribute("data-best3");
        state.bestOpen[bid] = !state.bestOpen[bid];
        renderChecklist();
        return;
      }
      var t1 = e.target.closest("[data-top1]"); if (t1) { var tid = t1.getAttribute("data-top1"); state.top1Open[tid] = !state.top1Open[tid]; renderChecklist(); return; } if (e.target.closest(".best3-panel")) return; if (e.target.closest(".top1-panel")) return;
      if (e.target.closest("a, label, input")) return;
      var row = e.target.closest(".chk-row");
      if (!row) return;
      var cb = row.querySelector("[data-check]");
      if (!cb) return;
      cb.checked = !cb.checked;
      cb.dispatchEvent(new Event("change", { bubbles: true }));
    });
    $("#chkWarnBtn").addEventListener("click", function () {
      state.warnOpen = !state.warnOpen;
      renderWarnings();
    });
  }

  /* ---------------- 이벤트 ---------------- */
  function renderEvents() {
    var box = $("#evList");
    if (!box) return;
    if (!state.events) {
      box.innerHTML = '<p class="empty">소식을 불러오는 중이에요…</p>';
      return;
    }
    var events = state.events;
    var today = state.today || todayUTC();
    var filtered = events.filter(function (ev) {
      if (state.evType !== "all" && ev.type !== state.evType) return false;
      if (state.evOnlyOpen && !isEventOpen(eventStatus(ev, today))) return false;
      return true;
    });

    var weight = { soon: 0, open: 1, always: 2, upcoming: 3, ended: 4, sample: 5 };
    filtered.sort(function (a, b) {
      var sa = eventStatus(a, today), sb = eventStatus(b, today);
      if (weight[sa.key] !== weight[sb.key]) return weight[sa.key] - weight[sb.key];
      var ea = parseDate(a.end) || 9999999999999, eb = parseDate(b.end) || 9999999999999;
      return ea - eb;
    });

    var all = events.filter(function (ev) { return !ev.sample; }).map(function (ev) { return eventStatus(ev, today); });
    var openCount = all.filter(isEventOpen).length;
    var soonCount = all.filter(function (s) { return s.key === "soon"; }).length;
    $("#evOpen").textContent = openCount;
    $("#evSoon").textContent = soonCount;
    $("#evCount").textContent = "총 " + all.length + "건" + (events.length > all.length ? " · 예시 " + (events.length - all.length) + "건" : "");
    var upd = $("#evUpdated");
    var updMs = parseDate(state.eventsUpdatedAt || "");
    upd.textContent = updMs ? "업데이트 " + fmtKo(updMs) : "";

    var notice = $("#evNotice");
    if (state.eventsFallback) {
      notice.hidden = false;
      notice.textContent = "미리보기 목록으로 보여 주고 있어요. 이 화면을 파일로 바로 열면 최신 소식을 읽지 못해요. 웹 주소로 접속하면 최신 목록이 보여요.";
    } else {
      notice.hidden = true;
    }

    var typeLabel = { welcome: "임신축하박스", tester: "무료 체험", event: "이벤트·혜택", groupbuy: "공동구매" };
    box.innerHTML = filtered.map(function (ev) {
      var st = eventStatus(ev, today);
      var cls = "ev-card" + (st.key === "ended" ? " ended" : "") + (ev.sample ? " sample" : "");
      var link = safeUrl(ev.link);
      return '<article class="' + cls + '" data-type="' + esc(ev.type) + '">' +
        '<div class="ev-head">' +
          '<span class="ev-type">' + esc(typeLabel[ev.type] || "소식") + '</span>' +
          (ev.sample ? '<span class="ev-tag">예시</span>' : "") +
          '<span class="ev-status ' + st.key + '">' + esc(st.label) + '</span>' +
        '</div>' +
        '<p class="ev-brand">' + esc(ev.brand || "") + '</p>' +
        '<h3 class="ev-title">' + esc(ev.title) + '</h3>' +
        '<p class="ev-summary">' + esc(ev.summary) + '</p>' +
        '<dl class="ev-meta">' +
          '<div><dt>기간</dt><dd>' + esc(ev.period || "-") + '</dd></div>' +
          '<div><dt>대상</dt><dd>' + esc(ev.target || "-") + '</dd></div>' +
          '<div><dt>혜택</dt><dd>' + esc(ev.benefit || "-") + '</dd></div>' +
          (ev.how ? '<div><dt>신청</dt><dd>' + esc(ev.how) + '</dd></div>' : "") +
        '</dl>' +
        (ev.note ? '<p class="ev-note">' + esc(ev.note) + '</p>' : "") +
        (ev.tags && ev.tags.length ? '<div class="ev-tags">' + ev.tags.map(function (t) { return '<span class="ev-tag">' + esc(t) + '</span>'; }).join("") + '</div>' : "") +
        '<div class="ev-actions">' +
          (link ? '<a class="ev-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">신청 페이지 <span aria-hidden="true">↗</span></a>' : "") +
        '</div>' +
      '</article>';
    }).join("");

    $("#evEmpty").hidden = filtered.length > 0;
    if (!filtered.length) {
      $("#evEmpty").textContent = state.evOnlyOpen ? "지금 신청 가능한 소식이 없어요. '신청 가능한 것만'을 끄면 지난 소식도 볼 수 있어요." : "조건에 맞는 소식이 없어요.";
    }
  }

  function initEventsTab() {
    $("#evFilters").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-type]");
      if (!btn) return;
      state.evType = btn.getAttribute("data-type");
      $$("#evFilters .chip").forEach(function (c) { c.classList.toggle("on", c === btn); });
      renderEvents();
    });
    $("#evOnlyOpen").addEventListener("change", function (e) {
      state.evOnlyOpen = e.target.checked;
      renderEvents();
    });
  }

  function loadEvents() {
    try {
      return fetch("data/events.json", { cache: "no-store" })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function (data) {
          if (!data || !Array.isArray(data.events)) throw new Error("형식 오류");
          return { data: data, fallback: false };
        })
        .catch(function () {
          return { data: FALLBACK_EVENTS, fallback: true };
        });
    } catch (e) {
      return Promise.resolve({ data: FALLBACK_EVENTS, fallback: true });
    }
  }

  function initEvents() {
    loadEvents().then(function (result) {
      var data = result.data;
      state.events = data.events.slice();
      state.eventsUpdatedAt = data.updatedAt || "";
      state.eventsFallback = result.fallback;
      renderEvents();
    });
  }

  /* ---------------- 공통 ---------------- */
  function renderAll() {
    state.today = todayUTC();
    state.gest = state.profile ? gestation(state.profile.due, state.today) : null;
    renderHeader();
    updateProfileSummary();
    renderHero();
    renderPlanViews();
    renderSupplements();
    renderChecklist();
    renderEvents();
  }

  function onScroll() {
    var h = $("#header");
    if (h) h.classList.toggle("stuck", window.scrollY > 4);
  }

  function onStorage(e) {
    if (!e || !e.key) return;
    if (e.key === K.profile) {
      state.profile = loadProfile();
      syncProfileToUrl(state.profile);
    }
    if (e.key === K.plan) state.planDone = loadPlan();
    if (e.key === K.checks) state.checks = readStore(K.checks, {});
    renderAll();
  }

  function boot() {
    applyBrand();
    // 주소(URL)에 담긴 예정일을 먼저 읽고, 없으면 브라우저 저장소에서 읽습니다.
    state.profile = loadInitialProfile();
    if (state.profile) syncProfileToUrl(state.profile);
    state.planDone = loadPlan();
    state.checks = readStore(K.checks, {}) || {};
    state.today = todayUTC();
    state.gest = state.profile ? gestation(state.profile.due, state.today) : null;

    initTabs();
    initProfile();
    initPlanViews();
    initSupplements();
    initChecklist();
    initEventsTab();

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && todayUTC() !== state.today) renderAll();
    });

    $("#footerYear").textContent = String(new Date().getFullYear());
    onScroll();
    renderAll();
    initEvents();

    if (!state.profile) {
      // 첫 방문: 예정일 설정을 열어 둔 채로 안내
      setTimeout(function () { openProfile(true); }, 250);
    }
  }

  /* 테스트/확장용 코어 */
  var Core = {
    CONFIG: CONFIG,
    WEEK_DATA: WEEK_DATA,
    PLAN_ITEMS: PLAN_ITEMS,
    PLAN_STAGES: PLAN_STAGES,
    PLAN_STAGE_EMOJI: PLAN_STAGE_EMOJI,
    PLAN_STAGE_WEEKS: PLAN_STAGE_WEEKS,
    PLAN_CATS: PLAN_CATS,
    PLAN_CAT_EMOJI: PLAN_CAT_EMOJI,
    LEGACY_PLAN_ALIAS: LEGACY_PLAN_ALIAS,
    PHASES: PHASES,
    INTERACTIONS: INTERACTIONS,
    BABY_ITEMS: BABY_ITEMS,
    BABY_CATS: BABY_CATS,
    BABY_WARN: BABY_WARN,
    BEST3: BEST3,
    BEST3_META: BEST3_META, TOP1: TOP1, TOP1_META: TOP1_META,
    TIER_LABELS: TIER_LABELS,
    FALLBACK_EVENTS: FALLBACK_EVENTS,
    gestation: gestation,
    ddayLabel: ddayLabel,
    monthOfWeek: monthOfWeek,
    monthWord: monthWord,
    monthSuffix: monthSuffix,
    weekData: weekData,
    FRUIT_ART: FRUIT_ART,
    FRUIT_ART_KEY: FRUIT_ART_KEY,
    FRUIT_DISPLAY_NAME: FRUIT_DISPLAY_NAME,
    CMP_ICON: CMP_ICON,
    parseLenCm: parseLenCm,
    sizeCompare: sizeCompare,
    heroFruit: heroFruit,
    fruitSvgHtml: fruitSvgHtml,
    phaseKeyFor: phaseKeyFor,
    phaseInfo: phaseInfo,
    planItemById: planItemById,
    inPlanWeek: inPlanWeek,
    planWindow: planWindow,
    planItemsForWeek: planItemsForWeek,
    planMissedItems: planMissedItems,
    planPostItems: planPostItems,
    planWeekLabel: planWeekLabel,
    planDeadlineLabel: planDeadlineLabel,
    isHabitItem: isHabitItem,
    currentStageKey: currentStageKey,
    migrateLegacyPlan: migrateLegacyPlan,
    checkStats: checkStats,
    eventStatus: eventStatus,
    isEventOpen: isEventOpen,
    safeUrl: safeUrl,
    parseDate: parseDate,
    isoOf: isoOf,
    makeProfileDue: makeProfileDue,
    makeProfileLmp: makeProfileLmp,
    normalizeProfile: normalizeProfile,
    profileFromSearch: profileFromSearch,
    searchWithProfile: searchWithProfile,
    shareUrlForProfile: shareUrlForProfile,
    fmtKo: fmtKo,
    fmtRange: fmtRange,
    fmtMDShort: fmtMDShort
  };

  if (typeof window !== "undefined") window.MamiKkomCore = Core;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();
