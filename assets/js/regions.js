/* 사주로 찾는 이사처: 수도권 지역 데이터 (서울 25개 자치구 + 경기·인천 20개 생활권)
 * 가격: KB부동산 데이터허브 월간 주택가격동향 2026-11 (갱신일 2026-11-16), 아파트 ㎡당 평균가격 x 84㎡.
 * 오행 배점(elements)은 지형·환경·지명 한자에 근거한 해석 값이며 통계가 아니다.
 * 작성 2026-12-12.
 */
window.TJ_REGIONS = {
  asOf: "2026-11",
  priceBasis: "KB부동산 데이터허브 월간 주택가격동향(2026년 11월, 갱신일 2026-11-16) 시군구별 아파트 ㎡당 평균 매매가·전세가(만원/㎡, 전용면적 기준) × 84㎡. 억원, 소수 1자리 반올림. 구·시 전체 표본 평균이라 특정 동네·단지의 실제 시세와 다를 수 있음.",
  sources: [
    { name: "KB부동산 데이터허브: 월간 주택가격동향 ㎡당 평균가격(아파트 매매·전세, 시군구별)", url: "https://data.kbland.kr/", checked: "2026-12-12" },
    { name: "KB부동산 데이터허브 통계 조회 주소(avgPrcPerSqmt, 매물종별구분 01·매매전세코드 01/02·지역코드 서울/경기/인천)", url: "https://data-api.kbland.kr/bfmstat/weekMnthlyHuseTrnd/avgPrcPerSqmt", checked: "2026-12-12" },
    { name: "위키백과 한국어판: 각 자치구·시·신도시 문서(지명 한자, 지형 개요, 2026년 인천·화성 행정구역 개편)", url: "https://ko.wikipedia.org/", checked: "2026-12-12" },
    { name: "OpenStreetMap Nominatim: 구청·시청·역·공원 좌표", url: "https://nominatim.openstreetmap.org/", checked: "2026-12-12" },
    { name: "세계일보 [설왕설래] 해태(2008-02): 관악산을 화형산(火形山)으로 부르는 풍수 전승", url: "https://www.segye.com/newsView/20080212002625", checked: "2026-12-12" }
  ],
  list: [
    {
      id: "seoul-jongno", sido: "서울", name: "종로구",
      lat: 37.5731, lon: 126.9793,
      hoods: ["평창", "혜화", "무악"],
      terrain: ["북악산·인왕산", "청계천", "한양도성", "도심 행정·업무지"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 4, water: 1 },
      basis: "인왕산·북악산 화강암 줄기 아래 정부청사와 도심 업무지가 모여 금 기운이 가장 강합니다.",
      sale84: 14.4, jeonse84: 7.7,
      priceNote: ""
    },
    {
      id: "seoul-jung", sido: "서울", name: "중구",
      lat: 37.5638, lon: 126.9976,
      hoods: ["신당", "약수", "황학"],
      terrain: ["남산", "청계천", "명동·을지로 상업·금융가"],
      elements: { wood: 2, fire: 3, earth: 1, metal: 3, water: 1 },
      basis: "명동·을지로 상업가의 화와 금융·시청 업무지의 금이 함께 강하고, 남산 숲이 목을 더합니다.",
      sale84: 15.8, jeonse84: 7.8,
      priceNote: ""
    },
    {
      id: "seoul-yongsan", sido: "서울", name: "용산구",
      lat: 37.5326, lon: 126.9904,
      hoods: ["이촌", "한남", "후암"],
      terrain: ["한강 접함", "남산 남사면", "둔지산 구릉", "용산공원 조성지"],
      elements: { wood: 2, fire: 2, earth: 2, metal: 1, water: 3 },
      basis: "남쪽으로 한강을 길게 끼어 수 기운이 앞서고, 남산 남사면의 양지와 이태원 상권이 화를 보탭니다.",
      sale84: 22.7, jeonse84: 8.5,
      priceNote: ""
    },
    {
      id: "seoul-seongdong", sido: "서울", name: "성동구",
      lat: 37.5635, lon: 127.0369,
      hoods: ["옥수", "금호", "성수", "행당"],
      terrain: ["한강 접함", "중랑천·청계천 합류", "서울숲", "응봉산"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 1, water: 4 },
      basis: "청계천을 받은 중랑천이 한강으로 드는 물목이라 수 기운이 뚜렷하고, 서울숲이 목을 더합니다.",
      sale84: 20.4, jeonse84: 8.3,
      priceNote: ""
    },
    {
      id: "seoul-gwangjin", sido: "서울", name: "광진구",
      lat: 37.5363, lon: 127.0878,
      hoods: ["자양", "구의", "광장"],
      terrain: ["한강 접함", "아차산", "어린이대공원", "건대입구 상권"],
      elements: { wood: 3, fire: 2, earth: 1, metal: 1, water: 3 },
      basis: "한강 나루에서 온 이름(廣津)처럼 수 기운이 강하고, 아차산과 어린이대공원 숲이 목을 받칩니다.",
      sale84: 18.4, jeonse84: 8.3,
      priceNote: ""
    },
    {
      id: "seoul-dongdaemun", sido: "서울", name: "동대문구",
      lat: 37.5743, lon: 127.0400,
      hoods: ["전농", "답십리", "이문", "장안"],
      terrain: ["중랑천·청계천·정릉천", "배봉산·홍릉숲", "평지", "청량리 시장 상권"],
      elements: { wood: 2, fire: 2, earth: 3, metal: 1, water: 2 },
      basis: "중랑천 서쪽 평지에 자리한 오랜 주거지라 토 기운이 중심이고, 청량리 시장 상권이 화를 더합니다.",
      sale84: 13.2, jeonse84: 6.7,
      priceNote: ""
    },
    {
      id: "seoul-jungnang", sido: "서울", name: "중랑구",
      lat: 37.6065, lon: 127.0928,
      hoods: ["면목", "상봉", "신내"],
      terrain: ["중랑천", "용마산·망우산·봉화산", "평지 주거지"],
      elements: { wood: 3, fire: 1, earth: 3, metal: 1, water: 2 },
      basis: "용마산·망우산·봉화산 숲이 동쪽을 두르고 중랑천 변 평지에 주거지가 펼쳐져 목과 토가 고릅니다.",
      sale84: 8.8, jeonse84: 5.4,
      priceNote: ""
    },
    {
      id: "seoul-seongbuk", sido: "서울", name: "성북구",
      lat: 37.5894, lon: 127.0167,
      hoods: ["길음", "돈암", "정릉", "장위"],
      terrain: ["북한산 자락(정릉)", "북악산", "정릉천·성북천", "구릉 주거지"],
      elements: { wood: 3, fire: 1, earth: 2, metal: 3, water: 1 },
      basis: "북한산·북악산 자락의 숲과 화강암 능선이 맞닿아 목과 금이 함께 강하고, 성곽 밖 구릉이 토를 더합니다.",
      sale84: 11.6, jeonse84: 6.6,
      priceNote: ""
    },
    {
      id: "seoul-gangbuk", sido: "서울", name: "강북구",
      lat: 37.6397, lon: 127.0257,
      hoods: ["미아", "수유", "우이"],
      terrain: ["북한산(백운대·인수봉)", "우이천", "북서울꿈의숲", "공원녹지 절반 이상"],
      elements: { wood: 3, fire: 1, earth: 1, metal: 4, water: 1 },
      basis: "북한산 화강암 봉우리 바로 아래라 금 기운이 가장 강하고, 북한산 자락의 넓은 숲이 목을 받칩니다.",
      sale84: 8.9, jeonse84: 5.5,
      priceNote: ""
    },
    {
      id: "seoul-dobong", sido: "서울", name: "도봉구",
      lat: 37.6687, lon: 127.0473,
      hoods: ["창동", "방학", "쌍문"],
      terrain: ["도봉산", "중랑천·우이천", "초안산"],
      elements: { wood: 2, fire: 1, earth: 1, metal: 4, water: 2 },
      basis: "흰 화강암 봉우리의 도봉산이 북서쪽을 막아 금 기운이 압도적이고, 중랑천과 우이천이 수를 더합니다.",
      sale84: 7.7, jeonse84: 4.4,
      priceNote: ""
    },
    {
      id: "seoul-nowon", sido: "서울", name: "노원구",
      lat: 37.6544, lon: 127.0564,
      hoods: ["상계", "중계", "하계", "월계"],
      terrain: ["수락산·불암산", "중랑천·당현천", "마들 평지", "상계·중계 계획 택지"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 3, water: 2 },
      basis: "수락산·불암산 화강암 암산과 격자형 택지가 금을 이루고, 갈대 벌판(蘆原)이던 마들 평지가 토를 받칩니다.",
      sale84: 9.7, jeonse84: 5.3,
      priceNote: ""
    },
    {
      id: "seoul-eunpyeong", sido: "서울", name: "은평구",
      lat: 37.6028, lon: 126.9292,
      hoods: ["진관", "응암", "불광", "수색"],
      terrain: ["북한산 서쪽 자락", "불광천", "봉산·앵봉산", "은평뉴타운"],
      elements: { wood: 3, fire: 1, earth: 2, metal: 3, water: 1 },
      basis: "북한산 서쪽 화강암 능선 아래라 금이 강하고, 봉산·앵봉산과 진관동 숲이 목 기운을 키웁니다.",
      sale84: 10.7, jeonse84: 6.2,
      priceNote: ""
    },
    {
      id: "seoul-seodaemun", sido: "서울", name: "서대문구",
      lat: 37.5792, lon: 126.9368,
      hoods: ["북아현", "남가좌", "홍제", "연희"],
      terrain: ["안산·인왕산·백련산", "홍제천", "구릉 주거지", "신촌 상권"],
      elements: { wood: 3, fire: 2, earth: 2, metal: 2, water: 1 },
      basis: "안산·백련산 숲이 구 한가운데를 차지해 목 기운이 앞서고, 인왕산 암릉과 신촌 상권이 금과 화를 더합니다.",
      sale84: 13.3, jeonse84: 7.0,
      priceNote: ""
    },
    {
      id: "seoul-mapo", sido: "서울", name: "마포구",
      lat: 37.5663, lon: 126.9013,
      hoods: ["아현", "공덕", "성산", "상암"],
      terrain: ["한강 접함", "홍제천·불광천 하류", "월드컵공원", "홍대 상권"],
      elements: { wood: 2, fire: 3, earth: 1, metal: 1, water: 3 },
      basis: "한강 포구(麻浦)에서 비롯된 긴 수변이 수를 이루고, 홍대·합정 상권의 밤 불빛이 화를 키웁니다.",
      sale84: 18.8, jeonse84: 8.4,
      priceNote: ""
    },
    {
      id: "seoul-yangcheon", sido: "서울", name: "양천구",
      lat: 37.5171, lon: 126.8668,
      hoods: ["목동", "신정", "신월"],
      terrain: ["안양천", "목동 격자형 신시가지", "평지"],
      elements: { wood: 1, fire: 2, earth: 2, metal: 3, water: 2 },
      basis: "격자형으로 정돈된 목동 신시가지가 금을 이루고, 이름(陽川)의 볕과 내가 화와 수를 고르게 더합니다.",
      sale84: 17.8, jeonse84: 7.0,
      priceNote: ""
    },
    {
      id: "seoul-gangseo", sido: "서울", name: "강서구",
      lat: 37.5507, lon: 126.8498,
      hoods: ["마곡", "화곡", "등촌", "가양"],
      terrain: ["한강 접함", "김포평야로 이어지는 평지", "서울식물원", "개화산·우장산"],
      elements: { wood: 2, fire: 1, earth: 3, metal: 1, water: 3 },
      basis: "김포평야로 이어지는 너른 들에 마곡이 들어서 토가 두텁고, 한강 서쪽(江西) 긴 수변이 수를 이룹니다.",
      sale84: 12.6, jeonse84: 6.4,
      priceNote: ""
    },
    {
      id: "seoul-guro", sido: "서울", name: "구로구",
      lat: 37.4954, lon: 126.8873,
      hoods: ["신도림", "구로", "개봉", "고척"],
      terrain: ["안양천·도림천", "평지", "구로디지털단지"],
      elements: { wood: 1, fire: 2, earth: 3, metal: 2, water: 2 },
      basis: "안양천과 도림천 사이 평지에 주거지가 자리해 토가 중심이고, 디지털 산업·업무단지가 금을 더합니다.",
      sale84: 9.8, jeonse84: 5.4,
      priceNote: ""
    },
    {
      id: "seoul-geumcheon", sido: "서울", name: "금천구",
      lat: 37.4569, lon: 126.8954,
      hoods: ["독산", "시흥", "가산"],
      terrain: ["호암산·삼성산(관악산 줄기)", "안양천", "가산디지털단지"],
      elements: { wood: 1, fire: 3, earth: 2, metal: 2, water: 2 },
      basis: "관악산 줄기인 호암산·삼성산 서쪽 자락이라 화 기운을 받고, 안양천과 이름의 내(衿川)가 수를 더합니다.",
      sale84: 8.1, jeonse84: 5.1,
      priceNote: ""
    },
    {
      id: "seoul-yeongdeungpo", sido: "서울", name: "영등포구",
      lat: 37.5264, lon: 126.8963,
      hoods: ["여의도", "당산", "신길", "문래"],
      terrain: ["한강 접함(여의도)", "샛강·안양천", "평지", "여의도 금융가", "영등포역 상권"],
      elements: { wood: 0, fire: 2, earth: 2, metal: 3, water: 3 },
      basis: "여의도 금융·국회 업무지가 금을 이루고, 한강과 샛강·안양천에 둘러싸인 포구(浦) 땅이라 수도 강합니다.",
      sale84: 16.1, jeonse84: 7.1,
      priceNote: ""
    },
    {
      id: "seoul-dongjak", sido: "서울", name: "동작구",
      lat: 37.5042, lon: 126.9402,
      hoods: ["흑석", "상도", "사당", "노량진"],
      terrain: ["한강 접함", "국립서울현충원 숲", "보라매공원", "구릉 주거지"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 2, water: 3 },
      basis: "한강 나루 동작진(銅雀津)에서 온 이름대로 수 기운이 앞서고, 현충원 숲이 목 기운을 보탭니다.",
      sale84: 16.6, jeonse84: 7.6,
      priceNote: ""
    },
    {
      id: "seoul-gwanak", sido: "서울", name: "관악구",
      lat: 37.4783, lon: 126.9515,
      hoods: ["봉천", "신림", "남현"],
      terrain: ["관악산 북사면", "도림천", "구릉 주거지", "서울대학교"],
      elements: { wood: 2, fire: 4, earth: 2, metal: 1, water: 1 },
      basis: "풍수에서 화형산(火形山)으로 불려 온 관악산 바로 아래 자락이라 화 기운이 가장 강합니다.",
      sale84: 10.8, jeonse84: 6.0,
      priceNote: ""
    },
    {
      id: "seoul-seocho", sido: "서울", name: "서초구",
      lat: 37.4837, lon: 127.0327,
      hoods: ["반포", "잠원", "서초", "방배"],
      terrain: ["한강 접함(반포)", "우면산·청계산", "양재천", "서리풀공원", "법조·업무지"],
      elements: { wood: 3, fire: 2, earth: 1, metal: 2, water: 2 },
      basis: "우면산·청계산 숲과 상서로운 풀이라는 이름(瑞草)이 목을 키우고, 반포 한강과 양재천이 수를 받칩니다.",
      sale84: 30.3, jeonse84: 11.7,
      priceNote: ""
    },
    {
      id: "seoul-gangnam", sido: "서울", name: "강남구",
      lat: 37.5176, lon: 127.0475,
      hoods: ["압구정", "대치", "개포", "도곡"],
      terrain: ["한강 접함(압구정·청담)", "탄천·양재천", "격자형 계획 시가지", "테헤란로 업무지", "대모산·구룡산"],
      elements: { wood: 1, fire: 3, earth: 1, metal: 3, water: 2 },
      basis: "격자형 가로와 테헤란로 업무지가 금을, 강남역·청담 상권의 밀집한 불빛이 화를 이룹니다.",
      sale84: 30.9, jeonse84: 11.3,
      priceNote: ""
    },
    {
      id: "seoul-songpa", sido: "서울", name: "송파구",
      lat: 37.5146, lon: 127.1060,
      hoods: ["잠실", "가락", "문정"],
      terrain: ["한강 접함", "석촌호수", "탄천·성내천", "올림픽공원", "평지"],
      elements: { wood: 2, fire: 1, earth: 3, metal: 1, water: 3 },
      basis: "한강과 석촌호수·탄천·성내천에 둘러싸여 수 기운이 두드러지고, 넓은 평지 주거지가 토를 받칩니다.",
      sale84: 24.2, jeonse84: 9.5,
      priceNote: ""
    },
    {
      id: "seoul-gangdong", sido: "서울", name: "강동구",
      lat: 37.5301, lon: 127.1238,
      hoods: ["고덕", "둔촌", "명일", "암사"],
      terrain: ["한강 접함", "고덕산·일자산", "길동생태공원", "암사동 강변 평지"],
      elements: { wood: 3, fire: 1, earth: 2, metal: 1, water: 3 },
      basis: "한강 동쪽(江東) 수변이 길고 고덕산·일자산 녹지가 넓어 수와 목이 함께 강합니다.",
      sale84: 19.1, jeonse84: 9.1,
      priceNote: ""
    },
    {
      id: "gyeonggi-bundang", sido: "경기", name: "성남 분당구",
      lat: 37.3827, lon: 127.1188,
      hoods: ["서현", "정자", "수내", "판교"],
      terrain: ["탄천", "불곡산", "중앙공원·율동공원", "1기 계획 신도시", "판교 업무지"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 3, water: 2 },
      basis: "격자형 1기 신도시와 판교 업무지가 금을 이루고, 탄천과 불곡산·중앙공원이 수와 목을 고르게 더합니다.",
      sale84: 17.6, jeonse84: 7.3,
      priceNote: ""
    },
    {
      id: "gyeonggi-sujeong", sido: "경기", name: "성남 수정구(위례·태평)",
      lat: 37.4505, lon: 127.1457,
      hoods: ["위례", "태평", "신흥"],
      terrain: ["남한산성 서쪽 자락", "탄천", "구릉 주거지(태평·신흥)", "위례신도시"],
      elements: { wood: 3, fire: 1, earth: 3, metal: 2, water: 1 },
      basis: "남한산성 서쪽 산자락의 숲이 목을, 산성(城) 아래 구릉에 층층이 들어선 주거지가 토를 이룹니다.",
      sale84: 14.4, jeonse84: 7.3,
      priceNote: "수정구 전체 평균(위례·구시가지 혼합)"
    },
    {
      id: "gyeonggi-gwacheon", sido: "경기", name: "과천시",
      lat: 37.4292, lon: 126.9876,
      hoods: ["중앙", "별양", "원문", "갈현"],
      terrain: ["관악산·청계산 사이 분지", "양재천 상류", "서울대공원", "정부과천청사"],
      elements: { wood: 3, fire: 3, earth: 2, metal: 1, water: 1 },
      basis: "화형산으로 불리는 관악산 남동 자락이라 화가 강하고, 청계산과 서울대공원 숲이 목을 받칩니다.",
      sale84: 23.7, jeonse84: 11.0,
      priceNote: ""
    },
    {
      id: "gyeonggi-dongan", sido: "경기", name: "안양 동안구(평촌)",
      lat: 37.3925, lon: 126.9511,
      hoods: ["평촌", "범계", "호계", "비산"],
      terrain: ["관악산 남쪽 자락", "안양천·학의천", "평지", "평촌 1기 계획 신도시"],
      elements: { wood: 1, fire: 2, earth: 3, metal: 3, water: 1 },
      basis: "벌판 마을(坪村)에 세운 격자형 1기 신도시라 토와 금이 함께 강하고, 북쪽 관악산이 화를 더합니다.",
      sale84: 11.1, jeonse84: 5.7,
      priceNote: ""
    },
    {
      id: "gyeonggi-gwangmyeong", sido: "경기", name: "광명시",
      lat: 37.4786, lon: 126.8646,
      hoods: ["철산", "하안", "광명", "일직"],
      terrain: ["안양천·목감천", "도덕산·구름산", "낮은 평야", "철산·하안 택지"],
      elements: { wood: 2, fire: 3, earth: 2, metal: 1, water: 2 },
      basis: "빛과 밝음을 뜻하는 이름(光明)이 화를 이루고, 안양천·목감천과 구름산 숲이 수와 목을 받칩니다.",
      sale84: 11.9, jeonse84: 5.8,
      priceNote: ""
    },
    {
      id: "gyeonggi-hanam", sido: "경기", name: "하남시(미사)",
      lat: 37.5637, lon: 127.1928,
      hoods: ["망월", "풍산", "덕풍", "감일"],
      terrain: ["한강 접함", "미사리 조정경기장", "검단산", "미사강변 계획 택지"],
      elements: { wood: 2, fire: 0, earth: 2, metal: 2, water: 4 },
      basis: "한강 남쪽(河南) 강변에 조정경기장 호수까지 낀 미사 일대라 수 기운이 압도적이고, 검단산이 목을 더합니다.",
      sale84: 12.3, jeonse84: 7.1,
      priceNote: "시 전체 평균"
    },
    {
      id: "gyeonggi-guri", sido: "경기", name: "구리시",
      lat: 37.5944, lon: 127.1296,
      hoods: ["인창", "수택", "교문", "갈매"],
      terrain: ["한강·왕숙천", "아차산", "동구릉 숲", "평지"],
      elements: { wood: 3, fire: 1, earth: 2, metal: 1, water: 3 },
      basis: "한강과 왕숙천이 남쪽과 동쪽을 감싸 수가 강하고, 아차산과 동구릉 숲이 목 기운을 키웁니다.",
      sale84: 9.1, jeonse84: 5.4,
      priceNote: ""
    },
    {
      id: "gyeonggi-namyangju", sido: "경기", name: "남양주시(다산·별내)",
      lat: 37.6233, lon: 127.1618,
      hoods: ["다산", "별내", "호평"],
      terrain: ["한강·왕숙천", "불암산·수락산(별내)", "계획 신도시"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 2, water: 3 },
      basis: "다산은 왕숙천과 한강을 끼어 수가 앞서고, 별내는 불암산·수락산 화강암 암산 아래라 금이 더해집니다.",
      sale84: 5.3, jeonse84: 3.8,
      priceNote: "시 전체 평균"
    },
    {
      id: "gyeonggi-ilsandong", sido: "경기", name: "고양 일산동구",
      lat: 37.6589, lon: 126.7750,
      hoods: ["마두", "백석", "식사", "풍동"],
      terrain: ["일산호수공원", "정발산", "한강 하구 평야", "1기 계획 신도시"],
      elements: { wood: 1, fire: 1, earth: 2, metal: 3, water: 3 },
      basis: "격자형 1기 신도시가 금을 이루고, 일산호수공원과 가까운 한강 하구가 수 기운을 키웁니다.",
      sale84: 5.2, jeonse84: 3.8,
      priceNote: ""
    },
    {
      id: "gyeonggi-deogyang", sido: "경기", name: "고양 덕양구(삼송·화정)",
      lat: 37.6375, lon: 126.8323,
      hoods: ["삼송", "화정", "행신", "원흥"],
      terrain: ["북한산 서쪽 자락", "창릉천", "한강 접함(행주)", "서오릉·서삼릉 숲"],
      elements: { wood: 2, fire: 1, earth: 2, metal: 3, water: 2 },
      basis: "북한산 서쪽 화강암 능선이 금을 이루고, 창릉천과 행주 한강, 서오릉·서삼릉 숲이 수와 목을 더합니다.",
      sale84: 6.1, jeonse84: 4.2,
      priceNote: ""
    },
    {
      id: "gyeonggi-gimpo", sido: "경기", name: "김포시(한강신도시)",
      lat: 37.6446, lon: 126.6676,
      hoods: ["장기", "운양", "구래", "마산"],
      terrain: ["한강 하구", "김포평야", "계획 신도시", "금빛수로(인공 수로)"],
      elements: { wood: 1, fire: 0, earth: 3, metal: 3, water: 3 },
      basis: "金浦라는 이름처럼 금과 수가 겹치고, 한강이 쌓은 김포평야 위 신도시라 토도 두텁습니다.",
      sale84: 4.6, jeonse84: 3.3,
      priceNote: "시 전체 평균"
    },
    {
      id: "gyeonggi-bucheon", sido: "경기", name: "부천시(중동·상동)",
      lat: 37.5035, lon: 126.7660,
      hoods: ["중동", "상동", "심곡"],
      terrain: ["평지", "중동 1기 계획 신도시", "상동호수공원", "원미산"],
      elements: { wood: 1, fire: 2, earth: 3, metal: 3, water: 1 },
      basis: "평지에 세운 격자형 1기 신도시라 토와 금이 강하고, 밀집한 역세 상권이 화를 더합니다.",
      sale84: 6.8, jeonse84: 4.4,
      priceNote: "부천시 원미구 평균(중동·상동 소속 구)"
    },
    {
      id: "incheon-yeonsu", sido: "인천", name: "인천 연수구(송도)",
      lat: 37.3923, lon: 126.6357,
      hoods: ["송도", "연수", "동춘", "옥련"],
      terrain: ["서해 접함", "해상 매립지", "센트럴파크 해수 수로", "격자형 국제업무지구", "문학산·승기천"],
      elements: { wood: 1, fire: 1, earth: 1, metal: 3, water: 4 },
      basis: "바다를 메워 만든 송도는 서해와 해수 수로에 둘러싸여 수가 압도적이고, 격자형 국제업무지구가 금을 이룹니다.",
      sale84: 5.9, jeonse84: 3.6,
      priceNote: "연수구 전체 평균(송도 외 지역 포함)"
    },
    {
      id: "incheon-seohae", sido: "인천", name: "인천 서해구(청라)",
      lat: 37.5327, lon: 126.6343,
      hoods: ["청라", "가정", "신현", "검암"],
      terrain: ["서해 접함", "매립지", "청라호수공원·수로", "경인아라뱃길", "계획 신도시"],
      elements: { wood: 1, fire: 0, earth: 2, metal: 3, water: 4 },
      basis: "서해 갯벌을 메운 청라는 호수공원과 수로, 아라뱃길을 끼어 수가 가장 강하고, 계획 도시라 금이 따릅니다.",
      sale84: 4.9, jeonse84: 3.1,
      priceNote: "옛 서구(2026-07 검단구 분리·서해구로 개칭). 서해구 전체 평균"
    },
    {
      id: "incheon-bupyeong", sido: "인천", name: "인천 부평구",
      lat: 37.5071, lon: 126.7218,
      hoods: ["부평", "산곡", "삼산", "부개"],
      terrain: ["부평 분지형 평지", "굴포천", "원적산·철마산", "부평역 상권"],
      elements: { wood: 1, fire: 2, earth: 4, metal: 2, water: 1 },
      basis: "원적산·철마산 줄기 동쪽의 너른 평지에 자리해 토 기운이 가장 두텁고, 부평역 상권이 화를 더합니다.",
      sale84: 4.7, jeonse84: 3.3,
      priceNote: ""
    },
    {
      id: "gyeonggi-yeongtong", sido: "경기", name: "수원 영통구(광교)",
      lat: 37.2886, lon: 127.0515,
      hoods: ["광교", "영통", "매탄", "망포"],
      terrain: ["광교호수공원", "광교산 자락", "원천리천", "계획 신도시", "도청·법조 행정타운"],
      elements: { wood: 2, fire: 1, earth: 1, metal: 3, water: 3 },
      basis: "두 저수지를 살린 광교호수공원이 수를, 계획 신도시와 도청·법조 행정타운이 금을 이룹니다.",
      sale84: 9.5, jeonse84: 5.5,
      priceNote: "영통구 전체 평균(광교 외 지역 포함)"
    },
    {
      id: "gyeonggi-suji", sido: "경기", name: "용인 수지구",
      lat: 37.3222, lon: 127.0978,
      hoods: ["풍덕천", "성복", "죽전", "상현"],
      terrain: ["광교산 자락", "탄천·성복천·동막천", "구릉 택지"],
      elements: { wood: 3, fire: 1, earth: 2, metal: 1, water: 3 },
      basis: "광교산 숲이 서남쪽을 두르고, 탄천으로 모이는 여러 물길이 이름(水枝)대로 흘러 목과 수가 강합니다.",
      sale84: 10.0, jeonse84: 5.6,
      priceNote: ""
    },
    {
      id: "gyeonggi-dongtan", sido: "경기", name: "화성시(동탄)",
      lat: 37.2004, lon: 127.0956,
      hoods: ["반송", "청계", "여울", "산척"],
      terrain: ["동탄호수공원", "오산천", "반석산", "대규모 계획 신도시"],
      elements: { wood: 1, fire: 1, earth: 2, metal: 3, water: 3 },
      basis: "대규모 계획 신도시가 금을, 오산천과 동탄호수공원, 여울을 뜻하는 이름(東灘)이 수를 이룹니다.",
      sale84: 10.0, jeonse84: 5.3,
      priceNote: "화성시 동탄구 평균(2026-02 신설 구)"
    },
    {
      id: "gyeonggi-uijeongbu", sido: "경기", name: "의정부시",
      lat: 37.7379, lon: 127.0338,
      hoods: ["민락", "호원", "신곡", "의정부"],
      terrain: ["도봉산·사패산·수락산", "중랑천·부용천", "분지", "경기북부 행정타운"],
      elements: { wood: 1, fire: 1, earth: 2, metal: 4, water: 2 },
      basis: "도봉산·사패산·수락산 화강암 암산에 둘러싸인 분지에 경기북부 행정기관이 모여 금 기운이 압도적입니다.",
      sale84: 4.2, jeonse84: 3.1,
      priceNote: ""
    },
    {
      id: "gyeonggi-paju", sido: "경기", name: "파주시(운정)",
      lat: 37.7205, lon: 126.7625,
      hoods: ["야당", "와동", "동패"],
      terrain: ["운정호수공원", "한강·임진강 하구 인근", "완만한 구릉", "계획 신도시"],
      elements: { wood: 1, fire: 1, earth: 3, metal: 2, water: 3 },
      basis: "완만한 구릉과 들을 다듬은 택지라 토가 두텁고, 운정호수공원과 한강·임진강 하구가 수를 더합니다.",
      sale84: 3.8, jeonse84: 2.8,
      priceNote: "시 전체 평균"
    }
  ]
};
