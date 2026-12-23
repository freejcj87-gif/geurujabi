// 호선생 · 개인과 가족이 함께 쓰는 한 해의 달력. 사주첩과 공유 부호에는 싣지 않는다.
(function(root){
'use strict';
const E=root.SajuEngine,A=root.TJ_ANALYSIS;
function today(ms=Date.now()){
 const d=new Date(ms+32400000);
 return [d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()];
}
function age(x,now=today()){
 const b=x.engine.solar;
 return now[0]-b.year-Number(now[1]*100+now[2]<b.month*100+b.day);
}
const defaultYear=d=>d[0]+Number(d[1]>=10);
const serial=d=>d[0]*10000+d[1]*100+d[2];
const key=s=>Number(s.slice(0,10).replaceAll('-',''));
const isChild=(x,now)=>age(x,now)<19;
const MAIN=[9,5,0,1,4,2,3,5,6,7,4,8];
const HAP=[1,0,11,10,9,8,7,6,5,4,3,2];
const G3=b=>b%4; // 신자진0 사유축1 인오술2 해묘미3
const DOHWA=[9,6,3,0],YEOKMA=[2,11,8,5];
const NOBLE={0:[1,7],4:[1,7],6:[1,7],1:[0,8],5:[0,8],2:[11,9],3:[11,9],7:[2,6],8:[3,5],9:[3,5]};
const CHEONHUI=b=>b>=2&&b<=4?10:b>=5&&b<=7?1:b>=8&&b<=10?4:7; // 태어난 철: 봄 술, 여름 축, 가을 진, 겨울 미
const pair=(l,a,b)=>l.some(([x,y])=>x===a&&y===b||x===b&&y===a);
function rel(a,b){
 if((a+6)%12===b)return '충';if(HAP[a]===b)return '육합';
 if(pair([[2,5],[1,10],[10,7],[0,3]],a,b))return '형';if(a===b)return '같은 글자';
 if(G3(a)===G3(b)&&(a%3===0||b%3===0))return '반합';if(pair([[0,7],[1,6],[3,4],[8,11],[9,10]],a,b))return '해';
 if(pair([[0,9],[1,4],[3,6]],a,b))return '파';return ''}
const sub=(a,b)=>pair([[5,8]],a,b)?'합형':pair([[0,3]],a,b)?'자묘형':''; // 문장을 달리해야 하는 두 짝
const GOD=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
function god(ds,s){const r=(A.STEM_EL[s]-A.STEM_EL[ds]+5)%5;return GOD[r*2+(ds%2===s%2?0:1)]}
const W={충:4,육합:2.8,형:2.7,합형:2.6,자묘형:2.2,'같은 글자':1.9,반합:1.7,해:1.2,파:.8,'':0};
const SEAT={month:1.15,day:1.1,year:.75,hour:.6};
const P={GOD:2.4,GODK:.9,GODMAX:.9,HORSE:.4,FLOOR:1.5,RECENT:.5,EVEN:.15,
 LOVE:{hap:1.8,inhae:1.6,sasin:1.0,yeok:1.6,hui:1.5,noble:1.4,doh:1.2,extra:.5,clash:1.2,fit:.5,far:.03},
 CARE:{ch:1.5,pyeon:1.1,jeong:.7,fit:.9,far:.04,from:0}};
const tone=f=>f>P.EVEN?'도움':f<-P.EVEN?'부담':'보통';
// 절입에 바짝 붙어 태어났거나, 시각을 모르는데 그날 절기가 바뀌면 월지를 믿지 않는다. 그 절기가 입춘이면 연지도 믿지 않는다
function shaky(x){const w=(x.engine.warnings||[]).filter(q=>q.code==='NEAR_TERM'||q.code==='TERM_ON_BIRTH_DAY');return {month:w.length>0,year:w.some(q=>q.message.includes('입춘'))}}
function yearSignals(x,y){const p=x.engine.pillars,yp=E.yearPillar(y),fit=x.decision.fit,no=shaky(x),out=[];
 const fb=fit[A.BR_EL[yp.branch]],fs=fit[A.STEM_EL[yp.stem]],tn=f=>p.hour?tone(f):'보통'; // 시각을 모르면 도움·부담을 가르지 않는다(시각을 넣으면 13.5%가 뒤바뀐다)
 for(const k of ['month','day','year','hour']){if(!p[k]||no[k])continue;const b=p[k].branch,r=rel(yp.branch,b);if(!r)continue;const s=sub(yp.branch,b);
  const horse=r==='충'&&[p.day.branch,no.year?-1:p.year.branch].some(v=>v>=0&&(YEOKMA[G3(v)]===b||YEOKMA[G3(v)]===yp.branch));
  const w=W[s||r]*SEAT[k]+(horse?P.HORSE:0);if(w>=P.FLOOR)out.push({y,kind:r,sub:s,seat:k,w,fit:fb,tone:tn(fb),horse})}
 out.push({y,kind:god(p.day.stem,yp.stem),sub:'',seat:'stem',w:P.GOD+Math.min(P.GODMAX,Math.abs(fs)*P.GODK),fit:fs,tone:tn(fs),horse:false});
 return out.sort((a,b)=>b.w-a.w)}
// 앞으로 열두 달(오늘이 든 달 다음부터)
function nextMonths(now){const [Y,M,D]=now;const all=[Y-1,Y,Y+1].flatMap(y=>E.monthPillars(y)||[]);const t=Y*1e4+M*100+D;
 const key=s=>+s.slice(0,10).replace(/-/g,'');const i=all.findIndex(m=>key(m.start)>t);return all.slice(i,i+12)}
function monthSignals(x,now,from=0){const p=x.engine.pillars,ds=p.day.stem,db=p.day.branch,yb=p.year.branch,fit=x.decision.fit,no=shaky(x),V=P.LOVE,C=P.CARE,love=[],care=[];
 nextMonths(now).forEach((m,i)=>{const b=m.branch,f=fit[A.STEM_EL[m.stem]]*.4+fit[A.BR_EL[b]]*.6,r=rel(b,db),s=sub(b,db),ch=r==='충';
  if(!ch){let w=0,e=0;const why=[],add=(v,n)=>{w+=v;why.push(n)};
   if(r==='육합')add(s?V.sasin:pair([[2,11]],b,db)?V.inhae:V.hap,'일지 육합');if(NOBLE[ds].includes(b))add(V.noble,'천을귀인');
   if(YEOKMA[G3(db)]===b)add(V.yeok,'역마');if(!no.month&&CHEONHUI(p.month.branch)===b)add(V.hui,'천희');if(DOHWA[G3(db)]===b)add(V.doh,'도화');
   if(w){if(!no.year&&DOHWA[G3(yb)]===b)e+=V.extra;if(!no.year&&YEOKMA[G3(yb)]===b)e+=V.extra;
    if((ds+5)%10===m.stem)e+=V.extra;if(r==='반합')e+=V.extra;if(r==='형'||r==='해')e-=V.clash;
    love.push({i,m,w:w+e+f*V.fit-i*V.far,why,sub:s,fit:f,tone:tone(f)})}}
  if(i>=from){const g=[god(ds,m.stem),god(ds,MAIN[b])],np=g.filter(v=>v==='편관').length,nj=g.filter(v=>v==='정관').length;
   care.push({i,m,w:(ch?C.ch:0)+np*C.pyeon+nj*C.jeong-f*C.fit-i*C.far,why:[ch?'일지 충':'',np?'편관':'',nj?'정관':'',f<-.3?'부담되는 기운':''].filter(Boolean),fit:f,tone:tone(f)})}});
 love.sort((a,b)=>b.w-a.w);care.sort((a,b)=>b.w-a.w);
 const j=love.findIndex(v=>v.i!==care[0].i);if(j>0)love.unshift(...love.splice(j,1)); // 두 달이 겹치면 사람 달을 다음 순위로
 return {love,care}}
// 오늘에 맞는 바탕 해와 부르는 말. 8월 8일 전에는 지난 간지 해, 뒤에는 이번 간지 해. 달력 해와 두 해 이상 벌어지면 쓰지 않는다
function yearsFor(now){const [Y,M,D]=now,main=M*100+D>=808?Y:Y-1,call=y=>({0:'올해',1:'작년'})[Y-y];
 return {main,second:call(main-1)?main-1:null,name:y=>call(y)+'('+y+'년)'}}
// 지난 일: 바탕 해가 기본. 앞 해는 월지나 일지의 충·형·합형이 바탕 해의 어떤 신호보다도 셀 때만
function pickPast(x,now){const q=yearsFor(now),pack=y=>{const s=yearSignals(x,y);return {y,name:q.name(y),where:s.find(v=>v.seat!=='stem')||null,what:s.find(v=>v.seat==='stem'),top:s[0].w}};
 const a=pack(q.main);if(q.second==null)return a;const b=pack(q.second),v=b.where;
 return v&&(v.seat==='month'||v.seat==='day')&&(v.kind==='충'||v.kind==='형'||v.sub==='합형')&&v.w>a.top+P.RECENT?b:a}
const LK=o=>{const w=o.why;return o.sub==='합형'&&w.length===1?'합형':w.includes('역마')?'역마':w.includes('일지 육합')&&o.sub!=='합형'?'육합':w.includes('천희')?'천희':w.includes('도화')?'도화':w.includes('천을귀인')?'귀인':'합형'};
const CK=o=>{const w=o.why;return w.includes('편관')?'편관':w.includes('일지 충')?'충':w.includes('정관')?'정관':'부담'};
function lift(x,year){const p=x.engine.pillars,ds=p.day.stem,no=shaky(x);return E.monthPillars(year).map((m,i)=>{const b=m.branch,f=x.decision.fit[A.STEM_EL[m.stem]]*.4+x.decision.fit[A.BR_EL[b]]*.6,rm=no.month?'':rel(b,p.month.branch),nob=NOBLE[ds].includes(b),ch=rel(b,p.day.branch)==='충';
 return {i,m,w:f*1.2+(nob?1.6:0)+(rm==='육합'?1.2:rm==='반합'?.6:0)-(ch?1.5:0),kind:nob?'귀인':/합/.test(rm)?'합':'기운'}})}
// 원국과 대상 연도가 같으면 시기 자체는 고정한다. 미래 안내와 연간 카드가 이 표만 참조한다.
const tables=new WeakMap();
function calendar(x,y){
 let store=tables.get(x);
 if(!store){store=new Map();tables.set(x,store)}
 if(store.has(y))return store.get(y);
 const all=monthSignals(x,[y,1,20]),care=all.care[0];
 const love=all.love.find(o=>o.i!==care.i);
 const powers=lift(x,y);
 const help=powers.filter(o=>o.i!==love.i&&o.i!==care.i).sort((a,b)=>b.w-a.w)[0];
 const pack=(o,role,kind)=>({...o,y,role,kind,at:key(o.m.start),month:+o.m.start.slice(5,7)});
 const set={help:pack(help,'help',help.kind),love:pack(love,'love',LK(love)),care:pack(care,'care',CK(care)),powers};
 store.set(y,set);return set;
}
function highlights(x,y){
 const p=calendar(x,y);
 return [p.help,p.love,p.care].sort((a,b)=>a.i-b.i);
}
// 순위가 낮은 새 달을 별도로 만들지 않는다. 올해의 해당 달이 지났으면 바로 다음 해의 같은 주제를 살핀다.
function future(x,now=today()){
 const years=[now[0]-1,now[0],now[0]+1];
 const choices=years.flatMap(y=>highlights(x,y)).filter(o=>o.at>serial(now));
 const by=role=>choices.find(o=>o.role===role);
 return {help:by('help'),love:by('love'),care:by('care')};
}
function seed(x){
 const p=x.engine.pillars;
 return p.day.stem*137+p.day.branch*59+p.month.branch*23+p.year.branch*7+(p.hour?p.hour.branch*17:0);
}
function monthName(o,d){
 const y=Math.trunc(o.at/10000);
 return (y===d[0]?'':y===d[0]+1?'내년 ':y+'년 ')+o.month+'월';
}
const titles={help:'도움이 오는 달',love:'인연이 도는 달',care:'미리 챙길 달'};
const love={'육합':['{달} 무렵엔 밥 한번 먹자는 말만 하던 사람이 날짜까지 콕 집어 연락해 올 수 있어요.','지나가듯 한 말을 기억했다가 {달}에 불쑥 챙겨 주는 사람이 있을 수 있어요.','{달} 무렵엔 늘 보던 사람이 새삼 달라 보일 수 있어요. 대개 별것 아닌 순간에 그래요.'],
'역마':['오래 연락 없던 사람이 {달}쯤 먼저 소식을 보내올 수 있어요. 첫 줄은 “잘 지내?” 한마디뿐이겠지만요.','{달} 무렵엔 멀리 있던 사람이 근처에 온다며 연락해 올 수 있어요. 오랜만인데 어제 본 것 같을 거예요.','{달} 무렵엔 답장이 유독 빨라지는 사람이 하나 보일 수 있어요. 모르는 척하기 어려울걸요.'],
'도화':['{달}엔 분위기가 달라졌다는 말을 듣기 쉬워요. 제일 먼저 그 말을 할 사람이 누군지 짐작 가시지요?','모임마다 끝까지 남아 같이 의자 넣던 사람, 누군지 아시겠어요? {달}쯤엔 그 사람이 먼저 밥 먹자고 할 수 있어요.','{달}엔 빠지려던 모임에서 반가운 얼굴을 만나기 쉬워요. 빠지면 아쉬울 자리예요.'],
'천희':['{달}엔 생각 못 한 초대가 하나 들어오기 쉬워요. 가 보면 반가운 얼굴이 있을 거예요.','{달} 무렵, 건너 건너 알던 사람과 뜻밖에 이야기가 길어질 수 있어요. 시계를 보고서야 놀랄 거예요.'],
'귀인':['{달}엔 혼자 안고 있던 일을 툭 거들어 줄 사람이 나타나기 쉬워요. 말은 당신이 먼저 꺼내게 될 거고요.','{달} 무렵, 일 얘기만 하던 사람이 주말엔 뭐 하냐고 싱겁게 물어 올지 몰라요.'],
'합형':['{달} 무렵엔 같이 해 보자는 말이 오갈 수 있어요. 맡을 몫과 날짜를 먼저 맞춰 두면 든든해요.']};
// 챙길 때: 첫 묶음은 정기검진(35세 이상, 일이 몰리는 편관 달에만), 둘째 묶음은 쉼(모두). "앞달이 한가하다"고는 말하지 않는다(앞달도 바쁜 사람이 많음)
const care={'편관':[['{달}은 맡을 일이 몰리기 쉬운 때예요. 미뤄 둔 정기검진이 있다면 그 전에 하루 잡아 두면 든든해요.','“다음 달엔 가야지” 하다 보면 금세 한 해지요. {달}은 점심도 거르기 쉬운 때라, 정기검진은 그 전에 다녀오면 든든해요.','남 챙기는 날은 다 적어 두면서 내 검진 날은 비어 있지 않나요? {달}은 바빠지기 쉬우니 그 전에 하루 적어 두면 좋겠어요.'],['{달}엔 남의 급한 일이 내 일이 되기 쉬워요. 일찍 자는 날을 하루쯤 미리 빼 두면 한결 나아요.','{달}은 맡을 일이 몰리기 쉬운 때예요. 그 전에 하나만 미리 끝내 두면 숨통이 트여요.']],
'충':[null,['{달}엔 정해 둔 일정이 한 번쯤 바뀌기 쉬워요. 중요한 약속은 미리 한 번 더 맞춰 두면 든든해요.','{달}은 움직일 일이 잦은 때예요. 주말 하나쯤 미리 비워 두면 한결 가벼워요.']],
'정관':[null,['{달}은 날짜 맞춰 챙길 것이 늘기 쉬운 때예요. 미리 적어 두면 든든해요.','{달}엔 남의 눈이 신경 쓰이는 자리가 생기기 쉬워요. 평소 하던 대로만 해도 충분한 자리예요.']],
'부담':[null,['{달}은 저녁 늦게까지 붙들리는 날이 많을 수 있어요. 그달 첫 주말을 비워 두면 숨 돌릴 틈이 생겨요.','{달}은 힘이 남은 줄 알고 무리하기 쉬운 달이에요. 일을 마칠 시각을 먼저 정해 두면 한결 가벼워요.']]};
// 신년운세의 세 달. 무료 편지가 같은 달을 말하므로, 같은 갈래라도 편지와 다른 장면을 쓴다
const year={help:{'귀인':['빌리고 싶던 손이 마침 비어 있기 쉬운 달이에요. 말만 꺼내면 돼요.','혼자 끙끙대던 걸 한마디로 풀어 줄 사람을 만날 수 있어요.','“그거 내가 아는데” 하는 사람이 가까이에 있기 쉬운 달이에요.'],
'합':['맡은 일에 뜻밖의 짝이 생기기 쉬워요. 손발이 의외로 잘 맞을 거예요.','미뤄 둔 이야기가 생각보다 쉽게 풀릴 수 있어요. 그쪽도 같은 마음이었을 거예요.'],
'기운':['마음이 먼저 가벼워지는 달이에요. 벌여 놓은 것 하나가 끝을 보기 쉬워요.','애쓴 만큼 티가 나기 쉬워요. 알아보는 사람도 하나 생길 거예요.']},
love:{'육합':['같이 있는 시간이 유난히 짧게 느껴지는 사람이 생기기 쉬워요.','주고받는 말이 부쩍 다정해지기 쉬운 달이에요. 듣는 쪽도 금세 알아채요.'],
'역마':['멀리 잡힌 약속일수록 나가 볼 만한 달이에요. 오가는 길에 이야기가 길어질 거예요.','다니는 길이 늘면서 반가운 얼굴도 느는 달이에요.'],
'천희':['축하해 줄 일과 축하받을 일이 함께 오기 쉬워요.','웃을 일이 사람을 통해 들어오기 쉬운 달이에요. 모임 하나쯤은 자리를 비워 두면 좋겠어요.'],
'도화':['여럿이 모인 자리에서 유독 말이 잘 통하는 사람이 생기기 쉬워요.','처음 보는데도 말이 편한 사람을 만나기 쉬워요.'],
'귀인':['늘 고맙던 사람과 한결 가까워지기 쉬워요. 밥은 내가 산다는 말이 서로 오갈 거예요.','사정을 다 말하지 않아도 알아주는 사람이 보일 수 있어요.'],
'합형':['가까워지는 만큼 서운함도 생기기 쉬운 달이에요. 먼저 웃으면 금세 풀려요.']},
care:{'검진':['바빠지기 전에 내 검진 날짜부터 적어 두면 마음이 놓이는 달이에요.'],
'편관':['부탁이 한꺼번에 들어오기 쉬워요. 하루 묵혔다 답해도 늦지 않아요.','하루가 짧게 느껴지기 쉬운 달이에요. 새 약속은 반만 받아도 충분해요.'],
'충':['마음이 하루에도 몇 번씩 바뀌기 쉬워요. 큰 결정은 하룻밤 재워 둬도 괜찮아요.','가까운 사이일수록 말이 빨라지기 쉬운 달이에요. 한 번 삼키고 말하면 충분해요.'],
'정관':['책임이 하나 더 얹히기 쉬운 달이에요. 하던 것 하나는 잠시 내려 두어도 괜찮아요.','격식 차릴 자리가 늘기 쉬운 달이에요. 마음 편한 저녁도 하루쯤 잡아 두면 좋겠어요.'],
'부담':['속도를 반쯤 늦춰도 괜찮은 달이에요. 급한 것부터 하나씩이면 충분해요.','남의 속도에 맞추다 지치기 쉬운 달이에요. 하루쯤은 아무 약속도 잡지 않아도 좋아요.']}};
// 19세 미만에게는 인연 대신 친구와 응원 이야기를 한다
const teen={love:{'육합':['{달} 무렵엔 말 한번 안 섞어 본 친구와 뜻밖에 죽이 잘 맞을 수 있어요.','{달}엔 먼저 같이 가자고 하는 친구가 생기기 쉬워요. 그쪽도 며칠은 망설였을 거예요.'],
'역마':['{달} 무렵엔 멀어졌던 친구에게서 먼저 연락이 올 수 있어요. 어제 헤어진 것처럼 말이 이어질 거예요.'],
'도화':['{달}엔 잘한다는 말을 듣기 쉬워요. 인사치레가 아니니 그대로 들어도 돼요.'],
'천희':['{달}엔 생각 못 한 자리에 불려 가기 쉬워요. 가 보면 아는 얼굴이 하나는 있을 거예요.'],
'귀인':['{달}엔 혼자 끙끙대던 걸 먼저 물어봐 주는 친구가 있을 수 있어요. 그때는 괜찮다고만 하지 않아도 돼요.']},
year:['새로 친해지는 친구가 생기기 쉬워요. 먼저 말을 걸어도 좋은 달이에요.','말 안 해도 통하는 친구가 누군지 알게 되기 쉬워요.','모둠이든 동아리든 손발이 맞는 짝이 생기기 쉬워요.']};
// 신년운세에서 접어 두는 아홉 달의 한 줄. 까닭은 today.cjs와 같은 열네 가지
const rest={'육합':['둘이 걸으면 길이 짧게 느껴지는 달이에요.','둘이 하면 반으로 줄어드는 일이 많은 달이에요.'],'충':['계획표에 빈칸을 남겨 두면 마음이 편한 달이에요.','자리를 옮기거나 바꾸자는 이야기가 나오기 쉬워요.'],
'형':['서두르면 두 번 하게 되기 쉬워요. 한 박자 늦어도 괜찮아요.','말이 길어지면 엇갈리기 쉬운 달이에요. 짧게 말해도 다 통해요.'],'같은 글자':['하던 대로 하는 게 가장 빠른 달이에요.','내 방식이 또렷해져요. 고집으로 보여도 조금은 괜찮아요.'],
'반합':['여럿이 모이면 일이 풀리기 쉬운 달이에요.','지난번에 멈춘 일을 다시 꺼내 볼 만해요.'],'도화':['사람들 눈에 잘 띄는 달이에요. 차려입은 보람이 있을 거예요.','칭찬이 유난히 잦은 달이에요.'],
'역마':['가방 쌀 일이 생기기 쉬운 달이에요.','늘 다니던 길이 조금 달라질 수 있어요.'],'귀인':['모르는 것을 물어보면 답이 쉽게 오는 달이에요.','어렵게 꺼낸 부탁이 뜻밖에 쉽게 풀릴 수 있어요.'],
'천희':['축하할 일이 하나쯤 생기기 쉬운 달이에요.','반가운 소식이 사람을 통해 오기 쉬워요.'],'비겁':['친구와 보내는 시간이 부쩍 늘어요.','혼자 하던 일을 나눠 맡아 줄 사람이 보여요.'],
'식상':['솜씨를 보여 줄 자리가 생기기 쉬워요.','먹고 웃고 떠드는 날이 많아요.'],'재성':['드나드는 것이 많은 달이에요. 그때그때 적어 두면 든든해요.','서랍이든 옷장이든 한번 정리하고 나면 개운해요.'],
'관성':['날짜와 약속이 또박또박 돌아오는 달이에요.','맡은 일이 눈에 띄는 달이에요. 어깨에 힘은 조금 빼도 돼요.'],'인성':['배우고 읽기 좋은 달이에요.','쉬어 가도 뒤처지지 않는 달이에요.']};
// 신년운세를 해 중간에 열어 이미 지나간 달이 나올 때는 되묻는다
const done={help:['그달에 말없이 거들어 준 사람이 하나 있지 않았나요?','그달엔 막혔던 일 하나가 스르르 풀리지 않았나요?'],love:['그달에 반가운 연락이나 만남이 있지 않았나요?','그달에 새로 가까워진 사람이 하나 있지 않았나요?'],care:['그달은 유난히 바쁘지 않았나요? 잘 지나왔어요.','그달엔 계획이 한두 번 틀어지지 않았나요? 그래도 잘 넘겼어요.']};
function three(x,y,d=today()){
 const s=seed(x)+y,young=isChild(x,d),mp=E.monthPillars(y);
 return highlights(x,y).map(o=>{
   const {role,month,i,m,kind}=o;
   const end=(mp[i+1]||E.monthPillars(y+1)[0]).start;
   const gone=key(end)<=serial(d);
   const list=gone?done[role]:role==='love'&&young?teen.year:year[role][kind];
   const label=(month===1?'이듬해 ':'')+month+'월';
   return {...o,k:young&&role==='love'?'마음이 통하는 달':titles[role],gone,label,from:(+m.start.slice(8,10))+'일',ganji:A.STEM_H[m.stem]+A.BR_H[m.branch],t:list[s%list.length]};
 });
}
// 연·월 경계에 걸친 미상 시각은 불확실한 기둥을 쓰지 않는다.
function otherMonths(x,y,d=today()){
 const big=new Set(highlights(x,y).map(o=>o.i)),p=x.engine.pillars,ds=p.day.stem,db=p.day.branch,no=shaky(x);
 const used=new Set(),all=E.monthPillars(y);
 return all.map((m,i)=>({m,i})).filter(o=>!big.has(o.i)).map(({m,i})=>{
   const b=m.branch,why=[],r=rel(b,db),peers=no.year?[db]:[db,p.year.branch];
   if(rest[r])why.push(r);
   if(peers.some(v=>DOHWA[v%4]===b))why.push('도화');
   if(peers.some(v=>YEOKMA[v%4]===b))why.push('역마');
   if(NOBLE[ds].includes(b))why.push('귀인');
   if(!no.month&&CHEONHUI(p.month.branch)===b)why.push('천희');
   const base=['비겁','식상','재성','관성','인성'][(A.STEM_EL[m.stem]-A.STEM_EL[ds]+5)%5];
   const terms=[...why,base].flatMap(k=>[0,1].map(n=>rest[k][(n+y+ds)%2]));
   // 같은 십성 묶음이 입춘부터 네 번까지 나타날 수 있다.
   const spare={
    비겁:['같이 갈 사람을 먼저 고르면 행선지는 금방 정해져요.','혼자 내던 속도를 잠시 옆 사람에게 맞춰 보세요.'],
    식상:['말로만 하던 것을 손으로 만들어 보기 좋은 달이에요.','버릇처럼 하던 일이 누군가에겐 신기한 재주예요.'],
    재성:['돌려받을 물건과 돌려줄 물건을 챙겨 봐요.','사소해 보여 자꾸 놓친 약속을 수첩에 적어 둬요.'],
    관성:['남의 부탁에 답하기 전, 내 일정을 먼저 펴 봐요.','맡은 일이 많을 땐 끝날 때부터 정해 둬요.'],
    인성:['오래 묵힌 질문을 꺼내면 좋은 스승이 보일 수 있어요.','익숙한 책 한 권에서 새로운 말이 보일 수 있어요.']
   };
   const t=terms.concat(spare[base]).find(t=>!used.has(t));
   used.add(t);
   const end=(all[i+1]||E.monthPillars(y+1)[0]).start;
   return {i,label:(i===11?'이듬해 ':'')+(+m.start.slice(5,7))+'월',from:(+m.start.slice(8,10))+'일',ganji:A.STEM_H[m.stem]+A.BR_H[b],t,gone:key(end)<=serial(d)};
 });
}
// 오늘의 편지는 공유용 일주 요약만 읽는다. 과거 입력·접속 이력을 저장하지 않는다.
const dailyLines={
'육합':['오늘은 먼저 연락하면 답이 금방 오기 쉬워요. 용건은 없어도 돼요.','점심 같이 먹자는 말을 누가 먼저 꺼낼지 몰라요. 못 이기는 척 가 보셔도 좋아요.','오늘 말이 유난히 잘 통하는 사람이 하나 있을 거예요. 누군지는 저녁쯤 알게 되고요.'],
'충':['오늘은 약속 시간이 한 번 바뀌기 쉬워요. 나가기 전에 문자 한 통이면 넉넉해요.','급히 보낸 답장이 오해를 사기 쉬운 날이에요. 보내기 전에 한 번만 더 읽어 보세요.','말이 엇갈려도 오래가지는 않아요. 오늘은 먼저 웃는 쪽이 편해요.'],
'형':['농담이 농담으로 안 들리기 쉬운 날이에요. 장난은 내일로 미뤄도 늦지 않아요.','오늘 서운한 말이 오간다면 반쯤은 피곤해서 나온 말일 거예요.','긴 이야기는 글자보다 얼굴 보고 하는 편이 나은 날이에요.'],
'같은 글자':['나와 꼭 닮은 고민을 하는 사람을 만나기 쉬워요. 들어 주기만 해도 반은 풀려요.','혼자가 편한 날이에요. 밀린 답장은 저녁에 몰아서 해도 괜찮아요.','거울 같은 사람을 만나기 쉬워요. 마음에 드는 점도 걸리는 점도 내 모습일 거예요.'],
'반합':['여럿이 있는 자리에서 내 편이 하나 생기기 쉬운 날이에요.','부탁을 꺼내기 좋은 날이에요. 생각보다 선선히 그러자고 할 거예요.','지난번에 하다 만 이야기가 오늘은 자연스럽게 이어질 수 있어요.'],
'도화':['별 뜻 없이 한 말에 유난히 크게 웃는 사람이 있을 수 있어요. 눈치채셨어도 모르는 척해 주세요.','얼굴 좋아 보인다는 말을 듣기 쉬운 날이에요. 그대로 믿으셔도 돼요.','한 번 더 돌아보는 사람이 있을지 몰라요. 오늘은 고개를 들고 걸으면 좋겠어요.'],
'역마':['길에서 아는 얼굴과 마주치기 쉬운 날이에요. 이름이 생각나면 먼저 부르셔도 돼요.','오래 조용하던 대화방이 오늘 한 번 울릴 수 있어요.','멀리 있는 사람의 소식이 들려오기 쉬워요. 짧게 답해도 이야기가 길어질 거예요.'],
'귀인':['막히면 옆 사람에게 물어보세요. 오늘은 뜻밖의 사람이 답을 알고 있어요.','오늘 도와주는 사람은 말수가 적은 쪽일 거예요.','말하기도 전에 알아채는 사람이 있을 수 있어요. 고맙다는 말은 오늘 안에 하면 좋아요.'],
'천희':['반가운 연락 하나가 저녁 무렵에 들어오기 쉬워요.','오늘 초대를 받으면 “생각해 볼게”보다 “갈게”가 잘 어울려요.','좋은 소식이 남의 입을 거쳐 올지 몰라요. 귀를 조금 열어 두세요.'],
'비겁':['친구가 보낸 별것 아닌 메시지에 오늘 한 번은 웃을 거예요.','똑같은 말도 오늘은 또래가 해 주면 더 잘 들려요.','오늘은 “나도”라는 말이 제일 힘이 돼요.'],
'식상':['말이 술술 나오는 날이에요. 미뤄 둔 고맙다는 말을 꺼내기 좋아요.','오늘 던진 농담은 제법 먹힐 거예요. 하나쯤은 아껴 두셔도 좋고요.','맛있는 걸 먹다가 생각나는 사람이 있으면 오늘이 연락할 날이에요.'],
'재성':['밥값을 서로 내겠다고 하기 쉬운 날이에요. 한 번은 져 주셔도 돼요.','누구를 소개받거나 소개해 줄 일이 생기기 쉬워요.','작은 선물이 오가기 쉬운 날이에요. 따뜻한 음료 한 잔이어도 그래요.'],
'관성':['윗사람의 한마디가 오래 남기 쉬운 날이에요. 칭찬이면 그대로 들으셔도 돼요.','오늘은 먼저 인사한 쪽이 하루를 편하게 보내요.','약속에 먼저 도착하기 쉬운 날이에요. 기다리는 동안 안부 하나 보내기 좋아요.'],
'인성':['먼저 안부를 물어 오는 사람이 있을 수 있어요. 답은 짧아도 반가워할 거예요.','어른의 이야기 속에 쓸 만한 말이 하나 숨어 있는 날이에요.','밥은 먹었냐는 말이 오늘은 조금 다르게 들릴 거예요.']};
function dailyLine(p,instant){
 if(!Number.isInteger(p.branch))return '';
 const day=E.dayInfo(...today(instant));if(!day)return '';
 // 60갑자를 한 바퀴 그릴 때 앞뒤 여섯 날을 모두 비운다. 접속한 날짜가 바뀌어도 같은 날엔 같은 글이다.
 const ds=p.stem,db=p.branch,cycle=[];
 let at=0;
 for(let i=0;i<60;i++){
  const b=i%12,s=i%10,r=rel(b,db),why=[];
  if(s===day.stem&&b===day.branch)at=i;
  if(dailyLines[r])why.push(r);
  if(DOHWA[db%4]===b)why.push('도화');
  if(YEOKMA[db%4]===b)why.push('역마');
  if(NOBLE[ds].includes(b))why.push('귀인');
  const base=['비겁','식상','재성','관성','인성'][(A.STEM_EL[s]-A.STEM_EL[ds]+5)%5];
  if(Number.isInteger(p.birthMonth)&&CHEONHUI(p.birthMonth)===b)why.push('천희');
  const variants=[...why,base].flatMap(k=>[0,1,2].map(n=>dailyLines[k][(i+ds+db+p.first+n)%3]));
  const used=cycle.slice(-6).concat(cycle.slice(0,Math.max(0,i-53)));
  cycle.push(variants.find(v=>!used.includes(v))||variants[0]);
 }
 return cycle[at];
}
root.HS_SEASONS=Object.freeze({today,defaultYear,age,seed,shaky,rel,god,pickPast,yearSignals,calendar,highlights,future,monthName,three,otherMonths,dailyLine,teen,love,care});
})(globalThis);
