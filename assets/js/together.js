// 공유 가능한 풀이와 두 사람의 궁합. 입력 원본이나 사주 네 기둥을 직렬화하지 않는다.
(function(root){
'use strict';
const A=root.TJ_ANALYSIS,C=root.TJ_CONTENT,G=root.GR_CONTENT;
// 이미 보낸 링크의 뜻이 바뀌지 않도록 순서를 고정한다. 0은 기본 풀이, 10은 집터편.
const types=['nagne','bobu','ssireum','jangin','gotgan','gaekju','pasu','seosaeng','jeoul'];
const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function profile(rd,topic,example=false){
 const most=Math.max(...rd.forces);
 const top=rd.forces.reduce((mask,x,i)=>x===most?mask|(1<<i):mask,0);
 const kind=topic==='stock'?types.indexOf(rd.stock.type.key)+1:topic==='home'?10:0;
 const pillars=rd.engine.pillars,branch=pillars.day.branch;
 // 삼합의 나머지 두 지지가 내 명식에 있는지만 표시한다. 기둥의 위치나 다른 지지는 담지 않는다.
 const peers=[pillars.year,pillars.month,pillars.hour].filter(Boolean).map(o=>o.branch);
 const mates=Number(peers.includes((branch+4)%12))+2*Number(peers.includes((branch+8)%12));
 return {stem:rd.dayStem,top,first:rd.decision.primaryEl,second:rd.decision.secondaryEl,kind,known:rd.hourKnown,example,branch,mates};
}
// v1은 일간, 큰 오행, 필요한 오행 둘, 주제와 표시용 표지. v2는 일지, 삼합 후보와 관계 선택을 추가한다.
// 마지막 두 글자는 잘못 복사된 링크를 거르는 검사값이다. 공유 링크는 누구나 읽을 수 있다.
function encode(p,topic){
 const values=[p.stem,p.top,p.first,p.second,p.kind,Number(p.known)+2*Number(p.example)];
 const v2=Number.isInteger(p.branch);
 if(v2)values.push(p.branch,p.mates+4*(p.mode||0)+(p.ask?16:0));
 const sum=values.reduce((v,n)=>(v*37+n)%1021,topic==='stock'?17:31);
 return (v2?'v2':'v1')+[...values,sum>>5,sum&31].map(n=>letters[n]).join('');
}
function decode(code,topic){
 if(!['stock','home'].includes(topic)||typeof code!=='string'||!/^v(?:1[A-Z2-9]{8}|2[A-Z2-9]{10})$/.test(code))return null;
 const values=Array.from(code.slice(2),c=>letters.indexOf(c));
 if(values.some(n=>n<0))return null;
 const [stem,top,first,second,kind,flags]=values;
 if(stem>9||top===0||first>4||second>4||first===second||flags>3)return null;
 if(kind!==0&&(topic==='home'?kind!==10:kind>types.length))return null;
 const p={stem,top,first,second,kind,known:!!(flags&1),example:!!(flags&2)};
 if(code.startsWith('v2')){
   const [branch,bits]=values.slice(6);
   if(branch>=12||stem%2!==branch%2||(bits>=16&&kind!==0))return null;
   p.branch=branch;p.mates=bits%4;
   if(bits&12)p.mode=(bits&12)>>2;
   if(bits&16)p.ask=true;
 }
 return encode(p,topic)===code?p:null;
}
function describe(p,topic){
 const dm=C.DAY_MASTER[p.stem],element=A.STEM_EL[p.stem];
 const top=A.EL_K.map((_,i)=>i).filter(i=>p.top&(1<<i));
 const kind=p.kind===10?C.ELEMENT[p.first]:G.TYPES[types[p.kind-1]];
 const key=p.kind>0&&p.kind<10?types[p.kind-1]:null;
 const text=topic==='home'?dm.text:G.DAY_TEXT[p.stem];
 return {
   name:dm.name.split('(')[0],hanja:A.STEM_H[p.stem]+A.EL_H[element],element,image:dm.image,
   top:top.map(C.el).join(' · '),need:[p.first,p.second].map(C.el).join(' · '),
   text:text.split('. ').slice(0,2).join('. ').replace(/\.?$/,'.'),
   key,title:key?kind.name:p.kind===10?kind.keyword:'',line:key?kind.line:p.kind===10?kind.place:'',
   detail:key?kind.strong:p.kind===10?'집의 향은 '+kind.facing+'입니다.':''
 };
}
// 일간 오행의 15가지 조합. 두 사람이 역할을 바꾸어도 같은 장면과 질문을 받는다.
const stories={
 '00':['나란히 자라는 두 나무','새로운 일을 시작할 때 서로의 의욕에 힘을 보태요. 한 사람이 방향을 정하기 전에 각자 해 보고 싶은 일을 하나씩 꺼내 보세요.','요즘 배우고 싶은 걸 둘이 같이 해 볼까요?'],
 '01':['나무가 밝히는 불빛','한 사람이 준비한 아이디어에 다른 사람이 활기를 더해요. 준비하는 수고와 앞에 나서는 수고를 번갈아 맡아 보세요.','다음 약속은 한 명이 장소를, 한 명이 할 일을 골라 볼까요?'],
 '02':['뿌리와 흙의 만남','변화를 바라는 마음과 편안한 일상을 지키려는 마음이 만나요. 익숙한 시간에 낯선 장소를 찾아가면 둘의 취향을 다 살릴 수 있어요.','늘 가는 동네에서 처음 가 볼 곳이 있나요?'],
 '03':['가지를 다듬는 손길','가능성을 넓히는 쪽과 기준을 세우는 쪽이 만나요. 아이디어를 꺼낼 때는 어떤 점이 좋은지 먼저 짚고, 고르는 일은 조금 뒤로 미뤄 보세요.','새로운 생각을 들려줄 때 어떤 반응이 가장 반가워요?'],
 '04':['비를 맞은 숲','가만히 이야기를 들어 주면 머릿속에만 있던 생각이 구체적인 계획으로 자라요. 조언이 필요한지, 더 들어 주면 좋을지 먼저 물어보세요.','요즘 마음속에 키우고 있는 계획이 있나요?'],
 '11':['불빛이 두 배가 되는 밤','즐거운 일을 발견하면 금세 함께 몰입해요. 둘 다 할 말이 많을 때는 상대가 마저 말할 때까지 한 호흡만 기다려 보세요.','시간 가는 줄 모르고 같이 했던 일은 뭐예요?'],
 '12':['온기를 간직한 흙','한 사람이 열어 놓은 자리를 다른 사람이 꾸준히 이어 가요. 즐거웠던 하루를 둘만의 작은 습관으로 만들어 보세요.','우리 둘이 매달 한 번씩 하고 싶은 일이 있나요?'],
 '13':['불에서 모양을 찾는 쇠','바로 해 보고 싶은 마음과 꼼꼼히 따져 보려는 마음 사이에서 좋은 선택이 나와요. 일단 작게 해 보고 함께 돌아볼 날을 잡아 보세요.','부담 없이 하루만 시도해 볼 일은 뭐예요?'],
 '14':['물 위에 비친 불빛','감정을 바로 표현하는 방식과 조용히 생각을 정리하는 방식이 만나요. 답을 기다릴 때는 다시 이야기할 시간을 정해 두면 한결 편해요.','생각할 시간이 필요할 때 어떤 말을 들으면 편안해요?'],
 '22':['함께 다지는 마당','익숙한 약속을 지켜 가며 신뢰를 쌓아요. 가끔은 한 사람이 작은 변화를 제안해서 익숙한 하루에 새 재미를 더해 보세요.','오래 지키고 싶은 우리만의 습관은 뭐예요?'],
 '23':['흙 속에서 찾은 원석','차분히 이야기를 쌓다 보면 둘이 중요하게 여기는 기준이 선명해져요. 선택지가 많을 때 각자 꼭 지키고 싶은 한 가지부터 말해 보세요.','여행을 준비할 때 가장 먼저 정하고 싶은 건 뭐예요?'],
 '24':['물길을 만드는 둑','계획을 세워 두면 안심하는 마음과 그날의 흐름에 맞추려는 마음이 만나요. 꼭 필요한 약속 하나만 정하고 나머지는 비워 두세요.','하루를 자유롭게 쓴다면 무엇만 미리 정할까요?'],
 '33':['서로를 비추는 두 거울','취향과 기준이 뚜렷해 결정이 빠를 때가 많아요. 의견이 다를 때는 각자 중요하게 생각한 이유를 먼저 들어 보세요.','서로 달라서 오히려 재미있는 취향이 있나요?'],
 '34':['바위틈에서 솟는 샘','한 사람이 선명하게 던진 질문에서 다른 사람의 깊은 이야기가 시작돼요. 결론을 내기 전에 그 말에 담긴 마음을 한번 더 물어보세요.','어떤 질문을 받으면 마음을 편하게 열 수 있어요?'],
 '44':['한데 흐르는 두 물줄기','말하지 않은 마음까지 헤아리려는 두 사람이에요. 서로 눈치를 보느라 미루던 일은 한 사람이 먼저 작은 제안을 꺼내 보세요.','내가 말하기 전에 알아줘서 고마웠던 순간이 있나요?']
};
function compare(friend,me){
 const a=A.STEM_EL[friend.stem],b=A.STEM_EL[me.stem];
 const [title,body,question]=stories[''+Math.min(a,b)+Math.max(a,b)];
 const distance=(b-a+5)%5;
 const relation=a===b?'같은 오행':(distance===1||distance===4)?'상생':'상극';
 const rule=a===b?'같은 기운이라 익숙한 구석을 찾기 쉬워요.':relation==='상생'?'한 기운이 다른 기운을 북돋는 관계예요.':'상극은 한쪽이 다른 쪽의 속도를 조절하는 관계를 뜻해요. 두 사람이 잘 지낼 수 있는지는 이 말만으로 정해지지 않아요.';
 const hap=Math.abs(friend.stem-me.stem)===5;
 const pair=hap?'두 일간은 천간합도 이뤄요. 서로 다른 방식이 맞물리는 조합으로 풀이해요.':'';
 return {title,body,question,relation,rule,pair};
}
root.HS_TOGETHER=Object.freeze({profile,encode,decode,describe,compare});
})(typeof window!=='undefined'?window:globalThis);
