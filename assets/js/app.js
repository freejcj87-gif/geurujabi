// 그루잡이 · 터잡이 공통 화면. 복제 방향과 검증은 검증도구의 sync_apps.py 참고.
(function(){
'use strict';
const $=id=>document.getElementById(id);
const app=$('app'),sheet=$('sheet');
const A=window.TJ_ANALYSIS,C=TJ_CONTENT,R=TJ_REGIONS,E=SajuEngine,S=GR_STOCK,G=GR_CONTENT,SEC=GR_SECTORS,STK=S.attachAll(GR_STOCKS,GR_STOCKS_ALL);
const H=window.HOME_LABELS,entryProduct=document.body.dataset.start;
const invite=window.HS_INVITE;
const ART={brush:'assets/img/mascot-brush.webp',compass:HS_ART.compass,home:entryProduct==='home'?'assets/img/hero-800.jpg':'assets/img/home-800.jpg'};
// 공개판에서는 두 앱의 주소를 오간다. 처음 불러온 그림은 해당 앱 기준으로 고정한다.
ART.home=new URL(ART.home,document.baseURI).href;
ART.brush=new URL(ART.brush,document.baseURI).href;
document.documentElement.style.setProperty('--atlas','url("'+HS_ART.grid+'")');
const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const esc=escapeHTML;
const svg=(id,extra='')=>`<svg class="icon ${['back','right'].includes(id)?id:'i-'+id} ${extra}" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${id}"/></svg>`;
const chevron=svg('right');
const opts=(values,current)=>values.map(([val,label])=>`<option value="${esc(val)}" ${String(current)===String(val)?'selected':''}>${esc(label)}</option>`).join('');
const radio=(name,labels,value,cls='')=>`<div class="radio ${cls}" role="radiogroup" aria-label="${{cal:'달력 종류',sex:'성별',zip:'자시 기준',trade:'거래 방식'}[name]}">${labels.map(([k,v])=>`<label><input type="radio" name="${name}" value="${k}" ${value===k?'checked':''}><span>${v}</span></label>`).join('')}</div>`;
const warn=text=>`<div class="alert">${svg('info')}<span>${esc(text)}</span></div>`;
const fold=(label,html,open=false)=>`<details class="details" ${open?'open':''}><summary class="summary-toggle">${esc(label)}${chevron}</summary><div>${html}</div></details>`;
const bullet=items=>`<ul class="block-list">${items.filter(Boolean).map(item=>`<li>${esc(item)}</li>`).join('')}</ul>`;
const check=(id,label,selected=false)=>`<label class="ck"><input type="checkbox" id="${id}" ${selected?'checked':''}>${label}</label>`;
const btn=(cap,act)=>`<button type="button" class="link" data-act="${act}">${cap}${chevron}</button>`;
const num=n=>String(n).padStart(2,'0');
const now=new Date(),baseYear=now.getFullYear(),defaultYear=baseYear+(now.getMonth()>=9?1:0);
const years=[baseYear,baseYear+1,baseYear+2];
const empty={name:'',date:'',time:'',cal:'solar',leap:false,unknown:false,sex:'',fix:true,zip:'whole'};
const fictitious={...empty,date:'1990.05.15',time:'14:30',sex:'M'};
let form={...empty},demo=false,product=entryProduct,step='start',tab='sum',year=defaultYear;
let weekends=false,market='all',picks=[],homeId='',trade='sale',budget='',rd=null,currMonth=null,openCode=null,moreSectors=false,toastTimer;
const home=()=>product==='home';
const brand=()=>home()?H.name:'그루잡이';
const subject=()=>home()?H.subject:'주식';
const sample=()=>demo?fictitious:form;
const view=()=>home()?rd.timing:rd.stock.calendar;
const months=list=>list.length?list.map(m=>(m.start.y!==year?'이듬해 ':'')+m.start.m+'월').join(' · '):'뚜렷한 달 없음';
const dirs=()=>rd.directions.filter(d=>d.el===rd.decision.primaryEl);
const el=()=>C.ELEMENT[rd.decision.primaryEl];
const type=()=>G.typeView(rd.stock.type);
const tabs=()=>home()?[['sum','요약'],['dir',H.dir],['town',H.town],['house','집안'],['time',H.month]]:[['sum','요약'],['type','기질'],['sector','업종'],['stock','종목'],['time','월별']];
// 입력은 페이지 주소나 브라우저 방문 기록에 넣지 않는다. 같은 탭의 새로고침만 복원한다.
const sessionEntry=['home','stock'].includes(history.state?.entry)?history.state.entry:entryProduct;
const storageKey='hoseonsaeng.v1.'+sessionEntry;
let personal=null;
function settings(){
 return {year,market,trade,budget,homeId,weekends,picks:[...picks]};
}
function applySettings(o={}){
 weekends=o.weekends===true;
 market=['kr','us'].includes(o.market)?o.market:'all';
 year=years.includes(o.year)?o.year:defaultYear;
 trade=o.trade==='jeonse'?'jeonse':'sale';
 budget=(trade==='sale'?['5','7','10','13','16','20','25']:['3','4','5','6','8','10']).includes(o.budget)?o.budget:'';
 homeId=R.list.some(t=>t.id===o.homeId)?o.homeId:'';
 picks=Array.isArray(o.picks)?[...new Set(o.picks.filter(c=>typeof c==='string'&&STK.find(c)))].slice(0,3):[];
 currMonth=null;openCode=null;moreSectors=false;
}
function keep(){
 if(demo||step==='start'||!rd)return;
 try{sessionStorage.setItem(storageKey,JSON.stringify({form:{...form,time:form.unknown?'':form.time},...settings()}))}catch{/* 저장이 차단된 기기에서도 풀이 가능 */}
}
function restore(){
 try{
   const s=JSON.parse(sessionStorage.getItem(storageKey)),f=s?.form;
   if(!f||!['M','F'].includes(f.sex)||typeof f.date!=='string'||typeof f.time!=='string'||!/^\d{4}\.\d{2}\.\d{2}$/.test(f.date))return false;
   form={name:typeof f.name==='string'?f.name.slice(0,10):'',sex:f.sex,date:f.date,time:f.unknown?'':f.time.slice(0,5),unknown:!!f.unknown,leap:!!f.leap,cal:f.cal==='lunar'?'lunar':'solar',fix:!!f.fix,zip:f.zip==='split'?'split':'whole'};
   applySettings(s);return true;
 }catch{return false}
}
function reset(){
 demo=false;personal=null;form={...empty};applySettings();rd=null;
 try{sessionStorage.removeItem(storageKey)}catch{}
 stage('start');toast('이 탭의 입력과 선택을 지웠습니다.');
}
function setDemo(value){
 if(value===demo)return;
 if(value){personal=settings();applySettings()}
 else{applySettings(personal||{});personal=null}
 demo=value;
}
function header(){
 const back=step==='result'?'saju':'start';
 return `<header class="mast ${step==='start'?'':'headerline'}"><div class="row">
 ${step!=='start'?`<button type="button" class="square" aria-label="${back==='saju'?'기본 사주':'입력'}로 돌아가기" data-act="${back}">${svg('back')}</button>`:''}
 <button type="button" data-act="start" class="brand" aria-label="${brand()} 처음으로"><span class="stamp" aria-hidden="true">${home()?'宅':'株'}</span>${brand()}</button></div>
 <div class="years">${step==='result'?`<button type="button" class="yearbtn" data-act="conditions" aria-label="풀이 조건 변경">${svg('settings')}${year}년</button>`:''}
 <button type="button" class="switch" data-act="switch">${svg('swap')}${home()?'주식':H.subject}편 보기</button></div></header>`;
}
function foot(){
 return `<footer class="foot">${step==='start'?`<p>${home()?H.cardNote:'오락용 명리 풀이입니다. 투자 권유가 아닙니다.'}</p>`:step==='result'&&tab!=='sum'?`<p>${home()?H.cardNote:esc(G.SHORT_NOTE)}</p>`:''}
 ${!home()&&step==='start'?'<button type="button" data-act="gallery">아홉 기질 둘러보기</button>':''}
 ${step==='start'?'<button type="button" class="rReplay" data-act="motionDemo">연출 체험</button>':step==='saju'||(!home()&&step==='result'&&tab==='sum')?'<button type="button" class="rReplay" data-act="replay">연출 다시 보기</button>':''}
 ${step==='start'?'<button type="button" data-act="invite">친구 초대하기</button>':''}
 <button type="button" data-act="method">풀이 기준과 유의사항</button>
 ${form.date||form.name||step!=='start'?'<button type="button" data-act="reset">입력 지우기</button>':''}</footer>`;
}
function entry(){
 const f=form;
 return `<div class="welcome dark">
 <i class="moon" aria-hidden="true"></i><svg class="land" aria-hidden="true"><use href="#land"/></svg>
 <img class="master" src="${home()?ART.compass:ART.brush}" alt="${home()?'패철을 든':'붓을 든'} 호선생">
 <div class="welcome-copy"><p class="little">호선생의 사주풀이</p>
 <h1>사주로 찾는<br><em>나의 ${subject()}</em></h1>
 <p>${home()?H.hero:'나의 투자 기질과<br>종목 궁합을 알아보세요.'}</p></div></div>
 <form id="birth" class="paper formbox" novalidate autocomplete="off">
 <div class="topline between"><h2>태어난 날과 시간</h2><button class="link" type="button" data-act="example">${svg('book')} 예시 보기${chevron}</button></div>
 <div class="group"><div class="between rowhead"><label for="date" class="formlabel">생년월일</label>
 <div class="row"><span id="leapWrap" ${f.cal==='lunar'?'':'hidden'}>${check('leap','윤달',f.leap)}</span>${radio('cal',[['solar','양력'],['lunar','음력']],f.cal,'mini')}</div></div>
 <div class="combo" id="birthrow">${svg('calendar')}<input type="text" id="date" value="${esc(f.date)}" placeholder="연도 4자리 · 월 2자리 · 일 2자리" inputmode="numeric" maxlength="10" enterkeyhint="next" aria-describedby="error"></div></div>
 <div class="group"><div class="between rowhead"><label class="formlabel" for="time">태어난 시간</label>${check('unknown','시간 모름',f.unknown)}</div>
 <div id="timewrap" class="combo ${f.unknown?'off':''}">${svg('clock')}<input id="time" type="text" inputmode="numeric" value="${esc(f.time)}" placeholder="${f.unknown?'시간을 제외하고 풀이합니다':'시와 분 4자리 (24시간제)'}" maxlength="5" ${f.unknown?'disabled':''} aria-label="태어난 시간, 24시간제 네 자리" aria-describedby="error" enterkeyhint="done"></div></div>
 <div class="gender"><span class="formlabel">성별</span>${radio('sex',[['M','남성'],['F','여성']],f.sex)}</div>
 <details class="setting"><summary class="summary-toggle"><span class="iconlabel">${svg('settings')}이름과 계산 설정 <span class="mininote">선택</span></span>${chevron}</summary>
 <div class="inner"><label class="formlabel" for="name">이름 또는 별명</label><input class="ctl" type="text" id="name" placeholder="이름 없이도 볼 수 있어요" value="${esc(f.name)}" maxlength="10">
 ${check('fix','서울 기준 경도 차 보정',f.fix)}<span class="edlabel">밤 11시 이후의 일주</span>
 ${radio('zip',[['whole','다음 날'],['split','당일']],f.zip)}
 <p class="subtle">한국 출생 기준입니다. 태어난 곳의 시계에 표시된 시간을 적어 주세요.</p></div>
 </details><p class="error" id="error" hidden role="alert"></p>
 <button class="mainbtn" id="startBtn" type="submit">내 사주 풀이 보기 ${svg('arrow')}</button>
 <p class="entryhint">${svg('lock')}입력한 정보는 이 기기에서만 계산해요.</p></form>`;
}
function read(){
 if(!$('birth'))return;
 const field=k=>document.querySelector('input[name="'+k+'"]:checked')?.value||'';
 form={name:$('name').value.trim(),date:$('date').value,time:$('time').value,sex:field('sex'),cal:field('cal'),leap:$('leap').checked,unknown:$('unknown').checked,fix:$('fix').checked,zip:field('zip')};
}
let previousKey='';
function recalc(){
 const f=sample(),d=f.date.replace(/\D/g,''),t=f.time.replace(/\D/g,'');
 if(d.length!==8 || +d.slice(0,4)<E.range.birthMin || +d.slice(0,4)>Math.min(baseYear,E.range.birthMax)) return ['date',`태어난 해는 ${E.range.birthMin}년부터 ${Math.min(baseYear,E.range.birthMax)}년까지입니다. 생년월일 여덟 자리를 확인해 주세요.`];
 if(!f.unknown && (t.length!==4||+t.slice(0,2)>23||+t.slice(2)>59))return ['time','시간을 24시간제 네 자리로 적거나 시간 모름을 선택해 주세요.'];
 if(!f.sex)return ['sex','성별을 선택해 주세요. 대운을 계산할 때 씁니다.'];
 const input={name:f.name,gender:f.sex,calendar:f.cal,year:+d.slice(0,4),month:+d.slice(4,6),day:+d.slice(6),leapMonth:f.cal==='lunar'&&f.leap,unknownTime:f.unknown,hour:f.unknown?null:+t.slice(0,2),minute:f.unknown?null:+t.slice(2),useTrueSolarTime:f.fix,ziMode:f.zip,moveYear:year,homeId:homeId||null,mode:trade,budget:budget?+budget:null};
 const cacheKey=JSON.stringify([product,input,picks]);
 if(rd&&cacheKey===previousKey)return null;
 const reading=A.analyze(input,E,R);
 if(!reading.ok)return ['date',reading.error.message||'달력에 없는 날짜입니다. 생년월일을 확인해 주세요.'];
 const today=new Date(),birth=reading.engine.solar;
 if(new Date(birth.year,birth.month-1,birth.day)>today)return ['date','오늘보다 뒤의 날짜입니다. 생년월일을 확인해 주세요.'];
 if(!home())reading.stock=S.analyze(reading,SEC,STK,picks);
 previousKey=cacheKey;rd=reading;return null;
}
function chartFacts(){
 const eng=rd.engine,clock=eng.corrected,l=eng.lunar;
 const ymd=d=>`${d.year}.${num(d.month)}.${num(d.day)}`;
 const pairs=[
 ['양력',ymd(eng.solar)],['음력',l?ymd(l)+(l.leap?' 윤달':''):'변환 범위 밖'],
 ['기준 시각',clock?`${num(clock.hour)}:${num(clock.minute)}${clock.deltaMin?' · '+clock.deltaMin+'분 보정':''}`:'시간 미상, 시주 제외'],
 ['앞 절기',eng.term.prev.name+' · '+eng.term.prev.atClock],
 ['뒤 절기',eng.term.next.name+' · '+eng.term.next.atClock]
 ];
 return `<dl class="facts">${pairs.map(([key,value])=>`<div><dt>${key}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>`;
}
function chartHTML(){
 return `<div class="chart">${rd.chart.map(o=>`<div><small>${o.label}</small>${o.unknown?'<strong>?</strong><small>모름</small>':[o.stem,o.branch].map(c=>`<strong>${c.hanja}<i> ${c.kor}</i></strong><small>${c.god}</small>`).join('')+(o.branch?'<small class="hiddenStem">'+o.branch.hidden.map(h=>h.hanja).join(' ')+'</small>':'')}</div>`).join('')}</div>
 <p class="subtle">천간과 지지 아래에 각각의 십성을, 맨 아래에 지장간을 적었습니다.</p>${chartFacts()}<p class="detailtext">${esc(C.sajuSummaryText(rd))}</p>
 <p class="detailtext">${esc((home()?C:G).strengthText(rd.decision))}</p><p class="detailtext">${esc(C.yongText(rd.decision))}</p>
 ${rd.engine.warnings?.map(w=>warn(w.message||w)).join('')||''}`;
}
function yearsSelect(){
 return `<select class="ctl" id="year" aria-label="풀이할 해">${opts(years.map(y=>[y,y+'년']),year)}</select>`;
}
function conditionsHTML(){
 return `<div class="quick"><div class="between"><label for="year">${home()?H.year:'풀이할 해'}</label>${yearsSelect()}</div>
 ${home()?`<div class="request"><label for="nowHome">지금 사는 곳</label><select class="ctl" id="nowHome">${opts([['','선택 안 함'],...R.list.map(t=>[t.id,t.sido+' '+t.name])],homeId)}</select>
 <span class="edlabel">거래 방식</span>${radio('trade',[['sale','매매'],['jeonse','전세']],trade)}
 <label for="budget">예산</label><select class="ctl" id="budget">${budgetOpts(trade,budget)}</select></div>`:''}</div>`;
}
function budgetOpts(kind,value){return opts([['','상관없음'],...(kind==='sale'?[5,7,10,13,16,20,25]:[3,4,5,6,8,10]).map(v=>[v,v+'억 이하'])],value)}
function saveConditions(){
 if(!$('year'))return;
 year=+$('year').value;
 if($('nowHome')){homeId=$('nowHome').value;trade=document.querySelector('[name=trade]:checked').value;budget=$('budget').value}
 currMonth=null;
}
function elementGraphic(){
 const colors=['#367660','#a76435','#c09c4e','#82898e','#254664'];
 return `<section class="five"><div class="between"><h3>오행의 분포</h3><small class="subtle">기운의 비중</small></div>
 <div class="barstack" aria-hidden="true">${rd.forces.map((n,i)=>`<i style="--w:${n};--c:${colors[i]}"></i>`).join('')}</div>
 <div class="barlbl">${rd.forces.map((n,i)=>`<div><b>${A.EL_K[i]}</b><span>${n}%</span></div>`).join('')}</div></section>`;
}
function saju(){
 const f=sample(),dm=C.DAY_MASTER[rd.dayStem],name=f.name?esc(f.name)+'님의':'나의';
 return `<div class="steps"><button data-act="start">입력</button>${chevron}<b>내 사주</b>${chevron}<span>${subject()} 풀이</span></div>
 <div class="subarea"><section class="simple paper">
 <div class="between"><p class="caption">${demo?'예시 · ':''}${esc(f.date)}${f.cal==='solar'?' 양력':(f.leap?' 음력 윤달':' 음력')} · ${f.unknown?'시간 모름':esc(f.time)}</p>${btn('수정','start')}</div>
 <div class="profile"><div><p class="introline">${name} 타고난 기운</p><h2>${dm.name.split('(')[0]}<span>${dm.name.split('(')[1].slice(0,-1)}</span></h2><p>${dm.image}</p></div><img src="${home()?ART.compass:ART.brush}" alt="호선생"></div>
 <p class="bodytext">${esc((home()?dm.text:G.DAY_TEXT[rd.dayStem]).split('. ').slice(0,2).join('. ').replace(/\.?$/,'.'))}</p>
 ${elementGraphic()}<p class="detailtext between"><b>필요한 기운</b><span>${C.el(rd.decision.primaryEl)} · ${C.el(rd.decision.secondaryEl)}</span></p>
 ${fold('사주 여덟 글자와 풀이 근거'.replace('여덟',rd.hourKnown?'여덟':'여섯'),chartHTML()+'<p class="detailtext">'+esc((home()?C:G).primaryText(rd.decision))+'</p>')}
 ${home()?fold(H.settings,conditionsHTML()):conditionsHTML()}
 <button class="mainbtn" id="nextBtn" data-act="result">${subject()} 풀이 보기 ${svg('arrow')}</button>
 <p class="subtle" style="text-align:center">${home()?'지역과 예산은 결과에서 바꿀 수 있어요.':'종목은 결과에서 세 개까지 고를 수 있어요.'}</p>${home()?'':warn(G.SHORT_NOTE)}</section></div>`;
}

function jump(key,icon,caption,value){
 return `<button type="button" class="jump" data-tab="${key}"><span class="round">${svg(icon)}</span><span class="jumpKey">${caption}</span><strong>${esc(value)}</strong>${chevron}</button>`;
}
function compass(small=false){
 const angle=dirs()[0].deg;
 const ticks=Array.from({length:48},(_,i)=>`<path d="M0 -111v${i%6?4:9}" transform="rotate(${i*7.5})" stroke="${i%6?'#b4985f':'#ffde9a'}" stroke-width="${i%6?1:2}"/>`).join('');
 const ptrs=rd.directions.map(d=>`<path d="M0 -${d.el===rd.decision.primaryEl?68:57}L-10 0H10Z" transform="rotate(${d.deg})" fill="${d.el===rd.decision.primaryEl?'#f3bc57':'#6a9289'}" stroke="#213e40" stroke-width="1"/>`).join('');
 const points=rd.directions.map(d=>{let a=d.deg*Math.PI/180;return `<text text-anchor="middle" dominant-baseline="central" x="${Math.sin(a)*86}" y="${-Math.cos(a)*86}" style="font-size:${small?24:14}px;fill:${d.el===rd.decision.primaryEl?'#ffd777':'#f1e8cf'}">${small&&d.deg%90?'':d.name}</text>`}).join('');
 return `<svg class="${small?'roseSmall':'compass'}" viewBox="-120 -120 240 240" role="img" aria-label="길방 ${dirs().map(x=>x.name).join(', ')}">
 <circle r="117" fill="#183836" stroke="#ab8242" stroke-width="4"/><circle r="100" fill="none" stroke="#ae9560"/><circle r="70" fill="none" stroke="#988254"/>${ticks}${points}${ptrs}
 <g transform="rotate(${angle})"><path d="M-10 0L0 -67 10 0Z" fill="#f6c965"/><path d="M-10 0L0 -67V0Z" fill="#ffe5a4"/></g>
 <circle r="19" fill="#244945" stroke="#e8c782" stroke-width="1.5"/><text y="7" class="c-cn" fill="#f6dba1" text-anchor="middle">${A.EL_H[rd.decision.primaryEl]}</text></svg>`;
}
function shareActions(){
 return `<div class="actions" role="group" aria-label="카드와 친구 초대">
 <button type="button" data-act="share" class="savebar">${svg('share')}내 카드 보내기</button>
 <button type="button" data-act="copyLink" class="shareOutline">${svg('copy')}친구용 링크 복사</button>
 <button type="button" data-act="save" class="shareQuiet">${svg('save')}카드 저장</button>
 <button type="button" data-act="invite" class="shareQuiet">${svg('invite')}친구 초대하기${chevron}</button></div>`;
}
function showGallery(){
 return `<button class="galleryLink" data-act="gallery"><span class="busts">${['nagne','jangin','seosaeng'].map(k=>mascot(k)).join('')}</span><span>아홉 기질 비교하기</span>${chevron}</button>`;
}
function summary(){
 const isHome=home(),who=sample().name&&sample().name.length<6?esc(sample().name)+'님의':'나의',data=isHome?el():type();
 const title=isHome?data.keyword:data.name;
 const line=isHome?data.place:data.line;
 const stockContent=isHome?'':`<div class="spoken"><div class="between"><h3>${svg('star')}호선생의 한마디</h3>${btn('기질 더 보기','type')}</div><p class="bodytext">${esc(data.strong)}</p></div>`;
 const homeContent=isHome?`<div class="shorthead">${compass(true)}<div><h3>길방은 ${dirs().map(d=>d.name+'쪽').join(' · ')}</h3><p class="subtle">집의 향은 ${esc(data.facing)}</p>${btn(H.allDir,'dir')}</div></div>`:'';
 const body=isHome?homeContent+jump('town','pin',H.matches,rd.regions.top[0]?.name||H.townScan)+jump('house','home','집의 배치와 색','공간 풀이')+jump('time','calendar',H.bestMonth,months(view().best))+warn(`${H.scope.trim()} ${rd.regions.relaxed?H.exceeds:''}실제 매물과 가격은 별도로 확인해 주세요.`):
 stockContent+jump('sector','building','기운이 맞는 업종',rd.stock.sectors.top[0].name)+jump('stock','money','종목 궁합',picks.length?`내가 고른 ${picks.length}개`:'직접 찾아보기')+jump('time','calendar',G.MONTH_UP,months(view().best))+warn(G.SHORT_NOTE);
 return `<section class="paper result illustrated">
 <div class="print">${isHome?`<img src="${ART.home}" alt="산 아래 기와집 앞에 앉은 호선생">`:`<svg aria-hidden="true" class="printLand"><use href="#land"/></svg><i class="halo"></i>${mascot(data.key,'portraitHero')}`}<div class="printbox">
 <p class="little">${who} ${isHome?H.subject:'투자 기질'}</p><h2>${esc(title)}${isHome?'':`<span class="stamp" aria-hidden="true">${data.hanja}</span>`}</h2><p class="resultLine">${esc(line)}</p></div></div>
 <div class="pad">${body}${shareActions()}${isHome?btn('지역과 예산 변경','conditions'):showGallery()}</div>
 </section>`;

}
function typeContent(){
 const t=type();
 return `<div class="portraitTitle">${mascot(t.key)}<div><h2>${esc(t.name)}의 투자 기질</h2><p class="desc">${esc(t.line)}</p></div></div>${showGallery()}${warn(G.TYPE_NOTE)}
 <p class="bodytext">${esc(t.text)}</p><div class="twolines"><h3>타고난 강점</h3><p class="bodytext">${esc(t.strong)}</p><h3>조심할 버릇</h3><p class="bodytext">${esc(t.habit)}</p></div>
 ${fold('호선생이 건네는 마음가짐 셋',bullet(t.rules),true)}
 ${fold('이 기질로 풀이한 까닭',`<p>${esc(G.typeBasis(rd.stock.type))}</p><p class="detailtext">${esc(G.jaeText(rd))}</p>`)}${shareActions()}${warn(G.SHORT_NOTE)}`;
}
function item(title,sub,value,content,open=false){
 return `<details class="item"${open?' open':''}><summary><div class="f1"><b>${esc(title)}</b><small>${esc(sub)}</small></div><span class="score">${esc(value)}<small> 점</small></span>${chevron}</summary><div>${content}</div></details>`;
}
function sectors(){
 const list=moreSectors?rd.stock.sectors.all:rd.stock.sectors.top;
 return `<h2>기운이 맞는 업종</h2><p class="desc">26개 업종을 오행으로 풀었습니다. 업종을 누르면 점수가 나온 까닭을 볼 수 있습니다.</p>
 ${warn(G.SHORT_NOTE)}<div class="list">${list.map(x=>item(x.name,x.elements.map((n,i)=>n?A.EL_K[i]+' '+n:'').filter(Boolean).join(' · '),x.score,`<div class="thinbar" style="--w:${x.score}%"></div>${bullet(G.sectorReasons(x,rd))}`)).join('')}</div>
 <button class="link" data-act="all">${moreSectors?'다섯 업종만 보기':'업종 26개 모두 보기'} ${chevron}</button><p class="mininote">${esc(SEC.note)}</p>`;
}
function compareStocks(picked){
 if(picked.length<2)return '';
 const labels=['업종','일주','합과 충','합계'];
 return `<div class="compareBox"><table><caption>고른 종목의 점수 비교</caption><thead><tr><th scope="col">항목</th>${picked.map(s=>`<th scope="col">${esc(s.code)}</th>`).join('')}</tr></thead>
 <tbody>${labels.map((k,i)=>`<tr><th scope="row">${k}</th>${picked.map(s=>`<td>${i===3?s.score:s.parts[i]}</td>`).join('')}</tr>`).join('')}</tbody></table><p class="subtle">고른 순서대로 표시합니다. 점수는 명리상 궁합을 뜻합니다.</p></div>`;
}
// 호선생의 아홉 기질. 한 장의 그림 위에서 3×3 각 칸을 정확히 읽는다.
const roster=['nagne','bobu','ssireum','jangin','gotgan','gaekju','pasu','seosaeng','jeoul'];
const costumes=['삿갓을 쓴 나그네','짐을 진 보부상','샅바를 맨 씨름꾼','청자를 빚는 장인','열쇠를 든 곳간지기','주판을 든 객주','등을 든 파수꾼','책을 읽는 서생','양팔저울을 든 저울잡이'];
const artImage=new Image();
artImage.src=HS_ART.grid;
function mascot(key,extra=''){
 const i=roster.indexOf(key);
 return `<span role="img" aria-label="${costumes[i]} 호선생" class="portrait ${extra}" style="--ax:${(i%3)*50}%;--ay:${Math.floor(i/3)*50}%"></span>`;
}
function gallery(selected){
 const mine=rd?.stock?.type?.key||null,active=selected||mine||'jeoul',t=G.TYPES[active];
 const other=mine&&active!==mine?G.TYPES[mine]:null;
 const grid=roster.map(k=>`<button type="button" data-persona="${k}" aria-pressed="${k===active}">${mascot(k)}<b>${G.TYPES[k].name}</b>${k===mine?'<small>나</small>':''}</button>`).join('');
 const compare=other?`<div class="compare"><p><b>${other.name} · 내 기질</b>${esc(other.strong)}</p><p><b>${t.name}</b>${esc(t.strong)}</p></div>`:`<h3>${t.name}</h3><p>${esc(t.line)}</p><p class="subtle">${esc(t.strong)}</p>`;
 const html=`<p class="desc">${mine?'다른 기질을 골라 내 강점과 비교해 보세요.':'호선생의 옷차림을 눌러 각 기질을 알아보세요.'}</p><div class="gallery">${grid}</div><div class="personText" aria-live="polite">${compare}</div>${warn(G.TYPE_NOTE)}`;
 if(sheet.open){$('galleryBody').innerHTML=html;sheet.querySelector('[data-persona="'+active+'"]').focus({preventScroll:true})}
 else showSheet('아홉 가지 투자 기질',`<div id="galleryBody">${html}</div>`);
}
function bar(name,part,total){
 return `<div class="scoreRow"><span>${name}</span><i style="--w:${100*part/total}%"></i><b>${part} <small>/ ${total}</small></b></div>`;
}
function scopeNote(s){
 const reasons=[];
 if(!s.sectorId)reasons.push('업종 미분류');
 if(s.approxDate)reasons.push('첫 거래일 어림');
 if(s.flagged)reasons.push(s.overseas?'재무·공시 유의 표시':'관리종목 표시');
 return reasons.length?'기준일 자료에 '+reasons.join(' · ')+' 항목이 있어 직접 찾기에서만 보여 줍니다.':'';
}
function stockItem(s,chosen){
 const note=scopeNote(s);
 const sub=`${s.code} · ${s.sectorName||'업종 미분류'}${note?' · 직접 조회 전용':''}`;
 const parts=['업종','일주','합과 충'].map((label,i)=>bar(label,s.parts[i],[50,30,20][i])).join('');
 return item(s.name,sub,s.score,
 `${note?warn(note):''}<div class="scoreBreakdown">${parts}</div>
 <p class="subtle">${esc(G.stockLabel(s.score))} · 명리 기준으로만 읽는 궁합입니다.</p>
 ${bullet(G.stockReasons(s,rd))}
 <p class="subtle">${esc(s.market)} · ${s.overseas?'첫 거래일':'상장일'} ${esc(s.listed)}${s.approxDate?' (어림)':''}</p>
 ${chosen?'':picks.includes(s.code)?'<p class="scopeText">직접 고른 종목입니다.</p>':picks.length>=3?'':`<button data-pick="${esc(s.code)}" class="link addCompare">내 비교표에 담기 ${chevron}</button>`}`,chosen&&openCode===s.code);
}
function marketList(d){
 const selected=market==='all'?d.top:S.selectFive(d.all,market);
 const n=market==='all'?d.total:d.all.reduce((count,s)=>count+Number(s.overseas===(market==='us')),0);
 const label={all:'전체',kr:'국내',us:'미국'}[market];
 return `<p class="scopeText">${label} 후보 ${n.toLocaleString('ko-KR')}개 중 ${selected.length}개</p><div class="list">${selected.map(s=>stockItem(s,false)).join('')}</div>`;
}
function stocks(){
 const d=rd.stock.stocks;
 return `<h2>내가 고른 종목 궁합</h2><p class="desc">국내와 미국 ${d.evaluated.toLocaleString('ko-KR')}개 종목 중 세 개까지 고를 수 있어요.</p>
 <div class="pickzone"><label class="combo ${picks.length>=3?'off':''}" id="pickbox">${svg('pick')}<input type="search" aria-label="종목 이름 또는 티커" id="find" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${picks.length>=3?'세 개를 골랐습니다':'종목명, 초성, 티커로 찾기'}" ${picks.length>=3?'disabled':''}></label><div id="matches" aria-live="polite" class="qresults"></div>
 ${picks.length?`<div class="picked">${d.picks.map(s=>`<button data-remove="${esc(s.code)}" aria-label="${esc(s.name)} 빼기"><span>${esc(s.name)}</span>${svg('close')}</button>`).join('')}</div>`:''}</div>
 ${d.picks.length?warn(G.PICK_NOTE):''}${compareStocks(d.picks)}${d.picks.length?`<div class="list">${d.picks.map(s=>stockItem(s,true)).join('')}</div>`:''}
 <div class="twolines" style="padding-top:17px"><h2>기운이 맞는 종목 다섯</h2>
 <p class="desc">${esc(G.ORDER_NOTE)}</p>${warn(G.STOCK_NOTE)}
 <div class="market" role="group" aria-label="다섯 종목을 볼 시장">${[['all','전체'],['kr','국내'],['us','미국']].map(([k,v])=>`<button data-market="${k}" aria-pressed="${market===k}">${v}</button>`).join('')}</div>
 <div id="marketList" aria-live="polite">${marketList(d)}</div></div>
 <p class="subtle">${d.asOf} 기준 · 전체 ${d.evaluated.toLocaleString('ko-KR')}개 중 자동 선정 후보 ${d.total.toLocaleString('ko-KR')}개. 미국 종목은 첫 거래일을 씁니다.</p>
 ${fold('점수와 선정 기준',`<p>${esc(G.method(STK).find(x=>x[0]==='종목 궁합 점수')[1])}</p><p class="detailtext">${esc(G.method(STK).find(x=>x[0]==='기운이 맞는 종목')[1])}</p>`)}
 ${fold('자료 기준과 제외 항목',`<p>업종을 정하지 못한 종목, 날짜가 분명하지 않은 종목, 관리종목과 해외 재무·공시 유의 종목도 직접 찾을 수 있습니다. 업종을 모르면 업종 점수를 중간값인 25점으로 둡니다.</p><p class="subtle">시가총액은 동점 순서를 정할 때만 씁니다. 거래량과 실적은 점수에 쓰지 않습니다. 자료는 기준일 이후 달라질 수 있습니다.</p>`)}`;
}

function search(){
 const raw=$('find').value.trim();
 if(!raw){$('matches').innerHTML='';return}
 const found=GR_LOOKUP.find(STK.every,raw,picks);

 $('matches').innerHTML=found.length?found.map(z=>`<button data-pick="${esc(z.c)}"><strong>${esc(z.n)}</strong><small>${esc(z.m)} · ${esc(z.c)}</small></button>`).join(''):'<p>다른 이름이나 종목코드로 찾아보세요.</p>';
}
function towns(){
 const mode=trade==='sale'?'매매':'전세';
 return `<div class="between"><h2>${H.townTitle}</h2>${btn('조건 변경','conditions')}</div>
 <p class="desc">${rd.regions.home?esc(rd.regions.origin.name)+' 기준':'현재 거주지 미입력'} · ${mode} · ${budget?budget+'억 이하':'예산 무관'}</p>
 ${warn('전용 84㎡로 환산한 지역 평균입니다. 개별 단지의 실제 가격은 다를 수 있습니다.')}
 ${rd.regions.relaxed?'<p class="subtle">예산 안에서 다섯 곳이 나오지 않아 일부 지역은 예산을 넘습니다.</p>':''}
 <div class="list">${rd.regions.top.map(t=>{
 const prices=C.priceText(t);
 const extra=t.inBudget?'':' · 예산 초과';
 return item(t.name,`${t.sido} · ${mode} ${trade==='sale'?prices.sale:prices.jeonse}${extra}`,t.score,`<div class="chips">${t.hoods.map(h=>`<span class="chip">${esc(h)}</span>`).join('')}</div>
 ${bullet(C.regionReasons(t,rd))}<p class="subtle">매매 ${esc(prices.sale)} · 전세 ${esc(prices.jeonse)} ${esc(t.priceNote||'')}</p>`);
 }).join('')}</div>
 <p class="mininote">${esc(R.priceBasis)}</p>${fold(H.pointTitle,`<p>${esc(C.METHOD.find(x=>x[0]===H.points)[1])}</p>`)}`;
}
function direction(){
 return `<h2>${dirs().map(d=>d.name+'쪽').join(' · ')}으로 열린 길</h2><p class="desc">${H.compassHelp}</p>
 ${compass()}<p class="bodytext">${esc(C.directionText(rd))}</p>${fold(H.taboo,`<p>${esc(C.tabooText(rd))}</p>`,true)}${warn(C.NOTICE[0])}`;
}
function house(){
 return `<p class="introline">어울리는 집의 조건</p><h2>${esc(el().keyword)}</h2><p class="desc">${esc(el().place)}</p>
 ${[['집의 향','facing'],['주변 환경','env'],['실내 배치','layout'],['빛과 색','interior'],['층수','floors'],['살필 점','avoid']].map(([label,key])=>`<div class="twolines"><h3>${label}</h3><p class="bodytext">${esc(el()[key])}</p></div>`).join('')}${warn(C.NOTICE[0])}`;
}
function available(m){
 return m.days.filter(d=>!d.clash&&(!weekends||d.weekend));
}
function moveDates(m){
 const list=available(m);
 return `<p class="calheading">${H.days}</p><div class="dateList">${list.length?list.map((d,i)=>`<div><span><strong>${esc(C.dayLabel(d))}</strong><small>${esc(C.lunarLabel(d))}</small></span><button class="link" data-ics="${i}" aria-label="${esc(C.dayLabel(d))} 일정 파일 받기">${svg('save')}일정 파일</button></div>`).join(''):`<p class="subtle">${weekends?'이 절기에는 해당하는 주말이 없습니다. 다른 달을 누르거나 주말만 보기를 꺼 보세요.':'해당하는 날짜가 없습니다.'}</p>`}</div>
 ${list.length?'<p class="subtle">일정 파일을 열면 달력에 후보일을 추가할 수 있어요.</p>':''}`;
}
function saveDate(index){
 if(!home()||tab!=='time')return;
 const d=available(view().months[currMonth])[index];
 if(!d)return;
 const date=offset=>new Date(Date.UTC(d.y,d.m-1,d.d+offset)).toISOString().slice(0,10).replaceAll('-','');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hoseonsaeng//Calendar//KO','CALSCALE:GREGORIAN',
   'BEGIN:VEVENT','UID:tz-'+date(0)+'@hoseonsaeng.local','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date(0),
   'DTEND;VALUE=DATE:'+date(1),'SUMMARY:'+H.eventName,'TRANSP:TRANSPARENT','END:VEVENT','END:VCALENDAR',''];
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar;charset=utf-8'}));
 const link=document.createElement('a');
 link.download=H.eventName.replaceAll(' ','_')+'_'+date(0)+'.ics';link.href=url;
 document.body.appendChild(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 toast('달력용 일정 파일을 만들었습니다.');
}
function monthDetail(){
 const m=view().months[currMonth],start=m.start,end=m.end;
 return `<b>${start.y}년 ${start.m}월 · ${m.termName}</b><p class="termPeriod">${start.m}월 ${start.d}일 절입부터 ${end.y!==start.y?'이듬해 ':''}${end.m}월 ${end.d}일 다음 절입 전까지</p>
 <p>${esc((home()?C:G).monthReason(m,rd))}</p>${home()?moveDates(m):''}`;
}
function calendar(){
 const tm=view();
 if(currMonth==null)currMonth=tm.best[0]?.index??0;
 return `<h2>${year}년 ${home()?H.calendarTitle:'열두 달의 기운'}</h2><p class="desc">입춘부터 다음 입춘 전까지, 달을 눌러 풀이를 읽어 보세요.</p>
 ${warn(home()?H.dayNote:G.CAL_WARN)}
 ${home()?`<div class="weekendSwitch">${check('weekends','주말만 보기',weekends)}<small>${weekends?'각 달에 해당하는 주말 수를 표시합니다.':'절입 당일은 제외합니다.'}</small></div>`:''}
 <div class="monthgrid">${tm.months.map((m,i)=>`<button data-month="${i}" aria-pressed="${i===currMonth}" aria-label="${m.start.y}년 ${m.start.m}월, 기운 ${m.score}점">${m.start.m}월<small>${home()&&weekends?available(m).length+'일':m.start.y!==year?'이듬해':m.termName}</small><i style="--w:${m.score}%"></i></button>`).join('')}</div>
 <div class="caltext" aria-live="polite" id="caltext">${monthDetail()}</div>
 <div class="pickmonths"><div class="between"><span>${home()?H.bestMonth:G.MONTH_UP}</span>${months(tm.best)}</div>${home()?'':`<div class="between"><span>${G.MONTH_DOWN}</span>${months(tm.guard)}</div>`}</div>
 <p class="mininote">${esc(G.CAL_NOTE)}</p>${fold('한 해의 기운과 대운',`<p>${esc((home()?C:G).yearText(rd))}</p><p class="detailtext">${esc((home()?C:G).daeunText(rd))}</p>`)}`;
}
function result(){
 const list=tabs();if(!list.some(t=>t[0]===tab))tab='sum';
 const panel={sum:summary,type:typeContent,sector:sectors,stock:stocks,time:calendar,dir:direction,town:towns,house};
 return `<nav class="resultnav" aria-label="${subject()} 풀이">${list.map(([key,title])=>`<button type="button" data-tab="${key}" ${tab===key?'aria-current="page"':''}>${title}</button>`).join('')}</nav>`+
 (tab==='sum'?summary():`<section class="paper simple result">${panel[tab]()}</section>`);
}

function shortcuts(){
 const row=(which,title,n)=>`<button data-product="${which}" ${product===which?'aria-current="page"':''}><small>0${n}</small><span class="f1">${title}</span>${chevron}</button>`;
 $('shortcuts').innerHTML=row('stock','그루잡이 · 주식 풀이',1)+row('home',H.name+' · '+H.subject+' 풀이',2)+`<button data-act="gallery"><small>03</small><span class="f1">아홉 가지 투자 기질</span>${chevron}</button>`;
}
function render(scroll=true){
 invite.syncMeta(product);
 app.dataset.product=product;document.title=brand()+' · 호선생의 사주풀이';
 app.innerHTML=header()+(demo?'<div class="exampleFlag"><span>가상 예시</span><button data-act="start">내 정보로 보기</button></div>':'')+(step==='start'?entry():step==='saju'?saju():result())+foot();
 shortcuts();keep();
 if(scroll){app.focus({preventScroll:true});window.scrollTo(0,0)}
}
function stage(next,section='sum',record=true){
 const was=step;
 if(next!=='start'){
  const err=recalc();
  if(err){
    if($('birth')){
      $('error').textContent=err[1];$('error').hidden=false;
      (err[0]==='sex'?document.querySelector('[name=sex]'):$(err[0])).focus();
    }else{setDemo(false);step='start';render();toast(err[1])}
    return;
  }
 }else{setDemo(false);rd=null;previousKey=""}
 step=next;tab=section;
 const path=`#${product}/${demo?(next==='saju'?'preview':'example'):next}/${tab}`;
 if(record&&location.hash!==path){
  const method=history.state?.step===next&&history.state?.product===product?'replaceState':'pushState';
  history[method]({product,step,tab,demo,entry:sessionEntry},'',invite.address(product,path));
 }
 render();
 if(record&&((was==='start'&&next==='saju')||(was==='saju'&&next==='result')))ritual(next);
}
function useExample(dest){
 if(step==='start')read();
 setDemo(true);product=dest;
 stage('result');

}
function toast(message){
 clearTimeout(toastTimer);$('toast').textContent=message;$('toast').hidden=false;
 toastTimer=setTimeout(()=>$('toast').hidden=true,3200);
}
function showSheet(title,content){
 sheet.innerHTML=`<div class="between"><h2 id="sheetHead">${title}</h2><button type="button" data-act="close" class="square" aria-label="닫기">${svg('close')}</button></div>${content}`;
 if(!sheet.open)sheet.showModal();
 sheet.scrollTop=0;
}
function methodSheet(){
 const source=home()?C:G,methods=home()?C.METHOD:G.method(STK);
 showSheet('풀이 기준과 유의사항',`<div class="rich">${source.NOTICE.map(t=>`<p>${esc(t)}</p>`).join('')}</div>
 ${methods.map(([k,v])=>fold(k,`<p>${esc(v)}</p>`)).join('')}
 <p class="subtle">입력한 정보는 기기 안에서만 계산합니다. 풀이를 마쳤다면 화면 아래의 입력 지우기를 누르세요.</p>`);

}
// 캔버스에는 이름·생년월일·직접 선택한 종목·거주지·예산을 그리지 않는다.
let readyCard=null;
function discardCard(){
 cardRequest++;
 if(readyCard)URL.revokeObjectURL(readyCard.url);
 readyCard=null;
}
async function cardFile(){
 const isHome=home(),v=isHome?el():type(),caption=isHome?v.keyword:v.name,
  line=isHome?v.place:v.line,month=months(view().best),filename=brand()+'_호선생_'+year+'.png',
  data=isHome?[[H.way,dirs().map(d=>d.name+'쪽').join(' · ')],['집의 향',v.facing],[H.bestMonth,month]]:
      [['기운이 맞는 업종',rd.stock.sectors.top[0].name],[G.MONTH_UP,month]],
  note=isHome?H.cardNote:'전통 명리에 따른 오락용 풀이이며 투자 권유가 아닙니다.',
  kind=brand(),shownYear=year,key=isHome?null:rd.stock.type.key;
 const im=isHome?new Image():artImage;
 if(isHome)im.src=HS_ART.compass;
 await im.decode();
 const cv=document.createElement('canvas');cv.width=1080;cv.height=1350;
 const g=cv.getContext('2d'),bg=g.createLinearGradient(0,0,880,1330);
 bg.addColorStop(0,isHome?'#463c30':'#113d42');bg.addColorStop(1,'#102333');
 g.fillStyle=bg;g.fillRect(0,0,1080,1350);
 g.strokeStyle='#c2a364';g.lineWidth=2;g.strokeRect(36,36,1008,1278);g.strokeRect(48,48,984,1254);
 const text=(value,x,y,size,color,align='center',weight=700,width=880,face='"Noto Serif KR","Batang",serif')=>{g.font=`${weight} ${size}px ${face}`;g.textAlign=align;g.fillStyle=color;g.fillText(value,x,y,width)};
 text(`호선생의 사주풀이   ·   ${kind}   ·   ${shownYear}년`,540,133,38,'#ffe3a5');
 const moon=g.createLinearGradient(0,200,0,630);
 moon.addColorStop(0,'#ffe9b0');moon.addColorStop(1,'#d5984b');g.fillStyle=moon;
 g.beginPath();g.arc(540,405,205,0,Math.PI*2);g.fill();
 g.beginPath();g.arc(540,405,217,0,Math.PI*2);g.stroke();
 for(let k=0;k<5;k++){
   g.beginPath();g.moveTo(49,551+k*10);
   g.bezierCurveTo(231,403+k*10,300,630+k*10,550,553+k*10);
   g.bezierCurveTo(705,510+k*10,830,403+k*10,1031,533+k*10);
   g.strokeStyle='#dabc7755';g.stroke();
 }
 for(const [x,y,l] of [[206,298,14],[267,342,7],[823,239,11],[876,288,8],[749,382,11],[256,458,10]]){
   g.beginPath();g.moveTo(x-l,y);g.lineTo(x+l,y);g.moveTo(x,y-l);g.lineTo(x,y+l);g.strokeStyle='#e6cd94';g.stroke();
 }
 if(isHome){
   const width=440*im.width/im.height;g.drawImage(im,540-width/2,189,width,440);
 }else{
   const i=roster.indexOf(key),w=im.width/3,h=im.height/3;
   g.drawImage(im,(i%3)*w,Math.floor(i/3)*h,w,h,310,176,460,460);
 }
 text(caption,540,771,106,'#ffdf99');text(line,540,855,46,'#fff9eb');
 data.forEach(([a,b],i)=>{
   const y=(isHome?941:963)+i*(isHome?60:91);
   g.beginPath();g.moveTo(116,y-(isHome?43:59));g.lineTo(964,y-(isHome?43:59));g.strokeStyle='#7e9390';g.stroke();
   text(a,120,y,33,'#deebe8','left',550,330);text(b,960,y,41,'#ffedc5','right',700,502);
 });
 invite.drawQR(g,isHome?'home':'stock',789,1088);
 text('QR로 나도 해보기  →',110,1173,42,'#ffdf99','left',700,645);
 text(note,110,1241,27,'#dee5df','left',500,645,'"Noto Sans KR",sans-serif');
 const blob=await new Promise(resolve=>cv.toBlob(resolve,'image/png'));
 if(!blob)throw Error('그림을 만들 수 없습니다.');
 return {file:new File([blob],filename,{type:'image/png'})};
}
function downloadCard(card){
 const a=document.createElement('a');
 a.href=card.url;a.download=card.file.name;
 document.body.appendChild(a);a.click();a.remove();
 shareStatus('다운로드 목록을 확인하세요. 저장이 안 되면 그림을 길게 누르세요.');
}
function canSend(card){
 try{return !!navigator.share&&!!navigator.canShare?.({files:[card.file]})}catch{return false}
}
function shareStatus(message){
 const label=$('shareError');
 if(label)label.textContent=message;
 else toast(message);
}
function selectLink(){
 const field=$('friendUrl');
 if(!field)return;
 field.focus({preventScroll:true});field.select();
 field.setSelectionRange(0,field.value.length);
 shareStatus('주소를 길게 눌러 복사한 뒤 대화방에 붙여 넣으세요.');
}
async function copyFriendLink(){
 const topic=product,id=cardRequest;
 const ok=await invite.copy(topic);
 if(product!==topic||id!==cardRequest)return;
 if(ok)shareStatus(brand()+' 링크를 복사했어요. 대화방에 붙여 넣으세요.');
 else{
   if(!$('friendUrl'))showInvitation();
   selectLink();
 }
}
function showInvitation(){
 discardCard();
 const t=invite.details(product),available=typeof navigator.share==='function';
 showSheet('친구 초대하기',`<div class="shareBody inviteBody">
   <div class="shareScroll">
     <div class="invitePaper">
       <div><span>${t.name} · 호선생의 사주풀이</span><strong>${t.question}</strong></div>
       <img src="${home()?ART.compass:ART.brush}" alt="">
     </div>
     <p class="shareHint">친구에게는 ${t.name} 첫 화면이 열려요.<br>내 입력과 풀이 결과는 보내지 않아요.</p>
     <input type="text" id="friendUrl" readonly aria-label="친구에게 보낼 공개 주소" value="${t.url}" spellcheck="false">
   </div>
   <div class="shareFoot">
     <p class="shareHint" id="inviteHint" role="status">${invite.configured?'친구가 ‘'+t.button+'’를 눌러 바로 시작할 수 있어요.':available?'공유 목록에서 카카오톡을 선택하세요.':'주소를 복사해 카카오톡 대화방에 붙여 넣으세요.'}</p>
     ${invite.configured?'<button type="button" class="mainbtn kakaoSend" disabled>카카오톡 연결 중…</button>':''}
     <div class="shareButtons">
       <button type="button" class="shareOutline" data-act="inviteSend" ${available?'':'hidden'}>${svg('share')}링크 공유하기</button>
       <button type="button" class="shareOutline" data-act="copyLink">${svg('copy')}링크 복사</button>
     </div>
     <p id="shareError" role="status"></p>
   </div></div>`);
 const field=$('friendUrl'),send=sheet.querySelector('.kakaoSend');
 field.addEventListener('click',selectLink);
 if(!send)return;
 const hint=$('inviteHint'),note=hint.textContent;
 const fallback=()=>{
   if(!send.isConnected)return;
   send.hidden=true;
   hint.textContent='카카오톡 연결이 어렵습니다. 링크를 복사해 보내세요.';
 };
 const timeout=setTimeout(fallback,6000);
 invite.prepareKakao().then(ready=>{
   clearTimeout(timeout);
   if(!send.isConnected)return;
   if(!ready){fallback();return}
   send.dataset.act='kakao';send.disabled=false;send.hidden=false;
   send.textContent='카카오톡으로 초대하기';
   hint.textContent=note;
 });
}
async function sendInvitation(kakao){
 const field=$('friendUrl');
 if(!field)return;
 try{
   if(kakao)await invite.sendKakao(product);
   else await invite.shareLink(product);
 }catch(err){
   if(field.isConnected&&err?.name!=='AbortError')shareStatus('링크를 복사해 카카오톡 대화방에 붙여 넣으세요.');
 }
}
async function prepareCard(save=false){
 discardCard();
 const id=cardRequest;
 const title=save?'풀이 카드 저장':'내 카드 보내기';
 showSheet(title,`<p class="subtle" role="status">호선생이 카드를 그리고 있어요.</p>`);
 try{
   const card=await cardFile();
   if(!sheet.open||id!==cardRequest)return;
   card.url=URL.createObjectURL(card.file);
   readyCard=card;
   const can=canSend(card);
   showSheet(title,`<div class="shareBody cardBody">
     <div class="shareScroll">
       <img class="cardPreview" alt="${brand()} 풀이 카드와 친구용 QR 코드" src="${card.url}">
     </div>
     <div class="shareFoot">
       <p class="shareHint">${home()?'이름과 생년월일시, 거주지와 예산은 뺐어요.':'이름과 생년월일시, 종목명은 뺐어요.'}</p>
       <p class="shareHint">${can?'공유 목록에서 카카오톡을 선택하세요.':'저장한 사진을 카카오톡으로 보내세요. 저장이 안 되면 그림을 길게 눌러 보세요.'}</p>
       <div class="shareButtons">
         ${can?`<button class="mainbtn" type="button" data-act="send">${svg('share')}앱 선택하기</button>`:''}
         <button type="button" class="${can?'shareOutline':'mainbtn'}" data-act="download">${svg('save')}이미지 저장</button>
       </div>
       <button type="button" class="link copyCard" data-act="copyLink">${svg('copy')}친구용 링크 복사</button>
       <p id="shareError" role="status"></p>
     </div></div>`);
   sheet.querySelector('[data-act=close]').focus({preventScroll:true});
   if(save&&window.self===window.top)downloadCard(card);
 }catch{
   if(id===cardRequest&&sheet.open)showSheet('그림을 만들지 못했습니다',`<p class="bodytext">잠시 후 다시 시도하거나 친구에게 링크를 보내세요.</p><button type="button" data-act="invite" class="mainbtn">친구 초대하기</button>`);
 }
}
async function shareCard(){
 const card=readyCard;
 if(!card||!canSend(card))return;
 try{await navigator.share({files:[card.file],title:'호선생의 사주풀이'})}
 catch(err){if(card===readyCard&&err?.name!=='AbortError')shareStatus('공유가 어려운 환경입니다. 카드를 저장해 보내세요.')}
}
let cardRequest=0;
// 사주와 주식의 연출은 계산 완료 뒤에만 시작한다. 뒤로 가기·조건 변경에서는 다시 재생하지 않는다.
let scanTimer=null;
function ritual(phase){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||!rd)return;
 endRitual();
 const scan=$('scan');
 if(phase==='saju'||!home()){
   const stock=phase==='result';
   window.HS_RITUAL?.play(scan,stock?'stock':'saju',{
     reading:rd,stocks:STK.every,sectorCount:SEC.list.length,
     type:stock?type():null,index:stock?roster.indexOf(rd.stock.type.key):-1,image:artImage
   });
   return;
 }
 if(demo)return;
 const lines=[[H.directionLabel,dirs().map(d=>d.name+'쪽').join(' · ')],[H.townScan,rd.regions.total+'곳'],[H.calendarTitle,rd.timing.months.length+'달']];
 scan.innerHTML=`<div class="scanIn"><img alt="" src="${ART.compass}"><h2>호선생이 풀이 중입니다</h2><div class="scanRows" role="status"></div><button class="mainbtn" data-act="skip">바로 보기 ${svg('arrow')}</button></div>`;
 scan.showModal();
 let i=0;
 const tick=()=>{
   if(i===lines.length){endRitual();return}
   const [label,v]=lines[i++];
   scan.querySelector('.scanRows').insertAdjacentHTML('beforeend',`<p>${label}<b>${esc(v)}</b></p>`);
   scanTimer=setTimeout(tick,580);
 };
 tick();
}
function endRitual(){
 clearTimeout(scanTimer);
 window.HS_RITUAL?.stop();
 const scan=$('scan');
 if(scan.open)scan.close();
 scan.replaceChildren();
}
function formatValue(input,mode){
 const split=mode==='date',src=input.value,head=src.slice(0,input.selectionStart).replace(/\D/g,'').length;
 const digits=src.replace(/\D/g,'').slice(0,split?8:4);
 const shaped=split?[digits.slice(0,4),digits.slice(4,6),digits.slice(6)].filter(Boolean).join('.'):[digits.slice(0,2),digits.slice(2)].filter(Boolean).join(':');
 if(src!==shaped){
  input.value=shaped;
  const newCursor=head+(split?Number(head>4)+Number(head>6):Number(head>2));
  input.setSelectionRange(newCursor,newCursor);
 }
}
document.addEventListener('submit',ev=>{
 if(ev.target.id!=='birth')return;
 ev.preventDefault();read();setDemo(false);stage('saju');
});
document.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='date'||t.id==='time')formatValue(t,t.id);
 if(t.id==='find')search();
 if($('error'))$('error').hidden=true;
});
document.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.name==='cal'){$('leapWrap').hidden=t.value!=='lunar';if(t.value!=='lunar')$('leap').checked=false}
 if(t.id==='unknown'){$('time').disabled=t.checked;$('time').placeholder=t.checked?'시간을 제외하고 풀이합니다':'시와 분 4자리 (24시간제)';$('timewrap').classList.toggle('off',t.checked)}
 if(t.id==='weekends'){
   weekends=t.checked;
   const top=t.getBoundingClientRect().top;
   render(false);
   $('weekends').focus({preventScroll:true});
   window.scrollBy(0,$('weekends').getBoundingClientRect().top-top);
 }
 if(t.name==='trade')$('budget').innerHTML=budgetOpts(t.value,'');
});
document.addEventListener('keydown',ev=>{
 if(ev.target.id==='date'&&ev.key==='Enter'&&!$('unknown').checked){ev.preventDefault();$('time').focus()}
 if(ev.target.id==='find'&&!ev.isComposing){
  if(ev.key==='Enter'||ev.key==='ArrowDown'){ev.preventDefault();let b=document.querySelector('#matches button');if(b)ev.key==='Enter'?b.click():b.focus()}
  if(ev.key==='Escape'){$('find').value='';search()}
 }
});
document.addEventListener('click',ev=>{
 const b=ev.target.closest('button');
 if(!b)return;
 $('toast').hidden=true;
 const d=b.dataset,key=d.act;
 if(d.persona){gallery(d.persona);return}
 if(d.product){
   if(product===d.product){if(step==='result')stage('result');else window.scrollTo(0,0)}
   else document.querySelector('.switch').click();
   return;
 }
 if(d.tab){stage('result',d.tab);return}
 if(d.market){
   market=d.market;
   document.querySelectorAll('[data-market]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.market===market)));
   $('marketList').innerHTML=marketList(rd.stock.stocks);keep();return;
 }
 if(d.pick||d.remove){
   if(d.pick&&picks.length<3&&!picks.includes(d.pick)){picks.push(d.pick);openCode=d.pick}
   if(d.remove){picks=picks.filter(c=>c!==d.remove);if(openCode===d.remove)openCode=null}
   recalc();render(false);
   if(d.pick){
     const block=document.querySelector('.list .item[open]');
     if(block){
       if(ev.detail===0)block.querySelector('summary').focus({preventScroll:true});
       const target=document.querySelector('.compareBox')||block;
       target.scrollIntoView({block:'nearest'});
     }
   }else $('find').focus({preventScroll:true});
   return;
 }
 if(d.ics!=null){saveDate(+d.ics);return}
 if(d.month!=null){
  currMonth=+d.month;
  document.querySelectorAll('[data-month]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  $('caltext').innerHTML=monthDetail();return;
 }
 switch(key){
   case 'reset':reset();break;
   case 'gallery':gallery();break;
   case 'skip':endRitual();break;
   case 'sound':window.HS_RITUAL?.toggleSound();break;
   case 'replay':ritual(step);break;
   case 'motionDemo':read();setDemo(true);stage('saju');break;
   case 'start':read();stage('start');break;
  case 'example':useExample(product);break;
  case 'saju':stage('saju');break;
  case 'result':saveConditions();stage('result');break;
  case 'switch':
   if(step==='start')read();
   if(step==='saju')saveConditions();
   product=home()?'stock':'home';currMonth=null;stage(step);break;
  case 'type':case 'dir':stage('result',key);break;
  case 'conditions':
   showSheet('풀이 조건 변경',`${conditionsHTML()}<button data-act="apply" class="mainbtn">바뀐 조건으로 보기 ${svg('arrow')}</button><button data-act="edit" class="link" style="margin:9px auto 0">생년월일 다시 입력${chevron}</button>`);break;
  case 'edit':sheet.close();sheet.innerHTML='';stage('start');break;
  case 'apply':saveConditions();sheet.close();sheet.innerHTML='';stage('result',tab);break;
  case 'method':methodSheet();break;
  case 'close':discardCard();sheet.close();sheet.innerHTML='';break;
  case 'save':prepareCard(true);break;
  case 'share':prepareCard(false);break;
  case 'copyLink':copyFriendLink();break;
  case 'invite':showInvitation();break;
  case 'inviteSend':sendInvitation(false);break;
  case 'kakao':sendInvitation(true);break;
  case 'send':shareCard();break;
  case 'download':if(readyCard)downloadCard(readyCard);break;
  case 'all':moreSectors=!moreSectors;render(!moreSectors);break;
 }
});
sheet.addEventListener('cancel',()=>{discardCard();sheet.innerHTML=''});
$('scan').addEventListener('cancel',endRitual);
function openLocation(state){
 endRitual();
 if(sheet.open){sheet.close();sheet.innerHTML='';discardCard()}
 if(step==='start')read();
 const [topic,path,section]=location.hash.slice(1).split('/');
 product=['home','stock'].includes(topic)?topic:entryProduct;
 setDemo(path==='example'||path==='preview'||!!state?.demo);
 const next=path==='example'||path==='result'?'result':path==='preview'||path==='saju'?'saju':'start';
 currMonth=null;
 if(next==='start'&&path==='start'&&!form.date&&state?.step==='start')restore();
 const canRead=demo||!!form.date||next==='start'||restore();
 stage(canRead?next:'start',section||'sum',false);
}
openLocation(history.state);
history.replaceState({product,step,tab,demo,entry:sessionEntry},'',location.hash?invite.address(product,location.hash):location.href);
window.addEventListener('popstate',ev=>openLocation(ev.state));
})();
