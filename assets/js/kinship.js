// 가족은 한 화면에서만 계산한다. 초대 링크·통계·세션에 가족의 값이나 별칭을 넘기지 않는다.
(function(root){
'use strict';
const S=root.HS_SEASONS,A=root.TJ_ANALYSIS,E=root.SajuEngine;
const subject=s=>s==='나'?'내가':s+((s.charCodeAt(s.length-1)-44032)%28?'이':'가');
const roles=['나','어머니','아버지','배우자','첫째','둘째','셋째','할머니','할아버지','손주','언니','오빠','누나','형','동생','자녀','보호자','가족'];
const modes=['부모와 자녀','형제자매','우리 가족'];
const gifts=['다음 한 걸음을 먼저 찾아요','어색한 자리에 웃음을 돌려놔요','흔들리는 일상을 붙잡아 줘요','헝클어진 순서를 정리해요','말끝에 숨은 마음을 들어요'];
const needs=['“일단 한 번 해 봐도 돼.”','“그 얘기, 조금 더 들려줘.”','“오늘 하던 대로 해도 괜찮아.”','“어디까지 내가 맡을까?”','“대답은 천천히 해도 돼.”'];
const together=['저녁 먹고 한 바퀴만 걸을까요?','오늘 제일 웃긴 일을 딱 하나만 나눠요.','하루쯤 늘 먹던 밥을 같이 먹어요.','묵은 물건 하나를 같이 정리해 봐요.','가만히 나란히 앉아 차 한 잔 어때요?'];
const quiet=['이번 주는 약속 하나를 덜 잡아요.','힘든 이유를 꼭 설명할 필요는 없어요. 곁에서 쉬어 가요.','오늘은 일을 더 벌이지 말고 익숙한 순서로 보내요.','각자의 하루에서 빼도 되는 일 하나를 골라 봐요.','잠시 혼자 쉴 시간도 지켜 주세요.'];
const questions=['요즘 우리끼리 꼭 한번 해 보고 싶었던 일이 있어?','최근에 내가 해 준 말 중 뭐가 제일 고마웠어?','집에 오면 제일 먼저 무슨 생각이 들어?','딱 한 가지 부탁해도 된다면 뭘 부탁하고 싶어?','마음이 복잡할 때 같이 있어 줄까, 잠깐 혼자 있을래?'];
const el=x=>A.STEM_EL[x.dayStem],label=i=>(i===11?'이듬해 ':'')+((i+1)%12+1)+'월';
function normalize(a){
 const m=a.reduce((s,v)=>s+v.w,0)/a.length,sd=Math.sqrt(a.reduce((s,v)=>s+(v.w-m)**2,0)/a.length)||1;
 return a.map(v=>(v.w-m)/sd);
}
function plan(xs,y,d=S.today()){
 const all=xs.map(x=>S.calendar(x,y));
 const strength=all.map(a=>normalize(a.powers)),care=all.map(a=>a.care.i);
 const kids=xs.map(x=>S.age(x,d)<19);
 const each=care.map((i,n)=>{
  let by=null;
  xs.forEach((x,k)=>{
   if(k===n||kids[k]||care[k]===i||strength[k][i]<=.2)return;
   if(by===null||strength[k][i]>strength[by][i])by=k;
  });
  return {i,by};
 });
 const months=Array.from({length:12},(_,i)=>{
   const values=strength.map((a,k)=>a[i]-(i===care[k]?1.5:0));
   return {i,count:values.filter(v=>v>0).length,low:Math.min(...values),busy:care.filter(n=>n===i).length};
 });
 const best=months.slice().sort((a,b)=>b.count-a.count||a.busy-b.busy||b.low-a.low)[0];
 return {each,months,best,calm:best.count===xs.length};
}
function pairs(xs){
 const out=[];
 xs.forEach((a,i)=>xs.slice(i+1).forEach((b,j)=>{
   const aa=el(a),bb=el(b),way=(bb-aa+5)%5;
   const kind=S.rel(a.engine.pillars.day.branch,b.engine.pillars.day.branch);
   const text=way===0?'서로의 속마음을 빨리 짐작하는 사이예요. 그래도 대답은 서로에게 맡겨요.':
    way===1||way===4?'한 사람이 시작하면 다른 사람이 이어 가기 좋아요. 먼저 꿈을 꺼내는 쪽과 날짜를 잡는 쪽을 나눠 봐요.':
    '중요한 순서가 다를 수 있어요. 해결책을 꺼내기 전에 상대가 제일 걱정하는 일 하나부터 물어봐요.';
   const extra=kind==='충'?'같이 움직이는 날엔 출발 시각부터 맞춰 두면 한결 편해요.':kind==='육합'?'나란히 하던 작은 일 하나를 둘만의 약속으로 남겨요.':together[(aa+bb)%5];
   out.push({i,j:j+i+1,text,extra});
 }));
 return out;
}
function panel(xs,names,y,mode='두 사람',d=S.today()){
 const p=plan(xs,y,d),duo=mode==='두 사람',n=xs.length;
 const lead=mode==='부모와 자녀'?'물려준 닮은 점도, 낯선 차이도 한 식탁에서 보입니다.':mode==='형제자매'?'같은 집을 떠올려도 각자가 기억하는 장면은 다르지요.':'같이 쉬는 때와 한쪽의 짐을 덜어 줄 때를 짚었어요.';
 const index=xs.reduce((v,x)=>v+el(x),y)%5;
 return `<section class="kinResult"><small>${y}년 · ${mode}의 달력</small><h2>${label(p.best.i)}, ${p.calm?'다 같이 숨이 트이는 달':'함께 시간을 내 볼 달'}</h2>
 <p>${lead} ${together[index]}</p>
 <div class="kinFlow" role="img" aria-label="입춘부터 열두 달 중 함께 시간을 내기 좋은 때는 ${label(p.best.i)}">${p.months.map(m=>`<i class="${m===p.best?'peak':''}" style="--rise:${14+Math.round(38*m.count/n)}px">${(m.i+1)%12+1}</i>`).join('')}</div>
 <p class="subtle">2월 입춘부터 이듬해 1월까지 · 함께 여유를 내기 좋은 때</p>
 <h3>서로에게 손을 내미는 달</h3>
 ${p.each.map(({i,by},k)=>{
   const who=names[k],x=xs[k],a=el(x),w=x.decision.primaryEl;
   const line=by==null?'함께 쉬어 가요. '+quiet[w]:subject(names[by])+' 먼저 이 말을 건네면 좋아요. '+needs[w];
   return `<article><small>${label(i)} · ${A.STEM_K[x.dayStem]}${A.BR_K[x.engine.pillars.day.branch]}일주</small><h4>${who} · ${gifts[a]}</h4><p>${subject(who)} 분주해지기 쉬워요. ${line}</p></article>`;
 }).join('')}
 ${duo?'':`<details class="letterFold"><summary>둘씩 마주 앉으면 · ${n*(n-1)/2}가지 이야기</summary>${pairs(xs).map(o=>`<article><h4>${names[o.i]} · ${names[o.j]}</h4><p>${o.text} ${o.extra}</p></article>`).join('')}</details>`}
 <div class="kinAsk"><small>오늘 식탁에서 나눌 질문</small><p>“${questions[index]}”</p></div>
 <p class="subtle">각자 신년운세의 ‘미리 챙길 달’과 오행의 흐름을 함께 읽었어요. 누가 더 좋은지 순위를 매기지 않아요.</p></section>`;
}
const options=(a,i)=>a.map((s,n)=>`<option value="${n}" ${n===i?'selected':''}>${s}</option>`).join('');
function row(i){
 return `<fieldset class="kinRow" data-person="${i}"><legend>${i+1}번째 가족</legend>
 <div><select aria-label="${i+1}번째 부르는 이름" data-k="name">${options(roles,[0,1,2,13][i])}</select>
 <select data-k="cal" aria-label="${i+1}번째 달력"><option value="solar">양력</option><option value="lunar">음력</option><option value="leap">음력 윤달</option></select></div>
 <label>생년월일<input type="text" maxlength="8" inputmode="numeric" data-k="date" placeholder="예) 19900515" autocomplete="off"></label>
 <div><label>시각<input type="text" maxlength="4" inputmode="numeric" data-k="time" placeholder="예) 1430" autocomplete="off"></label>
 <label><input type="checkbox" data-k="skip"> 시간 모름</label></div></fieldset>`;
}
function form(){
 return `<form id="kinForm" autocomplete="off" novalidate>
 <p>한 기기에서 식구별로 입력해요. 동의를 받은 생일만 써 주세요. 아이의 정보는 보호자와 함께 입력해 주세요.</p>
 <div class="kinPick">${[2,3,4].map(n=>`<button type="button" aria-pressed="${n===3}" data-kin="${n}">${n}명</button>`).join('')}</div>
 <label id="familyType" hidden>두 분의 관계<select aria-label="두 분의 관계">${options(modes,0)}</select></label>
 <button type="button" class="link" data-act="kinDemo">가상 가족 예시로 먼저 보기 ›</button>
 <div id="kinFields">${[0,1,2].map(row).join('')}</div>
 <p class="subtle">한국 출생 시각과 절기 기준 · 가족의 입력은 이 창을 닫으면 지워져요.</p>
 <p role="alert" id="kinAlert"></p><button class="mainbtn" type="submit">우리 가족 궁합보기</button></form>
 <div id="kinAnswer" hidden></div>`;
}
function resize(f,n){
 f.querySelectorAll('[data-kin]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.kin===n)));
 const list=f.querySelector('#kinFields');
 while(list.childElementCount>n)list.lastElementChild.remove();
 while(list.childElementCount<n)list.insertAdjacentHTML('beforeend',row(list.childElementCount));
 f.querySelector('#familyType').hidden=n!==2;f.querySelector('#kinAlert').textContent='';
}
function submit(f,demo=false){
 const d=S.today(),y=S.defaultYear(d),xs=[],names=[],rows=[...f.querySelectorAll('[data-person]')];
 const samples=[[19900318,8,30],[19890108,14,20],[20150212,17,11],[20180513,11,14]];
 const mode=rows.length===2?modes[f.querySelector('#familyType select').selectedIndex]:modes[2];
 for(const [i,row] of rows.entries()){
   const field=k=>row.querySelector('[data-k="'+k+'"]'),error=(k,msg)=>{f.querySelector('#kinAlert').textContent=(i+1)+'번째 가족 · '+msg;field(k).focus()};
   const b=demo?String(samples[mode===modes[0]&&i===1?2:i][0]):field('date').value.trim();
   const time=field('time').value.trim(),skip=!demo&&field('skip').checked,cal=demo?'solar':field('cal').value;
   if(!/^\d{8}$/.test(b)||+b.slice(0,4)<E.range.birthMin||+b.slice(0,4)>d[0])return error('date','생년월일 여덟 자리를 확인해 주세요.');
   if(!demo&&!skip&&!/^([01]\d|2[0-3])[0-5]\d$/.test(time))return error('time','시각 네 자리를 적거나 시간 모름을 선택하세요.');
   const x=A.analyze({year:+b.slice(0,4),month:+b.slice(4,6),day:+b.slice(6),hour:skip?null:demo?samples[i][1]:+time.slice(0,2),minute:skip?null:demo?samples[i][2]:+time.slice(2),unknownTime:skip,calendar:cal==='solar'?'solar':'lunar',leapMonth:cal==='leap',gender:null,moveYear:y,useTrueSolarTime:true,ziMode:'whole'},E,root.TJ_REGIONS);
   if(!x.ok)return error('date','달력과 생일을 다시 확인해 주세요.');
   const solar=x.engine.solar;
   if(solar.year*10000+solar.month*100+solar.day>d[0]*10000+d[1]*100+d[2])return error('date','오늘보다 뒤의 생일이에요.');
   const name=demo?(mode===modes[1]?['나','동생']:mode===modes[0]?['나','자녀']:['나','배우자','첫째','둘째'])[i]:roles[field('name').selectedIndex];
   xs.push(x);names.push(names.includes(name)?name+' '+(i+1):name);
 }
 const target=f.parentElement.querySelector('#kinAnswer');
 f.hidden=true;target.hidden=false;
 target.innerHTML=(demo?'<p class="subtle">가상 가족 예시</p>':'')+panel(xs,names,y,mode,d)+'<button type="button" class="mainbtn" data-act="kinEdit">'+(demo?'우리 가족 입력하기':'입력 수정하기')+'</button><button type="button" class="shareOutline" data-act="close">입력 지우고 닫기</button>';
 const h=target.querySelector('h2');h.tabIndex=-1;h.focus();f.closest('dialog').scrollTop=0;
}
root.HS_KIN=Object.freeze({plan,pairs,panel,form,submit,resize});
})(globalThis);
