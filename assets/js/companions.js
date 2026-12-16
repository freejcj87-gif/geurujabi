// 말맛과 답장은 풀이 위에 얹는다. 점수·관계·인물 순서를 바꾸지 않는다.
(function(root){
'use strict';
const B=root.HS_BOND,D=root.HS_TOGETHER;
const flavors=['순한맛','매운맛','아주 매운맛'];
const habits=[
 ['먼저 나서서 길을 열어요.','확답이 오기 전에 벌써 출발 날짜를 골랐네요.','같이 가자면서 지도에는 벌써 혼자 도착해 있어요.','함께 고를 한 가지를 남겨 두세요.'],
 ['작은 표정의 차이를 알아봐요.','“아무거나”라고 해 놓고 표정으로 세 번 거절했어요.','상대방은 지금 메뉴를 고르는 걸까요, 숨은 정답을 찾는 걸까요?','좋아하는 한 가지부터 소리 내어 말해 보세요.'],
 ['들뜬 마음이 주변에도 번져요.','깜짝 소식의 유통기한이 3초예요.','아직 둘이 상의 중인데 단톡방에 벌써 예고편이 올라갔어요.','어디까지 알려도 될지 먼저 물어보세요.'],
 ['남의 기분을 세세하게 살펴요.','“괜찮아”가 이번 주에만 벌써 다섯 번째네요.','혼자 참기 대회에 출전했는데 상대방은 대회가 열린 줄도 몰라요.','조금 서운할 때 한 문장만 먼저 꺼내 보세요.'],
 ['변함없는 마음으로 곁을 지켜요.','마지막에 가 봤던 곳이 어느새 평생 단골집이 됐네요.','새로운 데 가 보자고 했더니 늘 가던 가게의 새 지점을 찾았어요.','이번에는 목적지를 한 번 맡겨 보세요.'],
 ['작은 일까지 차곡차곡 챙겨요.','고맙다는 말 한 번이면 될 일에 체크리스트가 생겼어요.','깔끔하게 쉬겠다며 휴식 계획표까지 짰어요. 쉬는 시간은 있나요?','한 가지는 엉성한 채로 두고 같이 웃어 보세요.'],
 ['복잡한 일도 풀어서 설명해요.','속상하다는 말이 끝나기도 전에 대책이 세 개 나왔어요.','대화 중이라고 생각했겠지만 맞은편은 지금 회의에 참석한 기분이에요.','“들어줄까, 같이 방법을 찾을까?”를 먼저 물어보세요.'],
 ['아주 작은 차이까지 구별해요.','고맙다는 인사보다 오탈자 하나가 먼저 보였죠?','마음을 담아 쓴 편지를 보냈는데 돌아온 건 빨간 펜 첨삭본이에요.','좋았던 문장을 먼저 짚어 주세요.'],
 ['막힐 때 다른 길을 찾아내요.','어디든 좋다고 했더니 후보지가 열두 곳이 됐어요.','선택지를 너무 많이 띄워서 배가 아직도 선착장에 있어요.','시간을 정하고 선택지를 두 개만 남겨요.'],
 ['상대가 천천히 말해도 기다려 줘요.','머릿속에서 긴 답장을 쓰고 실제로는 “응”만 보냈네요.','속으로는 장편소설을 썼는데 상대방은 아직도 첫 줄을 기다려요.','생각 중이라는 짧은 신호부터 건네 보세요.']
];
const scene=[
 ['약속을 잡는 날','오늘은 데이트 장소보다 언제 다시 볼지 정하는 일이 먼저예요.','“알아서 해”는 데이트 계획에 쓸 수 있는 주소가 아니에요.','둘 다 분위기를 잡다가 예약 시간만 놓치겠어요.'],
 ['집안일을 나누는 날','깨끗하다고 느끼는 기준을 함께 정해 보세요.','“내가 도와줄게”라고 했더니 집주인이 누구냐는 질문이 돌아왔어요.','설거지는 끝났는데 싱크대 배수구에 다음 싸움이 남았네요.'],
 ['같이 떠나는 날','여행 첫날에 꼭 하고 싶은 일을 한 가지씩 나눠 보세요.','둘 다 맛집을 저장했는데 정작 휴무일은 아무도 안 봤어요.','여행 일정표에 빈칸 하나가 없어 귀국 후 휴가가 따로 필요하겠어요.'],
 ['일을 나누는 날','끝났다고 말할 수 있는 기준을 함께 정해요.','좋은 아이디어는 셋인데 담당자 칸은 여전히 공란이네요.','회의에서 정한 건 다음 회의 날짜 하나. 오늘도 달력만 바빴어요.']
];
const at=r=>B.modes.indexOf(r.mode);
function punch(a,b,level,r){
 const h=habits[a.stem];
 if(!r)return {title:'호선생의 한마디',line:h[level],fix:h[3]};
 const m=scene[at(r)],weak=r.cards[r.low];
 const pinch=[
   ['고맙다는 말도 마음속에만 두면 상대가 알아듣기 힘들어요.','둘 다 독심술 시험을 준비 중인가 봐요. 정답은 입 밖으로 말해 주세요.'],
   ['서로 대답할 준비를 하느라 질문이 끝난 줄도 몰랐죠?','두 분 다 말할 차례는 예약했는데 듣는 사람은 어디 갔나요?'],
   ['“이 정도는 괜찮겠지”가 각자 얼마인지 맞춰 볼까요?','둘이 쓴 돈인데 계산할 때만 기억이 각자 집으로 가네요.'],
   ['둘 다 편한 시간이라더니 한쪽은 아침, 한쪽은 밤인가 봐요.','같은 휴일에 한 사람은 알람을 여섯 개, 한 사람은 방해 금지를 켰네요.'],
   ['둘 다 시작은 신나는데 마무리 차례가 비어 있네요.','“우리 같이 하자”에서 ‘우리’ 씨는 오늘도 출근하지 않았어요.']
 ];
 const strong=weak.score>=80;
 const intro=strong?'다섯 분야 모두 80점을 넘나들어요. 방심하기 쉬운 건 이 대목이에요.':m[level+1];
 return {title:m[0]+' · '+weak.name+' 편',line:level===0?m[1]:intro+' '+pinch[r.low][level-1],fix:weak.advice};
}
function flavor(a,b,level,mode){
 const r=b?B.match(a,b,mode):null;
 const item=punch(a,b,level,r);
 return `<div class="taste"><div class="tasteTop"><b>호선생의 말맛</b><span>${item.title}</span></div>
 <div class="tasteTabs" role="group" aria-label="풀이 말투">${flavors.map((n,i)=>`<button type="button" data-heat="${i}" aria-pressed="${i===level}">${n}</button>`).join('')}</div>
 <div aria-live="polite"><p>${item.line}</p><small>${item.fix}</small></div></div>`;
}
const responses=['','맞아, 인정!','다시 한번 따져보자','내가 너에게 주는 복'];
function reply(r,which,who){
 const me=who?r.q:r.p,other=who?r.p:r.q,c=r.cards;
 const gift=c.filter(x=>x.driver===who).sort((a,b)=>b.score-a.score)[0]||c[r.high];
 const text=['',`${c[r.high].name}에서 우리 꽤 잘 맞는대. 네가 그때 해 준 일이 생각났어. 너도 그런 순간이 있었어?`,
 `${c[r.low].name}${root.TJ_CONTENT.josa(c[r.low].name,'은는')} 우리 생각이 좀 다를 수도 있대. ${['서운할 때 뭘 먼저 해 주면 좋겠어?','같이 쉴 때 가장 편한 시간은 언제야?','다음에 만나면 뭘 같이 해 볼까?','의견이 갈릴 때 어떤 기준으로 정할까?'][at(r)]} 이번엔 내가 먼저 들을게.`,
 `나한테 이런 복이 있대. “${who?gift.giveB:gift.giveA}.” 이번엔 내가 한 번 보여 줄게.`][which];
 return {title:me.alias+'의 답장 · '+responses[which],text};
}
function envelope(token,heat,which=0,who=0){
 return !which&&!heat?token:'q1.'+heat+which+who+'.'+token;
}
function readEnvelope(token,topic){
 if(typeof token!=='string')return null;
 const m=/^q1\.([012])([0-3])([01])\.(r1\..+)$/.exec(token);
 const data=B.unpack(m?m[4]:token,topic);
 if(!data)return null;
 const heat=m?+m[1]:0,which=m?+m[2]:0,who=m?+m[3]:0;
 if(!which&&who||envelope(B.pack(data.a,data.b,data.mode,topic),heat,which,who)!==token)return null;
 return {...data,heat,which,who};
}
const names=['노을','구름','보름','단풍','바다','여울','하늘','샛별','산들','새벽','윤슬','도담','자두','버들','솔잎','초롱','동백','해솔','가을','은하'];
function random(bytes=8){
 return Array.from(root.crypto.getRandomValues(new Uint8Array(bytes)),n=>n.toString(16).padStart(2,'0')).join('');
}
function member(profile,nick,id=random()){
 return {profile:{...profile,kind:0,mode:0,ask:false},nick,id};
}
// 단톡방 링크에는 선택한 별칭 번호와 제한된 사주 요약만 넣는다. 사용자 입력 문자열은 렌더링하지 않는다.
const unit=(p,t)=>p.id+p.nick.toString(36)+D.encode(p.profile,t);
function pack(list,t){return 'g1.'+list.map(x=>unit(x,t)).join('.')}
function unpack(s,t){
 if(typeof s!=='string'||s.length>302||!/^g1(?:\.[0-9a-f]{16}[0-9a-j]v2[A-Z2-9]{10}){1,10}$/.test(s))return null;
 const list=[],seen=new Set();
 for(const chunk of s.split('.').slice(1)){
   const id=chunk.slice(0,16),nick=parseInt(chunk[16],36),p=D.decode(chunk.slice(17),t);
   if(!p||seen.has(id)||p.kind||p.mode||p.ask||nick>=names.length)return null;
   seen.add(id);list.push(member(p,nick,id));
 }
 return pack(list,t)===s?list:null;
}
function merge(list,other,t){
 if(!other||!list.length||unit(list[0],t)!==unit(other[0],t))throw Error('같은 모임에서 나온 참여 링크를 넣어 주세요.');
 const result=list.slice();
 for(const p of other){
  const old=list.find(q=>p.id===q.id);
  if(old&&unit(p,t)!==unit(old,t))throw Error('멤버 정보가 달라요. 최신 초대 링크를 확인해 주세요.');
  if(!old)result.push(p);
 }
 if(result.length>10)throw Error('한 모임에는 열 명까지만 함께할 수 있어요.');
 if(result.length===list.length)throw Error('이미 참여한 멤버예요.');
 return result;
}
function labels(list){
 const counts=new Map();
 return list.map(p=>{
   const n=names[p.nick],i=1+(counts.get(n)||0);
   counts.set(n,i);return n+(i>1?' '+i:'');
 });
}
function group(list){
 if(list.length<3||list.length>10)throw Error('세 명부터 열 명까지 볼 수 있어요.');
 const people=list.map((p,i)=>({name:labels(list)[i],role:B.match(p.profile,p.profile,2).p.alias.replace(/^햇살 /,''),net:0,lead:0,cash:0,skills:[0,0,0,0,0]}));
 const pairs=[];
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const f=B.match(list[i].profile,list[j].profile,2),work=B.match(list[i].profile,list[j].profile,3);
  const [love,talk,money,life,job]=f.cards.map(c=>c.score);
  pairs.push({i,j,f,work,trip:Math.round((talk+life*2+money)/4),good:Math.round((love*2+talk+job)/4)});
  for(const [k,index] of [[i,0],[j,1]]){
    const u=people[k];
    u.net+=f.score;
    f.cards.forEach((c,a)=>{u.skills[a]+=c.score+(c.driver===index?12:c.driver===2?6:0)});
  }
 }
 for(const p of people){
   p.cash=p.skills[2];p.lead=p.skills[1]+p.skills[4];p.best=p.skills.indexOf(Math.max(...p.skills));
   p.mean=Math.round(p.net/(people.length-1));
 }
 const max=(arr,k)=>arr.reduce((a,b)=>b[k]>a[k]?b:a);
 return {people,pairs,leader:max(people,'lead'),cashier:max(people,'cash'),star:max(people,'net'),
  kind:max(pairs,'good'),travel:pairs.reduce((a,b)=>b.trip<a.trip?b:a),
  business:pairs.reduce((a,b)=>b.work.score>a.work.score?b:a)};
}
function single(token,t){
 const match=/^s1\.([12])\.(v2[A-Z2-9]{10})$/.exec(token);
 if(!match)return null;
 const profile=D.decode(match[2],t);
 return profile&&!profile.ask?{profile,heat:+match[1]}:null;
}
function special(s,t){
 if(s.startsWith('q1.')){
   const data=readEnvelope(s,t);if(!data)return null;
   const r=B.match(data.a,data.b,data.mode);
   const card=data.which?reply(r,data.which,data.who):null;
   return {path:'bond',title:(card?.title||r.p.alias+' ♥ '+r.q.alias)+' · '+r.mode.name+' 궁합 · '+flavors[data.heat],description:card?.text||r.story.title+' · '+r.mode.name+' 궁합을 함께 읽어 보세요.',button:card?'답장과 궁합 보기':'우리 궁합 보기',image:'bond.jpg'};
 }
 const online=/^live1\.[a-f0-9]{32}$/.test(s);
 const list=online?null:unpack(s,t);
 if(!online&&!list)return null;
 return {path:'group',title:'우리 단톡방 궁합 · '+(online?'함께 참여하기':list.length+'명 모였어요'),description:'우리 모임의 리더, 여행 짝꿍, 서로에게 귀인이 되는 조합을 만나 보세요.',button:'단톡방 궁합 열기',image:'circle.jpg'};
}
root.HS_SOCIAL=Object.freeze({single,names,labels,member,pack,unpack,merge,group,flavors,flavor,envelope,readEnvelope,responses,reply,special,random});
})(typeof window!=='undefined'?window:globalThis);
