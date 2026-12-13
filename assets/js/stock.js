/* 그루잡이 판정 규칙 (stock.js)
 * 실행 중 LLM 호출 없음. 같은 입력이면 언제나 같은 결과가 나온다.
 * 입력: analysis.js가 만든 풀이(명식, 오행 세력, 신강약, 용신, 절기월, 대운) + 업종표(GR_SECTORS) + 종목표(GR_STOCKS)
 * 출력: 투자 기질 유형, 업종 궁합, 종목 궁합, 한 해 열두 달의 기운
 * 시세, 실적, 밸류에이션은 전혀 쓰지 않는다. 명식과 업종, 상장일의 간지만 본다.
 */
(function (root) {
  'use strict';

  var A = root.TJ_ANALYSIS;
  var STEM_EL = A.STEM_EL, BR_EL = A.BR_EL, EL_KEY = A.EL_KEY;
  var MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8]; // 지지의 정기
  var POS_W = { year: [8, 8], month: [12, 30], day: [0, 18], hour: [12, 12] }; // [천간, 지지] 자리 가중치
  var GROUP_K = ['비겁', '식상', '재성', '관성', '인성'];
  var GOD_K = ['비견', '겁재', '식신', '상관', '편재', '정재', '편관', '정관', '편인', '정인'];

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function round1(v) { return Math.round(v * 10) / 10; }

  /* ---------- 지지의 합과 충 ---------- */
  function isChung(a, b) { return (a + 6) % 12 === b; }
  function isYukhap(a, b) { return (a + b) % 12 === 1; }                 // 子丑 寅亥 卯戌 辰酉 巳申 午未
  function isSamhap(a, b) { return a !== b && a % 4 === b % 4; }          // 申子辰 亥卯未 寅午戌 巳酉丑
  var HYEONG = [[2, 5], [5, 8], [2, 8], [1, 10], [10, 7], [1, 7], [0, 3]]; // 寅巳申 丑戌未 子卯
  var SELF_HYEONG = { 4: 1, 6: 1, 9: 1, 11: 1 };
  function isHyeong(a, b) { return HYEONG.some(function (h) { return (h[0] === a && h[1] === b) || (h[0] === b && h[1] === a); }); }
  function isStemHap(a, b) { return a !== b && (a + 5) % 10 === b; }      // 甲己 乙庚 丙辛 丁壬 戊癸
  function branchRel(a, b) {
    if (isChung(a, b)) return 'chung';
    if (isYukhap(a, b)) return isHyeong(a, b) ? 'haphyeong' : 'yukhap'; // 巳申은 합이면서 형
    if (isSamhap(a, b)) return 'samhap';
    if (isHyeong(a, b)) return 'hyeong';
    if (a === b) return SELF_HYEONG[a] ? 'jahyeong' : 'same';           // 辰辰 午午 酉酉 亥亥는 자형
    return 'none';
  }
  /* 십성: 상대 천간이 내 일간에게 무엇인가 */
  function godOf(dayStem, other) {
    var rel = (STEM_EL[other] - STEM_EL[dayStem] + 5) % 5, same = (other % 2) === (dayStem % 2);
    return { group: rel, groupName: GROUP_K[rel], name: GOD_K[rel * 2 + (same ? 0 : 1)] };
  }

  /* ---------- 투자 기질 유형 ---------- */
  // 십성 다섯 무리의 세력(%)과 신강약으로 위에서부터 차례로 가린다. 먼저 걸리는 유형 하나로 정한다.
  var TYPE_T = { noJae: 6, jaeHeavy: 28, bi: 32, biJaeMax: 15, sik: 22, sikJae: 12, jae: 22, gwan: 28, inn: 28, even: 32 };
  // 세력 계산과 같은 지장간 비중(analysis.js의 HIDDEN_W와 같은 표). 정재와 편재도 이 비중으로 가른다.
  var HIDDEN_W = [
    [[9, 1.0]], [[5, 0.6], [9, 0.2], [7, 0.2]], [[0, 0.6], [2, 0.3], [4, 0.1]], [[1, 1.0]],
    [[4, 0.6], [1, 0.2], [9, 0.2]], [[2, 0.6], [6, 0.3], [4, 0.1]], [[3, 0.7], [5, 0.3]], [[5, 0.6], [3, 0.2], [1, 0.2]],
    [[6, 0.6], [8, 0.3], [4, 0.1]], [[7, 1.0]], [[4, 0.6], [7, 0.2], [3, 0.2]], [[8, 0.6], [0, 0.3], [4, 0.1]]
  ];
  function jaeSplit(p) {
    var d = p.day.stem, de = STEM_EL[d], jeong = 0, pyeon = 0;
    function add(s, w) {
      if (!w || (STEM_EL[s] - de + 5) % 5 !== 2) return;
      if ((s % 2) === (d % 2)) pyeon += w; else jeong += w;
    }
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      var c = p[k]; if (!c) return;
      add(c.stem, POS_W[k][0]);
      HIDDEN_W[c.branch].forEach(function (h) { add(h[0], POS_W[k][1] * h[1]); });
    });
    return { jeong: jeong, pyeon: pyeon };
  }
  function investType(p, dec) {
    var g = dec.groups, T = TYPE_T, weak = !dec.strongSide, key, via = 'rule';
    var split = jaeSplit(p), diff = split.pyeon - split.jeong;
    // 자리 가중치 합 100 가운데 1 안쪽의 차이는 같은 세력으로 본다.
    var jaeKind = Math.abs(diff) < 1 ? 'mixed' : diff > 0 ? 'pyeon' : 'jeong';
    var top = 0;
    for (var i = 1; i < 5; i++) if (g[i] > g[top]) top = i;
    if (g[2] < T.noJae) key = 'nagne';
    else if (g[2] >= T.jaeHeavy && weak) key = 'bobu';
    else if (g[0] >= T.bi && g[2] < T.biJaeMax && top === 0) key = 'ssireum';
    else if (g[1] >= T.sik && g[2] >= T.sikJae) key = 'jangin';
    else if (g[2] >= T.jae && !weak) key = jaeKind === 'pyeon' ? 'gaekju' : 'gotgan';
    else if (g[3] >= T.gwan) key = 'pasu';
    else if (g[4] >= T.inn) key = 'seosaeng';
    else if (g[top] < T.even) key = 'jeoul';
    else {
      // 앞선 조건에 들지 않았는데 한 무리가 3할을 넘으면 그 무리를 따른다(실제로는 비겁과 식상만 여기에 온다).
      via = 'top';
      key = top === 0 ? 'ssireum' : top === 1 ? 'jangin' : top === 3 ? 'pasu' : top === 4 ? 'seosaeng' : weak ? 'bobu' : jaeKind === 'pyeon' ? 'gaekju' : 'gotgan';
    }
    var jaeEl = (dec.dayEl + 2) % 5;
    return {
      key: key, via: via, top: top, groups: g.slice(), weak: weak, category: dec.category,
      jae: {
        el: jaeEl, force: g[2], role: dec.roleByEl[jaeEl], fit: dec.fit[jaeEl], split: [round1(split.jeong), round1(split.pyeon)],
        kind: g[2] < T.noJae ? 'none' : jaeKind
      }
    };
  }

  /* ---------- 업종 궁합 ---------- */
  function sectorScores(dec, sectors, jaeEl) {
    var list = sectors.map(function (s) {
      var env = 0, els = EL_KEY.map(function (k) { return s.elements[k] || 0; });
      for (var e = 0; e < 5; e++) env += (els[e] / 10) * dec.fit[e];
      // 한 기운에 8할까지 실린 업종이 있으므로 0.9로 나눈다. 순위는 깎기 전 값(env)으로 매겨 동점이 이름순으로 갈리지 않게 한다.
      var envN = clamp(env / 0.9, -1, 1);
      var order = [0, 1, 2, 3, 4].sort(function (a, b) { return els[b] !== els[a] ? els[b] - els[a] : a - b; });
      return {
        id: s.id, name: s.name, basis: s.basis, elements: els, topEl: order[0], secondEl: els[order[1]] ? order[1] : -1,
        env: env, envN: envN, score: Math.round(clamp(55 + envN * 40, 8, 97)),
        jaeShare: els[jaeEl], isJae: els[jaeEl] >= 5
      };
    });
    list.sort(function (a, b) { return Math.abs(b.env - a.env) > 1e-9 ? b.env - a.env : (a.id < b.id ? -1 : 1); });
    list.forEach(function (s, i) { s.rank = i + 1; });
    return list;
  }

  /* ---------- 종목 궁합 (100점) ----------
   * 업종의 기운 50 + 일주 관계 30 + 합과 충 20(형과 같은 글자도 함께 본다. 합이면서 형인 巳申은 +3, 자형은 0).
   * 종목의 사주는 상장일의 연주, 월주, 일주다(p = [연간, 연지, 월간, 월지, 일간, 일지]).
   */
  function stockScore(st, sec, p, dec) {
    var ds = st.p[4], db = st.p[5], yb = st.p[1];
    var a = 25 + 25 * (sec ? sec.envN : 0);
    var relFit = clamp(0.6 * dec.fit[STEM_EL[ds]] + 0.4 * dec.fit[BR_EL[db]], -1, 1);
    var b = 15 + 15 * relFit;
    var c = 10;
    var dayRel = branchRel(p.day.branch, db);
    if (dayRel === 'yukhap') c += 6; else if (dayRel === 'samhap') c += 4; else if (dayRel === 'haphyeong') c += 3; else if (dayRel === 'same') c += 2;
    else if (dayRel === 'chung') c -= 7; else if (dayRel === 'hyeong') c -= 3;
    var stemHap = isStemHap(p.day.stem, ds);
    if (stemHap) c += 4;
    var yearRel = branchRel(p.year.branch, yb);
    if (yearRel === 'yukhap' || yearRel === 'samhap') c += 2; else if (yearRel === 'chung') c -= 3;
    c = clamp(c, 0, 20);
    var god = godOf(p.day.stem, ds);
    // 화면에 세 갈래 점수를 함께 보여 주므로, 총점은 반올림한 세 값의 합으로 맞춘다.
    var pa = Math.round(a), pb = Math.round(b), pc = Math.round(c);
    return {
      code: st.c, name: st.n, market: st.m, listed: st.d, capRank: st.k || null, overseas: st.m !== 'KOSPI' && st.m !== 'KOSDAQ', approxDate: st.a === 1, flagged: st.a === 2, sectorId: st.s, sectorName: sec ? sec.name : '',
      sectorScore: sec ? sec.score : 0, sectorTopEl: sec ? sec.topEl : -1, elements: sec ? sec.elements : [0, 0, 0, 0, 0],
      pillars: st.p.slice(), dayStem: ds, dayBranch: db, dayStemEl: STEM_EL[ds], dayBranchEl: BR_EL[db],
      god: god, relFit: relFit, dayRel: dayRel, stemHap: stemHap, yearRel: yearRel,
      parts: [pa, pb, pc],
      score: pa + pb + pc
    };
  }
  /* 찾아보기용 전 종목표(stocks-all.js)를 기본 종목표에 붙인다.
   * every: 찾아볼 수 있는 전 종목, pool: 그 가운데 다섯을 가리는 후보(업종을 가렸고, 날짜가 어림이 아니며, 관리종목이나 재무 결함 표시가 없는 종목), find: 코드로 찾기.
   * k는 국내와 미국을 한 줄로 세운 시가총액 순서다. 점수가 같을 때와 찾기 결과의 순서에만 쓴다.
   */
  function attachAll(stockData, allData) {
    if (!allData || !allData.rows || !allData.rows.length) throw new Error('전체 종목 자료를 불러오지 못했습니다.');
    var by = Object.create(null), every = [];
    allData.rows.forEach(function (w) {
      if (by[w[0]]) throw new Error('중복 종목 ' + w[0]);
      var st = {
        c: w[0], n: w[1], m: allData.markets[w[2]], s: w[3] >= 0 ? allData.sectors[w[3]] : null, d: w[4],
        p: w[5].split('').map(function (ch) { return parseInt(ch, 36); }), a: w[7] || 0, k: w[6] || null
      };
      by[st.c] = st; every.push(st);
    });
    stockData.asOf = allData.asOf;
    stockData.every = every;
    stockData.allCount = every.length;
    stockData.find = function (code) { return by[code] || null; };
    stockData.pool = every.filter(function (st) { return st.s && !st.a; });
    return stockData;
  }
  function compareRank(a, b) {
    return (a.capRank || Infinity) - (b.capRank || Infinity) || (a.code < b.code ? -1 : a.code > b.code ? 1 : 0);
  }
  // 국내와 미국을 따로 볼 때에도 통합 목록의 점수·동점 기준과 업종 상한을 유지한다.
  function selectFive(sorted, market) {
    var top = [], per = Object.create(null);
    for (var i = 0; i < sorted.length && top.length < 5; i++) {
      var s = sorted[i];
      if ((market === 'kr' && s.overseas) || (market === 'us' && !s.overseas)) continue;
      per[s.sectorId] = (per[s.sectorId] || 0) + 1;
      if (per[s.sectorId] <= 2) top.push(s);
    }
    return top;
  }
  function rankStocks(p, dec, sectorList, stockData, picks) {
    var secById = Object.create(null);
    sectorList.forEach(function (s) { secById[s.id] = s; });
    // 전체를 같은 식으로 계산한다. 자동 선정에서만 미분류·날짜 어림·유의 표시를 제외한다.
    var universe = stockData.every || stockData.list, all = [], selected = new Set(picks || []), byCode = Object.create(null);
    for (var z = 0; z < universe.length; z++) {
      var st = universe[z], sc = stockScore(st, secById[st.s], p, dec);
      if (selected.has(st.c)) byCode[st.c] = sc;
      if (st.s && !st.a) all.push(sc);
    }
    all.sort(function (a, b) { return b.score - a.score || compareRank(a, b); });
    all.forEach(function (s, i) { s.rankAll = i + 1; });
    var top = selectFive(all, 'all');
    var seen = Object.create(null), chosen = [];
    (picks || []).forEach(function (code) {
      var s = byCode[code];
      if (s && !seen[code] && chosen.length < 3) { seen[code] = true; chosen.push(s); }
    });
    return { evaluated: universe.length, total: all.length, asOf: stockData.asOf, top: top, picks: chosen, all: all };
  }

  /* ---------- 열두 달의 기운 ----------
   * 달의 점수 = 필요한 기운의 세기(집터편과 같은 식) + 재성이 반가운 명식이면 재성의 달에 조금 더함 - 일지·띠와 충이면 뺌.
   * 사고파는 때가 아니라 기운의 강약만 말한다. 날짜 단위는 보지 않는다.
   */
  function buildCalendar(rd, jaeEl) {
    var tm = rd.timing, dec = rd.decision;
    var months = tm.months.map(function (m) {
      var jaeShare = (STEM_EL[m.stem] === jaeEl ? 0.4 : 0) + (BR_EL[m.branch] === jaeEl ? 0.6 : 0);
      var bonus = dec.fit[jaeEl] > 0 ? 0.2 * jaeShare : 0;
      var adj = m.rawFit + bonus - (m.clashDay ? 0.55 : 0) - (m.clashYear ? 0.35 : 0);
      return {
        index: m.index, stem: m.stem, branch: m.branch, ganji: m.ganji, termName: m.termName, start: m.start, end: m.end,
        rawFit: m.rawFit, fit: adj, jaeShare: jaeShare, clashDay: m.clashDay, clashYear: m.clashYear,
        score: Math.round(clamp(50 + adj * 42, 5, 97))
      };
    });
    var order = months.slice().sort(function (a, b) { return b.fit !== a.fit ? b.fit - a.fit : a.index - b.index; });
    order.forEach(function (m, i) { m.rank = i + 1; });
    months.forEach(function (m) {
      m.grade = (m.rank <= 3 && m.fit >= 0.25 && !m.clashDay) ? 'top' : (m.fit <= -0.35 || m.clashDay) ? 'poor' : m.fit >= 0.25 ? 'good' : 'even';
    });
    return {
      year: tm.year, yearGanji: tm.yearGanji, yearStem: tm.yearStem, yearBranch: tm.yearBranch, yearFit: tm.yearFit,
      yearJae: STEM_EL[tm.yearStem] === jaeEl || BR_EL[tm.yearBranch] === jaeEl,
      months: months,
      best: order.filter(function (m) { return m.grade === 'top'; }),
      guard: order.filter(function (m) { return m.grade === 'poor'; }).reverse().slice(0, 3)
    };
  }
  function tagDaeun(rd, jaeEl) {
    var du = rd.daeun;
    if (!du) return null;
    return {
      forward: du.forward, startAge: du.startAge, approx: du.approx, current: du.current,
      list: du.list.map(function (x) {
        return { age: x.age, year: x.year, ganji: x.ganji, stemEl: x.stemEl, branchEl: x.branchEl, fit: x.fit, grade: x.grade, jae: x.stemEl === jaeEl || x.branchEl === jaeEl };
      })
    };
  }

  /* ---------- 전체 ---------- */
  function analyzeStock(rd, sectorData, stockData, picks) {
    var p = rd.engine.pillars, dec = rd.decision;
    var type = investType(p, dec);
    var sectors = sectorScores(dec, (sectorData && sectorData.list) || [], type.jae.el);
    var jaeTop = sectors.filter(function (s) { return s.isJae; }).slice(0, 3);
    return {
      type: type,
      sectors: { all: sectors, top: sectors.slice(0, 5), low: sectors.slice(-3).reverse(), jaeTop: jaeTop },
      stocks: rankStocks(p, dec, sectors, stockData, picks),
      calendar: buildCalendar(rd, type.jae.el),
      daeun: tagDaeun(rd, type.jae.el)
    };
  }

  var API = {
    analyze: analyzeStock, attachAll: attachAll, selectFive: selectFive, GROUP_K: GROUP_K,
    _internals: { investType: investType, sectorScores: sectorScores, stockScore: stockScore, rankStocks: rankStocks, branchRel: branchRel, isStemHap: isStemHap, godOf: godOf, TYPE_T: TYPE_T }
  };
  root.GR_STOCK = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
