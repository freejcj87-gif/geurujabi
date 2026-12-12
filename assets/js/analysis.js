/* 터잡이 판정 규칙 (analysis.js)
 * 실행 중 LLM 호출 없음. 같은 입력이면 언제나 같은 결과가 나온다.
 * 입력: 엔진이 세운 명식(SajuEngine.compute 결과) + 지역 데이터(TJ_REGIONS)
 * 출력: 오행 세력, 신강약, 용신, 방위, 동네 순위, 이사 시기
 */
(function (root) {
  'use strict';

  var STEM_H = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEM_K = ['갑', '을', '병', '정', '무', '기', '경', '신', '임', '계'];
  var BR_H = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BR_K = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해'];
  var ANIMAL = ['쥐', '소', '호랑이', '토끼', '용', '뱀', '말', '양', '원숭이', '닭', '개', '돼지'];
  var EL_KEY = ['wood', 'fire', 'earth', 'metal', 'water'];
  var EL_K = ['목', '화', '토', '금', '수'];
  var EL_H = ['木', '火', '土', '金', '水'];
  var STEM_EL = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4];
  var BR_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];

  // 지장간 표시용(여기·중기·정기 순). 마지막이 정기(본기).
  var HIDDEN_SHOW = [
    [8, 9], [9, 7, 5], [4, 2, 0], [0, 1], [1, 9, 4], [4, 6, 2],
    [2, 5, 3], [3, 1, 5], [4, 8, 6], [6, 7], [7, 3, 4], [4, 0, 8]
  ];
  // 세력 계산용 지장간 비중(정기 중심). [천간, 비중]
  var HIDDEN_W = [
    [[9, 1.0]],
    [[5, 0.6], [9, 0.2], [7, 0.2]],
    [[0, 0.6], [2, 0.3], [4, 0.1]],
    [[1, 1.0]],
    [[4, 0.6], [1, 0.2], [9, 0.2]],
    [[2, 0.6], [6, 0.3], [4, 0.1]],
    [[3, 0.7], [5, 0.3]],
    [[5, 0.6], [3, 0.2], [1, 0.2]],
    [[6, 0.6], [8, 0.3], [4, 0.1]],
    [[7, 1.0]],
    [[4, 0.6], [7, 0.2], [3, 0.2]],
    [[8, 0.6], [0, 0.3], [4, 0.1]]
  ];
  var MAIN_STEM = [9, 5, 0, 1, 4, 2, 3, 5, 6, 7, 4, 8];

  // 자리별 가중치(일간 제외 합 100). 월지를 가장 무겁게 본다.
  var POS_W = { yearStem: 8, monthStem: 12, hourStem: 12, yearBranch: 8, monthBranch: 30, dayBranch: 18, hourBranch: 12 };

  var BALANCE = 40;
  var GROUP_K = ['비겁', '식상', '재성', '관성', '인성'];
  var TEN_GOD = [['비견', '겁재'], ['식신', '상관'], ['편재', '정재'], ['편관', '정관'], ['편인', '정인']];

  // 후천팔괘 방위와 오행
  var DIRS = [
    { key: 'N', name: '북', gua: '坎', el: 4, deg: 0 },
    { key: 'NE', name: '북동', gua: '艮', el: 2, deg: 45 },
    { key: 'E', name: '동', gua: '震', el: 0, deg: 90 },
    { key: 'SE', name: '남동', gua: '巽', el: 0, deg: 135 },
    { key: 'S', name: '남', gua: '離', el: 1, deg: 180 },
    { key: 'SW', name: '남서', gua: '坤', el: 2, deg: 225 },
    { key: 'W', name: '서', gua: '兌', el: 3, deg: 270 },
    { key: 'NW', name: '북서', gua: '乾', el: 3, deg: 315 }
  ];
  var CARDINAL_NAME = { 0: '북', 90: '동', 180: '남', 270: '서' };
  var CITY_CENTER = { lat: 37.5665, lon: 126.978, name: '서울 도심' };

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function rad(d) { return d * Math.PI / 180; }
  function angDiff(a, b) { var d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; }

  function bearing(lat1, lon1, lat2, lon2) {
    var p1 = rad(lat1), p2 = rad(lat2), dl = rad(lon2 - lon1);
    var y = Math.sin(dl) * Math.cos(p2);
    var x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }
  function distanceKm(lat1, lon1, lat2, lon2) {
    var dp = rad(lat2 - lat1), dl = rad(lon2 - lon1);
    var a = Math.sin(dp / 2) * Math.sin(dp / 2) + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dl / 2) * Math.sin(dl / 2);
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  function dirIndex(deg) { return Math.floor(((deg + 22.5) % 360) / 45); }

  function tenGod(dayStem, otherStem) {
    var rel = (STEM_EL[otherStem] - STEM_EL[dayStem] + 5) % 5;
    var same = (dayStem % 2) === (otherStem % 2);
    return { rel: rel, name: TEN_GOD[rel][same ? 0 : 1] };
  }

  /* ---------- 명식 표 ---------- */
  function buildChart(p) {
    var ds = p.day.stem;
    function stemCell(s, isDay) {
      return { idx: s, hanja: STEM_H[s], kor: STEM_K[s], el: STEM_EL[s], yang: s % 2 === 0, god: isDay ? '일간' : tenGod(ds, s).name };
    }
    function branchCell(b) {
      return {
        idx: b, hanja: BR_H[b], kor: BR_K[b], el: BR_EL[b], animal: ANIMAL[b],
        god: tenGod(ds, MAIN_STEM[b]).name,
        hidden: HIDDEN_SHOW[b].map(function (s) { return { hanja: STEM_H[s], el: STEM_EL[s] }; })
      };
    }
    var cols = [];
    [['hour', '시주'], ['day', '일주'], ['month', '월주'], ['year', '연주']].forEach(function (k) {
      var pp = p[k[0]];
      cols.push({ key: k[0], label: k[1], unknown: !pp, stem: pp ? stemCell(pp.stem, k[0] === 'day') : null, branch: pp ? branchCell(pp.branch) : null });
    });
    return cols;
  }

  /* ---------- 오행 세력 ---------- */
  function elementForces(p) {
    var f = [0, 0, 0, 0, 0], total = 0;
    function addStem(s, w) { f[STEM_EL[s]] += w; total += w; }
    function addBranch(b, w) {
      HIDDEN_W[b].forEach(function (h) { f[STEM_EL[h[0]]] += w * h[1]; });
      total += w;
    }
    addStem(p.year.stem, POS_W.yearStem);
    addStem(p.month.stem, POS_W.monthStem);
    addBranch(p.year.branch, POS_W.yearBranch);
    addBranch(p.month.branch, POS_W.monthBranch);
    addBranch(p.day.branch, POS_W.dayBranch);
    if (p.hour) { addStem(p.hour.stem, POS_W.hourStem); addBranch(p.hour.branch, POS_W.hourBranch); }
    return f.map(function (v) { return v * 100 / total; });
  }
  function elementCounts(p) {
    var c = [0, 0, 0, 0, 0];
    ['year', 'month', 'day', 'hour'].forEach(function (k) {
      if (!p[k]) return;
      c[STEM_EL[p[k].stem]]++; c[BR_EL[p[k].branch]]++;
    });
    return c;
  }

  /* ---------- 신강약과 용신 ---------- */
  function decide(p, f) {
    var d = STEM_EL[p.day.stem];
    var G = [0, 1, 2, 3, 4].map(function (r) { return f[(d + r) % 5]; }); // 비겁 식상 재성 관성 인성
    // 화면에 보이는 값(소수 첫째 자리)으로 구간을 나눠, 표시와 판정이 어긋나지 않게 한다.
    // 비겁과 인성은 다섯 기운 가운데 둘이므로 균형점은 40이다.
    var S = round1(G[0] + G[4]);
    var cat = S >= 62 ? 'vstrong' : S >= 45 ? 'strong' : S >= BALANCE ? 'bal_strong' : S >= 35 ? 'bal_weak' : S >= 20 ? 'weak' : 'vweak';
    var base = [0, 0, 0, 0, 0], role = ['', '', '', '', ''];
    var yong, hee, gi, gu, han, hanW, caseKey, cause;
    if (S >= BALANCE) {
      if (G[0] >= G[4]) {
        // 비겁이 앞선 신강. 관성이 유력하면 관성으로 다스리고, 식상에 눌려 무력하면 식상으로 흘려보낸다.
        if (G[3] >= G[1] || (G[3] >= 8 && G[3] * 2 >= G[1])) { yong = 3; hee = 2; gi = 0; gu = 4; han = 1; caseKey = 'strong_bi_gwan'; }
        else { yong = 1; hee = 2; gi = 4; gu = 0; han = 3; caseKey = 'strong_bi_sik'; } // 식상을 극하는 인성이 기신
        hanW = 0; cause = 0;
      } else {
        // 인성이 앞선 신강. 인성을 생하는 관성은 한신이되 조금 꺼린다.
        yong = 2; hee = 1; gi = 4; gu = 0; han = 3; hanW = -0.5; caseKey = 'strong_in_jae'; cause = 4;
      }
    } else {
      var drains = [3, 1, 2].sort(function (x, y) { return G[y] - G[x]; });
      cause = drains[0];
      // 가장 무거운 세력이 기신. 인성이 용신이면 인성을 극하는 재성이 구신이다.
      if (cause === 2) { yong = 0; hee = 4; gi = 2; gu = 1; han = 3; caseKey = 'weak_jae_bi'; }
      else if (cause === 3) { yong = 4; hee = 0; gi = 3; gu = 2; han = 1; caseKey = 'weak_gwan_in'; }
      else { yong = 4; hee = 0; gi = 1; gu = 2; han = 3; caseKey = 'weak_sik_in'; }
      hanW = -0.5;
    }
    // 균형점 가까이에서는 용신과 기신이 뒤바뀌기 쉬우므로 점수 폭을 줄인다(40에서 절반, 35와 45부터 전부).
    var scale = 0.5 + 0.5 * Math.min(1, Math.abs(S - BALANCE) / 5);
    base[yong] = 3 * scale; base[hee] = 2 * scale; base[han] = hanW * scale; base[gi] = -3 * scale; base[gu] = -2 * scale;
    role[yong] = '용신'; role[hee] = '희신'; role[han] = '한신'; role[gi] = '기신'; role[gu] = '구신';

    // 조후: 한겨울(亥子丑월)은 火, 한여름(巳午未월)은 水를 본다. 세력은 일간을 뺀 자리로 잰다.
    var mb = p.month.branch, johu = null;
    var need = (mb === 11 || mb === 0 || mb === 1) ? 1 : (mb === 5 || mb === 6 || mb === 7) ? 4 : -1;
    if (need >= 0) {
      var have = f[need], nr = (need - d + 5) % 5;
      var harmful = nr === gi || nr === gu;
      johu = {
        season: need === 1 ? 'winter' : 'summer', el: need, have: round1(have), role: role[nr], override: false,
        level: have < 6 ? 'urgent' : have < 18 ? (harmful ? 'conflict' : 'advised') : 'enough'
      };
    }

    // 오행별 최종 점수(그룹 → 오행 변환 + 조후)
    var score = [0, 0, 0, 0, 0], roleByEl = ['', '', '', '', ''], groupByEl = ['', '', '', '', ''];
    for (var r = 0; r < 5; r++) {
      var e = (d + r) % 5;
      score[e] = base[r]; roleByEl[e] = role[r]; groupByEl[e] = GROUP_K[r];
    }
    if (johu && johu.level === 'urgent') {
      // 거의 없는 조후 기운은 억부보다 앞세운다. 억부로 꺼리는 기운이어도 조후용신으로 올려 쓴다.
      score[johu.el] = Math.max(score[johu.el] + 2.5, 2.4);
      if (roleByEl[johu.el] !== '용신' && roleByEl[johu.el] !== '희신') { roleByEl[johu.el] = '조후용신'; johu.override = true; }
    } else if (johu && johu.level === 'advised') {
      score[johu.el] += 0.8 * scale; // 희신이 용신을 앞지르지 않는 크기
    }

    var RANK = { '용신': 0, '조후용신': 1, '희신': 1 };
    var order = [0, 1, 2, 3, 4].sort(function (x, y) {
      if (score[y] !== score[x]) return score[y] - score[x];
      var rx = RANK[roleByEl[x]] == null ? 2 : RANK[roleByEl[x]], ry = RANK[roleByEl[y]] == null ? 2 : RANK[roleByEl[y]];
      return rx !== ry ? rx - ry : x - y;
    });

    return {
      dayEl: d, groups: G.map(round1), strength: S, category: cat, strongSide: S >= BALANCE, balance: BALANCE, scale: scale,
      yongEl: (d + yong) % 5, heeEl: (d + hee) % 5, yongGroup: GROUP_K[yong], heeGroup: GROUP_K[hee],
      caseKey: caseKey, causeEl: (d + cause) % 5, causeGroup: GROUP_K[cause],
      johu: johu, score: score, fit: score.map(function (v) { return v / 3; }),
      roleByEl: roleByEl, groupByEl: groupByEl, order: order, primaryEl: order[0], secondaryEl: order[1],
      worstEl: order[4], extreme: S >= 78 || S <= 10
    };
  }

  /* ---------- 방위 ---------- */
  function yearTaboo(yearBranch) {
    var samsal = [180, 90, 0, 270][yearBranch % 4]; // 申子辰 남, 巳酉丑 동, 寅午戌 북, 亥卯未 서
    var dj = (yearBranch >= 2 && yearBranch <= 4) ? 0 : (yearBranch >= 5 && yearBranch <= 7) ? 90 : (yearBranch >= 8 && yearBranch <= 10) ? 180 : 270;
    return { samsal: samsal, samsalName: CARDINAL_NAME[samsal], daejanggun: dj, daejanggunName: CARDINAL_NAME[dj] };
  }
  function buildDirections(dec, taboo) {
    return DIRS.map(function (D) {
      var fit = clamp(dec.fit[D.el], -1, 1.4);
      return {
        key: D.key, name: D.name, gua: D.gua, deg: D.deg, el: D.el, fit: fit, role: dec.roleByEl[D.el],
        grade: fit >= 0.9 ? 'best' : fit >= 0.4 ? 'good' : fit > -0.4 ? 'even' : fit > -0.9 ? 'poor' : 'bad',
        samsal: !!taboo && angDiff(D.deg, taboo.samsal) <= 45,
        daejanggun: !!taboo && angDiff(D.deg, taboo.daejanggun) < 1
      };
    });
  }

  /* ---------- 동네 순위 ---------- */
  function rankRegions(dec, regions, opt, taboo) {
    var home = null;
    if (opt.homeId) regions.forEach(function (r) { if (r.id === opt.homeId) home = r; });
    var origin = home || CITY_CENTER;
    var list = regions.map(function (r) {
      var env = 0;
      for (var e = 0; e < 5; e++) env += ((r.elements[EL_KEY[e]] || 0) / 10) * dec.fit[e];
      var envN = clamp(env / 0.6, -1, 1);
      var isHome = !!home && home.id === r.id;
      var dist = isHome ? 0 : distanceKm(origin.lat, origin.lon, r.lat, r.lon);
      // 방위는 지금 사는 곳에서 본 방향만 쓴다. 집을 고르지 않았거나 같은 생활권이면 동네의 기운만 본다.
      var near = !!home && !isHome && dist < 2;
      var hasDir = !!home && !isHome && !near;
      var brg = hasDir ? bearing(origin.lat, origin.lon, r.lat, r.lon) : null;
      var di = brg == null ? -1 : dirIndex(brg);
      var dirFit = hasDir ? clamp(dec.fit[DIRS[di].el], -1, 1) : 0;
      var raw = hasDir ? 0.55 * envN + 0.45 * dirFit : 0.85 * envN;
      var samsal = false, dj = false;
      if (hasDir && taboo) {
        samsal = angDiff(brg, taboo.samsal) <= 45;
        dj = angDiff(brg, taboo.daejanggun) <= 22.5;
      }
      var sc = 55 + raw * 40 - (samsal ? 10 : 0) - (dj ? 5 : 0);
      var price = opt.mode === 'jeonse' ? r.jeonse84 : r.sale84;
      var topEls = [0, 1, 2, 3, 4].sort(function (a, b) {
        var va = r.elements[EL_KEY[a]] || 0, vb = r.elements[EL_KEY[b]] || 0;
        return vb !== va ? vb - va : a - b;
      });
      var topVal = r.elements[EL_KEY[topEls[0]]] || 0;
      return {
        id: r.id, name: r.name, sido: r.sido, hoods: r.hoods || [], terrain: r.terrain || [], basis: r.basis || '',
        elements: EL_KEY.map(function (k) { return r.elements[k] || 0; }), topEl: topEls[0], secondEl: topEls[1],
        topEls: topEls.filter(function (e) { return (r.elements[EL_KEY[e]] || 0) === topVal; }),
        score: Math.round(clamp(sc, 8, 97)), envN: envN, dirFit: dirFit,
        isHome: isHome, near: near, bearing: brg, dir: di, dirName: di >= 0 ? DIRS[di].name : '', dirEl: di >= 0 ? DIRS[di].el : -1,
        distKm: Math.round(dist), samsal: samsal, daejanggun: dj,
        price: price == null ? null : price, sale84: r.sale84, jeonse84: r.jeonse84, priceNote: r.priceNote || '',
        inBudget: opt.budget == null ? true : (price != null && price <= opt.budget)
      };
    });
    list.sort(function (a, b) { return b.score !== a.score ? b.score - a.score : (a.id < b.id ? -1 : 1); });
    list.forEach(function (r, i) { r.rankAll = i + 1; });
    var cands = list.filter(function (r) { return !r.isHome; });
    var within = cands.filter(function (r) { return r.inBudget; });
    var top = within.slice(0, 5), relaxed = false;
    if (top.length < 5 && opt.budget != null) {
      // 예산 안에서 다섯 곳이 안 나오면, 예산을 2할 안쪽으로 넘는 곳을 점수순으로 먼저 채우고 그다음은 가격순으로 채운다.
      var lim = opt.budget * 1.2;
      var over = cands.filter(function (r) { return !r.inBudget && r.price != null; })
        .sort(function (a, b) {
          var na = a.price <= lim ? 0 : 1, nb = b.price <= lim ? 0 : 1;
          if (na !== nb) return na - nb;
          if (na === 0) return b.score !== a.score ? b.score - a.score : a.price - b.price;
          return a.price !== b.price ? a.price - b.price : b.score - a.score;
        });
      while (top.length < 5 && over.length) { top.push(over.shift()); relaxed = true; }
    }
    return {
      origin: { name: origin.name, isHome: !!home }, home: home ? list.filter(function (r) { return r.isHome; })[0] : null,
      total: list.length, withinCount: within.length, relaxed: relaxed, top: top, all: list,
      low: cands.slice(-3).reverse()
    };
  }

  /* ---------- 이사 시기 ---------- */
  function parseYmd(s) { var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s); return { y: +m[1], m: +m[2], d: +m[3] }; }
  function pillarFit(dec, stem, branch) { return 0.4 * dec.fit[STEM_EL[stem]] + 0.6 * dec.fit[BR_EL[branch]]; }

  function buildTiming(dec, p, engine, year) {
    var yp = engine.yearPillar(year);
    var months = engine.monthPillars(year) || [];
    var out = months.map(function (m, i) {
      var raw = pillarFit(dec, m.stem, m.branch);
      var clashDay = (m.branch + 6) % 12 === p.day.branch;
      var clashYear = (m.branch + 6) % 12 === p.year.branch;
      var adj = raw - (clashDay ? 0.55 : 0) - (clashYear ? 0.35 : 0);
      var s = parseYmd(m.start), e = parseYmd(m.end);
      var t0 = Date.UTC(s.y, s.m - 1, s.d) + 86400000, t1 = Date.UTC(e.y, e.m - 1, e.d);
      var days = [];
      for (var t = t0; t < t1; t += 86400000) {
        var dt = new Date(t), Y = dt.getUTCFullYear(), M = dt.getUTCMonth() + 1, D = dt.getUTCDate();
        var info = engine.dayInfo(Y, M, D);
        if (!info || !info.lunar) continue;
        var ld = info.lunar.day % 10;
        if (ld !== 9 && ld !== 0) continue; // 손 없는 날: 음력 끝자리 9, 0
        var clash = (info.branch + 6) % 12 === p.year.branch || (info.branch + 6) % 12 === p.day.branch;
        var df = pillarFit(dec, info.stem, info.branch);
        days.push({
          y: Y, m: M, d: D, weekday: info.weekday, lunarMonth: info.lunar.month, lunarDay: info.lunar.day, lunarLeap: !!info.lunar.leap,
          stem: info.stem, branch: info.branch, ganji: STEM_H[info.stem] + BR_H[info.branch], fit: df,
          clash: clash, good: !clash && df >= 0.3, weekend: info.weekday === 0 || info.weekday === 6
        });
      }
      return {
        index: i, stem: m.stem, branch: m.branch, ganji: STEM_H[m.stem] + BR_H[m.branch], termName: m.termName,
        start: s, end: e, fit: adj, rawFit: raw, clashDay: clashDay, clashYear: clashYear,
        score: Math.round(clamp(50 + adj * 42, 5, 97)), days: days
      };
    });
    var order = out.slice().sort(function (a, b) { return b.fit !== a.fit ? b.fit - a.fit : a.index - b.index; });
    order.forEach(function (m, i) { m.rank = i + 1; });
    out.forEach(function (m) { m.grade = m.rank <= 3 && m.fit > 0 ? 'top' : m.fit >= 0.25 ? 'good' : m.fit > -0.35 ? 'even' : 'poor'; });
    return {
      year: year, yearStem: yp.stem, yearBranch: yp.branch, yearGanji: STEM_H[yp.stem] + BR_H[yp.branch],
      yearFit: pillarFit(dec, yp.stem, yp.branch), months: out,
      best: order.filter(function (m) { return m.grade === 'top'; }).slice(0, 3),
      worst: order.slice(-2).reverse()
    };
  }

  function buildDaeun(dec, eng, year) {
    var du = eng.daeun;
    if (!du || !du.list || !du.list.length) return null;
    var cur = -1;
    var list = du.list.map(function (x, i) {
      if (x.year <= year) cur = i;
      var fit = pillarFit(dec, x.stem, x.branch);
      return { age: x.age, year: x.year, ganji: STEM_H[x.stem] + BR_H[x.branch], stemEl: STEM_EL[x.stem], branchEl: BR_EL[x.branch], fit: fit, grade: fit >= 0.35 ? 'good' : fit <= -0.35 ? 'poor' : 'even' };
    });
    return { forward: !!du.forward, startAge: du.startAge, approx: !!du.approx, list: list, current: cur };
  }

  /* ---------- 전체 풀이 ---------- */
  function analyze(input, engine, regionData) {
    var eng = engine.compute({
      calendar: input.calendar || 'solar', year: input.year, month: input.month, day: input.day, leapMonth: !!input.leapMonth,
      hour: input.unknownTime ? null : input.hour, minute: input.unknownTime ? null : input.minute,
      gender: input.gender, longitude: 126.978,
      useTrueSolarTime: input.useTrueSolarTime !== false, useEquationOfTime: false, ziMode: input.ziMode || 'whole'
    });
    if (!eng || !eng.ok) return { ok: false, error: (eng && eng.error) || { code: 'ENGINE', message: '명식을 계산하지 못했습니다.' } };

    var p = eng.pillars;
    var forces = elementForces(p);
    var dec = decide(p, forces);
    var moveYear = input.moveYear;
    var yp = engine.yearPillar(moveYear);
    var taboo = yearTaboo(yp.branch);
    var regions = (regionData && regionData.list) || [];
    var rank = rankRegions(dec, regions, { homeId: input.homeId || null, mode: input.mode || 'sale', budget: input.budget == null ? null : input.budget }, taboo);
    var ganji = ['year', 'month', 'day', 'hour'].map(function (k) { return p[k] ? STEM_H[p[k].stem] + BR_H[p[k].branch] : '時未詳'; });

    return {
      ok: true, input: input, engine: eng,
      chart: buildChart(p), ganji: ganji, dayStem: p.day.stem,
      forces: forces.map(round1), counts: elementCounts(p), hourKnown: !!p.hour,
      decision: dec,
      taboo: taboo, directions: buildDirections(dec, taboo),
      regions: rank,
      timing: buildTiming(dec, p, engine, moveYear),
      daeun: buildDaeun(dec, eng, moveYear),
      priceAsOf: regionData ? regionData.asOf : '', priceBasis: regionData ? regionData.priceBasis : ''
    };
  }

  var API = {
    analyze: analyze,
    STEM_H: STEM_H, STEM_K: STEM_K, BR_H: BR_H, BR_K: BR_K, ANIMAL: ANIMAL,
    EL_KEY: EL_KEY, EL_K: EL_K, EL_H: EL_H, STEM_EL: STEM_EL, BR_EL: BR_EL, DIRS: DIRS, GROUP_K: GROUP_K,
    _internals: { elementForces: elementForces, decide: decide, yearTaboo: yearTaboo, bearing: bearing, distanceKm: distanceKm, dirIndex: dirIndex }
  };
  root.TJ_ANALYSIS = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
