/* 그루잡이 업종표 (sectors.js)
 * 업종마다 오행 구성을 10점 만점으로 나눠 적는다. 통계가 아니라 업의 성질을 오행으로 읽은 해석 값이다.
 * basis는 화면에 그대로 보여 주는 근거 한 줄이다.
 */
(function (root) {
  'use strict';
  var LIST = [
    { id: 'semi', name: '반도체', elements: { fire: 6, earth: 3, metal: 1 }, basis: '전기 신호와 빛으로 회로를 새기는 일은 화(火), 바탕이 되는 규소는 모래에서 얻으므로 토(土)로 봅니다.' },
    { id: 'elec', name: '전기·전자', elements: { fire: 7, metal: 3 }, basis: '전기와 빛을 다루는 일은 화(火), 구리선과 부품은 금(金)으로 봅니다.' },
    { id: 'battery', name: '2차전지', elements: { fire: 5, earth: 3, metal: 2 }, basis: '전기는 화(火), 그것을 담아 두는 그릇의 성질은 토(土), 광물 소재는 금(金)으로 봅니다.' },
    { id: 'soft', name: '인터넷·소프트웨어', elements: { fire: 6, wood: 3, water: 1 }, basis: '화면과 연산의 빛은 화(火), 사람과 서비스를 이으며 뻗어 가는 연결망은 목(木)으로 봅니다.' },
    { id: 'game', name: '게임', elements: { water: 5, wood: 3, fire: 2 }, basis: '놀이와 상상은 수(水), 이야기를 지어내는 일은 목(木), 화면의 빛은 화(火)로 봅니다.' },
    { id: 'media', name: '미디어·엔터', elements: { fire: 7, wood: 2, water: 1 }, basis: '드러내고 비추는 일은 화(火), 이야기를 길러 내는 일은 목(木)으로 봅니다.' },
    { id: 'telecom', name: '통신', elements: { water: 6, metal: 3, fire: 1 }, basis: '신호가 흐르는 길은 수(水), 망을 이루는 선과 설비는 금(金)으로 봅니다.' },
    { id: 'energy', name: '전력·에너지', elements: { fire: 7, earth: 2, metal: 1 }, basis: '불과 열, 전기 그 자체이므로 화(火)가 중심이고, 땅에 붙은 설비는 토(土)로 봅니다.' },
    { id: 'chem', name: '정유·화학', elements: { fire: 6, water: 3, earth: 1 }, basis: '끓이고 태워 성질을 바꾸는 공정은 화(火), 기름과 액체 원료는 수(水)로 봅니다.' },
    { id: 'steel', name: '철강·비철금속', elements: { metal: 8, earth: 2 }, basis: '쇠 그 자체이므로 금(金)이 중심이고, 광석은 땅에서 캐므로 토(土)가 받칩니다.' },
    { id: 'machine', name: '기계·방산', elements: { metal: 8, fire: 1, water: 1 }, basis: '쇠를 벼려 만든 기계와 병기이므로 금(金)이 중심이고, 달구는 불은 화(火), 담금질하는 물은 수(水)로 봅니다.' },
    { id: 'ship', name: '조선', elements: { metal: 6, water: 4 }, basis: '쇠로 지어 물에 띄우는 업이므로 금(金)과 수(水)를 함께 봅니다.' },
    { id: 'auto', name: '자동차', elements: { metal: 6, earth: 3, fire: 1 }, basis: '쇠로 만든 몸은 금(金), 땅 위의 길을 달리므로 토(土), 달리게 하는 힘은 화(火)로 봅니다.' },
    { id: 'bank', name: '은행·금융지주', elements: { metal: 7, earth: 2, water: 1 }, basis: '셈과 결단, 금고는 금(金), 맡아 두고 지키는 일은 토(土)로 봅니다.' },
    { id: 'secu', name: '증권', elements: { metal: 5, water: 5 }, basis: '셈은 금(金), 돈이 빠르게 흘러 드나드는 것은 수(水)로 봅니다.' },
    { id: 'insur', name: '보험', elements: { metal: 5, earth: 5 }, basis: '셈은 금(金), 맡아 두었다가 지켜 주는 일은 토(土)로 봅니다.' },
    { id: 'holding', name: '지주회사', elements: { earth: 8, metal: 2 }, basis: '여러 업을 한데 담는 그릇이므로 토(土)가 중심입니다.' },
    { id: 'const', name: '건설·부동산', elements: { earth: 7, fire: 2, metal: 1 }, basis: '땅을 다지고 쌓아 올리는 업이므로 토(土)가 중심이고, 시멘트와 벽돌을 굽는 불은 화(火)로 봅니다.' },
    { id: 'food', name: '음식료', elements: { earth: 6, fire: 2, water: 1, wood: 1 }, basis: '땅에서 거둔 것을 먹이는 일은 토(土), 익히는 불은 화(火)로 봅니다.' },
    { id: 'retail', name: '유통·상사', elements: { water: 6, metal: 3, earth: 1 }, basis: '물건이 흘러 드나드는 것은 수(水), 셈과 거래는 금(金)으로 봅니다.' },
    { id: 'logis', name: '해운·항공·물류', elements: { water: 7, metal: 2, wood: 1 }, basis: '옮기고 흐르는 업이므로 수(水)가 중심이고, 배와 비행기는 금(金)으로 봅니다.' },
    { id: 'bio', name: '제약·바이오', elements: { wood: 7, water: 3 }, basis: '살리고 자라게 하는 일은 목(木), 약과 배양액은 수(水)로 봅니다.' },
    { id: 'med', name: '의료기기', elements: { metal: 6, wood: 3, water: 1 }, basis: '정밀한 기구는 금(金), 사람을 살리는 일은 목(木)으로 봅니다.' },
    { id: 'beauty', name: '화장품·생활용품', elements: { fire: 5, wood: 3, water: 2 }, basis: '꾸미고 드러내는 일은 화(火), 식물에서 얻은 원료는 목(木), 물과 향은 수(水)로 봅니다.' },
    { id: 'textile', name: '섬유·의류', elements: { wood: 8, fire: 2 }, basis: '실과 옷감은 목(木), 꾸밈은 화(火)로 봅니다.' },
    { id: 'leisure', name: '여행·레저', elements: { water: 6, wood: 2, fire: 2 }, basis: '떠나고 노니는 일은 수(水), 새 길로 뻗는 발걸음은 목(木), 즐거움은 화(火)로 봅니다.' },
    { id: 'print', name: '인쇄·출판', elements: { wood: 4, metal: 4, water: 2 }, basis: '종이와 기록은 목(木), 정밀한 가공과 인쇄 장치는 금(金), 잉크와 전달은 수(水)로 읽습니다.' }
  ];
  var API = { list: LIST, note: '업종의 오행 구성은 업의 성질을 오행으로 읽은 해석 값이며 통계가 아닙니다. 풀이하는 사람에 따라 달리 보기도 합니다.' };
  root.GR_SECTORS = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
