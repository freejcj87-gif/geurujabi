// 인연잡이. 기존 명식과 오행을 받아 두 역할, 다섯 기준, 관계별 이야기를 만든다.
// 모든 수치는 서비스의 오락용 해석 규칙이며 통계나 예측 확률이 아니다.
(function(root){
'use strict';
const A=root.TJ_ANALYSIS,D=root.HS_TOGETHER,C=root.TJ_CONTENT;
const {isStemHap,godOf}=root.GR_STOCK._internals;
// 일간을 이야기 속 직업에 대응시킨다. 서로의 일간이 같아도 두 사람을 구별한다.
const roles=[
 ['숲지기','멀리 내다보고 먼저 길을 내요','함께 자랄 목표를 찾아요','몇 번 더 쓸지 길게 내다봐요'],
 ['꽃장수','상대의 표정을 읽고 한발 비켜설 줄 알아요','사소한 취향을 기억해요','비슷한 쓰임의 물건을 찾아내요'],
 ['해맞이꾼','좋은 소식을 누구보다 먼저 알리는 사람이에요','마음을 망설임 없이 표현해요','함께 누릴 경험에 가치를 둬요'],
 ['등불지기','한 사람의 이야기에 오래 불을 밝혀요','기운 없는 날을 먼저 눈치채요','조금씩 새는 돈을 발견해요'],
 ['산장지기','돌아올 자리를 한결같이 지켜요','약속한 시간에 늘 그 자리에 있어요','큰 비용이 드는 날을 미리 짚어요'],
 ['씨앗농부','작은 일이 쌓여 결실이 될 때까지 돌봐요','자주 챙기는 일로 마음을 전해요','작은 기록을 꾸준히 모아요'],
 ['대장장이','복잡한 문제에서 할 일을 또렷하게 골라내요','곤란한 일을 함께 해결해요','꼭 필요한 것부터 가려내요'],
 ['세공사','아주 작은 차이가 만드는 아름다움을 알아봐요','말 한마디를 세심하게 골라요','값과 쓰임이 비슷할 때 차이를 짚어요'],
 ['뱃사공','막힌 길에서도 새로운 물길을 찾아요','마음을 풀 만한 장소를 찾아내요','다른 방법이 없는지 넓게 살펴요'],
 ['우물지기','남들이 지나친 마음까지 가만히 길어 올려요','꺼내기 힘든 이야기를 기다려 줘요','결정 전 놓친 조건을 한 번 더 물어요']
];
// 일간 두 개의 조합마다 다른 장면. 먼저 입력한 순서와 무관하게 같은 만남을 보여 준다.
const meetings=[
 ['나란히 심은 두 나무 사이에 한 사람이 지나갈 만큼의 길을 남겨 두었어요.',
  '숲지기가 그늘을 내어 준 자리에 꽃장수가 작은 꽃시장을 열어요.',
  '숲지기가 새벽길을 열면 해맞이꾼이 나뭇잎 사이로 첫 햇살을 찾아내요.',
  '숲지기가 낮에 낸 길을 등불지기가 밤에도 걸을 수 있게 밝혀요.',
  '숲지기가 멀리까지 다녀올 수 있는 건 돌아갈 산장에 늘 불이 켜져 있기 때문이에요.',
  '숲지기가 바람을 막아 준 덕에 씨앗농부의 작은 싹이 봄을 넘겨요.',
  '대장장이가 벼린 도끼를 들고 숲지기는 어느 가지를 남길지 골라요.',
  '숲지기가 주워 온 작은 나무 조각을 세공사가 손에 꼭 맞는 반지로 깎아요.',
  '숲지기는 물가까지 길을 내고 뱃사공은 그 길을 강 건너로 이어요.',
  '우물지기가 건넨 물 한 동이가 여름을 견딘 숲의 첫 단풍으로 돌아와요.'],
 ['서로 몰래 준비한 꽃다발을 바꾸는 날, 한 송이도 겹치지 않았어요.',
  '해맞이꾼이 가장 먼저 햇살이 닿는 자리를 꽃장수의 좌판으로 비워 두었어요.',
  '등불지기가 밤거리를 밝히면 늦게 돌아가는 사람도 꽃장수의 꽃을 사 갈 수 있어요.',
  '산장지기는 빈 화병을 남겨 두고 꽃장수는 계절이 바뀔 때마다 찾아와요.',
  '씨앗농부가 기다린 사계절을 꽃장수가 한 다발에 묶어 건네요.',
  '대장장이가 꽃이 시들지 않는 쇠꽃을 만들자 꽃장수가 거기에 향기를 입혀요.',
  '꽃장수가 고른 꽃 한 송이를 세공사가 오래 간직할 수 있는 브로치로 옮겨요.',
  '뱃사공의 마지막 배에는 늘 강 건너 마을로 가는 꽃장수의 꽃바구니가 실려요.',
  '더운 날 우물지기가 내어 준 물 한 바가지에 꽃장수가 꽃잎 하나를 띄워 돌려줘요.'],
 ['동쪽을 바라보던 두 사람이 서로의 얼굴에 먼저 비친 아침을 발견해요.',
  '등불지기가 밤새 지킨 불빛을 해맞이꾼이 아침 햇살로 이어받아요.',
  '해맞이꾼이 동틀 무렵 돌아오면 산장지기는 그때 맞춰 따뜻한 차를 내려요.',
  '해맞이꾼이 첫 볕을 알리면 씨앗농부가 어린 모종을 볕 좋은 곳으로 옮겨요.',
  '해맞이꾼이 아침의 빛깔을 들려주면 대장장이는 그 빛이 날 때까지 쇠를 달궈요.',
  '해맞이꾼이 찾은 한 줄기 햇살이 세공사의 보석을 만나 일곱 빛으로 갈라져요.',
  '뱃사공은 첫 배의 가장 좋은 자리를 해맞이꾼에게 남겨 두었어요.',
  '해맞이꾼이 본 커다란 해가 우물지기의 작은 물동이에도 쏙 들어가요.'],
 ['서로를 기다리며 켜 둔 두 등불 덕분에 골목 전체가 환해져요.',
  '산장지기가 문을 열어 두면 등불지기는 마지막 굽이에서 길을 밝혀요.',
  '등불지기가 불을 조금 낮추자 씨앗농부가 기다리던 밤꽃이 피어요.',
  '대장장이의 화덕이 식은 밤에도 등불지기는 작업대에 작은 빛을 남겨요.',
  '등불지기가 빛의 각도를 바꿔 줄 때마다 세공사는 새로운 결을 발견해요.',
  '뱃사공이 멀리 나가는 날이면 등불지기는 물가에서 가장 높은 곳에 불을 걸어요.',
  '등불지기가 우물 안을 비추자 우물지기가 숨어 있던 물길을 찾아요.'],
 ['이웃한 두 산장이 번갈아 손님을 맡은 덕에 두 주인도 함께 쉬는 날이 생겨요.',
  '산장지기가 내어 준 뒤뜰에서 씨앗농부가 두 사람의 첫 저녁거리를 길러요.',
  '대장장이가 산장의 낡은 경첩을 고친 뒤부터 문은 작은 힘에도 부드럽게 열려요.',
  '산장지기의 오래된 열쇠에 세공사가 둘만 알아보는 무늬를 새겨요.',
  '산장지기는 강이 보이는 방을 비워 두고 뱃사공은 먼 곳의 소식을 가져와요.',
  '산장지기의 따뜻한 찻잔에는 우물지기가 새벽에 길어 온 물이 담겨요.'],
 ['한 사람은 봄에, 다른 사람은 가을에 씨를 뿌려 두 사람의 밭은 늘 푸르러요.',
  '대장장이가 씨앗농부의 손에 꼭 맞게 농기구 자루를 한 뼘 줄여 줘요.',
  '씨앗농부가 고른 작은 씨앗의 무늬가 세공사의 다음 작품이 돼요.',
  '뱃사공이 건네준 낯선 씨앗으로 씨앗농부가 처음 보는 꽃을 피워요.',
  '우물지기가 모아 둔 물과 씨앗농부가 아껴 둔 씨앗이 만나 싹을 틔워요.'],
 ['두 대장장이가 번갈아 망치를 들자 혼자서는 내기 어려웠던 박자가 생겨요.',
  '대장장이가 단단한 틀을 잡고 세공사가 마지막 한 줄의 무늬를 넣어요.',
  '대장장이는 배가 머물 닻을 벼리고, 뱃사공은 그 닻을 싣고 더 멀리 떠나요.',
  '대장장이의 뜨거운 쇠가 우물지기의 찬물을 만나 제 모양을 찾아요.'],
 ['같은 원석을 마주 보고 앉은 두 세공사가 서로 다른 면에서 빛을 찾아요.',
  '뱃사공이 물가에서 주운 평범한 돌을 세공사가 두 개의 목걸이로 만들어요.',
  '우물지기가 길어 올린 맑은 물에 세공사가 다듬은 돌의 빛깔이 드러나요.'],
 ['서로 다른 포구에서 떠난 두 배가 강 한가운데서 나란히 속도를 맞춰요.',
  '멀리서 돌아온 뱃사공과 한자리를 지킨 우물지기가 물 한 잔에 긴 이야기를 나눠요.'],
 ['각자의 우물을 깊이 파던 두 사람이 땅속에서 같은 물줄기를 만나요.']
];
const modes=[
 {name:'연애',key:'love',weights:[35,25,10,15,15],title:'마음을 건네는 법',prompt:'첫 데이트를 다시 한다면',plan:'한 사람은 좋아하는 곳을, 다른 한 사람은 함께 듣고 싶은 노래를 골라 보세요.',risk:'연락이 뜸할 때 혼자 결론을 내리기 쉬워요. 바쁜 날에 보낼 짧은 신호를 함께 정해 보세요.',ask:'바쁜 날에도 어떤 연락 하나는 꼭 받고 싶어요?'},
 {name:'결혼',key:'life',weights:[20,15,25,30,10],title:'한집에서 살아가는 법',prompt:'나란히 맞는 첫 주말',plan:'꼭 같이 하고 싶은 일과 혼자 쉬고 싶은 시간을 하나씩 정해 달력에 적어 보세요.',risk:'집안일을 다 했다고 느끼는 기준이 다를 수 있어요. “주방 정리”에 설거지와 행주 빨기 중 어디까지 포함할지 짚어 보세요.',ask:'집에 돌아온 순간, 무엇이 되어 있으면 가장 고마울까요?'},
 {name:'친구',key:'friend',weights:[15,35,5,15,30],title:'오래 보고 싶은 사이',prompt:'오랜만에 만나는 오후',plan:'한 사람은 단골집을, 다른 한 사람은 그 근처 처음 걷는 길을 맡아 보세요.',risk:'친할수록 농담의 선을 놓치기 쉬워요. 다른 사람들 앞에서는 꺼내지 않을 이야기를 정해 두세요.',ask:'힘든 날 말없이 옆에 있어 주는 것과 같이 나가는 것 중 어느 쪽이 좋아요?'},
 {name:'동업',key:'work',weights:[5,20,30,10,35],title:'두 사람이 한 팀이 되면',prompt:'둘이 처음 맡은 일',plan:'시작한 사람이 일정을 적고, 마무리할 사람이 완료 기준을 한 문장으로 써 보세요.',risk:'둘의 의견이 팽팽하면 결정이 늦어질 수 있어요. 비용·기한·완성도 중 무엇이 우선인지 먼저 맞춰 보세요.',ask:'둘의 의견이 다를 때 누가 어떤 근거로 마지막 결정을 할까요?'}
];
const axes=['애정','대화','재물','생활','협업'];
const axisAdvice=[
 ['평소보다 한 마디 더 자주 마음을 전해 보세요.','오늘은 답을 찾기 전에 마음부터 묻는 날로 정해 보세요.','마음이 엇갈렸다면 각자 편하게 느끼는 표현부터 알려 주세요.'],
 ['말이 잘 통할수록 결론 전에 서로가 들은 뜻을 확인해 보세요.','대답을 재촉하기보다 말할 시간을 번갈아 가져 보세요.','오해가 생기면 문자보다 목소리로 다시 이야기해 보세요.'],
 ['함께 누리고 싶은 일에 이름을 붙이면 비용 이야기가 쉬워져요.','함께 쓰는 돈과 각자의 몫을 먼저 나눠 말해 보세요.','금액을 정하기 전에 돈을 쓰는 이유부터 맞춰 보세요.'],
 ['잘 맞는 일상을 오래 지킬 작은 습관을 정해 보세요.','주말 하루에 같이 보낼 시간과 각자 쉴 시간을 나눠 보세요.','하루 중 절대 방해받고 싶지 않은 시간대를 알려 주세요.'],
 ['일을 마치고 서로의 숨은 수고를 하나씩 찾아보세요.','처음 맡는 일은 작은 단위로 나눠 한 번씩 바꿔 보세요.','결정할 사람과 검토할 사람을 따로 정해 보세요.']
];
const gestures=[
 ['상대의 다음 도전을 응원해요','질문 하나로 이야기를 시작해요','앞으로 필요한 일을 내다봐요','새로운 일상을 먼저 제안해요','첫 시도를 이끌어요'],
 ['기쁜 마음을 바로 보여 줘요','솔직한 말로 어색함을 풀어요','값보다 기억에 남는 경험을 살펴요','함께 즐길 시간을 만들어요','사람들의 참여를 이끌어요'],
 ['반복되는 돌봄으로 믿음을 줘요','기다리며 할 말을 끝까지 들어요','정기적으로 드는 비용을 챙겨요','바쁜 날에도 기본을 챙겨요','벌여 둔 일을 끝까지 마쳐요'],
 ['막연한 걱정을 구체적으로 덜어 줘요','복잡한 이야기를 한 문장으로 정리해요','우선순위를 정해 선택을 좁혀요','서로 지킬 약속을 또렷하게 정해요','완성도와 기준을 점검해요'],
 ['표정에 담긴 속마음을 잘 읽어요','못다 한 이야기를 끌어내요','미처 보지 못한 조건을 찾아요','갑작스러운 변화에 유연하게 맞춰요','막혔을 때 다른 방법을 찾아요']
];
const godWords={
 비견:'나란히 같은 일을 시작할 때 든든해요',겁재:'서로의 도전이 좋은 자극이 돼요',식신:'작은 즐거움을 함께 나누기 쉬워요',상관:'익숙한 생각에 새로운 질문을 던져 줘요',
 편재:'둘의 바깥으로 시야를 넓혀 줘요',정재:'매일의 약속을 현실로 만드는 힘을 줘요',편관:'미뤄 둔 일에 도전할 용기를 줘요',정관:'흐트러진 약속에 기준을 세워 줘요',
 편인:'전혀 다른 해석을 들려줘요',정인:'마음을 놓고 기댈 여유를 줘요'
};
const elOf=p=>A.STEM_EL[p.stem];
const tops=p=>[0,1,2,3,4].filter(i=>p.top&(1<<i));
const elm=i=>A.EL_K[i]+'('+A.EL_H[i]+')';
const lead=p=>tops(p)[0];
const has=(p,i)=>!!(p.top&(1<<i));
const limit=n=>Math.max(20,Math.min(99,Math.round(n)));
const hasBranch=p=>Number.isInteger(p.branch);
function role(p,other,index){
 const [title,trait,care,money]=roles[p.stem];
 const alias=(p.stem===other.stem?(index?'달빛 ':'햇살 '):'')+title;
 const sign=A.STEM_H[p.stem]+(hasBranch(p)?A.BR_H[p.branch]:A.EL_H[elOf(p)]);
 return {alias,sign,trait,care,money,element:elOf(p)};
}
function seasonLinks(a,b){
 const m=a.branch,n=b.branch;
 if(!hasBranch(a)||!hasBranch(b))return {tags:['일지 미포함'],score:68,note:'이전 링크에는 일지가 없어 일간과 오행으로만 비교했어요.'};
 const tags=[];
 const key=Math.min(m,n)*12+Math.max(m,n);
 const inList=list=>list.some(([x,y])=>x*12+y===key);
 if((m+n)%12===1)tags.push('육합');
 if(Math.abs(m-n)===6)tags.push('충');
 if(m!==n&&m%4===n%4){
  // 두 일지에 삼합의 두 글자가 있을 때만, 양쪽의 남은 기둥에서 마지막 글자 유무를 확인한다.
  const plus4=(n-m+12)%12===4;
  const full=(a.mates&(plus4?2:1))||(b.mates&(plus4?1:2));
  tags.push(full?'삼합':'삼합 두 글자');
 }
 if(m===n)tags.push([4,6,9,11].includes(m)?'자형':'같은 일지');
 if(inList([[0,3],[2,5],[5,8],[2,8],[1,10],[1,7],[7,10]]))tags.push('형');
 if(inList([[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]]))tags.push('파');
 if(inList([[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]]))tags.push('해');
 if(!tags.length)tags.push('각자의 박자');
 const points={육합:23,삼합:25,'삼합 두 글자':8,'같은 일지':12,충:-24,형:-10,자형:-7,파:-8,해:-10};
 const score=limit(70+tags.reduce((v,k)=>v+(points[k]||0),0));
 const notes={육합:'손발이 자연스럽게 맞는 순간이 많아요.',삼합:'서로의 기운이 모여 같은 목표에 힘을 실어요.','삼합 두 글자':'두 글자가 같은 삼합 묶음에 있어요. 나머지 한 글자는 보이지 않아요.','같은 일지':'익숙한 생활 방식이 닮아 있어요.',충:'움직이고 싶은 때와 쉬고 싶은 때가 엇갈릴 수 있어요.',형:'서로의 기준을 고집하면 작은 일도 커질 수 있어요.',자형:'닮은 습관이 겹쳐 서로에게 엄격해질 수 있어요.',파:'갑작스러운 일정 변경에는 이유를 먼저 알려 주세요.',해:'미처 말하지 않은 기대가 서운함으로 남기 쉬워요.','각자의 박자':'하나씩 새로 알아가는 재미가 있는 사이예요.'};
 return {tags,score,note:tags.map(k=>notes[k]).join(' ')};
}
function support(from,to,axis){
 // 상대에게 필요한 기운과 분야별 십성 오행을 주는 쪽의 강한 오행·일간과 대조한다.
 const wanted=(elOf(to)+[4,1,2,0,3][axis])%5;
 const options=[...new Set([...tops(from),elOf(from)])].map(i=>{
   const need=i===to.first?24:i===to.second?15:0;
   const field=i===wanted?32:0;
   return {i,need,field,score:40+need+field+(has(from,i)?8:0)+(elOf(from)===i?5:0)};
 });
 return options.sort((x,y)=>y.score-x.score||y.need-x.need||x.i-y.i)[0];
}
function focus(from,to){
 const i=[to.first,to.second].find(v=>has(from,v));
 if(i!==undefined)return {left:A.EL_H[i],right:A.EL_H[i],value:i===to.first?97:86,word:'필요한 기운이 딱 맞아요'};
 const n=lead(from),r=to.first;
 return {left:A.EL_H[n],right:A.EL_H[r],value:(n+1)%5===r?76:53,word:(n+1)%5===r?'한쪽이 다른 쪽을 키워요':'필요한 기운이 달라요'};
}
function axisCard(a,b,p,q,i,base){
 const x=support(a,b,i),y=support(b,a,i);
 const score=limit(base*.42+(x.score+y.score)*.29+8);
 const tied=x.score===y.score;
 const [giver,receiver,best]=x.score>=y.score?[p,q,x]:[q,p,y];
 const habit=(actor,offer)=>i===0?actor.care:i===2?actor.money:gestures[offer.i][i];
 const direction=tied?'서로 주고받아요':giver.alias+' → '+receiver.alias;
 const detail=['마음을 돌보는 인성','말과 표현의 식상','재물을 다루는 재성','일상을 나누는 비겁','일의 기준을 세우는 관성'][i];
 const from=x.score>=y.score?a:b;
 // 일간과 최강 오행은 별도 근거다. 기존 링크의 채점과 주고받는 방향은 유지한다.
 const source=has(from,best.i)&&from.first!==best.i&&from.second!==best.i
   ?giver.alias+'에게 강한 ':giver.alias+(elOf(from)===best.i?'의 일간에 담긴 ':'의 명식에 있는 ');
 const reason=tied?'두 사람이 보태는 힘이 비슷해요. 역할을 번갈아 맡아도 좋아요.':
   best.field?`${giver.alias}의 ${elm(best.i)} 기운은 ${receiver.alias}에게 ‘${detail}’에 해당해요.`:
   best.need?`${source}${elm(best.i)} 기운이 ${receiver.alias}에게 필요한 기운과 겹쳐요.`:
   `${giver.alias}의 가장 강한 오행 중 하나인 ${elm(best.i)} 기운을 이 분야에 보탤 수 있어요.`;
 return {name:axes[i],score,direction,reason,advice:axisAdvice[i][score>=80?0:score>=66?1:2],
   giveA:habit(p,x),giveB:habit(q,y),driver:tied?2:x.score>y.score?0:1};
}
function match(a,b,index=0){
 const mode=modes[index],p=role(a,b,0),q=role(b,a,1);
 const scene=meetings[Math.min(a.stem,b.stem)][Math.abs(a.stem-b.stem)];
 const story=D.compare(a,b),branch=seasonLinks(a,b);
 const hap=isStemHap(a.stem,b.stem);
 const stem=hap?96:story.relation==='같은 오행'?81:story.relation==='상생'?91:57;
 const ab=focus(a,b),ba=focus(b,a),supply=(ab.value+ba.value)/2;
 const detail=hasBranch(a)&&hasBranch(b);
 const daily=detail?branch.score:stem;
 const base=[(stem+daily)/2,stem,supply,daily,(supply+stem)/2];
 const cards=axes.map((_,i)=>axisCard(a,b,p,q,i,base[i]));
 if(index===2||index===3)cards[0].name=index===2?'우정':'신뢰';
 const score=limit(cards.reduce((sum,x,i)=>sum+x.score*mode.weights[i]/100,0));
 const high=cards.reduce((prev,c,i)=>c.score>cards[prev].score?i:prev,0);
 const low=cards.reduce((prev,c,i)=>c.score<cards[prev].score?i:prev,0);
 const phases=[
  {name:'타고난 기운',left:A.STEM_H[a.stem],right:A.STEM_H[b.stem],value:stem,word:hap?'일간이 손을 잡는 천간합':story.relation==='상생'?'서로를 키우는 상생':story.relation==='상극'?'다른 속도를 만났어요':'닮은 기운이 만났어요'},
  ...(detail?[{name:'함께 사는 리듬',left:A.BR_H[a.branch],right:A.BR_H[b.branch],value:daily,word:branch.tags.join(' · ')}]:[]),
  {...ab,name:p.alias+'의 기운을 건네요'},
  {...ba,left:ba.right,right:ba.left,name:q.alias+'의 기운을 건네요'}
 ].map(s=>({...s,kind:s.value>=80?'heart':s.value<63?'bounce':'wave'}));
 const gods=[godOf(a.stem,b.stem).name,godOf(b.stem,a.stem).name];
 const explain=gods.map(g=>godWords[g]);
 const main=cards[mode.weights.indexOf(Math.max(...mode.weights))];
 return {p,q,mode,scene,story,score,branch,cards,high,low,phases,gods,explain,detail,main,hap};
}
// 중간 입력이나 원 명식은 넣지 않는다. 두 사람 결과는 열람자 기준으로 역할이 바뀌지 않게 순서를 고정한다.
function pack(a,b,mode,topic){
 const code=p=>D.encode({...p,kind:0,mode:0,ask:false},topic);
 return ['r1',mode,code(a),code(b)].join('.');
}
function unpack(token,topic){
 if(typeof token!=='string'||!/^r1\.[0-3]\.v[12][A-Z2-9]{8,10}\.v[12][A-Z2-9]{8,10}$/.test(token))return null;
 const [,m,x,y]=token.split('.');
 const a=D.decode(x,topic),b=D.decode(y,topic);
 if(!a||!b||pack(a,b,+m,topic)!==token)return null;
 return {a,b,mode:+m};
}
root.HS_BOND=Object.freeze({modes,match,pack,unpack,seasonLinks});
})(typeof window!=='undefined'?window:globalThis);
