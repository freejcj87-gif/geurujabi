/* 터잡이 풀이 사전 (content.js)
 * 모든 문장은 미리 써 둔 것이며, 판정 결과(analysis.js)에 따라 규칙대로 조합한다.
 * 실행 중에 문장을 새로 지어내지 않으므로 같은 명식에는 같은 글이 나온다.
 */
(function (root) {
  'use strict';

  var EL_K = ['목', '화', '토', '금', '수'];
  var EL_H = ['木', '火', '土', '金', '水'];
  var BR_K = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var BR_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var WEEK = ['일', '월', '화', '수', '목', '금', '토'];

  /* ---------- 조사 ---------- */
  function lastHangul(word) {
    for (var i = word.length - 1; i >= 0; i--) {
      var c = word.charCodeAt(i);
      if (c >= 0xAC00 && c <= 0xD7A3) return c;
    }
    return 0;
  }
  function josa(word, pair) {
    var c = lastHangul(String(word));
    var jong = c ? (c - 0xAC00) % 28 : 0;
    var has = jong !== 0;
    switch (pair) {
      case '은는': return has ? '은' : '는';
      case '이가': return has ? '이' : '가';
      case '을를': return has ? '을' : '를';
      case '과와': return has ? '과' : '와';
      case '으로': return (has && jong !== 8) ? '으로' : '로';
      default: return '';
    }
  }
  function w(word, pair) { return word + josa(word, pair); }
  function el(e) { return EL_K[e] + '(' + EL_H[e] + ')'; }
  function elJ(e, pair) { return el(e) + josa(EL_K[e], pair); }

  /* ---------- 일간 ---------- */
  var DAY_MASTER = [
    { name: '갑목(甲木)', image: '곧게 뻗는 큰 나무', text: '갑목(甲木)은 하늘로 곧게 뻗는 큰 나무의 기운입니다. 한번 뿌리 내린 자리에 오래 머무는 성정이라, 집터를 고를 때도 당장의 편의보다 오래 살 만한 바탕인지를 먼저 보는 것이 맞습니다.' },
    { name: '을목(乙木)', image: '담장을 타는 덩굴과 화초', text: '을목(乙木)은 담장을 타고 오르는 덩굴과 화초의 기운입니다. 둘레에 맞춰 유연하게 자리를 잡는 힘이 있어, 집 자체보다 동네의 분위기와 이웃 환경이 삶의 질을 크게 좌우합니다.' },
    { name: '병화(丙火)', image: '만물을 비추는 태양', text: '병화(丙火)는 만물을 고루 비추는 태양의 기운입니다. 트인 곳에서 기운이 살아나므로, 앞이 막히지 않고 볕이 깊이 드는 집이 잘 맞습니다.' },
    { name: '정화(丁火)', image: '어둠을 밝히는 등불', text: '정화(丁火)는 어둠을 밝히는 등불과 촛불의 기운입니다. 센 바람 앞에서는 흔들리기 쉬워, 사방이 트인 높은 자리보다 아늑하게 감싸인 터에서 안정감을 얻습니다.' },
    { name: '무토(戊土)', image: '너른 대지와 큰 산', text: '무토(戊土)는 너른 대지와 큰 산의 기운입니다. 묵직하게 중심을 잡는 성정이라, 지반이 단단하고 주변이 번잡하지 않은 터에서 본래의 힘이 드러납니다.' },
    { name: '기토(己土)', image: '곡식을 기르는 논밭', text: '기토(己土)는 곡식을 길러 내는 논밭의 기운입니다. 생활의 실속을 중히 여기므로, 겉모습보다 동선과 수납, 장보기와 통학 같은 일상의 편의가 갖춰진 집이 맞습니다.' },
    { name: '경금(庚金)', image: '다듬기 전의 원석과 무쇠', text: '경금(庚金)은 다듬기 전의 원석과 무쇠의 기운입니다. 결단이 빠르고 구획이 분명한 것을 좋아해, 잘 정돈된 단지와 반듯한 구조의 집에서 편안함을 느낍니다.' },
    { name: '신금(辛金)', image: '세공을 마친 보석', text: '신금(辛金)은 세공을 마친 보석의 기운입니다. 섬세하고 깔끔한 환경이 필요하므로, 소음과 먼지가 적고 관리 상태가 좋은 집을 먼저 살피는 것이 좋습니다.' },
    { name: '임수(壬水)', image: '바다와 큰 강', text: '임수(壬水)는 바다와 큰 강의 기운입니다. 흐름이 막히면 답답해하는 성정이라, 시야가 열려 있고 교통의 흐름이 좋은 자리가 잘 맞습니다.' },
    { name: '계수(癸水)', image: '만물을 적시는 비와 이슬', text: '계수(癸水)는 만물을 적시는 비와 이슬의 기운입니다. 조용히 스며드는 힘이 있어, 번화한 대로변보다 한 켜 물러난 차분한 주거지에서 기운이 맑아집니다.' }
  ];

  /* ---------- 신강약 ---------- */
  var STRENGTH_LABEL = { vstrong: '태강(太强)', strong: '신강(身强)', bal_strong: '중화에 가까운 신강', bal_weak: '중화에 가까운 신약', weak: '신약(身弱)', vweak: '태약(太弱)' };
  var STRENGTH_SHORT = { vstrong: '태강', strong: '신강', bal_strong: '중화(신강 쪽)', bal_weak: '중화(신약 쪽)', weak: '신약', vweak: '태약' };
  function strengthText(dec) {
    var S = dec.strength;
    switch (dec.category) {
      case 'vstrong': return '일간을 돕는 기운(비겁과 인성)이 전체의 ' + S + '%로, 매우 강한 태강(太强) 명식입니다. 스스로의 힘이 넘치는 구조이므로 넘치는 기운을 덜어 내거나 다스려 주는 환경이 필요합니다.';
      case 'strong': return '일간을 돕는 기운(비겁과 인성)이 ' + S + '%로 신강(身强)한 명식입니다. 자기 힘이 충분하므로, 그 힘을 덜어 내거나 다스릴 기운을 집터에서 보태는 것이 좋습니다.';
      case 'bal_strong': return '일간을 돕는 기운(비겁과 인성)이 ' + S + '%로, 균형점인 40%에 가깝습니다. 중화(中和)에 가까우면서 신강 쪽으로 조금 기운 명식입니다. 균형이 좋은 편이라 터의 기운은 크게 바꾸기보다 살짝 덜어 주는 방향이 맞고, 터에 따른 차이도 크지 않습니다.';
      case 'bal_weak': return '일간을 돕는 기운(비겁과 인성)이 ' + S + '%로, 균형점인 40%에 가깝습니다. 중화(中和)에 가까우면서 신약 쪽으로 조금 기운 명식입니다. 균형이 좋은 편이라 터의 기운은 크게 바꾸기보다 살짝 보태 주는 방향이 맞고, 터에 따른 차이도 크지 않습니다.';
      case 'weak': return '일간을 돕는 기운(비겁과 인성)이 ' + S + '%에 그쳐 신약(身弱)한 명식입니다. 바깥에서 요구하는 것에 비해 내 힘이 모자란 구조이므로, 일간을 받쳐 주는 기운을 집터에서 채우는 것이 먼저입니다.';
      default: return '일간을 돕는 기운(비겁과 인성)이 ' + S + '%로 매우 약한 태약(太弱) 명식입니다. 일간이 기댈 곳이 적은 구조이므로, 일간을 받쳐 주는 기운을 집터에서 채우는 것이 먼저입니다.';
    }
  }
  function extremeNote(dec) {
    if (!dec.extreme) return '';
    var kind = dec.strongSide ? '전왕격(專旺格)' : '종격(從格)';
    return '한쪽으로 크게 치우친 명식은 ' + kind + '에 해당하는지에 따라 풀이가 달라질 수 있습니다. 이 풀이는 일반적인 억부법을 따랐습니다.';
  }

  /* ---------- 용신 ---------- */
  function yongText(dec) {
    var y = dec.yongEl, h = dec.heeEl, c = dec.causeEl;
    var mild = dec.category === 'bal_strong' || dec.category === 'bal_weak';
    switch (dec.caseKey) {
      case 'strong_bi_gwan':
        return '일간과 같은 ' + el(c) + '의 세력(비겁)이 ' + (mild ? '조금 앞서 있습니다.' : '일간을 강하게 받치고 있습니다.') + ' 이를 다스리는 관성 ' + elJ(y, '을를') + ' 용신으로 삼고, 관성을 받쳐 주는 재성 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
      case 'strong_bi_sik':
        return '일간과 같은 ' + el(c) + '의 세력(비겁)이 ' + (mild ? '조금 앞서 있고' : '일간을 강하게 받치고 있고') + ', 이를 다스릴 관성은 힘을 쓰기 어려운 구조입니다. 그래서 넘치는 기운을 자연스럽게 흘려보내는 식상 ' + elJ(y, '을를') + ' 용신으로, 그 흐름을 이어받는 재성 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
      case 'strong_in_jae':
        return '일간을 낳아 주는 ' + el(c) + '의 세력(인성)이 ' + (mild ? '조금 앞서 있습니다.' : '지나쳐, 받기만 하고 쓰지 못하는 구조입니다.') + ' 인성을 눌러 주는 재성 ' + elJ(y, '을를') + ' 용신으로, 재성을 살리는 식상 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
      case 'weak_gwan_in':
        return '일간을 누르는 ' + el(c) + '의 세력(관성)이 ' + (mild ? '조금 앞서 있습니다.' : '큰 구조입니다.') + ' 그 힘을 받아 일간에게 건네주는 인성 ' + elJ(y, '을를') + ' 용신으로, 일간과 어깨를 맞대는 비겁 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
      case 'weak_sik_in':
        return '일간의 기운이 ' + el(c) + '의 세력(식상)으로 ' + (mild ? '조금 더 새어 나가는 구조입니다.' : '많이 새어 나가는 구조입니다.') + ' 새는 기운을 잡아 주는 인성 ' + elJ(y, '을를') + ' 용신으로, 일간과 어깨를 맞대는 비겁 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
      default:
        return '일간이 다스려야 할 ' + el(c) + '의 세력(재성)이 ' + (mild ? '일간보다 조금 무겁습니다.' : '일간에 비해 무거운 구조입니다.') + ' 함께 짐을 나눠 드는 비겁 ' + elJ(y, '을를') + ' 용신으로, 일간을 길러 주는 인성 ' + elJ(h, '을를') + ' 희신으로 씁니다.';
    }
  }
  function johuText(dec, monthBranch) {
    var j = dec.johu;
    if (!j) return '';
    var winter = j.season === 'winter', e = el(j.el);
    var head = BR_K[monthBranch] + '월(' + BR_H[monthBranch] + '月) ' + (winter ? '겨울' : '여름');
    var have = '일간을 뺀 자리의 ' + e + ' 기운이 ' + j.have + '%';
    if (j.level === 'urgent') {
      var s = head + '에 태어났는데 ' + have + '뿐이라 ' + (winter ? '차갑습니다.' : '뜨겁고 메마릅니다.') + ' 조후(調候)로 보면 ' + e + (winter ? '의 온기를 채우는 일이 급합니다.' : '의 기운으로 식히는 일이 급합니다.');
      if (j.override) s += ' 억부로는 ' + j.role + '에 해당하지만, 계절이 이처럼 치우친 명식은 조후를 앞세워 조후용신으로 씁니다.';
      return s;
    }
    if (j.level === 'advised') return head + '에 태어났고 ' + have + '로 넉넉하지 않습니다. 조후(調候)로 보아 ' + e + (winter ? '의 온기를 보태면 좋습니다.' : '의 기운을 보태면 좋습니다.');
    if (j.level === 'conflict') return head + '에 태어났고 ' + have + '로 넉넉하지 않습니다. 다만 억부로는 덜어야 할 기운(' + j.role + ')이라 조후(調候)로 따로 보태지는 않았습니다.';
    return head + ' 출생이지만 ' + have + '로 충분해, 조후(調候)는 따로 보태지 않았습니다.';
  }
  function primaryText(dec) {
    var p = dec.primaryEl, s = dec.secondaryEl, j = dec.johu;
    if (p !== dec.yongEl) {
      return '억부로는 ' + elJ(dec.yongEl, '이가') + ' 용신이지만 이 명식은 조후가 더 급합니다. 그래서 집터에서는 ' + elJ(p, '을를') + ' 먼저 쓰고 ' + elJ(s, '으로') + ' 받칩니다.';
    }
    if (j && j.level === 'urgent' && j.override && s === j.el) {
      return '그래서 집터에서는 용신 ' + elJ(p, '을를') + ' 먼저 쓰고, 조후로 급한 ' + elJ(s, '으로') + ' 받칩니다.';
    }
    return '집터에서는 ' + elJ(p, '을를') + ' 먼저 쓰고 ' + elJ(s, '으로') + ' 받칩니다.';
  }

  /* ---------- 오행별 집터 ---------- */
  var ELEMENT = [
    {
      keyword: '숲과 나무', place: '숲과 큰 공원이 가까운 곳',
      facing: '동향, 남동향', floors: '3층, 8층처럼 끝자리가 3과 8인 층',
      env: '산책로와 수목이 풍부한 단지, 창밖으로 나무가 보이는 집',
      interior: '원목 가구와 마루, 초록과 청록 계열의 패브릭, 키 큰 화분',
      layout: '침대 머리와 책상을 동쪽 벽에 두면 아침 기운을 받기 좋습니다.',
      avoid: '숲에 깊이 파묻혀 볕이 들지 않는 집'
    },
    {
      keyword: '볕과 온기', place: '볕이 깊이 들고 활기가 도는 곳',
      facing: '남향', floors: '2층, 7층처럼 끝자리가 2와 7인 층',
      env: '앞 동에 가리지 않는 남쪽 조망, 상권과 문화 시설이 가까운 밝은 동네',
      interior: '따뜻한 색온도의 조명, 붉은색과 주황, 자주 계열의 포인트',
      layout: '거실을 남쪽에 두고 낮 동안 커튼을 걷어 볕을 충분히 들입니다.',
      avoid: '직사광이 지나치게 강한 서향 고층, 유흥가 한복판'
    },
    {
      keyword: '흙과 터', place: '지반이 평탄하고 오래 자리 잡은 주거지',
      facing: '남서향, 북동향', floors: '5층, 10층처럼 끝자리가 5와 0인 층',
      env: '경사가 완만한 대단지의 가운데 동, 땅과 가까운 저층부',
      interior: '황토색과 베이지, 갈색 계열, 도자기와 석재, 낮고 묵직한 가구',
      layout: '거실 한가운데를 비워 정돈해 두면 집의 중심에 기운이 고입니다.',
      avoid: '산자락을 깊이 깎아 만든 터, 오래 이어지는 공사장 옆'
    },
    {
      keyword: '바위와 쇠', place: '구획이 반듯하게 정돈된 곳',
      facing: '서향, 북서향', floors: '4층, 9층처럼 끝자리가 4와 9인 층',
      env: '격자형으로 계획된 신도시와 업무 지구 인근, 바위산의 능선이 보이는 터',
      interior: '흰색과 회색, 금속 소재, 둥근 거울과 시계, 군더더기 없는 수납',
      layout: '서쪽 창에는 빛을 걸러 주는 커튼을 달아 오후 볕을 부드럽게 다스립니다.',
      avoid: '철로와 고가도로, 송전탑이 바로 보이는 집'
    },
    {
      keyword: '물과 흐름', place: '강과 호수, 하천이 가까운 곳',
      facing: '북향, 또는 물을 바라보는 향', floors: '1층, 6층처럼 끝자리가 1과 6인 층',
      env: '강변과 호수, 하천 산책로가 닿는 단지, 물길이 터를 감싸듯 흐르는 자리',
      interior: '남색과 먹색, 짙은 회색 계열, 유리와 곡선 형태, 작은 수반',
      layout: '북쪽 방을 서재나 침실로 쓰면 차분한 기운을 받기 좋습니다. 북향은 채광이 약하므로 물 가까운 입지로 대신하는 편이 현실적입니다.',
      avoid: '반지하나 습한 저지대, 물가에 지나치게 바짝 붙은 집'
    }
  ];

  /* ---------- 방위 ---------- */
  function directionText(reading) {
    var dec = reading.decision, dirs = reading.directions;
    function names(filterFn) {
      return dirs.filter(filterFn).map(function (d) { return d.name; });
    }
    var best = names(function (d) { return d.el === dec.primaryEl; });
    var next = names(function (d) { return d.el === dec.secondaryEl; });
    var worst = names(function (d) { return d.el === dec.worstEl; });
    var s = '가장 좋은 방위는 ' + best.join('쪽과 ') + '쪽입니다. ' + elJ(dec.primaryEl, '이가') + ' 깃드는 방위이기 때문입니다. ';
    s += '그다음은 ' + el(dec.secondaryEl) + '의 방위인 ' + next.join('쪽과 ') + '쪽입니다. ';
    s += worst.join('쪽과 ') + '쪽은 ' + dec.roleByEl[dec.worstEl] + ' ' + el(dec.worstEl) + '의 방위라 우선순위를 낮춥니다.';
    return s;
  }
  function tabooText(reading) {
    var t = reading.taboo, tm = reading.timing, dec = reading.decision, dirs = reading.directions;
    function nm(list) { return list.map(function (d) { return d.name; }).join('쪽과 ') + '쪽'; }
    function clear(d) { return !d.samsal && !d.daejanggun; }
    var s = tm.year + '년(' + tm.yearGanji + '년)의 삼살방은 ' + t.samsalName + '쪽, 대장군방은 ' + t.daejanggunName + '쪽입니다. ';
    var best = dirs.filter(function (d) { return d.el === dec.primaryEl; });
    var hitS = best.filter(function (d) { return d.samsal; });
    var hitD = best.filter(function (d) { return d.daejanggun && !d.samsal; });
    if (hitS.length || hitD.length) {
      var parts = [];
      if (hitS.length) parts.push(nm(hitS) + '이 삼살방');
      if (hitD.length) parts.push(nm(hitD) + '이 대장군방');
      var free = best.filter(clear);
      if (!free.length) free = dirs.filter(function (d) { return d.el === dec.secondaryEl && clear(d); });
      s += '길방 가운데 ' + parts.join(', ') + '과 겹칩니다. ';
      s += free.length
        ? '이 해에 옮긴다면 ' + nm(free) + '을 먼저 보는 편이 좋습니다. '
        : '이 해에는 방위보다 동네의 기운과 날을 고르는 데 무게를 두는 편이 좋습니다. ';
    }
    s += reading.regions.origin.isHome
      ? '지금 사는 곳에서 이 방향으로 옮기는 이사는 예부터 꺼려 왔으므로, 해당하는 동네는 점수를 낮추고 표시해 두었습니다.'
      : '방위는 지금 사는 곳에서 본 방향입니다. 지금 사는 곳을 고르면 동네마다 이사 방향을 따져 점수에 반영하고, 이 방향에 걸리는 동네를 가려서 보여 드립니다.';
    return s;
  }

  /* ---------- 동네 ---------- */
  function scoreLabel(score) { return score >= 85 ? '매우 잘 맞음' : score >= 72 ? '잘 맞음' : score >= 58 ? '무난함' : '아쉬움'; }
  function regionReasons(r, reading) {
    var dec = reading.decision, out = [];
    if (r.basis) out.push(r.basis);
    var tops = r.topEls && r.topEls.length ? r.topEls : [r.topEl];
    if (tops.length === 1) {
      out.push('이 동네에서 가장 두드러진 기운은 ' + el(tops[0]) + '이며, 이 명식에서는 ' + dec.roleByEl[tops[0]] + '에 해당합니다.');
    } else {
      var names = tops.length === 2 ? elJ(tops[0], '과와') + ' ' + el(tops[1]) : tops.map(el).join(', ');
      var roles = tops.map(function (e) { return dec.roleByEl[e]; });
      out.push('이 동네에서 두드러진 기운은 ' + names + '이며, 이 명식에서는 각각 ' + (roles.length === 2 ? roles[0] + '과 ' + roles[1] : roles.join(', ')) + '에 해당합니다.');
    }
    if (r.dir >= 0) {
      out.push('지금 사는 ' + reading.regions.origin.name + '에서 ' + r.dirName + '쪽 약 ' + r.distKm + 'km입니다. ' + el(r.dirEl) + '의 방위로 ' + dec.roleByEl[r.dirEl] + '에 해당합니다.');
    } else if (r.near) {
      out.push('지금 사는 곳과 같은 생활권이라 방위의 영향은 따로 더하지 않았습니다.');
    }
    if (r.samsal) out.push(reading.timing.year + '년에는 삼살방에 걸려 점수를 낮췄습니다. 이 해에 옮긴다면 다른 후보를 먼저 살피는 편이 좋습니다.');
    else if (r.daejanggun) out.push(reading.timing.year + '년에는 대장군방에 걸려 점수를 조금 낮췄습니다.');
    return out;
  }
  function priceText(r) {
    function f(v) { return v == null ? '자료 없음' : v.toFixed(1) + '억'; }
    return { sale: f(r.sale84), jeonse: f(r.jeonse84) };
  }

  /* ---------- 시기 ---------- */
  function yearText(reading) {
    var tm = reading.timing, A = root.TJ_ANALYSIS;
    var se = A.STEM_EL[tm.yearStem], be = A.BR_EL[tm.yearBranch];
    var s = tm.year + '년은 ' + tm.yearGanji + '년으로, ' + (se === be ? el(se) : elJ(se, '과와') + ' ' + el(be)) + ' 기운의 해입니다. ';
    if (tm.yearFit >= 0.35) s += '필요한 기운을 돕는 해라 터를 옮기기에 흐름이 좋습니다.';
    else if (tm.yearFit <= -0.35) s += '꺼리는 기운이 힘을 얻는 해이므로, 달과 날을 더 신중하게 고르는 편이 좋습니다.';
    else s += '길흉이 한쪽으로 치우치지 않는 해입니다. 해보다 달과 날을 잘 고르는 것이 중요합니다.';
    return s;
  }
  function monthLabel(m) { return m.start.m + '월 ' + m.start.d + '일부터 ' + m.end.m + '월 ' + (m.end.d) + '일 전까지'; }
  function monthShort(m) { return m.start.m + '월'; }
  function monthReason(m, reading) {
    var A = root.TJ_ANALYSIS, dec = reading.decision;
    var se = A.STEM_EL[m.stem], be = A.BR_EL[m.branch];
    var s = m.ganji + '월은 ' + (se === be ? el(se) : elJ(se, '과와') + ' ' + el(be)) + ' 기운의 달입니다. ';
    var rs = dec.roleByEl[se], rb = dec.roleByEl[be];
    s += '이 명식에서는 ' + (rs === rb ? rs : rs + '과 ' + rb) + '에 해당합니다.';
    if (m.clashDay) s += ' 다만 일지와 충(沖)이 되는 달이라 변동이 커질 수 있습니다.';
    else if (m.clashYear) s += ' 다만 띠와 충(沖)이 되는 달입니다.';
    return s;
  }
  function dayLabel(d) { return d.m + '월 ' + d.d + '일(' + WEEK[d.weekday] + ')'; }
  function lunarLabel(d) { return '음력 ' + (d.lunarLeap ? '윤' : '') + d.lunarMonth + '월 ' + d.lunarDay + '일'; }

  function daeunText(reading) {
    var du = reading.daeun;
    if (!du || du.current < 0) return du ? '이사 예정 해는 아직 첫 대운이 시작되기 전입니다. 이 시기의 이사는 달과 날의 기운을 중심으로 봅니다.' : '';
    var c = du.list[du.current];
    var s = '이사 예정 해에는 ' + c.age + '세부터 시작된 ' + c.ganji + ' 대운을 지납니다. ';
    if (c.grade === 'good') s += '필요한 기운을 돕는 대운으로, 명리에서는 터를 옮기는 변화가 순하게 풀리는 시기로 봅니다.';
    else if (c.grade === 'poor') s += '꺼리는 기운이 힘을 얻는 대운으로, 명리에서는 변화보다 안정에 무게를 두는 시기로 봅니다. 달과 날을 더 꼼꼼히 고르는 편이 좋습니다.';
    else s += '길흉이 한쪽으로 치우치지 않는 대운입니다. 대운보다 해와 달, 날의 기운을 중심으로 보면 됩니다.';
    return s;
  }

  function summaryText(reading) {
    var dec = reading.decision, dm = DAY_MASTER[reading.dayStem];
    var best = reading.directions.filter(function (d) { return d.el === dec.primaryEl; }).map(function (d) { return d.name; });
    return dm.name + ' 일간, ' + STRENGTH_SHORT[dec.category] + ' 명식입니다. ' + elJ(dec.primaryEl, '이가') + ' 필요한 기운이며 ' + best.join('쪽과 ') + '쪽이 길방입니다.';
  }

  /* 기본 사주 풀이 첫머리: 집터 이야기는 넣지 않는다. */
  function sajuSummaryText(reading) {
    var dec = reading.decision, dm = DAY_MASTER[reading.dayStem];
    return dm.name + ' 일간, ' + STRENGTH_SHORT[dec.category] + ' 명식입니다. ' + elJ(dec.primaryEl, '이가') + ' 가장 필요한 기운이고, ' + elJ(dec.secondaryEl, '이가') + ' 이를 받칩니다.';
  }

  var METHOD = [
    ['연주와 월주', '입춘과 12절의 절입 시각을 기준으로 나눕니다. 날짜가 아니라 분 단위 시각으로 가릅니다. 절입 시각은 천문 계산값으로 한국천문연구원 발표와 1분까지 다를 수 있어, 절입 앞뒤 두 시간 안에 태어난 경우는 따로 알려 드립니다.'],
    ['일주와 시주', '서울 경도와 표준 자오선의 차이(약 32분)를 보정하고, 서머타임과 표준시 변경 이력을 반영합니다. 균시차는 넣지 않습니다. 자시는 정자시와 야자시 가운데 고를 수 있습니다. 한국에서 태어난 경우만 다루며, 보정 방식이 다른 만세력과는 시 경계 근처에서 시주가 다를 수 있습니다.'],
    ['오행 세력', '일간을 뺀 자리에 월지 30, 일지 18, 월간과 시간, 시지 각 12, 연간과 연지 각 8의 가중치를 주고, 지지는 지장간의 정기를 중심으로 나눕니다. 합과 충에 따른 변화는 반영하지 않습니다.'],
    ['신강약', '일간을 돕는 비겁과 인성의 비중으로 봅니다. 다섯 기운 가운데 둘이므로 40%를 균형점으로 삼아, 45% 이상은 신강, 35% 미만은 신약으로 나눕니다. 균형점에 가까울수록 터에 따른 점수 차이를 줄였습니다.'],
    ['용신', '억부법을 먼저 씁니다. 한겨울(亥子丑월)과 한여름(巳午未월) 출생은 조후를 함께 보며, 필요한 기운이 6% 미만이면 조후를 앞세웁니다. 종격과 화격 같은 특수격은 다루지 않습니다.'],
    ['방위', '후천팔괘의 오행 배속을 따릅니다. 동과 남동은 목, 남은 화, 남서와 북동은 토, 서와 북서는 금, 북은 수입니다.'],
    ['동네 점수', '동네의 지형과 환경, 지명에서 읽은 오행 구성과 지금 사는 곳에서 본 방위를 명식에 필요한 기운과 견준 값입니다. 오행 구성은 풍수 관점의 해석이며 통계가 아닙니다.'],
    ['삼살과 대장군', '이사 예정 해의 지지로 정하고, 지금 사는 곳에서 본 방향에 적용합니다. 해는 입춘에 바뀌므로, 입춘 전에 옮긴다면 이사 예정 해를 한 해 앞으로 골라 보아야 합니다.'],
    ['손 없는 날', '음력 끝자리가 9와 0인 날입니다. 띠나 일지와 충하는 날은 추천에서 뺍니다.']
  ];
  var NOTICE = [
    '이 풀이는 전통 명리학과 풍수의 관점을 정리한 참고 자료입니다. 부동산 매매나 임대차에 대한 자문 또는 중개가 아니며, 특정 단지나 매물을 권하지 않습니다.',
    '가격은 전용 84㎡로 환산한 지역 평균의 점추정입니다. 실제 시세는 단지와 층, 시점에 따라 크게 다릅니다.',
    '입력하신 생년월일시는 이 기기 안에서만 계산하며 서버로 보내지 않습니다.',
    '풀이 문장은 미리 써 둔 풀이 사전에서 규칙에 따라 조합합니다. 실행 중에 AI가 문장을 지어내지 않으므로 같은 명식에는 언제나 같은 풀이가 나옵니다. 일러스트는 AI로 생성했습니다.'
  ];

  root.TJ_CONTENT = {
    josa: josa, w: w, el: el, elJ: elJ,
    DAY_MASTER: DAY_MASTER, STRENGTH_LABEL: STRENGTH_LABEL, STRENGTH_SHORT: STRENGTH_SHORT, ELEMENT: ELEMENT,
    strengthText: strengthText, extremeNote: extremeNote, yongText: yongText, johuText: johuText, primaryText: primaryText,
    directionText: directionText, tabooText: tabooText, scoreLabel: scoreLabel, regionReasons: regionReasons, priceText: priceText,
    yearText: yearText, monthLabel: monthLabel, monthShort: monthShort, monthReason: monthReason, dayLabel: dayLabel, lunarLabel: lunarLabel,
    daeunText: daeunText, summaryText: summaryText, sajuSummaryText: sajuSummaryText, METHOD: METHOD, NOTICE: NOTICE, WEEK: WEEK
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TJ_CONTENT;
})(typeof window !== 'undefined' ? window : globalThis);
