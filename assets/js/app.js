/* 그루잡이 화면 (app.js)
 * 한 번에 한 화면씩 보여 준다: 입력 → (분석 연출) → 기본 사주 풀이 → (분석 연출) → 주식 풀이.
 * 분석 연출에 나오는 글자와 숫자는 모두 방금 계산한 실제 값이다.
 * 명식을 세우는 부분은 집터편(터잡이)과 같은 엔진과 규칙을 쓴다.
 */
(function () {
  'use strict';

  var A = window.TJ_ANALYSIS, C = window.TJ_CONTENT, E = window.SajuEngine;
  var S = window.GR_STOCK, G = window.GR_CONTENT, SEC = window.GR_SECTORS, STK = window.GR_STOCKS;
  var $ = function (id) { return document.getElementById(id); };
  var HAN_NUM = ['一', '二', '三', '四', '五'];
  var EL_HEX = ['#3d7a63', '#c2402e', '#d0a443', '#e4e1d8', '#27375a'];
  var EL_INK = ['#ffffff', '#ffffff', '#2a2110', '#2a2620', '#ffffff'];
  var STEPS = ['start', 'saju', 'stock'];
  var TABS = [['sum', '요약'], ['type', '그릇'], ['sector', '업종'], ['stock', '종목'], ['time', '시기']];
  var STORE_KEY = 'gr-input-v1';
  var MAX_PICK = 3;
  var state = { step: 'start', tab: 'sum', input: null, reading: null, stockReady: false, picks: [] };
  var lastSubmit = 0;
  var BY_CODE = {}, SEC_NAME = {}, CAP_ORDER = [];
  if (STK && STK.list) {
    STK.list.forEach(function (st) { BY_CODE[st.c] = st; });
    CAP_ORDER = STK.list.slice().sort(function (a, b) { return a.r - b.r; });
  }
  if (SEC && SEC.list) SEC.list.forEach(function (s) { SEC_NAME[s.id] = s.name; });
  /* 찾아볼 수 있는 종목: 다섯을 가리는 종목표(CAP_ORDER)에 코스피·코스닥·뉴욕증시·나스닥의 나머지 종목을 더한다. */
  var POOL = CAP_ORDER.slice();
  var MARKET_K = { KOSPI: '코스피', KOSDAQ: '코스닥', NYSE: '뉴욕증시', NASDAQ: '나스닥', AMEX: 'NYSE 아메리칸', NYSEX: '뉴욕증시 계열' };
  if (STK && S && S.attachAll && window.GR_STOCKS_ALL) {
    S.attachAll(STK, window.GR_STOCKS_ALL);
    POOL = STK.every; POOL.forEach(function (st) { BY_CODE[st.c] = st; });
  } else if (STK) {
    CAP_ORDER.forEach(function (st) { st.k = st.r; });
    STK.find = function (code) { return BY_CODE[code] || null; }; STK.allCount = POOL.length;
  }
  /* 다른 화면 안에 끼워져 열리면 파일 저장과 공유가 막힌다. 그때는 버튼 대신 그림으로 보여 준다. */
  var FRAMED = (function () { try { return window.self !== window.top; } catch (e) { return true; } })();
  var REDUCE = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* 움직임을 줄이도록 설정한 기기에서는 연출과 등장 효과를 모두 끈다. */
  var ANIM = !REDUCE && ('IntersectionObserver' in window);
  if (ANIM) document.documentElement.classList.add('anim');

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function merge(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
  function opt(value, label, selected) { return '<option value="' + esc(value) + '"' + (selected ? ' selected' : '') + '>' + esc(label) + '</option>'; }
  function elName(e) { return A.EL_K[e] + '(' + A.EL_H[e] + ')'; }
  function elChip(e) { return '<span class="chip-el"><i class="dot el-' + e + '"></i>' + elName(e) + '</span>'; }
  function roleClass(role) { return role === '용신' ? ' r-yong' : (role === '희신' || role === '조후용신') ? ' r-hee' : role === '기신' ? ' r-gi' : ''; }
  function head(seal, title, sub) {
    return '<div class="sec-head"><span class="seal" aria-hidden="true">' + seal + '</span><h2>' + esc(title) + (sub ? '<span class="sub">' + esc(sub) + '</span>' : '') + '</h2></div>';
  }
  function li(s) { return '<li>' + esc(s) + '</li>'; }
  function checked(name) { var n = document.querySelector('input[name="' + name + '"]:checked'); return n ? n.value : null; }
  function fmtAt(at) {
    var m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(at || '');
    return m ? (+m[2]) + '월 ' + (+m[3]) + '일 ' + m[4] + ':' + m[5] : '';
  }
  function monthName(m, cal) { return (m.start.y !== cal.year ? '이듬해 ' : '') + m.start.m + '월'; }
  function gradeOf(score) { return score >= 85 ? 'a' : score >= 72 ? 'b' : score >= 58 ? 'c' : 'd'; }
  function mixBar(els, label) {
    return '<div class="mix" role="img" aria-label="' + label + '">' + els.map(function (v, e) {
      return v ? '<i class="el-' + e + '" style="width:' + (v * 10) + '%" title="' + A.EL_K[e] + ' ' + v + '"></i>' : '';
    }).join('') + '</div>';
  }

  /* ---------- 입력 준비 ---------- */
  function initForm() {
    var now = new Date(), y;
    var minY = (E && E.range && E.range.birthMin) || 1920;
    var maxY = Math.min((E && E.range && E.range.birthMax) || 2050, now.getFullYear());
    var ys = '';
    for (y = maxY; y >= minY; y--) ys += opt(y, y + '년', y === 1990);
    $('f-year').innerHTML = ys;
    var ms = '';
    for (var m = 1; m <= 12; m++) ms += opt(m, m + '월', m === 5);
    $('f-month').innerHTML = ms;
    fillDays(15);
    var hs = '';
    for (var h = 0; h < 24; h++) hs += opt(h, pad2(h) + '시', h === 14);
    $('f-hour').innerHTML = hs;
    var mins = '';
    for (var mi = 0; mi < 60; mi++) mins += opt(mi, pad2(mi) + '분', mi === 30);
    $('f-minute').innerHTML = mins;

    var base = now.getFullYear(), def = now.getMonth() >= 9 ? base + 1 : base, vy = '';
    for (y = base; y <= base + 2; y++) vy += opt(y, y + '년', y === def);
    $('f-view-year').innerHTML = vy;
    if (SEC && SEC.list) $('n-sectors').textContent = SEC.list.length;
    if (STK && STK.list) $('n-stocks').textContent = (STK.pool || STK.list).length.toLocaleString('ko-KR');
    $('pk-cta').innerHTML = pickerHtml('cta');
    syncPicker('cta');

    each(document.querySelectorAll('input[name="calendar"]'), function (el) {
      el.addEventListener('change', function () {
        var lunar = checked('calendar') === 'lunar';
        $('leap-wrap').hidden = !lunar;
        if (!lunar) $('f-leap').checked = false;
        fillDays(+$('f-day').value);
      });
    });
    $('f-year').addEventListener('change', function () { fillDays(+$('f-day').value); });
    $('f-month').addEventListener('change', function () { fillDays(+$('f-day').value); });
    $('f-unknown').addEventListener('change', syncUnknown);

    /* 폼 제출이 막힌 화면(끼워 넣은 화면)에서도 움직이도록 버튼 누름을 직접 받는다. */
    $('gr-form').addEventListener('submit', onBirthSubmit);
    $('f-go').addEventListener('click', onBirthSubmit);
    $('gr-stock-form').addEventListener('submit', onStockSubmit);
    $('s-go').addEventListener('click', onStockSubmit);
    $('brand').addEventListener('click', function (ev) { ev.preventDefault(); go('start'); });
    $('scan-skip').addEventListener('click', function () { endScan(true); });
    $('tabs').addEventListener('keydown', onTabKey);
    document.addEventListener('click', onAct);
    document.addEventListener('input', onPickInput);
    document.addEventListener('keydown', onPickKey);
    window.addEventListener('popstate', onPop);
    window.addEventListener('beforeprint', function () { each(document.querySelectorAll('.paper'), function (p) { p.classList.add('seen'); }); });
  }
  function fillDays(keep) {
    var lunar = checked('calendar') === 'lunar';
    var y = +$('f-year').value, m = +$('f-month').value;
    var max = lunar ? 30 : new Date(y, m, 0).getDate();
    var s = '';
    for (var d = 1; d <= max; d++) s += opt(d, d + '일', d === Math.min(keep || 1, max));
    $('f-day').innerHTML = s;
  }
  function syncUnknown() {
    var off = $('f-unknown').checked;
    $('f-hour').disabled = off; $('f-minute').disabled = off;
    $('time-hint').textContent = off
      ? '시주 없이 연주, 월주, 일주의 여섯 글자로 풉니다. 시각을 알면 시주까지 넣어 풉니다.'
      : '태어난 곳의 시계 시각을 그대로 넣어 주세요. 경도 차와 서머타임은 알아서 보정합니다.';
  }

  /* ---------- 종목 고르기(두 곳에서 같은 목록을 쓴다: 사주 화면 아래, 종목 갈래) ---------- */
  function pickerHtml(key) {
    return '<div class="chosen" id="pk-chosen-' + key + '"></div>' +
      '<input class="ctl pk-q" id="pk-q-' + key + '" data-pk="' + key + '" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" aria-label="종목 찾기" aria-controls="pk-sug-' + key + '">' +
      '<div class="sug" id="pk-sug-' + key + '" role="group" aria-label="찾은 종목"></div>';
  }
  function syncPicker(key) {
    var chosen = $('pk-chosen-' + key), q = $('pk-q-' + key);
    if (!chosen || !q) return;
    chosen.innerHTML = state.picks.map(function (code) {
      var st = BY_CODE[code];
      return st ? '<span class="chip">' + esc(st.n) + '<button type="button" data-act="pk-del" data-code="' + esc(code) + '" aria-label="' + esc(st.n) + ' 빼기">×</button></span>' : '';
    }).join('');
    var full = state.picks.length >= MAX_PICK;
    q.disabled = full;
    q.placeholder = full ? '세 종목을 모두 골랐습니다' : '이름, 종목코드, 티커로 찾기 (국내·미국)';
    if (full) q.value = '';
    suggest(key);
  }
  /* ---------- 종목 찾기: 한글 읽기, 줄임말, 초성까지 받는다 ---------- */
  var LETTER = { a: '에이', b: '비', c: '씨', d: '디', e: '이', f: '에프', g: '지', h: '에이치', i: '아이', j: '제이', k: '케이', l: '엘', m: '엠', n: '엔', o: '오', p: '피', q: '큐', r: '알', s: '에스', t: '티', u: '유', v: '브이', w: '더블유', x: '엑스', y: '와이', z: '제트', '&': '앤' };
  var ALIAS = {
    'NAVER': ['네이버'], '삼성전자': ['삼전'], 'SK하이닉스': ['하닉', '에스케이하이닉스'], '현대차': ['현대자동차', '현차'], '기아': ['기아차', '기아자동차'],
    'LG에너지솔루션': ['엘지엔솔', 'LG엔솔', '엔솔'], '삼성바이오로직스': ['삼바', '삼성바이오'], 'S-Oil': ['에쓰오일', '에스오일', 'soil'], 'SK텔레콤': ['SKT', '에스케이티'],
    'POSCO홀딩스': ['포스코홀딩스', '포스코', '포홀'], '한국전력': ['한전'], 'NC': ['엔씨소프트', 'NCSOFT'], 'KB금융': ['국민은행', 'KB국민'], '신한지주': ['신한금융', '신한은행'],
    '하나금융지주': ['하나은행'], '우리금융지주': ['우리은행'], '카카오뱅크': ['카뱅'], 'LS ELECTRIC': ['LS일렉트릭', '엘에스일렉트릭', 'LS산전'], 'HL만도': ['만도'],
    '삼성E&A': ['삼성엔지니어링', '삼성이앤에이'], 'HD한국조선해양': ['한국조선해양', '현대중공업지주'], 'LG씨엔에스': ['LGCNS', '엘지씨엔에스'], 'KT&G': ['케이티앤지', '담배인삼공사'],
    'HD현대중공업': ['현대중공업', '현중'], 'LG화학': ['엘화'], 'LG생활건강': ['엘지생건', 'LG생건', '생건'], '삼성SDI': ['삼성에스디아이'], '한화에어로스페이스': ['한화에어로', '한에어'],
    '두산에너빌리티': ['두빌', '두산중공업'], 'HMM': ['현대상선', '흠'], 'KT': ['한국통신'], 'LG유플러스': ['유플러스', 'LGU+', '엘지유플'], '셀트리온': ['셀트'], 'DL이앤씨': ['대림산업', 'DL E&C']
  };
  /* 미국 종목의 한글 이름(티커 기준). 손으로 넣은 것이라 큰 종목만 있다. */
  var US_K = {};
  ('AAPL 애플|MSFT 마이크로소프트,마소|NVDA 엔비디아|GOOGL 구글,알파벳|GOOG 구글,알파벳|AMZN 아마존|META 메타,페이스북|TSLA 테슬라|AVGO 브로드컴|BRK.B 버크셔해서웨이,버크셔|BRK.A 버크셔해서웨이,버크셔|' +
  'TSM 티에스엠씨,대만반도체|LLY 일라이릴리,릴리|JPM 제이피모건,JP모건|WMT 월마트|V 비자|MA 마스터카드|ORCL 오라클|XOM 엑슨모빌,엑손모빌|UNH 유나이티드헬스|COST 코스트코|NFLX 넷플릭스|HD 홈디포|PG 피앤지,프록터앤갬블|' +
  'JNJ 존슨앤존슨,존슨앤드존슨|BAC 뱅크오브아메리카|ABBV 애브비|KO 코카콜라|PLTR 팔란티어|CRM 세일즈포스|CVX 셰브론,쉐브론|TMUS 티모바일|CSCO 시스코|WFC 웰스파고|AMD 에이엠디|MRK 머크|ADBE 어도비|PEP 펩시,펩시코|' +
  'MCD 맥도날드|DIS 디즈니,월트디즈니|IBM 아이비엠|GE 제너럴일렉트릭|CAT 캐터필러|INTC 인텔|QCOM 퀄컴|TXN 텍사스인스트루먼트|MU 마이크론|AMAT 어플라이드머티어리얼즈,어플라이드|LRCX 램리서치|KLAC 케이엘에이|ASML 에이에스엠엘|ARM 암홀딩스,에이알엠|' +
  'INTU 인튜이트|NOW 서비스나우|UBER 우버|BKNG 부킹홀딩스,부킹닷컴|GS 골드만삭스|MS 모건스탠리|AXP 아메리칸익스프레스,아멕스|C 씨티그룹,시티그룹|BLK 블랙록|SCHW 찰스슈왑|PFE 화이자|AMGN 암젠|GILD 길리어드|TMO 써모피셔|ABT 애보트|ISRG 인튜이티브서지컬|' +
  'BA 보잉|LMT 록히드마틴|RTX 알티엑스,레이시온|HON 허니웰|UPS 유피에스|FDX 페덱스|NKE 나이키|SBUX 스타벅스|LOW 로우스|TGT 타겟|T 에이티앤티|VZ 버라이즌|CMCSA 컴캐스트|PM 필립모리스|MO 알트리아|F 포드|GM 제너럴모터스,지엠|' +
  'PYPL 페이팔|XYZ 블록,스퀘어|SHOP 쇼피파이|SNOW 스노우플레이크|CRWD 크라우드스트라이크|PANW 팔로알토|DDOG 데이터독|NET 클라우드플레어|ZM 줌|ABNB 에어비앤비|DASH 도어대시|COIN 코인베이스|HOOD 로빈후드|MSTR 마이크로스트래티지,스트래티지|' +
  'RBLX 로블록스|U 유니티|EA 일렉트로닉아츠|TTWO 테이크투|SPOT 스포티파이|PINS 핀터레스트|SNAP 스냅|RDDT 레딧|DELL 델|HPQ 에이치피|SMCI 슈퍼마이크로|MRVL 마벨|ON 온세미|ADI 아날로그디바이스|NXPI 엔엑스피|SNDK 샌디스크|WDC 웨스턴디지털|STX 씨게이트|' +
  'RIVN 리비안|LCID 루시드|NIO 니오|XPEV 샤오펑|LI 리오토|BABA 알리바바|PDD 핀둬둬,테무|JD 징둥|BIDU 바이두|NTES 넷이즈|SE 씨|CPNG 쿠팡|TM 토요타,도요타|SONY 소니|HMC 혼다|NVO 노보노디스크|AZN 아스트라제네카|SAP 에스에이피|' +
  'MRNA 모더나|BNTX 바이오엔텍|VRTX 버텍스|REGN 리제네론|IONQ 아이온큐|RGTI 리게티|QBTS 디웨이브|SOFI 소파이|RKLB 로켓랩|ASTS 에이에스티스페이스모바일|JOBY 조비|OKLO 오클로|SMR 뉴스케일|VST 비스트라|CEG 컨스텔레이션에너지|GEV 지이버노바|' +
  'ANET 아리스타|VRT 버티브|ETN 이튼|DE 디어,존디어|MMM 쓰리엠|DAL 델타항공|UAL 유나이티드항공|AAL 아메리칸항공|CCL 카니발|MAR 메리어트|HLT 힐튼|CMG 치폴레|LULU 룰루레몬|EL 에스티로더|CL 콜게이트|KHC 크래프트하인즈|MDLZ 몬델리즈|' +
  'O 리얼티인컴|AMT 아메리칸타워|EQIX 에퀴닉스|SPGI 에스앤피글로벌|MCO 무디스|CME 씨엠이|ICE 인터컨티넨탈익스체인지|NDAQ 나스닥|APP 앱러빈|TTD 트레이드데스크|DUOL 듀오링고|CVNA 카바나|GME 게임스탑|AMC 에이엠씨').split('|').forEach(function (x) {
    var i = x.indexOf(' '); US_K[x.slice(0, i)] = x.slice(i + 1).split(',');
  });
  var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  function skey(v) { return String(v || '').toLowerCase().replace(/[\s\-.,·+()]/g, ''); }
  function sread(k) { return k.replace(/[a-z&]/g, function (ch) { return LETTER[ch] || ch; }); }
  function scho(k) {
    return k.replace(/[\uac00-\ud7a3]/g, function (ch) { return CHO.charAt(Math.floor((ch.charCodeAt(0) - 0xac00) / 588)); });
  }
  function sindex(st) {
    if (st._ix) return st._ix;
    var name = skey(st.n), alias = (ALIAS[st.n] || []).concat(US_K[st.c] || []).map(skey);
    st._ix = { name: name, code: skey(st.c), alias: alias, read: sread(name), cho: scho(sread(name)) + '|' + alias.map(scho).join('|') };
    return st._ix;
  }
  function suggest(key) {
    var box = $('pk-sug-' + key), q = $('pk-q-' + key);
    if (!box || !q) return;
    if (state.picks.length >= MAX_PICK) { box.innerHTML = ''; return; }
    var term = skey(q.value);
    var pool = POOL.filter(function (st) { return state.picks.indexOf(st.c) < 0; }), found;
    if (!term) found = CAP_ORDER.filter(function (st) { return state.picks.indexOf(st.c) < 0; }).slice(0, 6);
    else {
      var tr = sread(term), cho = /^[\u3131-\u314e]+$/.test(term);
      // 0 별칭·이름 첫머리, 1 이름 안, 2 한글로 읽은 이름, 3 초성. 같은 급이면 시가총액 순
      found = pool.map(function (st) {
        var ix = sindex(st), lv = -1;
        if (ix.name === term || ix.code === term || ix.alias.indexOf(term) >= 0) return { st: st, lv: -0.5 };
        if (ix.alias.some(function (x) { return x.indexOf(term) === 0; }) || ix.name.indexOf(term) === 0 || ix.code.indexOf(term) === 0) lv = 0;
        else if (ix.name.indexOf(term) > 0 || ix.alias.some(function (x) { return x.indexOf(term) > 0; })) lv = 1;
        else if (ix.read.indexOf(tr) >= 0) lv = ix.read.indexOf(tr) === 0 ? 1 : 2;
        else if (cho && ix.cho.indexOf(term) >= 0) lv = 3;
        return { st: st, lv: lv };
      }).filter(function (x) { return x.lv > -1; });
      found.sort(function (a, b) { return a.lv !== b.lv ? a.lv - b.lv : a.st.k - b.st.k; });
      found = found.map(function (x) { return x.st; });
      found = found.slice(0, 8);
    }
    var already = !!term && !found.length && state.picks.map(function (c) { return BY_CODE[c]; }).filter(Boolean).some(function (st) { var ix = sindex(st); return (ix.name.indexOf(term) >= 0 || ix.read.indexOf(sread(term)) >= 0 || ix.code === term || ix.alias.some(function (x) { return x.indexOf(term) >= 0; })); });
    box.innerHTML = (term ? '' : '<span class="sug-cap">시가총액 순</span>') + (found.length
      ? found.map(function (st) {
        return '<button type="button" class="sug-item" data-act="pk-add" data-code="' + esc(st.c) + '"><b>' + esc(st.n) + '</b><small>' + esc((MARKET_K[st.m] || st.m) + ' ' + st.c + (SEC_NAME[st.s] ? ' · ' + SEC_NAME[st.s] : '')) + '</small></button>';
      }).join('')
      : '<p class="hint">' + (already ? '이미 고른 종목입니다.' : '찾지 못했습니다. 코스피, 코스닥, 뉴욕증시, 나스닥 종목을 이름이나 종목코드, 티커로 찾을 수 있습니다.') + '</p>');
  }
  function setPicks(list) {
    state.picks = list.filter(function (c, i) { return BY_CODE[c] && list.indexOf(c) === i; }).slice(0, MAX_PICK);
    ['cta', 'tab'].forEach(syncPicker);
    if (state.input) { state.input = merge(state.input, { picks: state.picks.slice() }); saveInput(state.input); }
    if (state.stockReady && state.reading) {
      /* 고른 종목만 다시 견준다. 명식과 나머지 풀이는 그대로다. */
      state.reading.stock = S.analyze(state.reading, SEC, STK, state.picks);
      var slot = $('pick-list');
      if (slot) slot.innerHTML = pickCards(state.reading);
    }
  }
  function onPickInput(ev) {
    var t = ev.target;
    if (t && t.classList && t.classList.contains('pk-q')) suggest(t.getAttribute('data-pk'));
  }
  function onPickKey(ev) {
    var t = ev.target;
    if (ev.key !== 'Enter' || !t || !t.classList || !t.classList.contains('pk-q')) return;
    ev.preventDefault();
    var first = $('pk-sug-' + t.getAttribute('data-pk')).querySelector('.sug-item');
    if (first && t.value.trim()) first.click();
  }

  /* ---------- 접수 ---------- */
  function readBirth() {
    var unknown = $('f-unknown').checked;
    return {
      name: $('f-name').value.trim().slice(0, 10),
      gender: checked('gender') || 'M',
      calendar: checked('calendar') || 'solar',
      year: +$('f-year').value, month: +$('f-month').value, day: +$('f-day').value,
      leapMonth: $('f-leap').checked,
      unknownTime: unknown, hour: unknown ? null : +$('f-hour').value, minute: unknown ? null : +$('f-minute').value,
      useTrueSolarTime: $('f-tst').checked,
      ziMode: checked('zi') || 'whole'
    };
  }
  function readStock() { return { viewYear: +$('f-view-year').value, picks: state.picks.slice() }; }
  function showError(id, msg) { var el = $(id); el.textContent = msg; el.hidden = !msg; }
  function analyze(input) {
    try {
      /* 명식과 절기월은 집터편과 같은 규칙으로 세운다. 볼 해를 그 규칙의 기준 해로 넘긴다. */
      var rd = A.analyze(merge(input, { moveYear: input.viewYear, homeId: null, mode: 'sale', budget: null }), E, null);
      if (rd && rd.ok) rd.stock = S.analyze(rd, SEC, STK, input.picks || []);
      return rd;
    } catch (err) {
      if (window.console) console.error(err);
      return { ok: false, error: { message: '풀이를 만드는 중에 문제가 생겼습니다. 입력을 확인해 주세요.' } };
    }
  }
  function twice() { var now = Date.now(); if (scan.active || now - lastSubmit < 500) return true; lastSubmit = now; return false; }
  function ready() { return !!(E && A && C && S && G && SEC && STK); }

  /* 1단계에서 2단계로: 명식을 세우고 기본 사주를 푼다. */
  function onBirthSubmit(ev) {
    ev.preventDefault();
    if (twice()) return;
    showError('form-error', '');
    if (!ready()) { showError('form-error', '계산에 필요한 파일을 불러오지 못했습니다. 새로 고친 뒤 다시 시도해 주세요.'); return; }
    var input = merge(readBirth(), readStock());
    var rd = analyze(input);
    if (!rd.ok) {
      showError('form-error', (rd.error && rd.error.message) || '입력을 확인해 주세요.');
      $('form-error').scrollIntoView({ block: 'center' });
      return;
    }
    state.input = input; state.reading = rd; state.stockReady = false; state.tab = 'sum';
    $('stock-body').innerHTML = '';
    saveInput(input);
    renderSaju(rd);
    playScan(sajuScan(rd), function () { go('saju'); });
  }

  /* 2단계에서 3단계로: 같은 명식을 업종과 종목, 달력에 견준다. */
  function onStockSubmit(ev) {
    ev.preventDefault();
    if (twice()) return;
    showError('stock-error', '');
    if (!state.input) { go('start'); return; }
    var input = merge(state.input, readStock());
    var rd = analyze(input);
    if (!rd.ok) { showError('stock-error', (rd.error && rd.error.message) || '조건을 확인해 주세요.'); return; }
    state.input = input; state.reading = rd; state.tab = 'sum';
    saveInput(input);
    renderStock(rd);
    state.stockReady = true;
    playScan(stockScan(rd), function () { go('stock'); });
  }

  /* ---------- 화면 넘기기 ---------- */
  function canShow(s) { return s === 'start' || (s === 'saju' && !!state.reading) || (s === 'stock' && state.stockReady); }
  function hashStep() { var h = (location.hash || '').replace('#', ''); return STEPS.indexOf(h) >= 0 ? h : 'start'; }
  function urlFor(step) { return step === 'start' ? location.pathname + location.search : '#' + step; }
  function show(step) {
    state.step = step;
    STEPS.forEach(function (s) { $('s-' + s).hidden = s !== step; });
    each($('steps').querySelectorAll('button'), function (b) {
      var s = b.getAttribute('data-go'), on = s === step;
      b.classList.toggle('is-on', on);
      b.classList.toggle('is-done', !on && STEPS.indexOf(s) < STEPS.indexOf(step));
      if (on) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.disabled = !canShow(s);
    });
    if (step === 'stock') showTab(state.tab, false);
    window.scrollTo(0, 0);
    watch($('s-' + step));
    var h = $('s-' + step).querySelector('.who');
    if (h && h.focus) { try { h.focus({ preventScroll: true }); } catch (e) { /* 초점 이동은 없어도 된다 */ } }
  }
  function go(step) {
    if (!canShow(step)) step = state.reading ? 'saju' : 'start';
    var same = state.step === step;
    show(step);
    if (!same) { try { history.pushState({ step: step }, '', urlFor(step)); } catch (e) { /* 끼워 넣은 화면에서는 기록을 못 쓸 수 있다 */ } }
  }
  function onPop(ev) {
    var s = (ev.state && ev.state.step) || hashStep();
    if (scan.active) endScan(false);
    if (!canShow(s)) s = state.reading ? 'saju' : 'start';
    show(s);
  }
  function showTab(key, scroll) {
    state.tab = key;
    each($('tabs').querySelectorAll('[data-tab]'), function (b) {
      var on = b.getAttribute('data-tab') === key;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
    });
    each($('stock-body').querySelectorAll('[data-panel]'), function (p) { p.hidden = p.getAttribute('data-panel') !== key; });
    if (scroll !== false) {
      var topY = $('s-stock').getBoundingClientRect().top + window.pageYOffset;
      window.scrollTo(0, Math.min(window.pageYOffset, topY));
    }
    watch($('stock-body'));
  }
  function onTabKey(ev) {
    var d = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    var i = 0;
    TABS.forEach(function (t, k) { if (t[0] === state.tab) i = k; });
    var next = TABS[(i + d + TABS.length) % TABS.length][0];
    showTab(next, false);
    var b = $('tab-' + next); if (b) b.focus();
    ev.preventDefault();
  }
  function onAct(ev) {
    var t = ev.target && ev.target.closest ? ev.target.closest('[data-tab],[data-go],[data-act]') : null;
    if (!t || t.disabled) return;
    if (t.hasAttribute('data-tab')) { if (state.step === 'stock') showTab(t.getAttribute('data-tab')); return; }
    if (t.hasAttribute('data-go')) { go(t.getAttribute('data-go')); return; }
    var act = t.getAttribute('data-act');
    if (act === 'save') saveCard();
    else if (act === 'share') shareCard();
    else if (act === 'to-cta') $('gr-stock-form').scrollIntoView({ block: 'start', behavior: REDUCE ? 'auto' : 'smooth' });
    else if (act === 'edit-stock') { go('saju'); $('gr-stock-form').scrollIntoView({ block: 'start' }); }
    else if (act === 'pk-add' || act === 'pk-del') {
      var wrap = t.closest('.picker'), key = wrap ? wrap.id.replace('pk-', '') : 'cta', code = t.getAttribute('data-code');
      if (act === 'pk-add') {
        var q0 = $('pk-q-' + key); if (q0) q0.value = '';
        setPicks(state.picks.concat([code]));
      } else setPicks(state.picks.filter(function (c) { return c !== code; }));
      var q = $('pk-q-' + key);
      if (q && !q.disabled) { try { q.focus({ preventScroll: true }); } catch (e) { /* 초점 이동은 없어도 된다 */ } }
    }
  }

  /* 화면에 들어온 족자부터 등장 효과를 켠다. */
  var io = null;
  function watch(root) {
    if (!ANIM || !root) return;
    if (!io) {
      io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('seen'); io.unobserve(en.target); } });
      }, { threshold: 0.04 });
    }
    each(root.querySelectorAll('.paper:not(.seen)'), function (el) { io.observe(el); });
  }

  /* ---------- 입력 기억(같은 탭 안에서만) ---------- */
  function saveInput(inp) { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(inp)); } catch (e) { /* 저장이 막힌 화면에서는 기억하지 않는다 */ } }
  function loadInput() {
    try {
      var s = sessionStorage.getItem(STORE_KEY), o = s ? JSON.parse(s) : null;
      return o && typeof o.year === 'number' && typeof o.month === 'number' && typeof o.day === 'number' ? o : null;
    } catch (e) { return null; }
  }
  function setRadio(name, v) { var n = document.querySelector('input[name="' + name + '"][value="' + v + '"]'); if (n) n.checked = true; }
  function setSelect(id, v) { var el = $(id); el.value = String(v == null ? '' : v); if (el.selectedIndex < 0) el.selectedIndex = 0; }
  function applyInput(inp) {
    $('f-name').value = inp.name || '';
    setRadio('gender', inp.gender); setRadio('calendar', inp.calendar);
    $('leap-wrap').hidden = inp.calendar !== 'lunar'; $('f-leap').checked = !!inp.leapMonth;
    setSelect('f-year', inp.year); setSelect('f-month', inp.month); fillDays(inp.day);
    $('f-unknown').checked = !!inp.unknownTime; syncUnknown();
    if (!inp.unknownTime) { setSelect('f-hour', inp.hour); setSelect('f-minute', inp.minute); }
    $('f-tst').checked = inp.useTrueSolarTime !== false; setRadio('zi', inp.ziMode || 'whole');
    setSelect('f-view-year', inp.viewYear);
    state.picks = (Array.isArray(inp.picks) ? inp.picks : []).filter(function (c) { return !!BY_CODE[c]; }).slice(0, MAX_PICK);
    syncPicker('cta');
  }

  /* ---------- 분석 연출 ---------- */
  var scan = { active: false, timers: [], ivs: [], done: null };
  function later(ms, fn) { scan.timers.push(window.setTimeout(fn, ms)); }
  function countUp(el, dur) {
    var to = parseFloat(el.getAttribute('data-count')), fix = +(el.getAttribute('data-fix') || 0), suf = el.getAttribute('data-suf') || '', t0 = null;
    function frame(ts) {
      if (t0 == null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur);
      el.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(fix) + suf;
      if (k < 1 && scan.active) window.requestAnimationFrame(frame); else el.textContent = to.toFixed(fix) + suf;
    }
    window.requestAnimationFrame(frame);
  }
  function addLog(log, lg) {
    var item = document.createElement('li');
    item.className = 'wait';
    item.innerHTML = '<span class="k">' + esc(lg.k) + '</span><span class="v' + (lg.hj ? ' hj' : '') + '"></span>';
    log.appendChild(item);
    /* 작은 화면에서는 새 줄이 보이도록 위로 밀고, 잘린 윗줄은 흐리게 한다 */
    if (log.scrollHeight > log.clientHeight + 1) log.classList.add('clip');
    log.scrollTop = log.scrollHeight;
    later(340, function () { item.className = 'ok'; item.lastChild.textContent = lg.v; });
  }
  function playScan(spec, done) {
    if (REDUCE) { done(); return; }
    var view = $('scan-view'), log = $('scan-log'), bar = $('scan-bar');
    var total = spec.phases.reduce(function (s, p) { return s + p.dur; }, 0), t = 0;
    scan.active = true; scan.done = done;
    $('scan-title').textContent = spec.title;
    $('scan-phase').textContent = spec.phases[0].label;
    log.innerHTML = ''; log.classList.remove('clip'); view.innerHTML = ''; view.classList.remove('seen');
    bar.style.transition = 'none'; bar.style.width = '0%';
    $('scan').hidden = false; document.body.classList.add('is-scanning');
    void bar.offsetWidth;
    bar.style.transition = 'width ' + total + 'ms linear'; bar.style.width = '100%';
    spec.phases.forEach(function (ph, i) {
      later(t, function () {
        $('scan-phase').textContent = ph.label + ' · ' + (i + 1) + '/' + spec.phases.length;
        view.classList.remove('seen');
        view.innerHTML = ph.html;
        void view.offsetWidth;
        view.classList.add('seen');
        each(view.querySelectorAll('[data-count]'), function (el) { countUp(el, 900); });
        if (ph.after) ph.after(view);
      });
      ph.logs.forEach(function (lg) { later(t + lg.at, function () { addLog(log, lg); }); });
      t += ph.dur;
    });
    later(t, function () { $('scan-phase').textContent = spec.endLabel; });
    later(t + 560, function () { endScan(true); });
  }
  function endScan(run) {
    scan.timers.forEach(function (x) { window.clearTimeout(x); });
    scan.ivs.forEach(function (x) { window.clearInterval(x); });
    scan.timers = []; scan.ivs = [];
    $('scan').hidden = true; document.body.classList.remove('is-scanning');
    var d = scan.done;
    scan.done = null; scan.active = false;
    if (run && d) d();
  }
  /* 여덟 글자를 연주부터 하나씩 돌리다가 실제 글자로 멈춘다. */
  function spinTiles(root) {
    var n = 0;
    Array.prototype.slice.call(root.querySelectorAll('.pillar')).reverse().forEach(function (col) {
      each(col.querySelectorAll('.tile.wait'), function (tile) {
        var pool = tile.getAttribute('data-pool') === 's' ? A.STEM_H : A.BR_H, k = n * 3;
        later(140 + n * 190, function () {
          var iv = window.setInterval(function () { tile.textContent = pool[(k++) % pool.length]; }, 55);
          scan.ivs.push(iv);
          later(360, function () {
            window.clearInterval(iv);
            tile.textContent = tile.getAttribute('data-h');
            tile.className = 'tile lock el-' + tile.getAttribute('data-el');
          });
        });
        n++;
      });
    });
  }

  /* 연출 화면 조각: 풀이 화면과 같은 부품을 작게 쓴다. */
  function vCal(rd) {
    var eng = rd.engine, so = eng.solar || {}, lu = eng.lunar || {};
    var tp = eng.term && eng.term.prev, tn = eng.term && eng.term.next, pos = 50;
    if (tp && tn) {
      var a = Date.parse(tp.utc), b = Date.parse(tn.utc), me = Date.parse(eng.utc || '');
      if (isNaN(me)) me = Date.UTC(so.year, so.month - 1, so.day, 3);
      if (b > a) pos = clamp((me - a) / (b - a) * 100, 3, 97);
    }
    return '<div class="sv"><p class="sv-cap">만세력 대조</p>' +
      '<p class="sv-date"><b>양력 ' + so.year + '년 ' + so.month + '월 ' + so.day + '일' + (so.hour == null ? '' : ' ' + pad2(so.hour) + ':' + pad2(so.minute)) + '</b>' +
      (lu.year ? '<span>음력 ' + lu.year + '년 ' + (lu.leap ? '윤' : '') + lu.month + '월 ' + lu.day + '일</span>' : '') + '</p>' +
      (tp && tn ? '<div class="term"><div class="term-line"><i class="me" style="--x:' + pos.toFixed(1) + '%"></i></div>' +
        '<div class="term-lab"><span><b>' + esc(tp.name) + '</b>' + fmtAt(tp.at) + '</span><span><b>' + esc(tn.name) + '</b>' + fmtAt(tn.at) + '</span></div>' +
        '<p class="sv-note">붉은 표시가 태어난 때입니다. 절기 사이의 자리로 월주를 가립니다.</p></div>' : '') +
      '</div>';
  }
  function vPillars(rd) {
    return '<div class="sv"><p class="sv-cap">여덟 글자 세우기</p><div class="pillars mini">' + rd.chart.map(function (c) {
      if (c.unknown) return '<div class="pillar"><span class="plabel">' + c.label + '</span><span class="tile unknown">모름</span><span class="tile unknown">모름</span></div>';
      return '<div class="pillar' + (c.key === 'day' ? ' is-day' : '') + '"><span class="plabel">' + c.label + '</span>' +
        '<span class="tile wait" data-pool="s" data-h="' + c.stem.hanja + '" data-el="' + c.stem.el + '">·</span>' +
        '<span class="tile wait" data-pool="b" data-h="' + c.branch.hanja + '" data-el="' + c.branch.el + '">·</span></div>';
    }).join('') + '</div></div>';
  }
  function vBars(rd) {
    var max = Math.max.apply(null, rd.forces.concat([40]));
    return '<div class="sv"><p class="sv-cap">오행 세력 · 일간을 뺀 ' + (rd.hourKnown ? '일곱' : '다섯') + ' 자리</p><div class="bars">' + rd.forces.map(function (v, e) {
      return '<div class="bar el-' + e + '" style="--i:' + e + '"><span class="name">' + A.EL_K[e] + '<span class="hj">' + A.EL_H[e] + '</span></span>' +
        '<span class="track"><span class="fill" style="display:block;width:' + Math.max(1, Math.round(v / max * 100)) + '%"></span></span>' +
        '<span class="val num" data-count="' + Math.round(v) + '" data-suf="%">0%</span></div>';
    }).join('') + '</div></div>';
  }
  function vGauge(rd) {
    var dec = rd.decision, St = dec.strength;
    return '<div class="sv"><p class="sv-cap">신강약 · 일간을 돕는 기운의 비중</p>' +
      '<p class="sv-big"><b class="num" data-count="' + St + '" data-fix="1">0.0</b><span>%</span><em>' + C.STRENGTH_SHORT[dec.category] + '</em></p>' +
      '<div class="gauge"><div class="scale"><span class="pin bare" style="--v:' + clamp(St, 1, 99) + '%"></span></div>' +
      '<div class="ticks"><span>태약</span><span>신약</span><span>중화</span><span>신강</span><span>태강</span></div></div></div>';
  }
  function vYong(rd) {
    var dec = rd.decision;
    function need(e, label, i) {
      return '<div class="need el-' + e + '" style="--i:' + i + '"><span class="emblem">' + A.EL_H[e] + '</span><div><small>' + label + '</small><b>' + elName(e) + '</b><span>' + dec.roleByEl[e] + '</span></div></div>';
    }
    return '<div class="sv"><p class="sv-cap">용신 확정</p><div class="needs">' + need(dec.primaryEl, '먼저 쓰는 기운', 0) + need(dec.secondaryEl, '받치는 기운', 1) + '</div>' +
      '<span class="stamp" aria-hidden="true">用</span></div>';
  }
  /* 십성 다섯 무리의 세력. 막대 색은 그 무리에 해당하는 오행의 색이다. */
  function groupBars(rd, full) {
    var t = rd.stock.type, dec = rd.decision, g = t.groups, max = Math.max.apply(null, g.concat([40]));
    return g.map(function (v, k) {
      var e = (dec.dayEl + k) % 5;
      return '<div class="bar el-' + e + (k === 2 ? ' is-jae' : '') + '" style="--i:' + k + '"' + (full ? ' title="' + esc(G.GROUP_MEAN[k]) + '"' : '') + '>' +
        '<span class="name">' + S.GROUP_K[k] + '</span>' +
        '<span class="track"><span class="fill" style="display:block;width:' + Math.max(1, Math.round(v / max * 100)) + '%"></span></span>' +
        (full ? '<span class="val num">' + v + '%<span class="role">' + A.EL_K[e] + '</span></span>'
          : '<span class="val num" data-count="' + Math.round(v) + '" data-suf="%">0%</span>') + '</div>';
    }).join('');
  }
  function vGroups(rd) {
    var ty = G.TYPES[rd.stock.type.key];
    return '<div class="sv has-stamp"><p class="sv-cap">십성 다섯 무리의 세력 · 재성이 재물의 자리</p><div class="bars">' + groupBars(rd, false) + '</div>' +
      '<span class="stamp" aria-hidden="true">' + ty.hanja + '</span></div>';
  }
  function vSectorCells(rd) {
    var sc = rd.stock.sectors, byId = {}, top = sc.top[0];
    sc.all.forEach(function (s) { byId[s.id] = s; });
    var cells = SEC.list.map(function (s0, i) {
      var s = byId[s0.id];
      return '<i class="c-' + gradeOf(s.score) + (s.rank <= 5 ? ' top' : '') + '" style="--i:' + i + '">' + (s.rank <= 5 ? HAN_NUM[s.rank - 1] : '') + '</i>';
    }).join('');
    return '<div class="sv"><p class="sv-cap">업종 ' + sc.all.length + '개 · 짙을수록 잘 맞음</p><div class="cells">' + cells + '</div>' +
      '<p class="sv-res">가장 높은 업종 <b>' + esc(top.name) + '</b> <span class="num" data-count="' + top.score + '">0</span>점</p></div>';
  }
  function vStockCells(rd) {
    var sk = rd.stock.stocks, byCode = {}, topCode = {}, pickCode = {}, first = sk.top[0];
    sk.all.forEach(function (s) { byCode[s.code] = s; });
    sk.top.forEach(function (s) { topCode[s.code] = true; });
    sk.picks.forEach(function (s) { pickCode[s.code] = true; });
    // 종목이 많아 칸은 200개만 그린다. 시가총액 순으로 고르게 뽑고, 가린 다섯과 고른 종목은 반드시 넣는다.
    var order = sk.all.slice().sort(function (a, b) { return a.capRank - b.capRank; }), step = Math.max(1, order.length / 200), shown = [], seenC = {};
    for (var q = 0; q < 200 && Math.floor(q * step) < order.length; q++) shown.push(order[Math.floor(q * step)]);
    shown.forEach(function (s) { seenC[s.code] = true; });
    sk.top.concat(sk.picks).forEach(function (s, i) { if (!seenC[s.code]) { seenC[s.code] = true; shown[Math.min(shown.length - 1, 11 + i * 23)] = s; } });
    var cells = shown.map(function (s, i) {
      var st = { c: s.code };
      return '<i class="c-' + 'abcd'.charAt(G.stockGrade(s.score)) + (topCode[st.c] ? ' top' : '') + (pickCode[st.c] ? ' mine' : '') + '" style="--i:' + Math.floor(i / 5) + '"></i>';
    }).join('');
    return '<div class="sv"><p class="sv-cap">종목 ' + sk.total.toLocaleString('ko-KR') + '개 대조(그림은 200칸) · 짙을수록 결이 같음</p><div class="cells dense">' + cells + '</div>' +
      '<p class="sv-res">' + (first ? '가장 높은 점수 <span class="num" data-count="' + first.score + '">0</span>점 · 다섯 종목 가림' : '종목표를 읽지 못했습니다') + '</p></div>';
  }
  function vMonths(rd) {
    var cal = rd.stock.calendar;
    return '<div class="sv"><p class="sv-cap">' + cal.year + '년(' + cal.yearGanji + '년) 절기월 열두 달</p><div class="mbars">' + cal.months.map(function (m, i) {
      return '<div class="mb g-' + m.grade + '" style="--i:' + i + ';--h:' + m.score + '%"><i></i><span>' + m.start.m + '</span></div>';
    }).join('') + '</div><p class="sv-note">막대가 높을수록 필요한 기운이 강한 달입니다.</p></div>';
  }

  function sajuScan(rd) {
    var eng = rd.engine, so = eng.solar || {}, lu = eng.lunar || {}, dec = rd.decision, inp = rd.input;
    var tp = eng.term && eng.term.prev, j = dec.johu, p = dec.primaryEl, s = dec.secondaryEl;
    var dm = eng.corrected ? Math.round(eng.corrected.deltaMin || 0) : 0;
    var hiddenN = rd.chart.reduce(function (n, c) { return n + (c.unknown ? 0 : c.branch.hidden.length); }, 0);
    var calV = inp.calendar === 'lunar'
      ? '양력 ' + so.year + '년 ' + so.month + '월 ' + so.day + '일'
      : (lu.year ? '음력 ' + lu.year + '년 ' + (lu.leap ? '윤' : '') + lu.month + '월 ' + lu.day + '일' : '확인');
    var fixV = so.hour == null ? '시각 모름, 건너뜀'
      : dm ? pad2(so.hour) + ':' + pad2(so.minute) + ' → ' + pad2(eng.corrected.hour) + ':' + pad2(eng.corrected.minute) : '보정 없음';
    var ganjiV = rd.hourKnown ? rd.ganji.join(' ') : rd.ganji.slice(0, 3).join(' ');
    var forceV = rd.forces.map(function (v, e) { return A.EL_H[e] + Math.round(v); }).join(' ');
    var johuV = j ? (j.season === 'winter' ? '겨울' : '여름') + ' 출생 · ' + A.EL_K[j.el] + ' ' + j.have + '%' : '해당 없음';
    var d2 = rd.hourKnown ? 2300 : 1950;
    return {
      title: '호선생이 명식을 세우고 있습니다', endLabel: '기본 사주 풀이를 펼칩니다',
      phases: [
        { label: '만세력 대조', dur: 1500, html: vCal(rd), logs: [
          { at: 80, k: '달력 환산', v: calV },
          { at: 520, k: '절입 시각 대조', v: tp ? tp.name + ' ' + fmtAt(tp.at) : '확인' },
          { at: 960, k: '경도와 서머타임 보정', v: fixV }] },
        { label: '여덟 글자 세우기', dur: d2, html: vPillars(rd), after: spinTiles, logs: [
          { at: d2 - 900, k: rd.hourKnown ? '연주 · 월주 · 일주 · 시주' : '연주 · 월주 · 일주', v: ganjiV, hj: true },
          { at: d2 - 470, k: '지장간 펼침', v: hiddenN + '자' }] },
        { label: '오행 세력 재기', dur: 1450, html: vBars(rd), logs: [
          { at: 100, k: '자리별 가중치', v: (rd.hourKnown ? '일곱' : '다섯') + ' 자리 · 월지 중심' },
          { at: 780, k: '오행 세력', v: forceV, hj: true }] },
        { label: '신강약 판정', dur: 1400, html: vGauge(rd), logs: [
          { at: 200, k: '신강약 판정', v: C.STRENGTH_SHORT[dec.category] + ' ' + dec.strength + '%' },
          { at: 820, k: '조후 점검', v: johuV }] },
        { label: '용신 확정', dur: 1250, html: vYong(rd), logs: [
          { at: 380, k: '용신 확정', v: A.EL_K[p] + ' ' + dec.roleByEl[p] + ' · ' + A.EL_K[s] + ' ' + dec.roleByEl[s] }] }
      ]
    };
  }
  function jaeKindLabel(kind) { return kind === 'none' ? '재성 거의 없음' : kind === 'jeong' ? '정재가 앞섬' : kind === 'pyeon' ? '편재가 앞섬' : '정재와 편재가 고름'; }
  function stockScan(rd) {
    var st = rd.stock, t = st.type, ty = G.TYPES[t.key], sc = st.sectors, sk = st.stocks, cal = st.calendar, du = st.daeun;
    var top = sc.top[0], jaeN = sc.all.filter(function (s) { return s.isJae; }).length;
    var hap = 0, chung = 0;
    sk.all.forEach(function (s) { if (s.dayRel === 'yukhap' || s.dayRel === 'samhap' || s.dayRel === 'haphyeong' || s.stemHap) hap++; if (s.dayRel === 'chung') chung++; });
    var best = cal.best.map(function (m) { return monthName(m, cal); });
    var guard = cal.guard.map(function (m) { return monthName(m, cal); });
    var cur = du && du.current >= 0 ? du.list[du.current] : null;
    var stockLogs = [
      { at: 140, k: '상장일 간지 세우기', v: sk.total.toLocaleString('ko-KR') + '종목' },
      { at: 640, k: '일주의 합과 충', v: '합 ' + hap + ' · 충 ' + chung },
      { at: 1140, k: '궁합 점수 매기기', v: sk.top.length + '종목 가림' }];
    if (sk.picks.length) stockLogs.push({ at: 1620, k: '고른 종목 궁합', v: sk.picks.map(function (s) { return s.name + ' ' + s.score; }).join(' · ') });
    return {
      title: '호선생이 주판을 놓고 있습니다', endLabel: '주식 풀이를 펼칩니다',
      phases: [
        { label: '재성 가리기', dur: 1700, html: vGroups(rd), logs: [
          { at: 160, k: '재물의 기운', v: elName(t.jae.el) + ' ' + t.jae.force + '%' },
          { at: 640, k: '정재와 편재', v: jaeKindLabel(t.jae.kind) },
          { at: 1120, k: '투자 기질', v: ty.name }] },
        { label: '업종 ' + sc.all.length + '개 대조', dur: 1800, html: vSectorCells(rd), logs: [
          { at: 140, k: '업종의 오행 견주기', v: sc.all.length + '개 점수 계산' },
          { at: 680, k: '재성 오행이 짙은 업종', v: jaeN + '개' },
          { at: 1220, k: '점수가 가장 높은 업종', v: top.name + ' ' + top.score + '점' }] },
        { label: '종목 ' + sk.total.toLocaleString('ko-KR') + '개 대조', dur: 2200, html: vStockCells(rd), logs: stockLogs },
        { label: cal.year + '년 열두 달 대조', dur: 1700, html: vMonths(rd), logs: [
          { at: 160, k: G.MONTH_UP, v: best.length ? best.join(', ') : '뚜렷한 달 없음' },
          { at: 660, k: G.MONTH_DOWN, v: guard.length ? guard.join(', ') : '없음' },
          { at: 1160, k: '대운 대조', v: cur ? cur.age + '세 ' + cur.ganji + ' 대운' : (du ? '첫 대운 전' : '해당 없음') }] }
      ]
    };
  }

  /* ---------- 그리기: 기본 사주 ---------- */
  function renderSaju(rd) {
    $('saju-body').innerHTML = [sSajuTop(rd), sChart(rd), sElements(rd), sYong(rd)].join('');
    showError('stock-error', '');
  }
  function sSajuTop(rd) {
    var name = rd.input.name, dec = rd.decision, dm = C.DAY_MASTER[rd.dayStem];
    return '<section class="paper verdict rise" aria-label="사주 요약">' +
      '<div class="verdict-top">' +
      '<h2 class="who" tabindex="-1">' + (name ? esc(name) + '님의 ' : '') + '사주 풀이</h2>' +
      '<img class="verdict-art" src="assets/img/mascot-brush.webp" width="760" height="628" alt="붓으로 풀이를 적는 호랑이 도사 호선생">' +
      '<p class="gist">' + esc(C.sajuSummaryText(rd)) + '</p>' +
      '</div>' +
      '<dl class="facts">' +
      '<div class="fact wide"><dt>명식 (연주, 월주, 일주, 시주)</dt><dd><span class="hj">' + rd.ganji.slice(0, 3).join(' ') + '</span> ' + (rd.hourKnown ? '<span class="hj">' + rd.ganji[3] + '</span>' : '시각 모름') + '</dd></div>' +
      '<div class="fact"><dt>일간</dt><dd>' + esc(dm.name) + '<small>' + esc(dm.image) + '</small></dd></div>' +
      '<div class="fact"><dt>신강약</dt><dd>' + C.STRENGTH_SHORT[dec.category] + '<small class="num">돕는 기운 ' + dec.strength + '%</small></dd></div>' +
      '<div class="fact wide"><dt>필요한 기운</dt><dd>' + elChip(dec.primaryEl) + ' ' + elChip(dec.secondaryEl) + '</dd></div>' +
      '</dl>' +
      '<div class="verdict-foot"><button class="again" type="button" data-go="start">입력 고치기</button>' +
      '<button class="again" type="button" data-act="to-cta">주식 풀이로 바로 가기</button></div>' +
      '</section>';
  }
  function sChart(rd) {
    var eng = rd.engine, cols = rd.chart, n = 0;
    var pillars = cols.map(function (c) {
      if (c.unknown) {
        return '<div class="pillar"><span class="plabel">' + c.label + '</span><span class="god top">&nbsp;</span>' +
          '<span class="tile unknown">모름</span><span class="kor">&nbsp;</span><span class="tile unknown">모름</span><span class="kor">&nbsp;</span><span class="god">&nbsp;</span><span class="hidden">&nbsp;</span></div>';
      }
      var s = c.stem, b = c.branch;
      return '<div class="pillar' + (c.key === 'day' ? ' is-day' : '') + '">' +
        '<span class="plabel">' + c.label + '</span>' +
        '<span class="god top">' + (c.key === 'day' ? '일간(나)' : s.god) + '</span>' +
        '<span class="tile el-' + s.el + '" style="--i:' + (n++) + '" title="' + s.kor + ' ' + A.EL_K[s.el] + '">' + s.hanja + '</span>' +
        '<span class="kor">' + s.kor + ' · ' + A.EL_K[s.el] + '</span>' +
        '<span class="tile el-' + b.el + '" style="--i:' + (n++) + '" title="' + b.kor + ' ' + A.EL_K[b.el] + '">' + b.hanja + '</span>' +
        '<span class="kor">' + b.kor + ' · ' + A.EL_K[b.el] + '</span>' +
        '<span class="god">' + b.god + '</span>' +
        '<span class="hidden" title="지장간">' + b.hidden.map(function (h) { return h.hanja; }).join('') + '</span>' +
        '</div>';
    }).join('');

    var so = eng.solar || {}, lu = eng.lunar || {}, meta = [];
    meta.push('<span><b>양력</b> ' + so.year + '년 ' + so.month + '월 ' + so.day + '일' + (so.hour == null ? ' (시각 모름)' : ' ' + pad2(so.hour) + '시 ' + pad2(so.minute) + '분') + '</span>');
    if (lu.year) meta.push('<span><b>음력</b> ' + lu.year + '년 ' + (lu.leap ? '윤' : '') + lu.month + '월 ' + lu.day + '일</span>');
    if (eng.corrected && so.hour != null) {
      var dm = Math.round(eng.corrected.deltaMin || 0);
      meta.push('<span><b>보정 시각</b> ' + pad2(eng.corrected.hour) + '시 ' + pad2(eng.corrected.minute) + '분' +
        (dm ? ' (시계 시각보다 ' + Math.abs(dm) + '분 ' + (dm < 0 ? '이르게' : '늦게') + ' 봄' + (eng.clock && eng.clock.dst ? ', 서머타임 반영' : '') + ')' : '') + '</span>');
    }
    if (eng.term && eng.term.prev && eng.term.next) {
      meta.push('<span><b>절기</b> ' + esc(eng.term.prev.name) + '(' + fmtAt(eng.term.prev.at) + ') 뒤, ' + esc(eng.term.next.name) + '(' + fmtAt(eng.term.next.at) + ') 앞</span>');
    }
    var notes = (eng.warnings || []).map(function (w) { return '<p class="note">' + esc(w.message) + '</p>'; }).join('');

    return '<section class="paper rise">' + head('命', '명식', '태어난 순간의 여덟 글자') +
      '<div class="pillars">' + pillars + '</div>' +
      '<div class="rule"></div><div class="meta">' + meta.join('') + '</div>' +
      (notes ? '<div class="prose" style="margin-top:12px">' + notes + '</div>' : '') +
      '<div class="rule"></div><div class="prose"><p>' + esc(G.DAY_TEXT[rd.dayStem]) + '</p></div>' +
      '</section>';
  }
  function sElements(rd) {
    var dec = rd.decision;
    var max = Math.max.apply(null, rd.forces.concat([40]));
    var bars = rd.forces.map(function (v, e) {
      var role = dec.roleByEl[e];
      return '<div class="bar el-' + e + '" style="--i:' + e + '">' +
        '<span class="name">' + A.EL_K[e] + '<span class="hj">' + A.EL_H[e] + '</span></span>' +
        '<span class="track"><span class="fill" style="display:block;width:' + Math.max(1, Math.round(v / max * 100)) + '%"></span></span>' +
        '<span class="val num">' + Math.round(v) + '%<span class="role' + roleClass(role) + '">' + role + '</span></span>' +
        '</div>';
    }).join('');
    var St = dec.strength;
    var extreme = C.extremeNote(dec);
    return '<section class="paper rise">' + head('氣', '오행과 신강약', '일간을 뺀 ' + (rd.hourKnown ? '일곱' : '다섯') + ' 자리의 세력') +
      '<div class="bars">' + bars + '</div>' +
      '<div class="rule"></div>' +
      '<div class="gauge" style="margin-top:34px"><div class="scale"><span class="pin" style="--v:' + clamp(St, 1, 99) + '%" data-v="' + C.STRENGTH_SHORT[dec.category] + ' ' + St + '"></span></div>' +
      '<div class="ticks"><span>태약</span><span>신약</span><span>중화</span><span>신강</span><span>태강</span></div></div>' +
      '<div class="prose" style="margin-top:16px"><p>' + esc(G.strengthText(dec)) + '</p>' + (extreme ? '<p class="note">' + esc(extreme) + '</p>' : '') + '</div>' +
      '</section>';
  }
  function sYong(rd) {
    var dec = rd.decision, p = dec.primaryEl, s = dec.secondaryEl;
    function need(e, label, i) {
      return '<div class="need el-' + e + '" style="--i:' + i + '"><span class="emblem">' + A.EL_H[e] + '</span><div><small>' + label + ' · ' + dec.roleByEl[e] + '</small><b>' + elName(e) + '</b><span>' + esc(G.EL_BIZ[e]) + '</span></div></div>';
    }
    var johu = C.johuText(dec, rd.engine.pillars.month.branch);
    var roles = dec.order.map(function (e) { return '<span class="tag"><i class="dot el-' + e + '" style="vertical-align:-1px;margin-right:5px"></i>' + A.EL_K[e] + ' ' + dec.roleByEl[e] + '</span>'; }).join('');
    return '<section class="paper rise">' + head('用', '용신', '내게 필요한 기운') +
      '<div class="needs">' + need(p, '먼저 쓰는 기운', 0) + need(s, '받치는 기운', 1) + '</div>' +
      '<div class="prose" style="margin-top:16px"><p>' + esc(C.yongText(dec)) + '</p>' + (johu ? '<p>' + esc(johu) + '</p>' : '') + '<p>' + esc(G.primaryText(dec)) + '</p></div>' +
      '<div class="tags" style="margin-top:14px">' + roles + '</div>' +
      '</section>';
  }

  /* ---------- 그리기: 주식 풀이 ---------- */
  function pnav(key) {
    var i = 0;
    TABS.forEach(function (t, k) { if (t[0] === key) i = k; });
    var prev = TABS[i - 1], next = TABS[i + 1];
    return '<div class="pnav">' +
      (prev ? '<button class="btn" type="button" data-tab="' + prev[0] + '">‹ ' + prev[1] + '</button>' : '<button class="btn" type="button" data-go="saju">‹ 사주 풀이</button>') +
      (next ? '<button class="btn solid" type="button" data-tab="' + next[0] + '">다음: ' + next[1] + ' ›</button>' : '<button class="btn solid" type="button" data-tab="sum">요약과 카드 저장 ›</button>') +
      '</div>';
  }
  function renderStock(rd) {
    var box = $('stock-body');
    function panel(key, html) {
      return '<div class="panel stack" id="panel-' + key + '" role="tabpanel" aria-labelledby="tab-' + key + '" data-panel="' + key + '"' + (key === state.tab ? '' : ' hidden') + '>' + html + '</div>';
    }
    box.innerHTML = panel('sum', sStockTop(rd) + pnav('sum') + sKeep()) +
      panel('type', sType(rd) + sJae(rd) + pnav('type')) +
      panel('sector', sSectors(rd) + pnav('sector')) +
      panel('stock', sTopStocks(rd) + sPicks(rd) + pnav('stock')) +
      panel('time', sCalendar(rd) + pnav('time'));
    syncPicker('tab');
    var share = box.querySelector('[data-act="share"]');
    if (share && !navigator.share) share.hidden = true;
    var draw = function () { drawCard(rd); if (FRAMED) cardToImage(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
  }
  function sStockTop(rd) {
    var name = rd.input.name, st = rd.stock, ty = G.TYPES[st.type.key], cal = st.calendar, sk = st.stocks;
    var months = cal.best.map(function (m) { return monthName(m, cal); });
    var cond = [cal.year + '년 ' + cal.yearGanji + '년 기준', '국내·미국 ' + sk.total.toLocaleString('ko-KR') + '종목(' + sk.asOf + ')'];
    function fact(tab, label, value) {
      return '<button class="fact link" type="button" data-tab="' + tab + '"><span class="dt">' + label + '</span><span class="dd">' + value + '</span></button>';
    }
    return '<section class="paper verdict rise" aria-label="주식 풀이 요약">' +
      '<div class="verdict-top">' +
      '<h2 class="who" tabindex="-1">' + (name ? esc(name) + '님의 ' : '') + '주식 풀이</h2>' +
      '<img class="verdict-art round" src="assets/img/mascot-abacus.jpg" width="640" height="640" alt="주판을 놓는 호랑이 도사 호선생">' +
      '<p class="gist">' + esc(G.summaryText(rd)) + '</p>' +
      '</div>' +
      '<div class="facts">' +
      fact('type', '투자 기질', esc(ty.name)) +
      fact('sector', '점수가 가장 높은 업종', esc(st.sectors.top[0].name)) +
      fact('stock', '종목 궁합', '다섯 종목 보기') +
      fact('time', cal.year + '년 ' + G.MONTH_UP, months.length ? months.join(', ') : '뚜렷한 달 없음') +
      '</div>' +
      '<p class="note">' + esc(G.SHORT_NOTE) + ' 시세와 실적은 보지 않았습니다.</p>' +
      '<p class="cond">' + esc(cond.join(' · ')) + '</p>' +
      '<div class="verdict-foot"><button class="again" type="button" data-act="edit-stock">조건 고치기</button></div>' +
      '</section>';
  }

  function sType(rd) {
    var t = rd.stock.type, ty = G.typeView(t);
    var rules = ty.rules.map(function (r, i) { return '<li><b aria-hidden="true">' + HAN_NUM[i] + '</b><span>' + esc(r) + '</span></li>'; }).join('');
    return '<section class="paper rise">' + head('器', '투자 기질', '재물을 대하는 타고난 그릇') +
      '<div class="type-hero"><span class="type-seal" aria-hidden="true">' + ty.hanja + '</span>' +
      '<div><small>' + esc(ty.term) + '</small><h3>' + esc(ty.name) + '</h3><p>' + esc(ty.line) + '</p></div></div>' +
      '<div class="prose" style="margin-top:14px"><p>' + esc(ty.text) + '</p></div>' +
      '<div class="house two" style="margin-top:14px">' +
      '<div class="house-col"><h3>타고난 강점</h3><p>' + esc(ty.strong) + '</p></div>' +
      '<div class="house-col"><h3>조심할 버릇</h3><p>' + esc(ty.habit) + '</p></div></div>' +
      '<h3 class="sub-h">호선생이 건네는 마음가짐 셋</h3><ol class="rules">' + rules + '</ol>' +
      '<p class="hint" style="margin-top:8px">' + esc(G.TYPE_NOTE) + '</p>' +
      '<div class="rule"></div>' +
      '<div class="bars">' + groupBars(rd, true) + '</div>' +
      '<p class="hint" style="margin-top:10px">' + esc(G.typeBasis(t)) + '</p>' +
      '</section>';
  }
  function sJae(rd) {
    var j = rd.stock.type.jae;
    return '<section class="paper rise">' + head('財', '재물의 기운', '재성이 놓인 자리') +
      '<div class="needs one"><div class="need el-' + j.el + '"><span class="emblem">' + A.EL_H[j.el] + '</span><div><small>재성 · ' + esc(j.role) + '</small><b>' + elName(j.el) + '</b>' +
      '<span>세력 ' + j.force + '% · ' + jaeKindLabel(j.kind) + '</span></div></div></div>' +
      '<div class="prose" style="margin-top:14px"><p>' + esc(G.jaeText(rd)) + '</p></div>' +
      '</section>';
  }

  function elTags(els) {
    return els.map(function (v, e) { return [v, e]; }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; }).map(function (x) {
      return '<span class="tag"><i class="dot el-' + x[1] + '" style="vertical-align:-1px;margin-right:5px"></i>' + A.EL_K[x[1]] + ' ' + x[0] + '</span>';
    }).join('');
  }
  function sectorCard(s, i, rd) {
    return '<article class="town' + (i === 0 ? ' first' : '') + '" style="--i:' + i + '">' +
      '<div class="town-head"><span class="rank" aria-label="' + (i + 1) + '위">' + HAN_NUM[i] + '</span>' +
      '<div><h3>' + esc(s.name) + '</h3></div>' +
      '<div class="score"><b class="num">' + s.score + '</b><span>' + G.scoreLabel(s.score) + '</span></div></div>' +
      mixBar(s.elements, '이 업종의 오행 구성') +
      '<div class="tags">' + elTags(s.elements) + (s.isJae ? '<span class="tag flag">재성 오행</span>' : '') + '</div>' +
      '<ul class="why">' + G.sectorReasons(s, rd).map(li).join('') + '</ul>' +
      '</article>';
  }
  function sSectors(rd) {
    var sc = rd.stock.sectors;
    var cards = sc.top.map(function (s, i) { return sectorCard(s, i, rd); }).join('');
    var rows = sc.all.map(function (s) {
      return '<li><span class="num">' + s.rank + '</span><b>' + esc(s.name) + '</b>' + mixBar(s.elements, '오행 구성') + '<span class="num sc">' + s.score + '</span></li>';
    }).join('');
    return '<section class="paper rise">' + head('業', '기운이 맞는 업종', '업종 ' + sc.all.length + '개 가운데 다섯') +
      '<div class="prose"><p>' + esc(G.sectorLead(rd)) + '</p><p class="note">' + esc(SEC.note) + ' ' + esc(G.SHORT_NOTE) + '</p></div>' +
      '<div class="towns" style="margin-top:14px">' + cards + '</div>' +
      '<div class="rule"></div><div class="mini-list">' +
      '<p>이 명식과 결이 다른 업종: ' + sc.low.map(function (s) { return esc(s.name) + ' ' + s.score + '점'; }).join(', ') + '</p></div>' +
      '<details class="more" style="margin-top:14px"><summary>업종 ' + sc.all.length + '개 모두 보기</summary><div class="inner"><ol class="rows">' + rows + '</ol></div></details>' +
      '</section>';
  }

  function stockCard(s, i, rd, withRank) {
    var p = s.parts, total = rd.stock.stocks.total;
    return '<article class="town" style="--i:' + (i || 0) + '">' +
      '<div class="town-head"><span class="rank" aria-hidden="true">' + (i == null ? '合' : '株') + '</span>' +
      '<div><h3>' + esc(s.name) + '</h3>' +
      '<p class="hoods">' + esc(s.sectorName || '업종 미분류') + ' · <span class="nw">' + esc(MARKET_K[s.market] || s.market) + ' ' + esc(s.code) + '</span></p></div>' +
      '<div class="score"><b class="num">' + s.score + '</b><span>' + G.stockLabel(s.score) + '</span></div></div>' +
      '<div class="parts"><span>업종 <b class="num">' + p[0] + '</b>/50</span><span>일주 <b class="num">' + p[1] + '</b>/30</span><span>합과 충 <b class="num">' + p[2] + '</b>/20</span></div>' +
      '<ul class="why">' + G.stockReasons(s, rd).map(li).join('') + '</ul>' +
            '</article>';
  }
  function sTopStocks(rd) {
    var sk = rd.stock.stocks;
    var cards = sk.top.map(function (s, i) { return stockCard(s, i, rd, false); }).join('');
    return '<section class="paper rise">' + head('株', '기운이 맞는 종목', '국내·미국 ' + sk.total.toLocaleString('ko-KR') + '종목 가운데 다섯') +
      '<div class="prose"><p>' + esc(G.stockLead(rd)) + '</p>' +
      '<p class="note warn">' + esc(G.STOCK_NOTE) + '</p><p class="soft">' + esc(G.ORDER_NOTE) + '</p></div>' +
      (cards ? '<div class="towns" style="margin-top:14px">' + cards + '</div>' : '<p class="note">종목표를 읽지 못했습니다.</p>') +
      '<p class="hint" style="margin-top:10px">종목표는 ' + esc(sk.asOf) + ' 기준이며 코스피, 코스닥, 뉴욕증시, 나스닥 종목을 함께 견주었습니다. 회사의 크기나 실적은 가리지 않아 작고 낯선 종목이 나올 수 있습니다. 미국 종목은 상장일 대신 첫 거래일을 씁니다.</p>' +
      '</section>';
  }
  function pickCards(rd) {
    var sk = rd.stock.stocks;
    if (!sk.picks.length) return '<p class="note">종목을 고르면 이 자리에 궁합 풀이가 나옵니다. 코스피, 코스닥, 뉴욕증시, 나스닥 종목을 이름이나 종목코드, 티커로 찾을 수 있습니다.</p>';
    return '<div class="towns">' + sk.picks.map(function (s) { return stockCard(s, null, rd, true); }).join('') + '</div>';
  }
  function sPicks(rd) {
    return '<section class="paper rise">' + head('合', '내가 고른 종목 궁합', '세 종목까지 바꿔 가며 볼 수 있습니다') +
      '<p class="note warn" style="margin-bottom:12px">' + esc(G.PICK_NOTE) + '</p>' +
      '<div class="picker" id="pk-tab">' + pickerHtml('tab') + '</div>' +
      '<div id="pick-list" style="margin-top:14px" aria-live="polite">' + pickCards(rd) + '</div>' +
      '</section>';
  }

  function sCalendar(rd) {
    var cal = rd.stock.calendar;
    var months = cal.months.map(function (m, i) {
      return '<div class="month g-' + m.grade + '" style="--i:' + i + '" title="' + esc(G.monthReason(m, rd)) + '">' +
        '<span class="m">' + (m.start.y !== cal.year ? '’' + String(m.start.y).slice(2) + ' ' : '') + m.start.m + '월</span><span class="gz">' + m.ganji + '</span>' +
        '<span class="range num">' + m.start.m + '.' + m.start.d + '~' + m.end.m + '.' + m.end.d + '</span>' +
        '<span class="lv"><i style="width:' + m.score + '%"></i></span></div>';
    }).join('');
    function pick(m) {
      return '<div class="pick"><h3>' + (m.start.y !== cal.year ? m.start.y + '년 ' : '') + G.monthLabel(m) + '<span class="hj">' + m.ganji + '月</span></h3>' +
        '<p>' + esc(G.monthReason(m, rd)) + '</p></div>';
    }
    var best = cal.best.map(pick).join(''), guard = cal.guard.map(pick).join('');
    var du = rd.stock.daeun, duHtml = '';
    if (du) {
      duHtml = '<div class="rule"></div><h3 class="sub-h" style="margin-top:0">대운의 흐름</h3>' +
        '<div class="daeun" tabindex="0" aria-label="대운 흐름">' + du.list.map(function (x, i) {
          return '<span class="du ' + x.grade + (i === du.current ? ' now' : '') + (x.jae ? ' jae' : '') + '"><span class="num">' + x.age + '세</span><span class="gz">' + x.ganji + '</span><span class="num">' + x.year + '</span><i></i></span>';
        }).join('') + '</div>' +
        '<p class="hint">財 표시는 재성이 드는 대운입니다.</p>' +
        '<div class="prose" style="margin-top:8px"><p>' + esc(G.daeunText(rd)) + '</p>' + (du.approx ? '<p class="soft">태어난 시각을 몰라 대운이 시작되는 나이는 한 해쯤 다를 수 있습니다.</p>' : '') + '</div>';
    }
    return '<section class="paper rise">' + head('時', '열두 달의 기운', cal.year + '년 ' + cal.yearGanji + '년') +
      '<div class="prose"><p class="note warn">' + esc(G.CAL_WARN) + '</p><p>' + esc(G.yearText(rd)) + '</p></div>' +
      '<div class="months cal" style="margin-top:16px">' + months + '</div>' +
      '<p class="hint" style="margin-top:8px">' + esc(G.CAL_NOTE) + '</p>' +
      '<div class="rule"></div>' +
      '<h3 class="sub-h" style="margin-top:0">' + G.MONTH_UP + '</h3>' +
      (best ? '<div class="picks">' + best + '</div>' : '<p class="note">이 해에는 필요한 기운이 뚜렷하게 살아나는 달이 없습니다.</p>') +
      '<h3 class="sub-h">' + G.MONTH_DOWN + '</h3>' +
      (guard ? '<div class="picks">' + guard + '</div>' : '<p class="note">꺼리는 기운이 두드러지는 달이 없습니다.</p>') +
      duHtml + '</section>';
  }

  function sKeep() {
    return '<section class="paper rise keep">' + head('印', '풀이 간직하기', '한 장으로 줄인 풀이') +
      '<canvas class="card-preview" id="gr-card" width="1080" height="1350" role="img" aria-label="풀이 요약 카드"></canvas>' +
      (FRAMED
        ? '<img class="card-preview" id="gr-card-img" alt="풀이 요약 카드" hidden>' +
          '<p class="hint">이 화면에서는 저장 버튼을 쓸 수 없습니다. 카드를 길게 누르거나 마우스 오른쪽 버튼으로 저장해 보시고, 되지 않으면 화면을 캡처해 주세요.</p>'
        : '<div class="keep-row"><button class="btn solid" type="button" data-act="save">이미지로 저장</button><button class="btn" type="button" data-act="share">공유하기</button></div>') +
      '<p class="hint">카드에는 기질과 업종, 달만 담고 종목 이름은 넣지 않습니다.</p>' +
      '<p class="toast" id="gr-toast" role="status"></p></section>';
  }
  function cardToImage() {
    var cv = $('gr-card'), im = $('gr-card-img');
    if (!cv || !im) return;
    try { im.src = cv.toDataURL('image/png'); im.hidden = false; cv.hidden = true; } catch (e) { /* 그림으로 바꾸지 못하면 캔버스를 그대로 둔다 */ }
  }

  /* ---------- 공유 카드(벡터로만 그림, 종목 이름은 넣지 않는다) ---------- */
  function drawCard(rd) {
    var cv = $('gr-card');
    if (!cv || !cv.getContext) return;
    var g = cv.getContext('2d'), W = 1080, H = 1350, dec = rd.decision, st = rd.stock, ty = G.TYPES[st.type.key], cal = st.calendar;
    var DISP = '"Yeon Sung","Gowun Batang",serif', BODY = '"Gowun Batang","Noto Serif KR",serif', HJ = '"Noto Serif KR","Gowun Batang",serif';
    g.fillStyle = '#161c2d'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f5edda'; g.fillRect(36, 36, W - 72, H - 72);
    g.strokeStyle = '#cfc09b'; g.lineWidth = 2; g.strokeRect(54, 54, W - 108, H - 108);
    // 낙관과 이름
    g.save(); g.translate(120, 128); g.rotate(-0.06); g.fillStyle = '#1f6b5c'; roundRect(g, -34, -34, 68, 68, 10); g.fill();
    g.fillStyle = '#fff3e3'; g.font = '900 40px ' + HJ; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('株', 0, 2); g.restore();
    g.fillStyle = '#241f19'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '50px ' + DISP; g.fillText('그루잡이', 172, 130);
    g.fillStyle = '#877c68'; g.font = '26px ' + BODY; g.textAlign = 'right'; g.fillText('사주로 찾는 나의 주식', W - 96, 132);
    // 제목
    g.textAlign = 'left'; g.fillStyle = '#241f19'; g.font = '66px ' + DISP;
    g.fillText((rd.input.name ? rd.input.name + '님의 ' : '') + '주식 풀이', 96, 258);
    g.fillStyle = '#5b5244'; g.font = '30px ' + BODY;
    g.fillText(C.DAY_MASTER[rd.dayStem].name + ' 일간 · ' + C.STRENGTH_SHORT[dec.category], 96, 320);
    // 명식 타일
    var cols = rd.chart, x0 = 96, tw = 136, gap = 20, y0 = 380;
    cols.forEach(function (c, i) {
      var x = x0 + i * (tw + gap);
      g.fillStyle = '#877c68'; g.font = '26px ' + BODY; g.textAlign = 'center'; g.fillText(c.label, x + tw / 2, y0);
      [c.stem, c.branch].forEach(function (cell, k) {
        var y = y0 + 30 + k * (tw + 14);
        if (!cell) { g.strokeStyle = '#cfc09b'; g.lineWidth = 2; roundRect(g, x, y, tw, tw, 12); g.stroke(); g.fillStyle = '#877c68'; g.font = '28px ' + BODY; g.fillText('모름', x + tw / 2, y + tw / 2); return; }
        g.fillStyle = EL_HEX[cell.el]; roundRect(g, x, y, tw, tw, 12); g.fill();
        g.fillStyle = EL_INK[cell.el]; g.font = '900 76px ' + HJ; g.fillText(cell.hanja, x + tw / 2, y + tw / 2 + 4);
      });
    });
    // 오른쪽: 필요한 기운
    var rx = x0 + 4 * (tw + gap) + 24;
    g.textAlign = 'left'; g.fillStyle = '#877c68'; g.font = '26px ' + BODY; g.fillText('필요한 기운', rx, y0);
    [dec.primaryEl, dec.secondaryEl].forEach(function (e, k) {
      var cy = y0 + 30 + tw / 2 + k * (tw + 14);
      g.beginPath(); g.arc(rx + 56, cy, 56, 0, Math.PI * 2); g.fillStyle = EL_HEX[e]; g.fill();
      g.fillStyle = EL_INK[e]; g.font = '900 56px ' + HJ; g.textAlign = 'center'; g.fillText(A.EL_H[e], rx + 56, cy + 3);
      g.textAlign = 'left'; g.fillStyle = '#241f19'; g.font = '34px ' + DISP; g.fillText(A.EL_K[e] + ' ' + (dec.roleByEl[e] === '조후용신' ? '조후' : dec.roleByEl[e]), rx + 128, cy);
    });
    // 아래 정리
    var y = 800;
    function row(label, value) {
      g.strokeStyle = '#cfc09b'; g.lineWidth = 1.5; g.setLineDash([8, 6]); g.beginPath(); g.moveTo(96, y - 44); g.lineTo(W - 96, y - 44); g.stroke(); g.setLineDash([]);
      g.textAlign = 'left'; g.fillStyle = '#877c68'; g.font = '28px ' + BODY; g.fillText(label, 96, y);
      g.fillStyle = '#241f19'; g.font = '40px ' + DISP; fitText(g, value, 340, y, W - 96 - 340);
      y += 100;
    }
    row('투자 기질', ty.name + ' · ' + ty.line);
    row('재물의 기운', elName(st.type.jae.el) + ' · ' + st.type.jae.role);
    row('기운이 맞는 업종', st.sectors.top.slice(0, 3).map(function (s) { return s.name; }).join(', '));
    row(G.MONTH_UP, cal.best.length ? cal.year + '년 ' + cal.best.map(function (m) { return monthName(m, cal); }).join(', ') : cal.year + '년 뚜렷한 달 없음');
    g.fillStyle = '#5b5244'; g.font = '30px ' + BODY; g.textAlign = 'center';
    g.fillText('전통 명리의 관점을 옮긴 오락용 풀이이며,', W / 2, H - 132);
    g.fillText('투자 권유도 투자 판단의 근거도 아닙니다.', W / 2, H - 90);
  }
  function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function fitText(g, text, x, y, maxW) {
    var m = /(\d+)px/.exec(g.font), size = m ? +m[1] : 40, base = g.font;
    while (g.measureText(text).width > maxW && size > 22) { size -= 2; g.font = base.replace(/\d+px/, size + 'px'); }
    g.fillText(text, x, y);
  }
  function toast(msg) { var t = $('gr-toast'); if (t) t.textContent = msg; }
  function cardBlob(cb) {
    var cv = $('gr-card');
    try { cv.toBlob(function (b) { cb(b); }, 'image/png'); } catch (e) { cb(null); }
  }
  function saveCard() {
    cardBlob(function (blob) {
      if (!blob) { toast('이 화면에서는 저장이 막혀 있습니다. 카드를 길게 눌러 저장해 주세요.'); return; }
      try {
        var url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url; a.download = '그루잡이_주식풀이.png'; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('이미지를 저장했습니다. 저장되지 않았다면 카드를 길게 눌러 저장해 주세요.');
      } catch (e) { toast('이 화면에서는 저장이 막혀 있습니다. 카드를 길게 눌러 저장해 주세요.'); }
    });
  }
  function shareCard() {
    cardBlob(function (blob) {
      var data = { title: '그루잡이 주식 풀이', text: (state.reading ? G.summaryText(state.reading) + ' ' : '') + G.SHORT_NOTE };
      try {
        if (blob && window.File) {
          var file = new File([blob], 'geurujabi.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) data.files = [file];
        }
        navigator.share(data).catch(function () { });
      } catch (e) { toast('이 기기에서는 공유를 쓸 수 없습니다. 이미지로 저장해 주세요.'); }
    });
  }

  /* ---------- 계산 기준(접어 둠) ---------- */
  function renderMethod() {
    var slot = $('method');
    if (!slot || !G) return;
    var rows = G.method(STK).map(function (r) { return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('');
    var notice = G.NOTICE.map(function (s) { return '<p class="soft">' + esc(s) + '</p>'; }).join('');
    var src = (STK && STK.basis) ? '<p class="soft">종목표 기준: ' + esc(STK.basis) + '</p>' : '';
    slot.innerHTML = '<summary><span class="seal" aria-hidden="true">準</span><span class="fold-title">계산 기준과 고지<small>무엇을 어떻게 따졌는지</small></span></summary>' +
      '<dl class="method">' + rows + '</dl><div class="rule"></div><div class="prose">' + notice + src + '</div>';
  }

  /* ---------- 시작 ---------- */
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  function boot() {
    if (!ready()) {
      /* 계산에 필요한 파일이 하나라도 빠지면 입력 화면만 보여 주고 까닭을 알린다. */
      each(document.querySelectorAll('#s-saju, #s-stock'), function (el) { el.hidden = true; });
      var er = $('form-error');
      if (er) { er.textContent = '계산에 필요한 파일을 불러오지 못했습니다. 새로 고친 뒤 다시 시도해 주세요.'; er.hidden = false; }
      return;
    }
    renderMethod();
    initForm();
    /* 풀이를 보던 중에 화면이 새로 열리면(앱을 오갔을 때 등) 같은 탭에 남은 입력으로 다시 계산해 그 자리로 돌아간다. */
    var want = hashStep(), saved = want === 'start' ? null : loadInput();
    if (saved) {
      applyInput(saved);
      saved = merge(saved, { viewYear: +$('f-view-year').value, picks: state.picks.slice() });
      var rd = analyze(saved);
      if (rd.ok) {
        state.input = saved; state.reading = rd;
        renderSaju(rd);
        if (want === 'stock') { renderStock(rd); state.stockReady = true; }
        try { history.replaceState({ step: want }, '', urlFor(want)); } catch (e) { /* 기록을 못 써도 화면은 보여 준다 */ }
        show(want);
        return;
      }
    }
    if (want !== 'start') { try { history.replaceState({ step: 'start' }, '', urlFor('start')); } catch (e) { /* 위와 같음 */ } }
    show('start');
  }
})();
