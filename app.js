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
     2. 주차별 할 일 (w: [시작주, 끝주])
     --------------------------------------------------------- */
  var TASKS = [
    { id: "t01", w: [4, 6],  cat: "건강", n: "임신 확인하고 첫 진료 예약하기", d: "테스트 후 산부인과에서 초음파로 확인해요. 마지막 생리 첫날을 메모해 두면 주수 계산이 정확해져요." },
    { id: "t02", w: [4, 8],  cat: "건강", n: "엽산 복용 시작하기", d: "임신 전 3개월부터 초기까지 하루 400µg이 기본이에요. 이미 먹고 있다면 제품 함량만 확인해요." },
    { id: "t03", w: [4, 8],  cat: "건강", n: "먹는 약·영양제 점검하기", d: "복용 중인 약과 건강기능식품을 병원에 알려 주세요. 임의로 끊기보다 상담이 먼저예요." },
    { id: "t04", w: [6, 9],  cat: "검사", n: "첫 초음파로 심박 확인하기", d: "태낭과 심박을 확인하고 예정일을 다시 계산해요." },
    { id: "t05", w: [7, 10], cat: "행정", n: "임신확인서 발급받기", d: "회사 제출과 각종 지원 신청에 필요해요. 한 번 발급받아 두면 두고두고 써요." },
    { id: "t06", w: [8, 11], cat: "건강", n: "입덧 대비하기", d: "한 번에 많이 먹기보다 조금씩 자주. 냄새가 힘들면 찬 음식이 도움이 돼요." },
    { id: "t07", w: [9, 12], cat: "검사", n: "1차 기형아 선별검사 예약하기", d: "보통 11~13주에 초음파와 혈액검사로 진행해요." },
    { id: "t08", w: [10, 13], cat: "검사", n: "니프티 검사 상담하기", d: "선택 검사예요. 비용과 결과 해석, 추가 검사 필요성을 병원에서 먼저 상담하세요." },
    { id: "t09", w: [10, 14], cat: "행정", n: "보건소 임산부 지원 확인하기", d: "엽산·철분제, 임산부 등록, 지역별 혜택을 확인해요." },
    { id: "t10", w: [11, 14], cat: "마음", n: "임신 사실 공유 시점 정하기", d: "회사·가족에게 언제 알릴지 정해요. 안정기 이후가 편하다면 그때도 괜찮아요." },
    { id: "t11", w: [12, 16], cat: "준비", n: "임부복·편한 속옷 준비하기", d: "배가 나오기 전부터 허리와 골반이 편한 옷이 필요해요." },
    { id: "t12", w: [14, 18], cat: "검사", n: "2차 기형아 검사 받기", d: "보통 15~20주에 해요. 1차 결과와 함께 상담해요." },
    { id: "t13", w: [14, 20], cat: "건강", n: "철분제 시작 상담하기", d: "16주 전후부터 철분 필요량이 늘어요. 공복 또는 식후 1시간이 흡수에 좋아요." },
    { id: "t14", w: [16, 20], cat: "건강", n: "태동 기록 시작하기", d: "18~22주쯤 처음 느껴요. 하루 중 조용한 시간에 움직임을 세어 보세요." },
    { id: "t15", w: [16, 22], cat: "검사", n: "중기 정밀 초음파 예약하기", d: "20~24주에 뇌·심장·척추 등 구조를 자세히 확인해요." },
    { id: "t16", w: [18, 24], cat: "행정", n: "산모·신생아 건강관리 지원 알아보기", d: "출산 예정일 40일 전부터 신청할 수 있어요. 지역 기준과 본인부담을 확인하세요." },
    { id: "t17", w: [20, 24], cat: "마음", n: "성별·이름 후보 정해 보기", d: "알고 싶을 때 확인해요. 이름 후보는 미리 적어 두면 마음이 편해요." },
    { id: "t18", w: [20, 26], cat: "행정", n: "태아보험 검토하기", d: "가입 가능 시기와 보장 공백을 비교해요. 선택 사항이에요." },
    { id: "t19", w: [22, 26], cat: "준비", n: "산후조리원·산후도우미 예약하기", d: "인기 지역은 일찍 마감돼요. 견적과 취소 규정을 함께 확인하세요." },
    { id: "t20", w: [24, 28], cat: "검사", n: "임신성 당뇨 선별검사 받기", d: "24~28주에 해요. 검사 전 금식 여부를 병원에 확인하세요." },
    { id: "t21", w: [24, 28], cat: "검사", n: "빈혈 검사 함께 확인하기", d: "철분제 복용 중이라도 수치를 확인해 용량을 조정해요." },
    { id: "t22", w: [26, 30], cat: "준비", n: "출산가방 큰 품목 정하기", d: "유모차·카시트·아기침대처럼 오래 쓰는 물건부터 정해요." },
    { id: "t23", w: [28, 32], cat: "건강", n: "3분기 몸 상태 점검하기", d: "숨참·골반 통증·다리 저림이 늘어요. 압박스타킹과 수면 자세를 조정해요." },
    { id: "t24", w: [28, 34], cat: "준비", n: "출산·모유수유 교육 듣기", d: "병원·보건소 무료 강좌를 활용하면 실제 준비에 도움이 돼요." },
    { id: "t25", w: [30, 34], cat: "준비", n: "출산가방 싸기", d: "산모·아기 용품을 나눠 지퍼백에 담고, 보호자용 서류를 한곳에 모아요." },
    { id: "t26", w: [32, 36], cat: "준비", n: "신생아 옷·용품 세탁하고 정리하기", d: "출생 계절에 맞춰 옷 두께를 정하고 새 옷은 한 번 세탁해요." },
    { id: "t27", w: [34, 36], cat: "검사", n: "막달 검사 받기", d: "35~37주에 혈액·소변·심전도와 B군 연쇄상구균 검사(병원별)를 진행해요." },
    { id: "t28", w: [34, 37], cat: "건강", n: "분만 방법 상담하기", d: "자연분만·무통분만·제왕절개 가능 여부를 병원과 상의해요." },
    { id: "t29", w: [35, 38], cat: "행정", n: "출산휴가·급여 신청 준비하기", d: "회사 인사팀에 필요한 서류와 일정을 미리 확인해요." },
    { id: "t30", w: [36, 38], cat: "건강", n: "병원에 갈 타이밍 익히기", d: "진통 간격, 양수, 출혈, 태동 감소 시 연락 기준을 보호자와 공유해요." },
    { id: "t31", w: [36, 39], cat: "준비", n: "보호자 연락·이동 계획 세우기", d: "밤에도 바로 갈 수 있게 병원까지 경로와 연락 순서를 정해요." },
    { id: "t32", w: [37, 40], cat: "검사", n: "주 1회 진찰 받기", d: "태아 성장과 양수, 태동을 확인해요." },
    { id: "t33", w: [38, 40], cat: "행정", n: "출생신고·아동수당 준비하기", d: "출생 후 14일 안에 출생신고. 부모급여·아동수당 신청도 함께 알아봐요." },
    { id: "t34", w: [39, 41], cat: "건강", n: "예정일이 지나면 병원 지침 따르기", d: "예정일보다 늦어도 흔해요. 41주 전후 유도분만 상담 일정을 확인하세요." },
    { id: "t35", w: [4, 40],  cat: "건강", n: "물을 갈증 전에 조금씩 마시기", d: "소변 색이 진하면 더 마셔요. 한 번에 많이 마시기보다 나눠서 마셔요.", ongoing: true },
    { id: "t36", w: [4, 40],  cat: "건강", n: "몸이 편한 날은 30분 산책하기", d: "통증·출혈이 있으면 쉬고 병원에 문의해요. 무리하지 않는 게 먼저예요.", ongoing: true }
  ];
  var TASK_ICON = { "검사": "🩺", "건강": "🌿", "행정": "📄", "준비": "🧺", "마음": "💛" };

  /* 주요 검사 일정 */
  var EXAMS = [
    { id: "e1", n: "1차 기형아 선별검사", w: [11, 13], note: "초음파 목덜미투명대 + 혈액검사" },
    { id: "e2", n: "니프티 검사 (선택)", w: [10, 13], note: "산전 기형아 선별검사 상담 후 결정" },
    { id: "e3", n: "2차 기형아 검사", w: [15, 20], note: "혈청 검사 또는 정밀 초음파로 대체" },
    { id: "e4", n: "중기 정밀 초음파", w: [20, 24], note: "뇌·심장·척추·내부 장기 구조 확인" },
    { id: "e5", n: "임신성 당뇨 선별검사", w: [24, 28], note: "포도당 부하 검사, 빈혈 검사 함께" },
    { id: "e6", n: "막달 검사", w: [35, 37], note: "혈액·소변·심전도, B군 연쇄상구균(병원별)" }
  ];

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
      note: "철분제와 칼슘제는 2시간 간격을 두고, 커피·녹차는 철분 복용과 1시간 이상 떨어뜨려요."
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
    { t: "철분 × 커피·녹차·홍차", d: "1시간 이상 간격. 탄닌이 철분 흡수를 방해해요." },
    { t: "철분 × 비타민C", d: "함께 먹으면 흡수에 도움이 돼요. 오렌지주스나 과일과 함께 드세요." },
    { t: "엽산", d: "보충제 기준 상한은 1,000µg이에요. 여러 제품을 함께 먹을 때 중복을 확인하세요." },
    { t: "비타민A", d: "임신 중 레티놀 3,000µg RAE 이상은 피해요. 고함량 레티놀·이소트레티노인은 사용하지 않아요." },
    { t: "비타민D", d: "상한은 100µg(4,000IU)이에요. 지용성이라 과량 섭취를 주의하세요." },
    { t: "오메가3", d: "출혈 경향이 있거나 수술·시술을 앞뒀다면 의료진과 상의하세요." },
    { t: "유산균", d: "제품별 균주가 달라요. 고열·심한 설사가 있을 때는 상담 후 중단하세요." }
  ];

  /* ---------------------------------------------------------
     4. 임신·정부지원 체크리스트
     --------------------------------------------------------- */
  var GOV_STAGES = ["임신 초기", "임신 중기", "임신 후기", "출산 후"];
  var GOV_STAGE_EMOJI = { "임신 초기": "🌱", "임신 중기": "🌿", "임신 후기": "🌳", "출산 후": "🍼" };
  var GOV_ITEMS = [
    { id: "g01", stage: "임신 초기", n: "임신확인서 발급", essential: true, note: "회사 제출, 각종 지원 신청에 필요해요." },
    { id: "g02", stage: "임신 초기", n: "국민행복카드 신청", essential: true, note: "임신·출산 진료비 바우처를 받는 카드예요.", link: "https://www.bokjiro.go.kr" },
    { id: "g03", stage: "임신 초기", n: "임신·출산 진료비 지원 확인", note: "국민행복카드로 병원비를 결제해요. 지원 금액과 사용 기간을 확인하세요." },
    { id: "g04", stage: "임신 초기", n: "보건소 임산부 등록", note: "엽산·철분제, 지역 보건 서비스와 교육 안내를 받아요." },
    { id: "g05", stage: "임신 초기", n: "엽산·철분제 보건소 지원 확인", note: "지역별 수령 시기와 수량이 달라요." },
    { id: "g06", stage: "임신 초기", n: "다자녀·한부모 지원 확인", note: "해당된다면 추가 지원과 감면이 있어요." },
    { id: "g07", stage: "임신 중기", n: "산전 검사 지원 확인", note: "기형아·정밀초음파 등 항목별 지원 여부를 확인해요." },
    { id: "g08", stage: "임신 중기", n: "산후조리원 예약", note: "견적, 취소·환불 규정, 신생아실 운영을 함께 확인하세요." },
    { id: "g09", stage: "임신 중기", n: "태아보험 검토 (선택)", note: "가입 가능 시기와 보장 공백을 비교해요. 선택 사항이에요." },
    { id: "g10", stage: "임신 중기", n: "육아용품 대여·중고 지원 확인", note: "지자체·육아종합지원센터의 대여 사업을 확인해요." },
    { id: "g11", stage: "임신 중기", n: "임산부 배려 제도 확인", note: "지하철 배려석, 주차 배려 등 지역별 제도를 확인해요." },
    { id: "g12", stage: "임신 후기", n: "산모·신생아 건강관리 지원 신청", essential: true, note: "출산 예정일 40일 전부터 신청할 수 있어요. 소득 기준과 본인부담을 확인하세요.", link: "https://www.bokjiro.go.kr" },
    { id: "g13", stage: "임신 후기", n: "출산축하금·출산장려금 확인", note: "지자체마다 금액과 신청 시기가 달라요." },
    { id: "g14", stage: "임신 후기", n: "배우자 출산휴가 확인", note: "회사 규정과 사용 기간을 인사팀에 확인해요." },
    { id: "g15", stage: "임신 후기", n: "출산전후휴가·육아휴직 신청", note: "필요 서류와 급여 신청 일정을 미리 확인해요." },
    { id: "g16", stage: "임신 후기", n: "출산가방 준비", note: "35주 전후로 미리 싸 두면 마음이 편해요." },
    { id: "g17", stage: "출산 후", n: "출생신고", essential: true, note: "출생 후 14일 이내에 신고해요.", link: "https://www.gov.kr" },
    { id: "g18", stage: "출산 후", n: "부모급여·아동수당 신청", note: "출생신고 후 신청해요. 첫 달은 직접 신청해야 할 수 있어요.", link: "https://www.bokjiro.go.kr" },
    { id: "g19", stage: "출산 후", n: "건강보험 자격·피부양자 확인", note: "출산 후 가족 관계와 보험료를 확인해요.", link: "https://www.nhis.or.kr" },
    { id: "g20", stage: "출산 후", n: "신생아 예방접종 일정 확인", note: "B형간염·BCG 등 접종 시기를 소아과에 확인해요." }
  ];

  /* ---------------------------------------------------------
     5. 출산·신생아 준비물 (link 필드에 제휴 링크를 넣을 수 있어요)
     --------------------------------------------------------- */
  var BABY_CATS = ["산모 용품", "의류", "침구", "수유 용품", "위생 용품", "목욕", "세탁·정리", "외출", "장난감·놀이", "기타"];
  var BABY_CAT_EMOJI = { "산모 용품": "🤱", "의류": "👕", "침구": "🛏️", "수유 용품": "🍼", "위생 용품": "🧼", "목욕": "🛁", "세탁·정리": "🧺", "외출": "🚼", "장난감·놀이": "🧸", "기타": "📦" };
  var BABY_ITEMS = [
    /* 산모 용품 */
    { id: "b01", cat: "산모 용품", n: "수유 브라", note: "모유수유 계획이면 준비해요. 분유 수유라면 생략할 수 있어요." },
    { id: "b02", cat: "산모 용품", n: "수유 나시", note: "브라와 나시 중 편한 쪽으로 1~2개." },
    { id: "b03", cat: "산모 용품", n: "수유 패드", essential: true, note: "수유 초기에는 모유수유 여부와 상관없이 필요할 수 있어요." },
    { id: "b04", cat: "산모 용품", n: "유두 보호크림", note: "아기 입에 닿아도 되는 성분인지 확인하세요." },
    { id: "b05", cat: "산모 용품", n: "수유 쿠션", note: "신생아 때는 C자형, 아기가 크면 D자형이 편해요." },
    { id: "b06", cat: "산모 용품", n: "유축기", note: "출산 후 필요할 때 사도 늦지 않아요. 보건소 대여도 확인해 보세요." },
    { id: "b07", cat: "산모 용품", n: "모유 저장팩", note: "유축할 계획이면 준비해요." },
    { id: "b08", cat: "산모 용품", n: "맘스 안심팬티", note: "조리원에서 패드를 제공하는지 먼저 확인하세요." },
    { id: "b09", cat: "산모 용품", n: "산모 패드", essential: true, note: "병원 제공 여부를 확인하고 1팩 정도 준비해요." },
    { id: "b10", cat: "산모 용품", n: "입는 오버나이트", note: "출산 직후 많은 양의 생리혈에 대비해요." },
    { id: "b11", cat: "산모 용품", n: "주름 빨대", essential: true, note: "누워서 물을 마실 때 편해요. 개별 포장이 위생적이에요." },
    { id: "b12", cat: "산모 용품", n: "가슴팩 (쿨링·온열)", note: "젖몸살이 심할 때 완화에 도움이 돼요." },
    { id: "b13", cat: "산모 용품", n: "임산부 바디필로우", note: "옆으로 누울 때 허리와 배를 받쳐 줘요." },
    { id: "b14", cat: "산모 용품", n: "튼살 오일·크림", note: "무향·저자극 제품으로 꾸준히 발라요." },
    { id: "b15", cat: "산모 용품", n: "손목 보호대", note: "손목 통증이 있을 때 진료 후 사용해요." },
    { id: "b16", cat: "산모 용품", n: "임부팬티", note: "배를 덮지 않는 낮은 디자인이 편해요." },
    { id: "b17", cat: "산모 용품", n: "수유 티셔츠", note: "수유 계획에 맞춰 1~2벌." },
    { id: "b18", cat: "산모 용품", n: "디데이 달력", note: "예정일과 검사 일정을 눈에 보이게 적어 두면 좋아요." },

    /* 의류 */
    { id: "b20", cat: "의류", n: "배냇저고리 2벌", note: "병원에서 주는 경우가 많아 많이 필요하지 않아요." },
    { id: "b21", cat: "의류", n: "실내 바디슈트 4~6벌", note: "출생 계절에 맞는 소재로 준비해요." },
    { id: "b22", cat: "의류", n: "손싸개", note: "피부 보호용이에요. 50일 전후로는 벗겨 주세요." },
    { id: "b23", cat: "의류", n: "양말 4켤레", note: "딸꾹질할 때 자주 씌워요." },
    { id: "b24", cat: "의류", n: "신생아 모자", note: "체온 조절과 외출 시 필요해요." },
    { id: "b25", cat: "의류", n: "턱받이", note: "2~3개월 이후부터 본격적으로 사용해요." },
    { id: "b26", cat: "의류", n: "내복", note: "겨울 출생이거나 냉방이 강한 집이라면 준비해요." },
    { id: "b27", cat: "의류", n: "속싸개", note: "목욕타올이나 천 기저귀로 대체할 수 있어요." },
    { id: "b28", cat: "의류", n: "겉싸개", note: "추운 계절 외출 시 필요해요." },
    { id: "b29", cat: "의류", n: "우주복", note: "외출 시 입혀요. 출생 계절에 맞춰 준비해요." },
    { id: "b30", cat: "의류", n: "스와들 파우치", note: "모로반사 대비용이에요. 아기마다 호불호가 갈려요." },

    /* 침구 */
    { id: "b40", cat: "침구", n: "아기침대", essential: true, note: "수면 안전 기준을 확인하고 단단한 매트를 사용해요." },
    { id: "b41", cat: "침구", n: "침대 패드", note: "침대 사이즈에 맞는 것을 골라요." },
    { id: "b42", cat: "침구", n: "방수 패드 2장", note: "기저귀 갈이대와 침대용으로 나눠 준비해요." },
    { id: "b43", cat: "침구", n: "방수 매트", note: "방수 패드 아래에 깔 두툼한 매트." },
    { id: "b44", cat: "침구", n: "블랭킷", note: "외출·에어컨 바람 막기 등 다용도로 써요." },
    { id: "b45", cat: "침구", n: "낮잠 패드", note: "외출할 때 휴대용으로 챙기기 좋아요." },
    { id: "b46", cat: "침구", n: "모로반사 방지 이불 (선택)", note: "스와들 파우치로 대체할 수 있어요. 수면 안전 수칙을 우선해요." },

    /* 수유 용품 */
    { id: "b50", cat: "수유 용품", n: "유리 젖병 2개", note: "브랜드별로 1~2개만 시작하고 아기에게 맞는 것으로 늘려요." },
    { id: "b51", cat: "수유 용품", n: "젖꼭지", note: "젖병과 호환되는 규격인지 확인해요." },
    { id: "b52", cat: "수유 용품", n: "젖병 소독기", note: "열탕·스팀·자외선 방식의 장단점을 비교해요." },
    { id: "b53", cat: "수유 용품", n: "젖병 건조대", note: "부피가 크지 않은 제품이 편해요." },
    { id: "b54", cat: "수유 용품", n: "젖병 솔·집게", note: "스펀지는 주기적으로 교체해요." },
    { id: "b55", cat: "수유 용품", n: "젖병 세제", note: "성분 등급과 잔류 여부를 확인해요." },
    { id: "b56", cat: "수유 용품", n: "분유 포트", note: "외출 시 정량 분유를 담아 가요." },
    { id: "b57", cat: "수유 용품", n: "분유 제조기 (선택)", note: "세척이 번거롭지만 보챌 때 편해요." },
    { id: "b58", cat: "수유 용품", n: "분유", note: "조리원에서 사용하는 브랜드를 확인한 뒤 소량으로 시작해요." },
    { id: "b59", cat: "수유 용품", n: "쪽쪽이", note: "올실리콘 1개로 시작하고 아기가 물면 늘려요." },
    { id: "b60", cat: "수유 용품", n: "휴대용 쪽쪽이 살균기 (선택)", note: "외출 시 위생 관리용이에요." },
    { id: "b61", cat: "수유 용품", n: "치발기", note: "2~3개월부터 줘도 괜찮아요." },
    { id: "b62", cat: "수유 용품", n: "수유 시트", note: "모유수유라면 자세 잡기에 도움이 돼요." },
    { id: "b63", cat: "수유 용품", n: "수유등", note: "밤 수유와 수면 의식에 사용해요." },
    { id: "b64", cat: "수유 용품", n: "백색소음기 (선택)", note: "수면 의식용이에요. 볼륨은 낮게." },
    { id: "b65", cat: "수유 용품", n: "분유 쉐이커", note: "분유 제조기를 쓰지 않는다면 준비해요." },
    { id: "b66", cat: "수유 용품", n: "엄마 턱받이", note: "수유할 때 옷을 보호해요." },
    { id: "b67", cat: "수유 용품", n: "열탕소독용 냄비", note: "스테인리스 재질이 좋아요." },
    { id: "b68", cat: "수유 용품", n: "보온병", note: "외출 시 따뜻한 물을 담아 가요." },

    /* 위생 용품 */
    { id: "b70", cat: "위생 용품", n: "거즈손수건 20장", note: "얼굴과 입 주변처럼 예민한 곳에 사용해요." },
    { id: "b71", cat: "위생 용품", n: "엠보손수건 10장", note: "엉덩이와 몸을 닦을 때 사용해요." },
    { id: "b72", cat: "위생 용품", n: "천 기저귀 5장", note: "목욕타올·속싸개·이불 등 다용도로 써요." },
    { id: "b73", cat: "위생 용품", n: "기저귀 1단계", essential: true, note: "조리원에서 쓰는 사이즈를 확인하고 소량만 준비해요." },
    { id: "b74", cat: "위생 용품", n: "체온계", essential: true, note: "비접촉·귀 체온계의 사용 편의를 비교해요." },
    { id: "b75", cat: "위생 용품", n: "온습도계", note: "거실과 아기방에 하나씩 두면 좋아요." },
    { id: "b76", cat: "위생 용품", n: "신생아 손톱가위", note: "둥근 끝 제품으로 안전하게." },
    { id: "b77", cat: "위생 용품", n: "신생아 면봉", note: "안전면봉·점착면봉을 구분해 사용해요." },
    { id: "b78", cat: "위생 용품", n: "건티슈", note: "따뜻한 물에 적셔 쓰면 워머가 없어도 돼요." },
    { id: "b79", cat: "위생 용품", n: "물티슈", essential: true, note: "성분 등급과 두께를 확인해요." },
    { id: "b80", cat: "위생 용품", n: "지퍼백", note: "의류·소품 보관과 외출용으로 여러 사이즈." },
    { id: "b81", cat: "위생 용품", n: "소독 스프레이", note: "전성분과 사용 대상(장난감·가구)을 확인해요." },
    { id: "b82", cat: "위생 용품", n: "소독 티슈", note: "젖병·쪽쪽이에는 알코올 성분을 쓰지 않아요." },
    { id: "b83", cat: "위생 용품", n: "기저귀 쓰레기통", note: "냄새 차단과 종량제 봉투 호환을 확인해요." },
    { id: "b84", cat: "위생 용품", n: "콧물 흡입기", note: "신생아 때는 면봉·식염수 코세척이 더 쉬울 수 있어요." },

    /* 목욕 */
    { id: "b90", cat: "목욕", n: "아기 욕조", essential: true, note: "미끄럼 방지와 배수 편의를 확인해요." },
    { id: "b91", cat: "목욕", n: "헹굼용 욕조", note: "작은 대야로 대체할 수 있어요." },
    { id: "b92", cat: "목욕", n: "목욕 의자", note: "바닥에서 씻을 때 허리를 보호해요." },
    { id: "b93", cat: "목욕", n: "아기 수전", note: "엉덩이 세척용으로 필터 포함 여부를 확인해요." },
    { id: "b94", cat: "목욕", n: "아기 비데", note: "세면대 두께와 설치 가능 여부를 먼저 확인해요." },
    { id: "b95", cat: "목욕", n: "바디워시·샴푸", note: "저자극·약산성 제품으로." },
    { id: "b96", cat: "목욕", n: "로션·크림", note: "무향·저자극으로 얼굴과 몸에 사용해요." },
    { id: "b97", cat: "목욕", n: "수딩젤", note: "태열·열감이 있을 때 진정용으로." },
    { id: "b98", cat: "목욕", n: "엉덩이 클렌저", note: "잔여물 제거용이에요. 물로 잘 닦이는 제품도 좋아요." },
    { id: "b99", cat: "목욕", n: "탕온계", note: "목욕 물 온도를 맞출 때 유용해요." },
    { id: "b100", cat: "목욕", n: "아기 오일", note: "건조한 계절에 대비해요." },
    { id: "b101", cat: "목욕", n: "목욕타올", note: "천 기저귀로 대체할 수 있어요. 추운 계절엔 두꺼운 것으로." },

    /* 세탁·정리 */
    { id: "b110", cat: "세탁·정리", n: "유아세탁세제", essential: true, note: "성분 등급과 세탁 횟수를 고려해 넉넉히 준비해요." },
    { id: "b111", cat: "세탁·정리", n: "섬유유연제 (무향)", note: "신생아 시기에는 무향 제품을 권장해요." },
    { id: "b112", cat: "세탁·정리", n: "아기세탁망", note: "작은 옷과 양말을 따로 세탁해요." },
    { id: "b113", cat: "세탁·정리", n: "세탁비누", note: "똥·얼룩 애벌빨래용이에요." },
    { id: "b114", cat: "세탁·정리", n: "애벌빨래판", note: "세면대에 고정하는 형태가 편해요." },
    { id: "b115", cat: "세탁·정리", n: "욕조·욕실 세정제", note: "아기 욕조와 비데 청소용이에요." },
    { id: "b116", cat: "세탁·정리", n: "기저귀 갈이대", note: "허리를 보호하고 수납 공간이 있는 제품이 편해요." },
    { id: "b117", cat: "세탁·정리", n: "베이비장", note: "옷장·서랍 구조와 방 크기를 확인해요." },
    { id: "b118", cat: "세탁·정리", n: "수납함", note: "베이비장 치수에 맞춰 사이즈를 정해요." },
    { id: "b119", cat: "세탁·정리", n: "트롤리", note: "기저귀 갈이대 옆 소품 수납에 편해요." },

    /* 외출 */
    { id: "b120", cat: "외출", n: "신생아 아기띠", essential: true, note: "신생아부터 사용 가능한지, 허리 지지대가 있는지 확인해요." },
    { id: "b121", cat: "외출", n: "카시트", essential: true, note: "신생아용 인증과 설치 방식(ISOFIX 등)을 확인해요." },
    { id: "b122", cat: "외출", n: "유모차 (디럭스)", note: "신생아는 안정성 때문에 디럭스를 많이 써요. 사용 기간이 짧아 중고·대여도 좋아요." },
    { id: "b123", cat: "외출", n: "유모차 (휴대용)", note: "6개월 이후 구매해도 늦지 않아요." },
    { id: "b124", cat: "외출", n: "휴대용 분유포트", note: "외출 시 분유 먹일 때 편해요." },
    { id: "b125", cat: "외출", n: "기저귀 가방", note: "수납 칸과 무게를 확인해요." },
    { id: "b126", cat: "외출", n: "아기 담요", note: "계절과 실내외 온도차에 대비해요." },
    { id: "b127", cat: "외출", n: "유모차 시트 커버", note: "출생 계절에 맞춰 준비해요." },

    /* 장난감·놀이 */
    { id: "b130", cat: "장난감·놀이", n: "모빌", note: "시각·청각 자극용이에요. 안전한 고정을 확인해요." },
    { id: "b131", cat: "장난감·놀이", n: "아기체육관", note: "신생아 때 초점 놀이, 이후 잡기 놀이로 써요." },
    { id: "b132", cat: "장난감·놀이", n: "흑백 초점책", note: "신생아 시각 발달에 맞는 대비가 강한 책이에요." },
    { id: "b133", cat: "장난감·놀이", n: "촉감책", note: "입에 닿으므로 세탁 가능한 소재인지 확인해요." },
    { id: "b134", cat: "장난감·놀이", n: "사운드북", note: "소리가 너무 크지 않은 제품으로." },
    { id: "b135", cat: "장난감·놀이", n: "딸랑이", note: "가볍고 잡기 쉬운 것으로 1~2개." },
    { id: "b136", cat: "장난감·놀이", n: "애착인형", note: "세탁이 쉽고 소재 안전성이 확인된 제품으로." },
    { id: "b137", cat: "장난감·놀이", n: "놀이매트", note: "뒤집기 시작할 때 필요해요. 두께와 소재를 확인해요." },
    { id: "b138", cat: "장난감·놀이", n: "범보의자", note: "6개월 이후 허리를 가눌 수 있을 때 사용해요." },

    /* 기타 */
    { id: "b140", cat: "기타", n: "베이비캠", note: "화질과 보안(2단계 인증·암호화)을 함께 비교해요." },
    { id: "b141", cat: "기타", n: "하이체어", note: "이유식 시작 전에 준비해요. 신생아 세트는 선택." },
    { id: "b142", cat: "기타", n: "아기 병풍", note: "수유·수면 공간을 나눌 때 사용해요." },
    { id: "b143", cat: "기타", n: "개월수 사진 소품", note: "매달 같은 구도로 찍으면 성장 기록이 돼요." },
    { id: "b144", cat: "기타", n: "가습기", note: "세척이 쉬운 제품으로. 물때 관리가 중요해요." },
    { id: "b145", cat: "기타", n: "공기청정기", note: "필터 교체 주기와 소음을 확인해요." },
    { id: "b146", cat: "기타", n: "안전게이트", note: "기어다니기 시작할 때 계단·주방 입구에 설치해요." },
    { id: "b147", cat: "기타", n: "이름 후보 메모", note: "가족과 상의해 후보를 적어 두고 출생신고 전에 정해요." }
  ];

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
    tasks: CONFIG.storagePrefix + ".tasks",
    checks: CONFIG.storagePrefix + ".checks"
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

  function weekData(week) {
    if (week < 4) return WEEK_DATA[4];
    if (week > 41) return WEEK_DATA[41];
    return WEEK_DATA[week] || WEEK_DATA[40];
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

  function inTaskWeek(task, week) {
    return week >= task.w[0] && week <= task.w[1];
  }

  function filterTasks(range, week, done) {
    done = done || {};
    var list = [];
    for (var i = 0; i < TASKS.length; i++) {
      var t = TASKS[i];
      if (range === "now") {
        if (inTaskWeek(t, week)) list.push(t);
      } else if (range === "soon") {
        if (t.w[1] >= week && t.w[0] <= week + 4) list.push(t);
      } else if (range === "done") {
        if (done[t.id]) list.push(t);
      } else {
        list.push(t);
      }
    }
    list.sort(function (a, b) {
      var ao = a.ongoing ? 1 : 0, bo = b.ongoing ? 1 : 0;
      if (ao !== bo) return ao - bo;
      if (a.w[0] !== b.w[0]) return a.w[0] - b.w[0];
      return a.w[1] - b.w[1];
    });
    return list;
  }

  function examWindow(exam, dueMs) {
    var start = dueMs - (280 - exam.w[0] * 7) * DAY;
    var end = dueMs - (280 - (exam.w[1] * 7 + 6)) * DAY;
    return { start: start, end: end };
  }

  function examState(exam, week) {
    if (week > exam.w[1]) return "past";
    if (week < exam.w[0]) return "next";
    return "now";
  }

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
    tasksDone: {},
    checks: {},
    taskRange: "now",
    chkView: "gov",
    chkCat: "all",
    chkQuery: "",
    chkUndone: false,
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
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("on"); }, 2400);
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
      toast(ok ? "내 주수 링크를 복사했어요" : "복사하지 못했어요. 주소창의 링크를 복사해 주세요");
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
      pill.textContent = "임신 " + g.week + "주 " + g.day + "일";
    }
  }

  function updateProfileSummary() {
    var el = $("#profileSummary");
    var btn = $("#profileToggle");
    var shareBtn = $("#copyShareLink");
    if (shareBtn) shareBtn.hidden = !state.profile;
    if (!el) return;
    if (!state.profile || !state.gest) {
      el.textContent = "아직 입력하지 않았어요";
      if (btn && $("#profileBody").hidden) btn.textContent = "설정하기";
      return;
    }
    var g = state.gest;
    var when = fmtKo(g.due, true);
    if (g.state === "pre") el.textContent = when + " · 아직 임신 전 일정이에요";
    else if (g.state === "post") el.textContent = when + " · 출산 후 " + (g.days - 280) + "일";
    else el.textContent = when + " · " + g.week + "주 " + g.day + "일";
    if (btn && $("#profileBody").hidden) btn.textContent = "수정";
  }

  function renderHero() {
    var content = $("#weekContent");
    var empty = $("#heroEmpty");
    var g = state.gest;

    if (!state.profile || !g || !g.ok || g.state === "pre") {
      content.hidden = true;
      empty.hidden = false;
      if (state.profile && g && g.ok && g.state === "pre") {
        $("#heroEmpty h2").textContent = "아직 임신 전 일정이에요";
        $("#heroEmpty p").textContent = "예정일이 오늘보다 너무 멀어요. 병원에서 받은 예정일을 다시 확인해 주세요.";
      } else {
        $("#heroEmpty h2").textContent = "출산 예정일을 알려 주세요";
        $("#heroEmpty p").textContent = "예정일을 입력하면 오늘 주수와 D-day, 이번 주에 챙길 일을 바로 계산해 드려요.";
      }
      $("#heroEmpty .btn").textContent = state.profile ? "예정일 수정하기" : "예정일 입력하기";
      return;
    }

    content.hidden = false;
    empty.hidden = true;

    var isPost = g.state === "post";
    var week = Math.max(4, Math.min(41, g.week));
    var wd = weekData(week);
    var due = g.due;

    $("#heroWeekLabel").textContent = isPost ? "출산 후" : "현재 임신 주수";
    if (isPost) {
      $("#heroWeek").textContent = String(g.days - 280);
      $("#heroWeekUnit").textContent = "일";
      $("#heroDay").textContent = "경과";
    } else {
      $("#heroWeek").textContent = String(g.week);
      $("#heroWeekUnit").textContent = "주";
      $("#heroDay").textContent = g.day + "일차";
    }
    $("#heroDdayLabel").textContent = isPost ? "함께한 지" : "출산까지";
    $("#heroDday").textContent = ddayLabel(g.dday);

    var pct = Math.max(0, Math.min(100, Math.round(g.days / 280 * 100)));
    var passed = Math.max(0, Math.min(280, g.days));
    $("#heroPct").textContent = pct + "%";
    $("#heroDays").textContent = passed;
    $("#heroBar").style.width = pct + "%";
    $("#heroTrack").setAttribute("aria-valuenow", passed);

    $("#fruitEmoji").textContent = FRUIT_EMOJI[wd.fruit] || "🌱";
    $("#fruitName").textContent = wd.fruit + " 크기";
    $("#fruitSize").textContent = wd.len;
    $("#fruitWeight").textContent = wd.wt;
    $("#fruitTip").textContent = isPost ? "출산 후에는 수유기 영양제 가이드를 확인해 보세요." : wd.tip;
    $("#dueText").textContent = "출산 예정일 " + fmtKo(due, true) + (g.dday < 0 ? " · D+" + (-g.dday) : "");
  }

  /* ---------------- 할 일 ---------------- */
  function renderTasks() {
    var g = state.gest;
    if (!state.profile || !g || !g.ok || g.state === "pre") return;
    var week = g.week;
    var list = filterTasks(state.taskRange, week, state.tasksDone);
    var box = $("#taskList");
    var empty = $("#taskEmpty");
    var count = $("#taskCount");
    if (!box) return;

    if (!list.length) {
      box.innerHTML = "";
      empty.hidden = false;
      count.textContent = "0개";
      if (state.taskRange === "done") empty.textContent = "아직 완료한 항목이 없어요. 하나씩 체크해 보세요.";
      else if (state.taskRange === "now") empty.textContent = "이번 주에 해당하는 할 일이 없어요. '앞으로 4주'를 확인해 보세요.";
      else empty.textContent = "해당하는 할 일이 없어요. 범위를 바꿔 보세요.";
      return;
    }
    empty.hidden = true;

    var groups = [];
    var ongoing = [];
    list.forEach(function (t) {
      if (t.ongoing) { ongoing.push(t); return; }
      var key = t.w[0] + "-" + t.w[1];
      var grp = null;
      for (var i = 0; i < groups.length; i++) if (groups[i].key === key) grp = groups[i];
      if (!grp) { grp = { key: key, start: t.w[0], end: t.w[1], items: [] }; groups.push(grp); }
      grp.items.push(t);
    });

    function weekLabel(grp) {
      return grp.start === grp.end ? grp.start + "주" : grp.start + "~" + grp.end + "주";
    }

    function rowHtml(t) {
      var done = !!state.tasksDone[t.id];
      var isNow = inTaskWeek(t, week);
      return '<label class="task-item' + (done ? " done" : "") + '">' +
        '<input class="task-check" type="checkbox" data-task="' + esc(t.id) + '"' + (done ? " checked" : "") + '>' +
        '<span class="task-body">' +
          '<span class="task-name">' + esc(t.n) +
            (done ? '<span class="task-done-tag">완료</span>' : (isNow ? '<span class="task-done-tag" style="background:var(--coral-soft);color:var(--coral-deep)">이번 주</span>' : "")) +
          '</span>' +
          '<span class="task-desc">' + TASK_ICON[t.cat] + " " + esc(t.d) + '</span>' +
        '</span>' +
      '</label>';
    }

    var html = groups.map(function (grp) {
      var nowIn = week >= grp.start && week <= grp.end;
      return '<div class="task-group">' +
        '<p class="task-week">' + weekLabel(grp) + (nowIn ? '<span class="now">이번 주</span>' : "") + '</p>' +
        grp.items.map(rowHtml).join("") +
      '</div>';
    }).join("");

    if (ongoing.length) {
      html += '<div class="task-group"><p class="task-week">임신 기간 내내</p>' + ongoing.map(rowHtml).join("") + '</div>';
    }
    box.innerHTML = html;

    var remain = list.filter(function (t) { return !state.tasksDone[t.id]; }).length;
    if (state.taskRange === "done") count.textContent = list.length + "개 완료";
    else count.textContent = remain + "개 남음 · 전체 " + list.length + "개";
  }

  function initTasks() {
    $("#taskFilters").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-range]");
      if (!btn) return;
      state.taskRange = btn.getAttribute("data-range");
      $$("#taskFilters .chip").forEach(function (c) { c.classList.toggle("on", c === btn); });
      renderTasks();
    });
    $("#taskList").addEventListener("change", function (e) {
      var cb = e.target.closest("[data-task]");
      if (!cb) return;
      var id = cb.getAttribute("data-task");
      if (cb.checked) state.tasksDone[id] = true;
      else delete state.tasksDone[id];
      if (!writeStore(K.tasks, state.tasksDone)) toast("저장 공간을 쓸 수 없어 이번 화면에만 적용돼요");
      renderTasks();
      renderNowChecks();
    });
  }

  function renderExams() {
    var box = $("#examList");
    if (!box) return;
    var g = state.gest;
    if (!state.profile || !g || !g.ok) { box.innerHTML = ""; return; }
    var week = g.week;
    box.innerHTML = EXAMS.map(function (ex) {
      var win = examWindow(ex, g.due);
      var st = examState(ex, week);
      var label = st === "past" ? "지난 시기" : (st === "now" ? "이번 주" : "예정");
      return '<li class="tl-item ' + st + '">' +
        '<span class="tl-dot" aria-hidden="true"></span>' +
        '<p class="tl-title">' + esc(ex.n) + '</p>' +
        '<p class="tl-meta"><span>' + ex.w[0] + "~" + ex.w[1] + '주</span><span>' + fmtRange(win.start, win.end) + '</span><span class="tl-status">' + label + '</span></p>' +
        '<p class="tl-note">' + esc(ex.note) + '</p>' +
      '</li>';
    }).join("");
  }

  function renderNowChecks() {
    var box = $("#nowChecks");
    if (!box) return;
    var g = state.gest;
    if (!state.profile || !g || !g.ok) { box.innerHTML = ""; return; }
    var list = filterTasks("now", g.week, state.tasksDone).filter(function (t) { return !state.tasksDone[t.id]; }).slice(0, 4);
    if (!list.length) {
      var next = filterTasks("soon", g.week, state.tasksDone).filter(function (t) { return !state.tasksDone[t.id]; }).slice(0, 3);
      if (!next.length) {
        box.innerHTML = '<li>이번 주 할 일을 모두 챙겼어요. 몸 편한 대로 쉬어 가요 🌿</li>';
      } else {
        box.innerHTML = next.map(function (t) { return "<li>" + esc(t.n) + "</li>"; }).join("");
      }
      return;
    }
    box.innerHTML = list.map(function (t) { return "<li>" + esc(t.n) + "</li>"; }).join("");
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

  /* ---------------- 체크리스트 ---------------- */
  function chkItems() { return state.chkView === "gov" ? GOV_ITEMS : BABY_ITEMS; }
  function chkCats() { return state.chkView === "gov" ? GOV_STAGES : BABY_CATS; }

  function updateChkStats() {
    var items = chkItems();
    var s = checkStats(items, state.checks);
    $("#chkPct").textContent = s.pct + "%";
    $("#chkDone").textContent = "완료 " + s.done + " / " + s.total;
    $("#chkLeft").textContent = "남은 " + (s.total - s.done) + "개";
    $("#chkBar").style.width = s.pct + "%";
  }

  function renderChkFilters() {
    var cats = chkCats();
    var items = chkItems();
    var html = '<button class="chip' + (state.chkCat === "all" ? " on" : "") + '" type="button" data-cat="all">전체</button>';
    cats.forEach(function (cat) {
      var total = items.filter(function (i) { return (state.chkView === "gov" ? i.stage : i.cat) === cat; }).length;
      html += '<button class="chip' + (state.chkCat === cat ? " on" : "") + '" type="button" data-cat="' + esc(cat) + '">' + esc(cat) + ' <small style="opacity:.65">' + total + '</small></button>';
    });
    $("#chkCats").innerHTML = html;
  }

  function renderChecklist() {
    if (!$("#chkList")) return;
    var items = chkItems();
    var isGov = state.chkView === "gov";
    updateChkStats();
    renderChkFilters();

    $("#chkTabGov").classList.toggle("on", isGov);
    $("#chkTabBaby").classList.toggle("on", !isGov);
    $("#chkTabGov").setAttribute("aria-selected", isGov ? "true" : "false");
    $("#chkTabBaby").setAttribute("aria-selected", !isGov ? "true" : "false");
    $("#chkSub").textContent = isGov ? "임신·정부지원 " + GOV_ITEMS.length + "개" : "출산·신생아 준비물 " + BABY_ITEMS.length + "개";
    $("#chkSearch").placeholder = isGov ? "지원 이름으로 찾기 (예: 출생신고, 국민행복카드)" : "품목으로 찾기 (예: 젖병, 기저귀, 아기띠)";
    $("#chkWarn").hidden = isGov;

    var q = state.chkQuery.trim().toLowerCase();
    var filtered = items.filter(function (it) {
      var cat = isGov ? it.stage : it.cat;
      if (state.chkCat !== "all" && cat !== state.chkCat) return false;
      if (state.chkUndone && state.checks[it.id]) return false;
      if (q && (it.n + " " + it.note).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });

    var cats = chkCats();
    var groups = [];
    cats.forEach(function (cat) {
      var list = filtered.filter(function (it) { return (isGov ? it.stage : it.cat) === cat; });
      if (list.length) groups.push({ cat: cat, list: list, total: items.filter(function (it) { return (isGov ? it.stage : it.cat) === cat; }).length });
    });

    var box = $("#chkList");
    box.innerHTML = groups.map(function (grp) {
      var done = grp.list.filter(function (it) { return state.checks[it.id]; }).length;
      var emoji = isGov ? GOV_STAGE_EMOJI[grp.cat] : BABY_CAT_EMOJI[grp.cat];
      return '<section class="chk-group" data-cat="' + esc(grp.cat) + '" aria-label="' + esc(grp.cat) + '">' +
        '<div class="chk-group-head"><span class="chk-group-emoji" aria-hidden="true">' + emoji + '</span>' +
          '<h3 class="chk-group-title">' + esc(grp.cat) + '</h3>' +
          '<span class="chk-group-meta">' + done + " / " + grp.total + '</span></div>' +
        grp.list.map(function (it) {
          var on = !!state.checks[it.id];
          var inputId = "chk-" + it.id;
          var link = safeUrl(it.link);
          return '<div class="chk-row' + (on ? " done" : "") + '">' +
            '<input class="chk-box" type="checkbox" id="' + inputId + '" data-check="' + esc(it.id) + '"' + (on ? " checked" : "") + '>' +
            '<div class="chk-body">' +
              '<label class="chk-name" for="' + inputId + '">' + esc(it.n) + (it.essential ? '<span class="essential">필수</span>' : "") + '</label>' +
              '<p class="chk-note">' + esc(it.note) + '</p>' +
              (link ? '<a class="chk-link" href="' + esc(link) + '" target="_blank" rel="noopener noreferrer">공식 안내 보기 <span aria-hidden="true">↗</span></a>' : "") +
            '</div>' +
          '</div>';
        }).join("") +
      '</section>';
    }).join("");

    $("#chkEmpty").hidden = filtered.length > 0;
    $("#chkCount").textContent = filtered.length + "개 표시 · 전체 " + items.length + "개";

    if (!isGov) renderWarnings();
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
    $("#chkTabGov").addEventListener("click", function () {
      state.chkView = "gov"; state.chkCat = "all"; state.chkQuery = "";
      var s = $("#chkSearch"); if (s) s.value = "";
      renderChecklist();
    });
    $("#chkTabBaby").addEventListener("click", function () {
      state.chkView = "baby"; state.chkCat = "all"; state.chkQuery = "";
      var s = $("#chkSearch"); if (s) s.value = "";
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
        var items = chkItems();
        var total = 0, doneCount = 0;
        for (var i = 0; i < items.length; i++) {
          var c = state.chkView === "gov" ? items[i].stage : items[i].cat;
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
    renderTasks();
    renderExams();
    renderNowChecks();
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
    if (e.key === K.tasks) state.tasksDone = readStore(K.tasks, {});
    if (e.key === K.checks) state.checks = readStore(K.checks, {});
    renderAll();
  }

  function boot() {
    applyBrand();
    // 주소(URL)에 담긴 예정일을 먼저 읽고, 없으면 브라우저 저장소에서 읽습니다.
    state.profile = loadInitialProfile();
    if (state.profile) syncProfileToUrl(state.profile);
    state.tasksDone = readStore(K.tasks, {}) || {};
    state.checks = readStore(K.checks, {}) || {};
    state.today = todayUTC();
    state.gest = state.profile ? gestation(state.profile.due, state.today) : null;

    initTabs();
    initProfile();
    initTasks();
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
    TASKS: TASKS,
    EXAMS: EXAMS,
    PHASES: PHASES,
    INTERACTIONS: INTERACTIONS,
    GOV_ITEMS: GOV_ITEMS,
    BABY_ITEMS: BABY_ITEMS,
    BABY_WARN: BABY_WARN,
    FALLBACK_EVENTS: FALLBACK_EVENTS,
    gestation: gestation,
    ddayLabel: ddayLabel,
    weekData: weekData,
    phaseKeyFor: phaseKeyFor,
    phaseInfo: phaseInfo,
    filterTasks: filterTasks,
    examWindow: examWindow,
    examState: examState,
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
    fmtRange: fmtRange
  };

  if (typeof window !== "undefined") window.MamiKkomCore = Core;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})();
