/* 그루잡이 풀이 사전 (content-stock.js)
 * 미리 써 둔 문장을 규칙에 따라 꺼내 조합한다. 실행 중에 문장을 지어내지 않는다.
 * 사고파는 때, 값, 결과를 말하는 낱말은 쓰지 않는다(검증도구/gr_smoke.js가 기계로 검사한다).
 * 조사 처리와 일간 이름은 공용 풀이 사전(content.js)의 것을 쓴다.
 */
(function (root) {
  'use strict';

  var A = root.TJ_ANALYSIS, C = root.TJ_CONTENT;
  var EL_K = A.EL_K, STEM_K = A.STEM_K, STEM_H = A.STEM_H, BR_K = A.BR_K, BR_H = A.BR_H, STEM_EL = A.STEM_EL, BR_EL = A.BR_EL;
  var el = C.el, elJ = C.elJ, josa = C.josa;
  function igo(e) { return el(e) + (josa(EL_K[e], '이가') === '이' ? '이고' : '고'); }
  function stemName(s) { return STEM_K[s] + EL_K[STEM_EL[s]]; }                 // 무토
  function ganjiK(s, b) { return STEM_K[s] + BR_K[b] + '(' + STEM_H[s] + BR_H[b] + ')'; } // 무자(戊子)
  function brName(b) { return BR_K[b] + '(' + BR_H[b] + ')'; }
  function fmtDate(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? (+m[1]) + '년 ' + (+m[2]) + '월 ' + (+m[3]) + '일' : ''; }

  /* ---------- 기본 사주(주식편 말투) ---------- */
  var DAY_TEXT = [
    '갑목(甲木)은 하늘로 곧게 뻗는 큰 나무의 기운입니다. 한번 뿌리 내린 자리에 오래 머무는 성정이라, 재물을 대할 때도 자주 옮겨 심기보다 오래 두고 볼 만한 바탕인지를 먼저 따지는 편이 맞습니다.',
    '을목(乙木)은 담장을 타고 오르는 덩굴과 화초의 기운입니다. 둘레에 맞춰 유연하게 자리를 잡는 힘이 있어, 흐름이 바뀔 때 방향을 고쳐 잡는 데 능합니다. 다만 기댈 담장, 곧 스스로 세운 기준이 있어야 흔들리지 않습니다.',
    '병화(丙火)는 한낮의 태양 같은 기운입니다. 밝고 숨김이 없어 결정이 빠르고 넓게 비춥니다. 그만큼 여러 곳을 한꺼번에 비추려다 힘이 흩어지기 쉬우니, 재물을 다룰 때는 무엇을 먼저 볼지 차례를 정해 두는 편이 맞습니다.',
    '정화(丁火)는 등불과 촛불의 기운입니다. 한곳을 오래 밝히는 집중력이 있어 좁고 깊게 파고드는 일에 강합니다. 바람에 흔들리기 쉬운 불이므로, 바깥의 소문보다 스스로 살핀 것에 기댈 때 흔들림이 적습니다.',
    '무토(戊土)는 넓은 들과 큰 산의 기운입니다. 쉽게 움직이지 않는 무게가 있어 한번 정한 것은 오래 품습니다. 그 무게가 고집이 되지 않도록, 처음 정한 까닭이 아직 살아 있는지 때때로 돌아보는 것이 좋습니다.',
    '기토(己土)는 씨앗을 품어 기르는 논밭의 기운입니다. 꼼꼼히 가꾸고 거두는 데 능해 작은 것을 차곡차곡 쌓는 방식이 잘 맞습니다. 남의 밭이 좋아 보여 이리저리 옮기기 시작하면 강점이 흐려집니다.',
    '경금(庚金)은 캐낸 그대로의 쇳덩이와 단단한 바위의 기운입니다. 결단이 빠르고 맺고 끊음이 분명합니다. 그 결단이 성급함으로 흐르지 않도록, 정하기 전에 한 박자 쉬어 가는 장치가 도움이 됩니다.',
    '신금(辛金)은 다듬어진 보석과 날 선 칼의 기운입니다. 가려내는 눈이 예리하고 기준이 높습니다. 기준이 높은 만큼 흠 하나에 마음이 흔들리기 쉬우니, 무엇을 흠으로 볼지 미리 정해 두면 마음이 덜 흔들립니다.',
    '임수(壬水)는 큰 강과 바다의 기운입니다. 넓게 보고 멀리 흐르는 힘이 있어 큰 흐름을 읽는 데 능합니다. 물길이 넓은 만큼 둑이 필요하니, 어디까지 갈지를 미리 그어 두어야 물길이 넘치지 않습니다.',
    '계수(癸水)는 비와 이슬, 샘물의 기운입니다. 조용히 스며들어 살피는 힘이 있어 남들이 지나친 것을 알아봅니다. 생각이 깊어 머뭇거리기 쉬우니, 살핀 것을 적어 두고 그 기준에 기대는 방식이 어울립니다.'
  ];
  function strengthText(dec) {
    var S = dec.strength, head = '일간을 돕는 기운(비겁과 인성)이 ';
    switch (dec.category) {
      case 'vstrong': return head + '전체의 ' + S + '%로, 매우 강한 태강(太强) 명식입니다. 스스로의 힘이 넘치는 구조이므로, 넘치는 기운을 덜어 내거나 다스려 주는 쪽에서 균형을 찾습니다.';
      case 'strong': return head + S + '%로 신강(身强)한 명식입니다. 자기 힘이 충분하므로, 그 힘을 덜어 쓰거나 다스려 주는 기운이 반갑습니다.';
      case 'bal_strong': return head + S + '%로, 균형점인 40%에서 멀지 않습니다. 중화(中和)를 이루되 신강 쪽으로 조금 기운 명식입니다. 균형이 좋은 편이라 기운에 따른 차이가 크지 않으며, 이 풀이의 점수 폭도 그만큼 줄였습니다.';
      case 'bal_weak': return head + S + '%로, 균형점인 40%에서 멀지 않습니다. 중화(中和)를 이루되 신약 쪽으로 조금 기운 명식입니다. 균형이 좋은 편이라 기운에 따른 차이가 크지 않으며, 이 풀이의 점수 폭도 그만큼 줄였습니다.';
      case 'weak': return head + S + '%에 그쳐 신약(身弱)한 명식입니다. 바깥에서 요구하는 것에 비해 내 힘이 모자란 구조이므로, 일간을 받쳐 주는 기운을 채우는 것이 먼저입니다.';
      default: return head + S + '%로 매우 약한 태약(太弱) 명식입니다. 일간이 기댈 곳이 적은 구조이므로, 일간을 받쳐 주는 기운을 채우는 것이 먼저입니다.';
    }
  }
  function primaryText(dec) {
    var p = dec.primaryEl, s = dec.secondaryEl, j = dec.johu;
    if (p !== dec.yongEl) return '억부로는 ' + elJ(dec.yongEl, '이가') + ' 용신이지만 이 명식은 조후가 더 급합니다. 그래서 이어지는 풀이에서는 ' + elJ(p, '을를') + ' 먼저 쓰고 ' + elJ(s, '으로') + ' 받칩니다.';
    if (j && j.level === 'urgent' && j.override && s === j.el) return '그래서 이어지는 풀이에서는 용신 ' + elJ(p, '을를') + ' 먼저 쓰고, 조후로 급한 ' + elJ(s, '으로') + ' 받칩니다.';
    return '이어지는 풀이에서는 ' + elJ(p, '을를') + ' 먼저 쓰고 ' + elJ(s, '으로') + ' 받칩니다.';
  }
  var EL_BIZ = ['자라고 뻗는 것, 살리는 것', '빛과 전기, 드러내는 것', '쌓고 담는 것, 땅에 붙은 것', '쇠와 셈, 정밀하게 가르는 것', '흐르고 옮기는 것, 모였다 흩어지는 것'];

  /* ---------- 투자 기질 ---------- */
  var GROUP_MEAN = ['나와 어깨를 나란히 하는 자리', '내가 힘을 쏟아 길러 내는 자리', '내가 다루는 재물의 자리', '나를 다스리는 자리', '나를 채워 주는 자리'];
  var GROUP_K5 = ['비겁', '식상', '재성', '관성', '인성'];
  var GROUP_SHORT = ['나와 겨루는 것', '내가 만들어 내는 것', '내가 다루는 재물', '나를 다스리는 것', '나를 채우는 것'];
  var TYPES = {
    nagne: {
      name: '나그네', hanja: '旅', line: '재물에 매이지 않고 길 위에서 배우는 사람',
      term: function () { return '무재(無財)'; },
      text: function () { return '명식에서 재성의 자리가 거의 비어 있습니다. 재물을 좇는 감각을 타고난 쪽은 아니지만, 그만큼 돈 앞에서 마음이 덜 흔들립니다. 장터 한복판에서 흥정하기보다 한 걸음 떨어져 지켜볼 때 판단이 맑아지는 사람입니다.'; },
      strong: '욕심에 끌려 무리하는 일이 드뭅니다. 오래 기다리는 데 능합니다.',
      habit: '셈이 번거로워 남의 말을 그대로 따르거나, 한번 정한 뒤로는 아예 돌아보지 않는 버릇이 있습니다.',
      rules: ['그때그때 고르려 애쓰기보다 미리 정한 틀을 따릅니다.', '정해 둔 날에 정해 둔 만큼만 살펴봅니다.', '귀가 솔깃한 이야기는 하루 묵힌 뒤에 다시 봅니다.'],
      why: function (t) { return '재성이 ' + t.groups[2] + '%로 6%에 못 미쳐 나그네로 보았습니다.'; }
    },
    bobu: {
      name: '보부상', hanja: '負', line: '짐은 많고 어깨는 하나인 사람',
      term: function () { return '재다신약(財多身弱)'; },
      text: function () { return '재물의 기운은 넉넉한데 그것을 감당할 일간의 힘이 모자랍니다. 눈앞에 기회가 많이 보이지만 다 짊어지려다 지치기 쉬운 구조입니다. 등짐을 나눠 지고 먼 길을 가는 보부상처럼, 가볍게 지고 오래 걷는 방식이 맞습니다.'; },
      strong: '기회를 알아보는 눈이 빠르고 부지런합니다.',
      habit: '이것도 저것도 놓치기 아까워 가짓수를 늘리다가, 정작 하나도 깊이 살피지 못합니다.',
      rules: ['한 번에 지는 짐의 무게를 미리 정해 둡니다.', '새 짐을 지려면 먼저 하나를 내려놓습니다.', '혼자 정하지 말고 믿을 만한 길동무와 셈을 맞춰 봅니다.'],
      why: function (t) { return '재성이 ' + t.groups[2] + '%로 28% 이상이고 일간을 돕는 기운이 40%에 못 미쳐 보부상으로 보았습니다.'; }
    },
    ssireum: {
      name: '씨름꾼', hanja: '角', line: '겨루는 기운이 앞서는 승부사',
      term: function (t) { return t.via === 'rule' ? '군겁쟁재(群劫爭財)' : '비겁(比劫) 중심'; },
      text: function (t) {
        return '나와 같은 기운인 비겁이 명식에서 가장 큰 무리를 이룹니다. ' +
          (t.via === 'rule' ? '그에 비해 재물의 자리는 좁습니다. 좁은 판에 겨루는 사람이 많은 구조라' : '하나의 재물을 여럿이 나누어야 하는 구조라') +
          ' 승부욕이 강하고 남보다 앞서려는 마음이 큽니다. 장터 씨름판의 씨름꾼처럼 겨루는 기운이 앞서니, 어느 판에 설지를 고르는 일이 승부의 절반입니다.' +
          (t.weak ? ' 다만 일간을 받쳐 주는 인성이 얇아, 겨루는 힘에 비해 버티는 힘은 길지 않은 편입니다.' : '');
      },
      strong: '밀어붙이는 힘과 배짱이 있습니다. 넘어져도 금방 일어섭니다.',
      habit: '남이 재미를 봤다는 말에 마음이 급해지고, 한 판에 크게 싣는 버릇이 있습니다.',
      rules: ['한 판에 싣는 크기의 위쪽 끝을 정해 둡니다.', '남과 견주지 않고 내 장부만 봅니다.', '크게 흔들린 바로 다음에는 한 판 쉽니다.'],
      why: function (t) {
        var g = t.groups;
        return t.via === 'rule' ? '비겁이 ' + g[0] + '%로 32% 이상이면서 가장 큰 무리이고, 재성은 ' + g[2] + '%로 15%에 못 미쳐 씨름꾼으로 보았습니다.'
          : '앞선 유형의 조건에는 들지 않으나 비겁이 ' + g[0] + '%로 가장 큰 무리이고 32% 이상이라 씨름꾼으로 보았습니다.';
      }
    },
    jangin: {
      name: '장인', hanja: '匠', line: '손으로 익힌 것에 눈이 밝은 사람',
      term: function (t) { return t.via === 'rule' ? '식상생재(食傷生財)' : '식상(食傷) 중심'; },
      text: function (t) {
        return '내가 만들어 내는 기운인 식상이 명식에서 큰 자리를 차지합니다. ' +
          (t.via === 'rule' ? '그 식상이 재성으로 이어져 솜씨가 재물을 낳는 구조로, 명리에서는 식상생재라 부릅니다.' : '다만 식상을 받아 줄 재성은 ' + t.groups[2] + '%로 얇아, 솜씨가 재물로 이어지는 길은 가는 편입니다.') +
          ' 직접 써 보고 뜯어 본 것, 일터에서 몸으로 익힌 분야를 볼 때 눈이 가장 밝습니다.' +
          (t.weak ? ' 일간이 신약 쪽인 명식이라, 재주를 부리는 만큼 내 기운이 빠져나가기도 합니다.' : '');
      },
      strong: '아는 분야를 파고드는 깊이가 있고, 스스로 살펴 판단합니다.',
      habit: '잘 아는 분야라는 믿음이 지나쳐 한쪽에만 몰아 두거나, 재주를 믿고 너무 자주 손을 댑니다.',
      rules: ['내 일과 생활에서 직접 겪어 본 분야부터 살핍니다.', '아는 분야라도 한쪽에 몰아 두지 않습니다.', '손을 대는 횟수를 미리 정해 둡니다.'],
      why: function (t) {
        var g = t.groups;
        return t.via === 'rule' ? '식상이 ' + g[1] + '%로 22% 이상이고 재성이 ' + g[2] + '%로 12% 이상이라 장인으로 보았습니다.'
          : '앞선 유형의 조건에는 들지 않으나 식상이 ' + g[1] + '%로 가장 큰 무리이고 32% 이상이라 장인으로 보았습니다.';
      }
    },
    gotgan: {
      name: '곳간지기', hanja: '庫', line: '차곡차곡 쌓아 지키는 사람',
      term: function (t) { return t.jae.kind === 'mixed' ? '신왕재왕(身旺財旺)' : '신왕재왕(身旺財旺) · 정재'; },
      text: function (t) {
        return '일간의 힘이 모자라지 않고 재물의 기운도 넉넉합니다. ' +
          (t.jae.kind === 'mixed' ? '정재와 편재가 비슷하게 섞여 있어, 꾸준히 쌓는 쪽으로 읽었습니다.' : '그 가운데 꾸준히 들어오는 재물인 정재가 앞섭니다.') +
          ' 곳간 열쇠를 쥔 사람처럼, 한 번에 크게 얻기보다 정해진 몫을 거르지 않고 쌓을 때 힘이 납니다.';
      },
      strong: '꾸준하고 셈이 정확합니다. 재물을 감당하는 힘이 있습니다.',
      habit: '지키는 데 마음이 쏠려 바뀐 흐름을 늦게 받아들이거나, 작은 흔들림에도 곳간 문을 닫아 버립니다.',
      rules: ['스스로 정한 몫과 날짜를 어기지 않습니다.', '한 해에 한 번은 곳간을 열어 묵은 것을 살핍니다.', '쌓는 까닭을 적어 두고, 그 까닭이 아직 살아 있는지만 봅니다.'],
      why: function (t) {
        return '재성이 ' + t.groups[2] + '%로 22% 이상이고 일간을 돕는 기운이 40% 이상이며, ' +
          (t.jae.kind === 'mixed' ? '정재와 편재가 비슷해 곳간지기로 보았습니다.' : '정재가 편재보다 앞서 곳간지기로 보았습니다.');
      }
    },
    gaekju: {
      name: '객주', hanja: '客', line: '물건이 도는 길목을 읽는 큰 상인',
      term: function () { return '신왕재왕(身旺財旺) · 편재'; },
      text: function () { return '일간의 힘이 모자라지 않고 재물의 기운도 넉넉합니다. 그 가운데 움직이며 오가는 재물인 편재가 앞섭니다. 포구에 자리를 잡고 물건과 사람을 잇던 객주처럼, 흐름을 읽고 굴리는 데 재주가 있습니다.'; },
      strong: '판을 넓게 보고 움직임이 빠릅니다. 재물을 감당하는 힘이 있습니다.',
      habit: '굴리는 재미에 빠져 판을 자꾸 키우고, 잘 풀릴 때 조심을 잊습니다.',
      rules: ['굴리는 몫과 묻어 두는 몫을 처음부터 갈라 둡니다.', '잘 풀린 뒤일수록 판을 키우지 않습니다.', '달마다 장부를 닫아 실제 셈을 확인합니다.'],
      why: function (t) { return '재성이 ' + t.groups[2] + '%로 22% 이상이고 일간을 돕는 기운이 40% 이상이며, 편재가 정재보다 앞서 객주로 보았습니다.'; }
    },
    pasu: {
      name: '파수꾼', hanja: '守', line: '원칙으로 문을 지키는 사람',
      term: function () { return '관성(官星) 중심'; },
      text: function () { return '나를 다스리는 기운인 관성이 명식의 중심에 있습니다. 규율과 책임을 무겁게 여기는 구조로, 정해진 틀 안에서 움직일 때 마음이 편합니다. 성문을 지키는 파수꾼처럼 지키는 일에는 빈틈이 없습니다.'; },
      strong: '원칙을 지키는 힘이 있고, 위험을 먼저 봅니다.',
      habit: '조심이 지나쳐 제 손발을 묶고, 한 번 어긋나면 스스로를 심하게 탓합니다.',
      rules: ['지킬 원칙을 세 줄로 적어 눈에 보이는 곳에 둡니다.', '조심이 지나친지는 한 해에 한 번, 날을 정해 돌아봅니다.', '어긋난 일은 탓하지 말고, 원칙을 고칠지 말지만 따집니다.'],
      why: function (t) { return '관성이 ' + t.groups[3] + '%로 28% 이상이라 파수꾼으로 보았습니다.'; }
    },
    seosaeng: {
      name: '서생', hanja: '書', line: '책으로 먼저 배우는 사람',
      term: function () { return '인성(印星) 중심'; },
      text: function () { return '나를 채워 주는 기운인 인성이 명식의 중심에 있습니다. 배우고 받아들이는 힘이 큰 구조로, 충분히 알아야 마음이 놓입니다. 글방의 서생처럼 공부는 깊지만, 책을 덮고 나서는 일이 숙제입니다.'; },
      strong: '공부하는 끈기와 이해의 깊이가 있습니다. 서두르지 않습니다.',
      habit: '더 알아본 뒤에 하겠다며 끝없이 미루고, 아는 것이 많아 오히려 갈피를 잃습니다.',
      rules: ['살필 것의 목록과 마감 날을 함께 정합니다.', '공부한 것은 한 장으로 줄여 적어 둡니다.', '공부를 어디서 멈출지 기준을 먼저 적어 둡니다.'],
      why: function (t) { return '인성이 ' + t.groups[4] + '%로 28% 이상이라 서생으로 보았습니다.'; }
    },
    jeoul: {
      name: '저울잡이', hanja: '衡', line: '어느 쪽으로도 기울지 않는 사람',
      term: function () { return '균형(均衡)'; },
      text: function (t) {
        return '십성 다섯 무리 가운데 어느 것도 3할을 넘게 차지하지 않습니다. 뚜렷한 쏠림이 없다는 것이 이 명식의 특징입니다. 저울대를 잡은 사람처럼 양쪽을 견주어 보는 데 능하고, 크게 무리하지 않습니다.' +
          (t.category === 'bal_strong' || t.category === 'bal_weak' ? '' : ' 신강약과는 다른 잣대로, 십성 다섯 무리가 얼마나 고른지를 본 것입니다.');
      },
      strong: '균형 감각이 좋고 한쪽으로 치닫지 않습니다. 고루 살핍니다.',
      habit: '이쪽도 저쪽도 일리가 있어 보여 정하지 못하고, 둘레의 분위기에 따라 기울기 쉽습니다.',
      rules: ['정하기 어려울 때 쓸 기준 하나를 미리 정해 둡니다.', '마음이 한쪽으로 쏠린다 싶으면 하루 묵힌 뒤에 정합니다.', '고루 살피는 평소의 버릇을 지킵니다.'],
      why: function (t) { return '가장 큰 무리인 ' + GROUP_K5[t.top] + '도 ' + t.groups[t.top] + '%로 32%에 못 미치고, 앞선 유형의 조건에도 들지 않아 저울잡이로 보았습니다.'; }
    }
  };
  /* 화면에 쓰는 유형 풀이. 같은 유형이라도 들어온 길(via)과 신강약에 따라 문장을 가른다. */
  function typeView(type) {
    var T = TYPES[type.key];
    return { key: type.key, name: T.name, hanja: T.hanja, line: T.line, term: T.term(type), text: T.text(type), strong: T.strong, habit: T.habit, rules: T.rules };
  }
  function typeBasis(type) {
    var g = type.groups;
    return '십성 다섯 무리의 세력은 비겁 ' + g[0] + '%, 식상 ' + g[1] + '%, 재성 ' + g[2] + '%, 관성 ' + g[3] + '%, 인성 ' + g[4] + '%입니다. ' + TYPES[type.key].why(type);
  }
  function jaeText(rd) {
    var t = rd.stock.type, j = t.jae, dm = C.DAY_MASTER[rd.dayStem], role = j.role;
    var need = role === '용신' || role === '희신' || role === '조후용신', shun = role === '기신' || role === '구신';
    var s = dm.name + ' 일간에게 재물의 기운(재성)은 내가 다스리는 오행인 ' + el(j.el) + '입니다. ';
    var roleLine = ' 이 명식에서 ' + elJ(j.el, '은는') + ' ' + role + '입니다.';
    if (j.kind === 'none') {
      s += '명식 안에서 ' + el(j.el) + '의 세력은 ' + j.force + '%로 거의 보이지 않습니다. 재물이 없다는 뜻이 아니라, 재물이 삶의 한가운데 놓인 주제가 아니라는 뜻으로 읽습니다.';
      if (need) s += roleLine + ' 필요한 기운이 명식 안에 드문 구조로 읽습니다.';
      else if (shun) s += roleLine + ' 꺼리는 기운이 명식 안에 드물어, 그만큼 짐이 가벼운 구조로 읽습니다.';
      return s;
    }
    s += '명식 안에서 ' + el(j.el) + '의 세력은 ' + j.force + '%이고, ' +
      (j.kind === 'jeong' ? '꾸준히 들어오는 재물인 정재가 앞섭니다.' : j.kind === 'pyeon' ? '움직이며 오가는 재물인 편재가 앞섭니다.' : '정재와 편재가 비슷하게 섞여 있습니다.');
    if (need) s += roleLine + ' 재성이 곧 내게 필요한 기운이라 재물에 마음과 힘이 쏠리기 쉬운 구조로 읽으며, 재물이 늘어난다는 뜻은 아닙니다.';
    else if (shun) s += roleLine + ' 재물의 기운이 이 명식에는 무거운 짐이므로, 재물을 늘리기보다 감당할 힘을 기르는 것이 먼저입니다.';
    return s;
  }

  /* ---------- 업종 ---------- */
  function scoreLabel(score) { return score >= 85 ? '매우 잘 맞음' : score >= 72 ? '잘 맞음' : score >= 58 ? '보통' : '결이 다름'; }
  /* 종목 점수는 50점 언저리에 모이므로(표본 시험: 가운데 값 51점) 업종과 다른 눈금을 쓴다. */
  var STOCK_CUT = [80, 65, 45];
  function stockGrade(score) { return score >= STOCK_CUT[0] ? 0 : score >= STOCK_CUT[1] ? 1 : score >= STOCK_CUT[2] ? 2 : 3; }
  function stockLabel(score) { return ['결이 매우 같음', '결이 같음', '보통', '결이 다름'][stockGrade(score)]; }
  function sectorLead(rd) {
    var dec = rd.decision;
    return '먼저 쓰는 기운 ' + elJ(dec.primaryEl, '과와') + ' 받치는 기운 ' + elJ(dec.secondaryEl, '이가') + ' 짙은 업종일수록 위에 두었습니다. 업종의 오행은 업의 성질을 읽은 해석이며, 업황이나 실적과는 관계가 없습니다.';
  }
  function roleSentence(e, dec) { return elJ(e, '은는') + ' 이 명식의 ' + dec.roleByEl[e] + '입니다.'; }
  function sectorReasons(sec, rd) {
    var dec = rd.decision, out = [sec.basis];
    var s = '중심 기운 ' + roleSentence(sec.topEl, dec);
    if (sec.secondEl >= 0 && sec.elements[sec.secondEl] >= 2) s += ' 받치는 기운 ' + roleSentence(sec.secondEl, dec);
    out.push(s);
    if (sec.isJae) out.push('이 명식의 재성에 해당하는 ' + elJ(rd.stock.type.jae.el, '이가') + ' 짙은 업종입니다. 돈이 되는 업종이라는 뜻은 아닙니다.');
    return out;
  }

  /* ---------- 종목 ---------- */
  function relText(s, p) {
    var mine = brName(p.day.branch), its = brName(s.dayBranch), pair = '내 일지 ' + mine + josa(BR_K[p.day.branch], '과와') + ' 종목의 일지 ' + its;
    var out;
    switch (s.dayRel) {
      case 'yukhap': out = pair + josa(BR_K[s.dayBranch], '은는') + ' 육합(六合)으로, 서로 끌어당기는 자리입니다.'; break;
      case 'samhap': out = pair + josa(BR_K[s.dayBranch], '은는') + ' 삼합(三合)을 이루는 글자끼리 만난 반합(半合)으로, 뜻을 모으는 자리입니다.'; break;
      case 'haphyeong': out = pair + josa(BR_K[s.dayBranch], '은는') + ' 육합(六合)이면서 형(刑)도 함께 드는 자리로, 끌리면서도 부딪히는 사이입니다.'; break;
      case 'jahyeong': out = pair + josa(BR_K[s.dayBranch], '이가') + ' 같은 글자이지만 자형(自刑)에 해당해, 더하지도 빼지도 않았습니다.'; break;
      case 'same': out = pair + josa(BR_K[s.dayBranch], '이가') + ' 같은 글자로, 결이 비슷한 자리입니다.'; break;
      case 'chung': out = pair + josa(BR_K[s.dayBranch], '은는') + ' 충(沖)으로, 서로 부딪히는 자리입니다.'; break;
      case 'hyeong': out = pair + josa(BR_K[s.dayBranch], '은는') + ' 형(刑)으로, 서로 불편한 자리입니다.'; break;
      default: out = pair + ' 사이에는 합도 충도 없습니다.';
    }
    if (s.stemHap) out += ' 일간끼리는 ' + STEM_K[p.day.stem] + STEM_K[s.dayStem] + '(' + STEM_H[p.day.stem] + STEM_H[s.dayStem] + ') 천간합을 이룹니다.';
    if (s.yearRel === 'chung') out += ' 띠와 상장한 해의 지지는 충입니다.';
    else if (s.yearRel === 'yukhap' || s.yearRel === 'samhap') out += ' 띠와 상장한 해의 지지는 합이 듭니다.';
    return out;
  }
  function stockReasons(s, rd) {
    var dec = rd.decision, p = rd.engine.pillars;
    var a = s.sectorName ? s.sectorName + ' 업종의 기운은 종목 궁합 50점 중 ' + s.parts[0] + '점에 해당합니다.' + (s.sectorTopEl >= 0 ? ' 중심 기운 ' + roleSentence(s.sectorTopEl, dec) : '')
      : '업종을 가리지 못한 종목입니다. 업종의 기운은 가운데 값인 25점으로 두었습니다.';
    var b = (s.overseas ? '첫 거래일' : '상장일') + '의 일주는 ' + ganjiK(s.dayStem, s.dayBranch) + '입니다. 일간 ' + stemName(s.dayStem) + josa(EL_K[s.dayStemEl], '은는') + ' 내게 ' + s.god.name + josa(s.god.name, '으로') + ', 십성 가운데 ' + GROUP_K5[s.god.group] + '에 듭니다. ' + roleSentence(s.dayStemEl, dec);
    if (s.approxDate) b += ' 오래된 종목이라 자료에 남은 가장 이른 거래일을 썼으며, 실제 상장일과 다를 수 있습니다.';
    return [a, b, relText(s, p)];
  }
  function stockLead(rd) {
    var st = rd.stock.stocks;
    return '국내와 미국 ' + st.evaluated.toLocaleString('ko-KR') + '개 종목의 기운을 견주고, 그중 ' + st.total.toLocaleString('ko-KR') + '개에서 다섯을 가렸습니다. 점수는 업종 50점, 일주 30점, 합과 충 20점의 합입니다. 시세와 실적은 반영하지 않습니다.';
  }

  /* ---------- 시기 ---------- */
  function yearText(rd) {
    var cal = rd.stock.calendar, dec = rd.decision, j = rd.stock.type.jae;
    var s = cal.year + '년은 ' + ganjiK(cal.yearStem, cal.yearBranch) + '년입니다. 천간 ' + STEM_K[cal.yearStem] + josa(STEM_K[cal.yearStem], '은는') + ' ' + el(STEM_EL[cal.yearStem]) + ', 지지 ' + BR_K[cal.yearBranch] + josa(BR_K[cal.yearBranch], '은는') + ' ' + el(BR_EL[cal.yearBranch]) + '의 기운입니다.';
    if (cal.yearFit >= 0.35) s += ' 이 명식에 필요한 기운이 살아나는 해입니다.';
    else if (cal.yearFit <= -0.35) s += ' 이 명식이 꺼리는 기운이 강한 해입니다. 마음이 급해지기 쉬우니 한 박자 늦추어 살피는 해로 읽습니다.';
    else s += ' 필요한 기운과 꺼리는 기운이 섞여 있어, 달마다의 강약을 살피는 것이 좋습니다.';
    if (cal.yearJae) s += ' 재성인 ' + elJ(j.el, '이가') + ' 드는 해이기도 합니다.' + (j.fit < 0 ? ' 이 명식에는 재성이 짐이 되는 기운이므로 욕심을 줄이는 해로 읽습니다.' : ' ' + JAE_MEAN);
    return s;
  }
  function monthLabel(m) { return m.start.m + '월 ' + m.start.d + '일부터 ' + m.end.m + '월 ' + m.end.d + '일 전까지'; }
  function monthReason(m, rd) {
    var dec = rd.decision, se = STEM_EL[m.stem], be = BR_EL[m.branch];
    var s = '천간 ' + STEM_K[m.stem] + josa(STEM_K[m.stem], '은는') + ' ' + EL_K[se] + '(' + dec.roleByEl[se] + '), 지지 ' + BR_K[m.branch] + josa(BR_K[m.branch], '은는') + ' ' + EL_K[be] + '(' + dec.roleByEl[be] + ')입니다. ';
    s += m.grade === 'top' ? '필요한 기운이 뚜렷이 살아나는 달입니다.' : m.grade === 'good' ? '필요한 기운이 받쳐 주는 달입니다.' : m.grade === 'even' ? '기운이 섞여 평이한 달입니다.' : (m.rawFit <= -0.35 ? '꺼리는 기운이 강한 달입니다.' : '기운은 나쁘지 않으나 충으로 깎인 달입니다.');
    if (m.clashDay) s += ' 일지와 충이 들어 마음이 흔들리기 쉽습니다.';
    if (m.clashYear) s += ' 띠와 충이 듭니다.';
    if (m.jaeShare > 0) s += ' 재성이 드는 달입니다.';
    return s;
  }
  var JAE_MEAN = '재성이 든다는 것은 재물을 다룰 일이 늘어난다는 뜻이며, 재물이 늘어난다는 뜻은 아닙니다.';
  function ganjiRead(g) {
    var a = STEM_H.indexOf(g.charAt(0)), b = BR_H.indexOf(g.charAt(1));
    return a >= 0 && b >= 0 ? STEM_K[a] + BR_K[b] + '(' + g + ')' : g;
  }
  function daeunText(rd) {
    var du = rd.stock.daeun, j = rd.stock.type.jae;
    if (!du) return '';
    var cur = du.current >= 0 ? du.list[du.current] : null, first = du.list[0], s, from = du.current, said = false;
    if (!cur) {
      s = '아직 첫 대운이 들기 전입니다. 첫 대운은 ' + first.age + '세(' + first.year + '년)부터 드는 ' + ganjiRead(first.ganji) + ' 대운입니다.';
      if (first.jae) { s += ' 이 대운에 재성인 ' + elJ(j.el, '이가') + ' 듭니다.'; said = true; }
      from = 0;
    } else {
      s = '지금은 ' + cur.age + '세부터 드는 ' + ganjiRead(cur.ganji) + ' 대운입니다. ' +
        (cur.grade === 'good' ? '필요한 기운이 받쳐 주는 십 년입니다.' : cur.grade === 'poor' ? '꺼리는 기운이 강한 십 년으로, 서두르지 않고 살피는 때로 읽습니다.' : '필요한 기운과 꺼리는 기운이 섞인 십 년입니다.');
      if (cur.jae) { s += ' 재성인 ' + elJ(j.el, '이가') + ' 드는 대운이기도 합니다.'; said = true; }
    }
    var next = null;
    du.list.forEach(function (x, i) { if (!next && i > from && x.jae) next = x; });
    if (next) { s += ' 다음으로 재성이 드는 대운은 ' + next.age + '세(' + next.year + '년)부터입니다.'; said = true; }
    if (said) s += ' ' + JAE_MEAN;
    return s;
  }

  /* ---------- 요약 ---------- */
  function summaryText(rd) {
    var dec = rd.decision, dm = C.DAY_MASTER[rd.dayStem], t = rd.stock.type;
    return dm.name + ' 일간, ' + C.STRENGTH_SHORT[dec.category] + ' 명식입니다. 재성은 ' + igo(t.jae.el) + ' 투자 기질은 ' + TYPES[t.key].name + '입니다.';
  }

  var SHORT_NOTE = '전통 명리의 관점을 옮긴 오락용 풀이이며, 투자 권유도 투자 판단의 근거도 아닙니다.';
  var TYPE_NOTE = '투자 방법이 아니라 기질을 돌아보는 글입니다.';
  var STOCK_NOTE = '기운의 맞고 다름을 견준 결과이며, 사거나 팔라는 뜻이 아닙니다. 사주와 투자 성과 사이에 검증된 관계는 없고, 주식 투자는 원금을 잃을 수 있습니다.';
  var ORDER_NOTE = '명리 점수순으로 표시합니다. 한 업종은 두 종목까지이며 순서에 투자 의미는 없습니다.';
  var PICK_NOTE = '점수가 낮다고 팔라는 뜻이 아니고, 높다고 사라는 뜻도 아닙니다. 시세와 실적은 보지 않았습니다.';
  var CAL_WARN = '해와 달의 기운은 이 명식의 흐름을 읽은 것이며, 사고파는 때를 뜻하지 않습니다. 주가의 흐름과는 관계가 없습니다.';
  var MONTH_UP = '기운이 실리는 달', MONTH_DOWN = '기운이 눌리는 달';
  var CAL_NOTE = '달은 절기를 기준으로 나눈 절기월입니다. 막대가 길수록 이 명식에 필요한 기운이 강한 달입니다.';
  function method(stockData) {
    var M = C.METHOD, n = stockData && stockData.list ? stockData.list.length : 0, asOf = stockData ? stockData.asOf : '';
    return [
      M[0], M[1], M[2],
      ['신강약', '일간을 돕는 비겁과 인성의 비중으로 봅니다. 다섯 기운 가운데 둘이므로 40%를 균형점으로 삼아, 45% 이상은 신강, 35% 미만은 신약으로 나눕니다. 균형점에 가까울수록 점수 차이를 줄였습니다.'],
      M[4],
      ['투자 기질', '십성 다섯 무리(비겁, 식상, 재성, 관성, 인성)의 세력과 일간을 돕는 기운의 비중으로 아홉 유형 가운데 하나를 가립니다. 재성 6% 미만은 나그네, 재성 28% 이상이면서 일간을 돕는 기운이 40% 미만이면 보부상, 비겁이 32% 이상으로 가장 큰 무리이면서 재성 15% 미만이면 씨름꾼, 식상 22% 이상이면서 재성 12% 이상이면 장인, 재성 22% 이상이면서 일간을 돕는 기운이 40% 이상이면 곳간지기(정재가 앞서거나 비슷할 때)나 객주(편재가 앞설 때), 관성 28% 이상은 파수꾼, 인성 28% 이상은 서생입니다. 위에서부터 차례로 보아 먼저 맞는 유형으로 정합니다. 어디에도 들지 않으면, 가장 큰 무리가 32%에 못 미칠 때 저울잡이로 보고, 그렇지 않으면 가장 큰 무리를 따라 씨름꾼(비겁)이나 장인(식상)으로 봅니다. 정재와 편재는 지장간까지 넣어 견줍니다.'],
      ['업종의 오행', '업종 스물여섯 개마다 오행 구성을 10으로 나누어 적고, 명식에 필요한 기운과 견줍니다. 구성은 업의 성질을 오행으로 읽은 해석 값이며 통계가 아닙니다. 업황과 실적, 주가는 보지 않습니다.'],
      ['종목의 사주', '상장일의 연주, 월주, 일주를 씁니다. 시각은 쓰지 않으며, 절기가 바뀌는 날에 상장한 종목은 그날 낮 12시 기준으로 월주를 정합니다. 이전 상장이나 분할로 다시 상장한 종목은 지금 종목의 상장일을 따릅니다.'],
      ['종목 궁합 점수', '100점 가운데 업종의 기운 50, 상장일 일주가 명식에 필요한 기운인지 30, 내 일지와 일간, 띠가 종목의 간지와 이루는 합과 충 20으로 나눕니다(형과 같은 글자도 함께 봅니다. 삼합은 두 글자가 만난 반합으로 셉니다). 80점 이상은 결이 매우 같음, 65점 이상은 결이 같음, 45점 이상은 보통, 그 아래는 결이 다름으로 적습니다. 같은 명식과 같은 종목이면 같은 점수가 나옵니다. 종목표나 계산 기준을 고치면 달라질 수 있습니다.'],
      ['기운이 맞는 종목', '국내와 미국 ' + (stockData.allCount || n).toLocaleString('ko-KR') + '개 종목을 같은 식으로 계산합니다. 업종 미분류, 어림 날짜, 국내 관리종목, 미국 재무·공시 유의 표시를 뺀 ' + (stockData.pool || stockData.list).length.toLocaleString('ko-KR') + '개(' + asOf + ' 기준)에서 다섯을 가립니다. 한 업종은 두 개까지입니다. 점수가 같을 때만 국내와 미국의 시가총액을 한 줄로 비교하며, 시가총액을 모르면 동점 가운데 뒤에 놓고 종목코드순으로 가릅니다. 실적이나 거래량은 반영하지 않습니다.'],
      ['찾아볼 수 있는 종목', '코스피, 코스닥, 뉴욕증시, 나스닥에 상장한 종목' + (stockData && stockData.allCount ? ' ' + stockData.allCount + '개' : '') + '를 이름이나 종목코드, 티커로 찾아 같은 점수식으로 궁합을 볼 수 있습니다. 기업인수목적회사와 우선주, 펀드는 뺐습니다. 미국 종목은 상장일 대신 첫 거래일을 쓰고, 업종은 거래소의 산업 분류를 이 표의 업종으로 옮겨 적은 것이라 실제 사업과 어긋날 수 있습니다. 찾아볼 수 있다는 것이 그 종목을 권한다는 뜻은 아닙니다.'],
      ['열두 달의 기운', '절기월의 천간과 지지가 명식에 필요한 기운인지로 점수를 매깁니다. 재성이 반가운 명식이면 재성의 달에 조금 더하고, 일지나 띠와 충이 드는 달은 뺍니다. 날짜 단위는 보지 않습니다. 해는 입춘에 바뀝니다.']
    ];
  }
  var NOTICE = [
    '이 풀이는 전통 명리학의 관점을 정리한 오락과 참고용 자료입니다. 투자 권유가 아니며, 특정 종목을 사거나 팔도록 권하지 않습니다.',
    '사주와 투자 성과 사이에 검증된 관계는 없습니다. 궁합 점수는 명식과 업종, 상장일의 간지만으로 계산하며 시세와 실적, 기업 가치는 전혀 반영하지 않습니다.',
    '주식 투자는 원금을 잃을 수 있으며, 투자 판단과 그 결과의 책임은 투자자 본인에게 있습니다. 그루잡이는 금융회사가 아니며, 이용자의 재산과 투자 목적, 보유 종목은 묻지도 반영하지도 않고 투자 상담을 하지 않습니다.',
    '입력하신 생년월일시는 이 기기 안에서만 계산하며 서버로 보내지 않습니다.',
    '풀이 문장은 미리 써 둔 풀이 사전에서 규칙에 따라 조합합니다. 실행 중에 AI가 문장을 지어내지 않으므로 같은 명식과 같은 조건에는 같은 풀이가 나옵니다. 종목표나 계산 기준을 고치면 달라질 수 있습니다. 일러스트는 AI로 생성했습니다.'
  ];

  var API = {
    DAY_TEXT: DAY_TEXT, strengthText: strengthText, primaryText: primaryText, EL_BIZ: EL_BIZ,
    TYPES: TYPES, typeView: typeView, GROUP_MEAN: GROUP_MEAN, GROUP_SHORT: GROUP_SHORT, typeBasis: typeBasis, jaeText: jaeText,
    scoreLabel: scoreLabel, stockLabel: stockLabel, stockGrade: stockGrade, sectorLead: sectorLead, sectorReasons: sectorReasons,
    stockLead: stockLead, stockReasons: stockReasons, ganjiK: ganjiK, fmtDate: fmtDate,
    yearText: yearText, monthLabel: monthLabel, monthReason: monthReason, daeunText: daeunText,
    summaryText: summaryText, SHORT_NOTE: SHORT_NOTE, CAL_NOTE: CAL_NOTE, method: method, NOTICE: NOTICE,
    TYPE_NOTE: TYPE_NOTE, STOCK_NOTE: STOCK_NOTE, ORDER_NOTE: ORDER_NOTE, PICK_NOTE: PICK_NOTE, CAL_WARN: CAL_WARN, MONTH_UP: MONTH_UP, MONTH_DOWN: MONTH_DOWN
  };
  root.GR_CONTENT = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
