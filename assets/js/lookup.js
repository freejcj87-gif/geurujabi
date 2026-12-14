// 기존 이름·티커·별칭·초성 사전. 검색어의 정확한 일치가 먼저다.
(function(root){
'use strict';
  var LETTER = { a: '에이', b: '비', c: '씨', d: '디', e: '이', f: '에프', g: '지', h: '에이치', i: '아이', j: '제이', k: '케이', l: '엘', m: '엠', n: '엔', o: '오', p: '피', q: '큐', r: '알', s: '에스', t: '티', u: '유', v: '브이', w: '더블유', x: '엑스', y: '와이', z: '제트', '&': '앤' };
  // 회사명 변경·약칭을 종목코드에 연결한다.
  var ALIAS = {
    '035420': ['NAVER','네이버'], '005930': ['삼성전자','삼전'], '000660': ['SK하이닉스','하닉', '에스케이하이닉스'], '005380': ['현대차','현대자동차', '현차'], '000270': ['기아','기아차', '기아자동차'],
    '373220': ['LG에너지솔루션','엘지엔솔', 'LG엔솔', '엔솔'], '207940': ['삼성바이오로직스','삼바', '삼성바이오'], '010950': ['S-Oil','에쓰오일', '에스오일', 'soil'], '017670': ['SK텔레콤','SKT', '에스케이티'],
    '005490': ['POSCO홀딩스','포스코홀딩스', '포스코', '포홀'], '015760': ['한국전력','한전'], '036570': ['NC','엔씨소프트', 'NCSOFT'], '105560': ['KB금융','국민은행', 'KB국민'], '055550': ['신한지주','신한금융', '신한은행'],
    '086790': ['하나금융지주','하나은행'], '316140': ['우리금융지주','우리은행'], '323410': ['카카오뱅크','카뱅'], '010120': ['LS ELECTRIC','LS일렉트릭', '엘에스일렉트릭', 'LS산전'], '204320': ['HL만도','만도'],
    '028050': ['삼성E&A','삼성엔지니어링', '삼성이앤에이'], '009540': ['HD한국조선해양','한국조선해양'], '064400': ['LG씨엔에스','LGCNS', '엘지씨엔에스'], '033780': ['KT&G','케이티앤지', '담배인삼공사'],
    '329180': ['HD현대중공업','현대중공업', '현중'], '051910': ['LG화학','엘화'], '051900': ['LG생활건강','엘지생건', 'LG생건', '생건'], '006400': ['삼성SDI','삼성에스디아이'], '012450': ['한화에어로스페이스','한화에어로', '한에어'],
    '034020': ['두산에너빌리티','두빌', '두산중공업'], '011200': ['HMM','현대상선', '흠'], '030200': ['KT','한국통신'], '032640': ['LG유플러스','유플러스', 'LGU+', '엘지유플'], '068270': ['셀트리온','셀트'], '375500': ['DL이앤씨','대림산업', 'DL E&C']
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
  function skey(v) { return String(v || '').replace(/[！-～]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).toLowerCase().replace(/[\s\-.,·+()]/g, ''); }
  function sread(k) { return k.replace(/[a-z&]/g, function (ch) { return LETTER[ch] || ch; }); }
  function scho(k) {
    return k.replace(/[\uac00-\ud7a3]/g, function (ch) { return CHO.charAt(Math.floor((ch.charCodeAt(0) - 0xac00) / 588)); });
  }
  function sindex(st) {
    if (st._ix) return st._ix;
    var name = skey(st.n), domestic = /^KO/.test(st.m);
    var alias = [...new Set(((domestic ? ALIAS[st.c] : US_K[st.c]) || []).map(skey))];
    const korean=[st.n,...alias].filter(x=>/[가-힣]/.test(x)).map(x=>scho(sread(skey(x))));
    st._ix = {name,code:skey(st.c),alias,domestic,read:domestic?sread(name):name,cho:korean};
    return st._ix;
  }
function find(stocks,input,exclude,limit=6){
    const raw=String(input||'').trim(),usOnly=raw.startsWith('$');
    const q=skey(usOnly?raw.slice(1):raw);if(!q)return [];
    const read=sread(q),initials=/^[ㄱ-ㅎ]+$/.test(q),found=[];
    for(const z of stocks){
      if(exclude.includes(z.c))continue;
      const idx=sindex(z),all=[idx.name,idx.code,...idx.alias];
      if(usOnly&&idx.domestic)continue;
      // 국내 명칭과 미국 티커가 겹치면 양쪽을 나란히 보여 주고 사용자가 결정한다.
      const level=initials ? (idx.cho.includes(q)?0:idx.cho.some(x=>x.startsWith(q))?1:idx.cho.some(x=>x.includes(q))?2:9)
        :idx.domestic&&(all.includes(q)||idx.read===q)?0:idx.code===q?1:all.includes(q)?2:
          all.some(x=>x.startsWith(q))?3:all.some(x=>x.includes(q))?4:idx.domestic&&idx.read.includes(read)?5:9;
      if(level<9)found.push({z,level});
    }
    found.sort((a,b)=>a.level-b.level||(a.z.k||Infinity)-(b.z.k||Infinity)||(a.z.c<b.z.c?-1:a.z.c>b.z.c?1:0));
    return found.slice(0,limit).map(x=>x.z);
  }
  root.GR_LOOKUP={find};
  if(typeof module!=='undefined'&&module.exports)module.exports=root.GR_LOOKUP;
})(typeof window!=='undefined'?window:globalThis);
