// 선택 통계는 명시적 동의 후 호선생 및 로컬 검증 환경에서만 집계한다.
(function(root){
'use strict';
const cloud=root.document?.querySelector('meta[name="hs-cloud"]')?.content==='hosaju';
const enabled=cloud||!!root.document?.querySelector('meta[name="hs-preview-service"]');
const campaign=new URLSearchParams(root.location?.search).get('utm_source');
const source=['instagram','youtube','kakao','x','naver','google'].includes(campaign)?campaign:'direct';
// 기존 공유 링크의 주제와 검증값을 유지한다. 네 독립 화면은 종목 DB 없이 동작한다.
const entry=cloud&&root.document.querySelector('meta[name="hs-entry"]')?.content;
const standalone=['bond','group','morning','manual','reading','year'].includes(entry);
const groupEnabled=false;
if(standalone){
 const fragment=root.location.hash||'#stock/'+(['reading','year'].includes(entry)?'start':entry);
 root.history.replaceState(null,'',root.location.pathname+fragment);
}else if(entry==='start'){
 const topic=root.document.body.dataset.start==='home'?'home':'stock';
 root.history.replaceState(null,'','/'+topic+'/'+root.location.hash);
}
const allowed=['visit','saju','invite_open','share_try','invite_read','bond','answer','answer_read','group_join','group_result','guide','print','daily','manual_interest','daily_interest'];
// 허용 전 동작은 보관하거나 소급 전송하지 않는다. 새로고침하면 다시 꺼진다.
const details=['copy_ok','invite_done','guide_end','manual_wait','manual_pass','result_read','pair_open','daily_view','daily_web','daily_pass'];
const counted=new Set(),sending=new Set();
let opted=false,declined=false,observer;
function section(topic){
 if(!cloud)return topic;
 const page=root.location.pathname.split('/')[1];
 return ['love','shop','daily','group','me','year'].includes(page)?page:topic;
}
function id(action,topic){
 const key=['manual_interest','manual_wait','manual_pass'].includes(action)?'book_vote':['daily_interest','daily_web','daily_pass'].includes(action)?'daily_vote':action;
 return new Date(Date.now()+32400000).toISOString().slice(0,10)+'/'+(key==='visit'||key==='book_vote'||key==='daily_vote'?'all':section(topic))+'/'+key;
}
async function count(action,topic){
 if(!enabled||!opted||(!allowed.includes(action)&&!(cloud&&details.includes(action))))return false;
 const key=id(action,topic);
 if(counted.has(key))return true;
 if(sending.has(key))return false;
 sending.add(key);
 try{
   const res=await fetch('/api/count',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,source,topic:section(topic)}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true});
   if(res.ok)counted.add(key);
   return res.ok;
 }catch{return false}finally{sending.delete(key)}
}
function panel(view='',topic='stock'){
 if(!cloud)return '';
 const book=view==='guide',daily=view==='daily_view',survey=book||daily;
 const sent=survey&&counted.has(id(book?'manual_interest':'daily_interest',topic));
 const intro=book?'우리 둘의 사용설명서가 한 쌍에 4,900원(부가세 포함)이라면 구입하시겠어요?':daily?'아침마다 내 운세를 카카오톡으로 받는다면 월 900원에 구독하시겠어요?':'';
 const vote=sent?'<p role="status">의견을 받았어요. 결제나 예약은 없어요.</p>':book?
  '<div class="voteRow"><button data-act="interest" data-kind="guide">4,900원에 살래요</button><button data-act="interest" data-kind="wait">더 고민할래요</button><button data-act="interest" data-kind="pass">무료로만 볼래요</button></div>':
  '<div class="voteRow"><button data-act="interest" data-kind="daily">월 900원이면 받을래요</button><button data-act="interest" data-kind="web">무료 웹으로 충분해요</button><button data-act="interest" data-kind="skip">아침 발송은 원하지 않아요</button></div>';
 const info='<span>날짜·화면·유입처별 이용 횟수와 선택한 응답을 최대 90일간 합산해요. 이름이나 사주 정보는 집계하지 않아요. 거절해도 모든 기능을 쓸 수 있어요. <a href="/privacy/" target="_blank" rel="noopener noreferrer">처리방침</a></span>';
 const state=opted?'<button data-act="statsOff">통계 참여 중 · 중지</button>':declined?'<button data-act="statsShow">선택 통계 안내 보기</button>':
  info+'<div><button data-act="statsOn">새로고침 전까지 동의</button><button data-act="statsOff">참여 안 함</button></div>';
 if(view==='book_open'&&(declined||opted))return '<aside hidden class="trialBox" data-view="book_open"></aside>';
 return '<aside class="trialBox" data-view="'+view+'">'+(survey?'<strong>'+intro+'</strong><span>선택 설문 · 결제와 예약은 없어요.</span>'+(opted?vote:''):'')+
 (opted||declined?'':'<b>선택 사항 · 이용 통계에 참여할까요?</b>')+state+'</aside>';
}
function refresh(topic){
 if(!cloud)return;
 root.document.querySelectorAll('.trialBox').forEach(el=>{el.outerHTML=panel(el.dataset.view,topic)});
}
function observe(topic){
 observer?.disconnect();
 if(!cloud||!opted||!root.IntersectionObserver)return;
 const end=root.document.querySelector('#leaf10 .noteLines');
 if(!end)return;
 observer=new root.IntersectionObserver(items=>{
   if(items.some(it=>it.isIntersecting&&it.intersectionRatio>=0.5)){observer.disconnect();count('guide_end',topic)}
 },{threshold:[0.5]});
 observer.observe(end);
}
function toggle(value,topic){
 opted=value===true;declined=value===false;
 refresh(topic);observe(topic);
 if(!opted)return;
 count('visit',topic);
 if(!cloud)return;
 const view=root.document.querySelector('.trialBox[data-view]:not([hidden])')?.dataset.view;
 const visible=root.document.querySelector('dialog[open] .trialBox')?.dataset.view||view;
 if(visible==='book_open'){count('guide',topic);return}
 if(visible)count(visible,topic);
}
async function vote(button,topic){
 if(!opted||button.disabled)return;
 const event={guide:'manual_interest',wait:'manual_wait',pass:'manual_pass',daily:'daily_interest',web:'daily_web',skip:'daily_pass'}[button.dataset.kind];
 if(!event)return;
 const row=button.closest('.trialBox');
 const fields=row?[...row.querySelectorAll('[data-act=interest]')]:[button];
 for(const field of fields)field.disabled=true;
 if(await count(event,topic)){
   if(row)refresh(topic);else button.textContent='관심 표시 완료 · 결제는 없어요';
 }else{
   for(const field of fields)field.disabled=false;
   button.textContent='전송 실패 · 다시 시도';
 }
}
function info(){
 return `<div class="launchText"><h3>어디에 남나요?</h3><p>이름과 생년월일시는 기기에서 계산해요. 본인 풀이의 입력은 탭을 닫을 때까지 기억할 수 있어요. 궁합·운세에서 내 생일을 다른 풀이에 쓰도록 선택하면 이 탭에 기억해요. 상대의 입력과 고민은 저장하지 않아요. ‘입력 지우기’로 지울 수 있습니다.</p>
 <h3>공유하기 전에</h3><p>개인·궁합·답장 링크는 가진 사람이 일주와 오행 요약, 선택한 문구와 결과를 읽고 다시 전달할 수 있어요. 생년월일시 원문이 없어도 단서로 추정할 수 있어요. 상대와 먼저 상의하세요. 직접 보낸 링크와 브라우저 기록은 입력을 지워도 남습니다.</p>
 ${groupEnabled?` <p>단톡방 참여 링크에는 선택한 별칭과 각 사람의 사주 요약이 들어가요. 링크로 이어 가는 모임에는 만료·회수 기능이 없어요. 실명과 연락처는 받지 않아요.</p>
 ${cloud?'<p>실시간 모임을 이용하면 임의의 참여 번호, 선택한 별칭과 일주·오행 요약을 Cloudflare의 방 저장소에서 처리해요. 주소를 아는 분은 참여하고 결과를 볼 수 있습니다. 방을 열고 24시간이 지나면 접근이 끝나고 자동 삭제가 진행됩니다. 나가면 내 요약을, 방장이 닫으면 전체를 지워요. 나가기 확인값은 이 브라우저에 최대 24시간 유효하게 보관해요. 탭을 닫아도 같은 브라우저에서 같은 링크를 열면 나갈 수 있어요. <a href="/privacy/">자세한 처리 안내</a></p>':enabled?'<p>함께 모이는 방은 별칭과 사주 요약을 시험 서버 메모리에 최대 24시간 보관해요. 링크가 있는 사람이 읽거나 합류할 수 있어요. 나가면 내 요약을, 방을 닫으면 전체를 지워요. 같은 브라우저에서 쓸 수 있는 나가기 확인값을 최대 24시간 보관합니다.</p>':''}`:(cloud?'<p><a href="/privacy/">자세한 처리 안내</a></p>':'')}
 <h3>외부 연결</h3><p>공개판의 공유창에서 카카오 공유 기능을 불러와요. 전송하려면 직접 받는 분을 선택해야 해요. 사용설명서와 아침 운세는 체험용이에요. 결제와 자동 발송은 없습니다.</p>
 ${enabled?`<h3>선택 사항 · 이번 화면 이용 통계</h3><p>허용한 시점부터 새로고침 전까지 화면·유입 경로·동작과 선택한 설문 응답 건수만 ${cloud?'날짜별로 더합니다.':'시험 서버에서 더합니다.'} 원문 주소, 생년월일, 사주 요약, 대화방이나 개인 식별값은 보내지 않아요. ${cloud?'합계는 최근 90일분만 유지하며 매일 정리해요.':'서버를 끄면 합계도 지워져요.'}</p><label class="ck"><input type="checkbox" id="hsOpt" ${opted?'checked':''}>통계에 참여할게요</label>`:''}</div>`;
}
// 각 일간과 오늘 천간의 오행 관계에 맞춘 다섯 주제. 한 묶음 안에서 실천과 질문이 같은 장면을 가리킨다.
const letters=[
 [
  ['오래 쓰던 물건 하나','오늘 자주 쓰는 물건 하나를 손질해요.','쓸 만한 것을 급히 새로 바꿀 필요는 없어요.','이 물건과 함께한 첫날을 기억하나요?'],
  ['내가 편한 속도','늘 하던 일을 얼마나 걸리는지 한 번 재 봐요.','남의 속도에 맞춰 쉬는 시간을 줄이지 마세요.','어느 때 가장 내 리듬으로 일하나요?'],
  ['서로의 자리','둘이 맡은 일에서 각자 할 몫을 한 줄씩 써요.','같은 일을 두 번 챙기느라 둘 다 지칠 수 있어요.','믿고 맡겨도 괜찮은 부분은 어디까지일까요?'],
  ['단골집 창가','익숙한 곳에 가서 오늘은 다른 자리에 앉아 봐요.','같은 풍경도 옆 사람에게는 낯설 수 있어요.','오늘 처음 눈에 들어온 것은 무엇인가요?'],
  ['혼자 잘하는 일','요즘 잘 풀린 일에서 내 방식 한 가지를 적어 둬요.','내일도 똑같이 잘해야 한다는 부담은 내려놓아요.','다음에도 이어 가고 싶은 습관은요?'],
  ['나란히 걷는 사이','마음 편한 사람에게 짧은 산책을 제안해요.','잠깐 조용해져도 억지로 말을 채우지 않아도 돼요.','함께 조용히 있어도 좋은 사람은 누구인가요?'],
  ['처음 마음 찾기','한동안 덮어 둔 노트의 첫 장을 펼쳐 봐요.','예전 계획을 전부 되살릴 필요는 없어요.','지금도 가슴이 뛰는 문장이 있나요?'],
  ['먼저 고르는 한 끼','점심에 먹고 싶은 것을 먼저 하나 골라 말해요.','상대가 다른 걸 골라도 거절로 듣지 말아요.','요즘 나를 편하게 해 주는 맛은 어떤 맛인가요?']
 ],[
  ['고마움 뒤에 한 줄','고맙다는 말에 무엇이 편해졌는지 한 줄 더해요.','다음 부탁은 다른 때에 꺼내도 좋아요.','아직 전하지 못한 고마움이 있나요?'],
  ['아직 서툰 초대장','그리운 사람에게 함께 하고 싶은 일 하나를 건네요.','답장을 재촉하기 전에 하루쯤 여유를 줘요.','다시 만나면 어떤 얘기를 먼저 나누고 싶나요?'],
  ['작게 보여 주는 날','완성 전인 것을 믿는 사람 한 명에게 보여 줘요.','듣고 싶은 의견을 하나만 골라 물어봐요.','어느 부분이 내 마음에 가장 드나요?'],
  ['빠진 표정 하나','짧게 쓴 답장에 내 기분을 한마디 덧붙여요.','농담이 글로도 다정하게 들릴지 한 번 읽어요.','내가 듣고 싶었던 답은 어떤 말인가요?'],
  ['오늘의 한 장면','지나치기 아까운 장면을 사진이나 한 줄로 남겨요.','다른 사람이 담겼다면 함께 나눠도 될지 물어봐요.','하루를 한 가지 색으로 남긴다면요?'],
  ['쉽게 풀어내는 재주','잘 아는 것을 처음 듣는 사람에게 세 문장으로 설명해요.','상대가 이미 아는 것부터 확인해요.','누구에게 배운 설명이 오래 남았나요?'],
  ['웃음이 번지는 자리','둘만 아는 즐거운 기억을 하나 꺼내 봐요.','한 사람의 실수가 웃음거리가 되지 않게 살펴요.','그날의 어느 순간에 가장 크게 웃었나요?'],
  ['먼저 건네는 인사','늘 마주치는 사람에게 한 박자 먼저 인사해요.','반응이 짧아도 이유를 넘겨짚지 말아요.','오늘 반갑게 불러 보고 싶은 이름은요?']
 ],[
  ['시간이 새는 틈','늘 늦어지는 준비 한 가지를 오늘 저녁에 해 둬요.','아낀 시간을 곧바로 새 일정으로 채우지 말아요.','아침에 십 분이 더 생기면 무엇부터 할까요?'],
  ['같은 값을 내고도','함께 쓸 비용에서 서로 포기하기 아쉬운 걸 하나씩 꼽아요.','금액만 듣고 상대의 마음까지 단정하지 말아요.','나는 편안함과 새로움 중 무엇을 더 원하나요?'],
  ['잊고 있던 한 칸','찬장이나 서랍에서 이미 갖고 있던 것을 하나 찾아 써요.','한 번에 다 정리하려 들면 지치기 쉬워요.','다시 발견해서 반가운 것은 무엇인가요?'],
  ['기다리는 하루','꼭 필요할지 망설여지는 물건은 이름만 적어 둬요.','마감까지 남은 시간이 내 필요를 정하지는 않아요.','내일 어디에서 어떻게 쓰게 될까요?'],
  ['작은 대접','스스로 수고한 일을 하나 고르고 좋아하는 차를 준비해요.','보상의 크기를 다른 사람과 견주지 말아요.','돈이 들지 않아도 기분이 풀리는 일은요?'],
  ['함께 쓰는 오후','오늘 한 사람과 온전히 나눌 시간을 정해요.','그 시간에는 화면 알림을 잠시 내려놓아요.','누구에게 내 시간을 선물하고 싶나요?'],
  ['돌려주는 날','빌린 물건을 돌려주거나 미뤄 둔 답장을 보내요.','약속한 날을 넘겼다면 변명보다 안부를 먼저 건네요.','다음에 먼저 챙기고 싶은 약속은 무엇인가요?'],
  ['한 가지면 충분한 것','주말에 꼭 누리고 싶은 일 하나를 달력에 남겨요.','모든 자리에 참석하려다 내 시간을 놓치지 말아요.','저녁에 돌아보며 잘 골랐다고 할 일은요?']
 ],[
  ['한 문장으로 정한 끝','시작하기 전에 어디까지 하면 끝인지 써 봐요.','더 잘하고 싶은 마음이 마무리를 미룰 수 있어요.','오늘 여기까지면 됐다고 말할 지점은요?'],
  ['잠깐 멈춘 대답','갑작스러운 부탁에는 답할 시각부터 알려 줘요.','일정을 확인하기 전에 덜컥 약속하지 말아요.','이번 주에 꼭 지키고 싶은 내 시간은 언제인가요?'],
  ['달력의 여백','일정 두 개 사이에 이동할 시간을 따로 넣어요.','약속 장소와 시각이 바뀌지 않았는지 한 번 살펴요.','어느 약속에 여유롭게 도착하고 싶나요?'],
  ['사실과 짐작 사이','마음에 걸린 말 하나를 그대로 적은 뒤 뜻을 물어봐요.','내 해석을 상대가 한 말처럼 옮기지 말아요.','한 가지만 확인하면 풀릴 오해가 있나요?'],
  ['선택지를 두 개로','결정을 미루던 일에서 가장 중요한 기준 하나를 정해요.','후보를 더 찾는 일이 습관이 되지 않게 해요.','가장 먼저 지워도 될 조건은요?'],
  ['조용히 닫는 하루','오늘 일을 접을 시각을 미리 정해요.','마지막 순간에 큰 일을 새로 벌이지 말아요.','다음에 시작할 곳을 어디로 정할까요?'],
  ['서로 다른 기준','함께 쓰는 공간에서 꼭 지키고 싶은 규칙을 하나씩 나눠요.','익숙한 내 방식을 당연한 약속으로 여기지 말아요.','한 가지만 바꾸면 둘 다 편해질 일은요?'],
  ['가볍게 거절하는 법','어려운 부탁에는 가능한 범위만 짧게 말해요.','미안해서 지키기 힘든 대안을 더 얹지 말아요.','나도 상대도 편해지는 대답은 어떤 말인가요?']
 ],[
  ['빌려 보는 눈','막힌 부분 한 곳을 골라 다른 사람의 첫인상을 물어봐요.','설명부터 길어지면 새로운 시선이 들어오기 어려워요.','내가 놓친 쉬운 길이 있었나요?'],
  ['반갑게 받는 호의','작은 도움을 받으면 기뻤던 이유를 그대로 말해요.','곧바로 같은 만큼 돌려주려 애쓰지 말아요.','받는 쪽이 되어 보니 무엇이 달랐나요?'],
  ['오래된 책갈피','전에 좋았던 책 한 권에서 표시해 둔 쪽을 찾아요.','끝까지 다 읽겠다는 계획은 다음으로 미뤄도 돼요.','지금의 내가 새로 밑줄 그을 곳은요?'],
  ['가까운 선생님','익숙한 일을 잘하는 사람에게 작은 요령 하나를 배워요.','내 상황에 맞는 부분부터 천천히 써 봐요.','오늘 누구의 손길을 눈여겨보고 싶나요?'],
  ['조용한 회복','혼자 편하게 쉴 수 있는 자리에 오 분만 앉아 봐요.','쉬는 동안에도 할 일을 찾고 있지 않은지 살펴요.','가만히 있을 때 가장 먼저 들리는 소리는요?'],
  ['질문 하나의 힘','막연히 어려운 일을 구체적인 질문 한 줄로 바꿔요.','질문이 여럿이면 가장 궁금한 것부터 건네요.','어떤 답이 오면 한 걸음 움직일 수 있나요?'],
  ['기억을 나누는 날','오래된 사진을 보고 그날을 함께 보낸 사람의 기억도 들어 봐요.','서로 다르게 기억해도 어느 한쪽이 틀렸다고 단정하지 말아요.','같은 날에 둘이 본 것은 어떻게 달랐나요?'],
  ['다음에 꺼내 볼 쪽지','새로 배운 걸 다음에도 바로 쓸 수 있게 한 문장으로 써요.','출처가 떠오르지 않는 이야기는 다시 확인해요.','한 달 뒤에도 기억하고 싶은 한 가지는요?']
 ]
];
const mood=['나와 비슷한 기운이 만나요. 익숙한 내 방식에서 편안함을 찾아보세요.','내 기운이 밖으로 흐르는 날로 읽어요. 표현에 마음을 써 보세요.','내게 있는 것을 어디에 쓸지 생각하기 좋은 날로 읽어요.','오늘은 내게 맞는 기준을 세우는 날로 읽어요.','나를 도와주는 기운이 만나요. 한 가지쯤 기대어 보세요.'];
const later=['평소 내 모습을 닮은 사람에게서 힌트를 찾아보세요.','오늘은 설명하고 나누는 일에 마음을 실어 보세요.','아끼고 싶은 한 가지를 고르면 우선순위가 보입니다.','해야 할 일이 많을수록 내 몫부터 또렷하게 정해요.','주변이 내게 건네는 작은 배려를 알아보는 날이에요.'];
// 일간을 기준으로 비겁·식상·재성·관성·인성 순서. 분야별 가중치는 호선생의 오락용 규칙이다.
// 각 분야의 지지 합·충 반영 폭, 낮은 구간 / 보통 / 높은 구간별 실천 문장.
const fields=[
 ['재물운',[-5,4,14,-4,2],1,'M6 10h12l3 6a4 4 0 0 1-4 5H7a4 4 0 0 1-4-5z M8 10 6 4l4 1 2-2 2 2 4-1-2 6M6 8h12M10 15h4M10 18h4',[
  ['결제 직전, 배송비까지 더한 금액을 한 번 보세요.','장바구니에서 가장 오래 고민한 물건은 하루 더 두세요.','할인 기한이 짧아도 꼭 필요한 물건인지 먼저 살펴요.'],
  ['이번 주에 쓸 돈에서 주말 약속 비용을 먼저 떼어 두세요.','최근에 쓴 돈 중 가장 만족스러웠던 한 가지를 적어 보세요.','한 달에 한 번 빠져나가는 비용을 훑어보세요.'],
  ['잊고 있던 적립금이나 교환권을 꺼내 쓸 때예요.','미뤄 둔 정산을 마치기 좋아요. 영수증부터 한곳에 모아 봐요.','사려던 물건의 가격과 사용 횟수를 함께 따져 보세요. 실속 있는 쪽이 보일 거예요.']]],
 ['애정운',[0,12,3,-6,2],5,'M12 21C8 18 2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-6 10-10 13Z',[
  ['답장이 늦어도 마음을 짐작하지 말고, 편할 때 연락해 달라고 건네요.','서운한 얘기는 긴 문자에 담기 전에 잠깐 통화할 수 있는지 물어봐요.','반가운 마음이 앞서면 다음 약속은 상대가 고를 수 있게 여지를 남겨요.'],
  ['마음에 둔 사람에게 최근 있었던 작은 일 하나를 들려주세요.','“잘 지내?”에 함께 웃었던 기억 하나를 덧붙여 보세요.','상대가 좋아하는 간식을 기억해 두세요. 가벼운 대화가 시작될 수 있어요.'],
  ['먼저 약속을 잡아 보기 좋아요. “이번 주에 같이 산책할래?”처럼 가볍게 건네요.','좋아하는 이유 하나를 구체적으로 말해 보세요. 짧아도 오래 남아요.','함께 가고 싶었던 곳을 사진 한 장과 함께 보내 보세요.']]],
 ['직장·학업운',[1,3,-6,14,2],1,'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 12v4',[
  ['새 일을 맡기 전에 이미 잡힌 마감부터 달력에 표시하세요.','제출 전 이름과 첨부 파일을 한 번 더 확인하세요.','한꺼번에 답을 내기 어렵다면 모르는 부분에 먼저 밑줄을 그어요.'],
  ['가장 오래 미뤄 둔 일에서 첫 단계만 골라 오전에 끝내 보세요.','오늘 끝낼 분량을 한 줄로 정해 두고 시작하세요.','공부나 업무를 마칠 때 다음에 펼칠 쪽을 표시해 두세요.'],
  ['준비한 아이디어를 먼저 꺼내기 좋아요. 결론을 한 문장으로 적어 가세요.','다른 사람에게 설명해 보면 배운 내용을 내 것으로 만들기 좋아요.','막혀 있던 과제에 다시 도전해 보세요. 가장 어려운 한 줄부터 풀어 봐요.']]],
 ['대인운',[12,3,-4,-2,2],4,'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20v-1a7 5 0 0 1 14 0v1M17 5a3 3 0 0 1 0 6M19 15q3 1 3 5',[
  ['여럿이 정한 약속은 마지막으로 합의한 시간과 장소만 다시 적어 두세요.','갑작스러운 부탁에는 일정을 확인하고 답하겠다고 말해요.','들어온 이야기를 다른 사람에게 옮기기 전에 당사자의 뜻을 물어보세요.'],
  ['같이 일한 사람에게 어떤 도움을 받았는지 한 가지 짚어 주세요.','모임에서는 아직 말하지 않은 사람에게 의견을 물어봐요.','연락이 뜸했던 친구에게 둘만 아는 소식 하나를 건네 보세요.'],
  ['혼자 풀기 어려웠던 일은 경험 있는 동료에게 짧게 물어보기 좋아요.','친구 둘의 공통 관심사를 발견했다면 함께 이야기할 자리를 제안해요.','미뤄 둔 감사 인사를 전하세요. 다음 대화의 좋은 시작이 돼요.']]],
 ['활력운',[4,-3,1,-3,14],1,'M4 17C1 8 10 7 20 3c2 11-2 19-12 16M3 22 15 10',[
  ['하루 일정에서 미뤄도 될 일 하나를 비워 두세요.','다음 약속 전에는 아무것도 하지 않는 시간을 잠깐 남겨요.','늦은 저녁 약속은 끝낼 시간을 미리 정해 두세요.'],
  ['오전과 오후 사이, 화면을 잠깐 닫고 먼 풍경을 바라보세요.','점심 뒤 가까운 길을 한 바퀴 걸으며 기분을 바꿔 봐요.','손이 자주 가는 곳에 물 한 잔을 준비해 두세요.'],
  ['몸을 움직이는 일을 먼저 해보세요. 가벼운 산책으로 시작해도 좋아요.','기운이 있을 때 책상 위 한 구역만 산뜻하게 바꿔 보세요.','집에만 있던 취미 도구를 꺼내 기분 좋게 손을 움직여 보세요.']]],
 ['이동운',[-3,5,1,5,-3],-2,'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',[
  ['낯선 장소에 갈 때는 출구 번호와 건물 입구부터 확인하세요.','먼 곳 두 군데를 하루에 묶을 때는 이동 시간을 넉넉히 잡아요.','출발 전에 약속 장소와 영업시간부터 한 번 더 확인하세요.'],
  ['오늘 볼일은 같은 방향끼리 묶어 보세요. 돌아오는 길이 한결 가벼워져요.','늘 다니던 길의 한 구간만 바꿔 걸어 보세요.','약속 장소는 두 사람 모두 돌아오기 편한 곳으로 골라 봐요.'],
  ['마음에 두었던 동네를 둘러보기 좋아요. 첫 목적지 하나만 정하고 나가 보세요.','새로운 길에서 힌트를 얻기 좋은 날이에요. 평소 지나쳤던 골목에 들러 보세요.','미뤄 둔 외출을 짧게 다녀오세요. 돌아오는 길에 쉴 곳 하나를 골라 두세요.']]]
];
// 방위는 집터편의 같은 팔방위표를 쓴다. 나머지는 일상에서 가볍게 고를 수 있는 상징이다.
const charms=[
 ['나무','초록','#30734d',[3,8],['약속 장소는 {방향}에 있는 식물 많은 카페로 골라 보세요.','{방향}으로 이어지는 가로수길을 {숫자}분만 걸어 보세요.','가방에 초록색 소품을 챙기거나 책상에 작은 화분을 놓아 봐요.','두 자리가 비었다면 나무 탁자가 있는 {방향} 창가에 앉아 봐요.']],
 ['불','다홍','#c84c34',[2,7],['{방향}의 햇살 좋은 찻집에서 따뜻한 차를 나눠 보세요.','점심 자리는 {방향} 창가로 골라 햇살을 받아 보세요.','저녁엔 조명을 따뜻하게 바꾸고 {숫자}분 동안 하루 이야기를 나눠 봐요.','외출할 땐 다홍색 소품 하나로 옷차림에 생기를 더해 봐요.']],
 ['흙','황토','#b47b38',[5,10],['책상 {방향}에 작은 화분이나 도자기 컵을 놓아 봐요.','산책길을 고른다면 {방향} 공원의 흙길을 {숫자}분 걸어 보세요.','옷 색이 고민이라면 차분한 황토색이나 베이지색을 골라 보세요.','{방향}에 있는 조용한 공원에서 잠시 쉬어 가요.']],
 ['쇠','은색','#afb9c0',[4,9],['외출할 때 은빛 시계나 작은 금속 장식을 골라 보세요.','책상 {방향}에 금속 펜을 두고, 할 일을 한 줄 적어 보세요.','{숫자}분만 시간을 내서 가방 속 열쇠와 동전을 정리해 봐요.','약속 장소는 {방향}에 있는 은빛 간판의 가게로 골라 봐요.']],
 ['물','남색','#243f69',[1,6],['약속 장소는 {방향}의 물가가 보이는 찻집으로 골라 보세요.','{방향}으로 걸어갈 일이 있다면 물소리가 들리는 길을 골라 봐요.','생각을 정리할 땐 빗소리를 작게 틀고 {숫자}분 동안 귀 기울여 봐요.','색을 고르기 어렵다면 차분한 남색 옷이나 소품을 꺼내 봐요.']]
];
// 일별 운세의 기준 시각은 한국 정오. 월주·연주는 그 시각의 절입 기준이다.
// 이 캐시에는 공통 달력만 둔다. 생일과 운세 결과는 저장하지 않는다.
const calendarCache=new Map();
function seasonAt(y,m,d){
 const key=y*10000+m*100+d;
 if(calendarCache.has(key))return calendarCache.get(key);
 const E=root.SajuEngine;
 const years=[y-1,y];
 let tone=null;
 for(const yr of years){
   const months=E.monthPillars(yr);
   if(!months)continue;
   const stamp=[y,String(m).padStart(2,'0'),String(d).padStart(2,'0')].join('-')+' 12:00';
   const month=months.find(x=>x.start<=stamp&&x.end>stamp);
   if(month){tone={month,year:E.yearPillar(yr)};break}
 }
 if(calendarCache.size>420)calendarCache.clear();
 calendarCache.set(key,tone);
 return tone;
}
// 60일 뒤 같은 일진이 돌아올 때도 장면이 달라지도록 일련 날짜와 60일 구간을 함께 쓴다.
const extraTips=[
 ['길에서 만난 나무 한 그루의 달라진 곳을 찾아봐요.','{방향} 창문을 열어 잎이 흔들리는 소리를 잠시 들어요.','초록색 펜으로 새로 배우고 싶은 일에 밑줄을 그어 보세요.','{숫자}분 동안 미뤄 둔 첫 장을 펼쳐 읽어 보세요.','오늘 식탁에 초록 채소 한 가지를 더해 봐요.','늘 지나치던 꽃집 앞에서 마음에 드는 잎 하나를 눈에 담아요.','새 계획에 이름을 붙여 작은 쪽지에 적어 두세요.','오래된 사진에서 내가 자란 순간 하나를 찾아봐요.'],
 ['고마웠던 장면을 하나 골라 그 사람에게 문자로 들려주세요.','해가 지기 전 {방향} 하늘의 색을 살펴봐요.','따뜻한 빛이 드는 자리에 앉아 {숫자}분 동안 차를 마셔요.','다홍색이 담긴 사진을 한 장 찍어 오늘을 기록해요.','잘한 일 하나를 작은 소리로 읽고 하루를 닫아 봐요.','다음 만남에 꺼내고 싶은 반가운 소식을 골라봐요.','아침 햇살이 닿는 자리에 오늘 읽을 책을 놓아보세요.','따뜻한 한 끼를 차려 접시에 색을 하나 더해봐요.'],
 ['{방향} 선반에 늘 쓰는 물건의 자리를 정해 주세요.','조용한 길에서 발바닥이 닿는 감각을 천천히 느껴 봐요.','식탁 한 칸을 비워 편하게 쉬어 갈 곳을 만들어 보세요.','현관에서 손에 닿는 물건 한 가지를 제자리에 놓아봐요.','{숫자}분 동안 집 안의 익숙한 자리를 정돈해요.','오늘 가장 든든했던 한마디를 달력 한쪽에 옮겨 적어요.','좋아하는 그릇에 간단한 간식을 담아 봐요.','흙빛 표지의 수첩에 내일 지키고 싶은 약속 하나를 적어요.'],
 ['은빛 숟가락을 놓고 한 끼만큼은 화면을 멀리 두세요.','{방향} 서랍에서 다 쓴 물건 하나를 찾아 정리해요.','{숫자}분 동안 필요 없는 알림을 골라 정리해 봐요.','날짜가 지난 쪽지를 골라 책상 한쪽을 비워요.','여러 가지 계획 중 오늘 마칠 하나에만 표시해요.','깨끗이 닦은 거울 앞에서 오늘의 나에게 인사를 건네요.','클립 하나로 흩어진 메모를 한곳에 묶어 보세요.','내일 아침 바로 꺼낼 열쇠를 눈에 잘 보이게 놓아봐요.'],
 ['평소 좋아한 노래를 골라 끝까지 조용히 들어봐요.','{방향} 창가에 앉아 구름이 가는 쪽을 잠시 바라봐요.','물 한 잔을 따르고 다음 약속 전 {숫자}분을 비워두세요.','하루 끝에 남은 생각 한 줄을 남색 펜으로 적어 봐요.','오늘 들은 말 중 마음에 남은 곳에 밑줄을 그어 봐요.','익숙한 산책길에 물가가 있다면 잠시 발걸음을 늦춰요.','컵을 헹구는 동안 물 흐르는 소리에만 귀를 기울여요.','길게 쓴 메모를 덮고 한 호흡 쉰 뒤 다시 읽어 보세요.']
];
const moreNotes=[
 ['급한 결제라면 받는 곳과 금액을 소리 내어 읽어 보세요.','이번 주에 한번 쓰고 남겨 둔 물건을 떠올려 봐요.','미뤄 둔 정산 한 건을 마치면 한결 가벼워져요.'],
 ['짧은 답장에 내 걱정을 보태기 전에 한번 물어보세요.','둘이 좋아하는 작은 간식을 하나씩 골라봐요.','지금도 기억나는 다정한 장면을 구체적으로 들려줘요.'],
 ['시작 전에 어디까지 맡았는지 한 줄로 확인해 보세요.','처음 세운 목표에 맞게 중간 결과를 하나 정리해요.','가장 집중하기 좋은 시간에 밀린 한 가지를 끝내 봐요.'],
 ['답하기 어려운 부탁에는 생각할 시간을 먼저 달라고 해요.','오늘 대화에서 한 번쯤 상대의 마지막 말까지 기다려 봐요.','서로 알면 좋을 두 사람에게 소개해도 될지 물어봐요.'],
 ['오늘 꼭 하지 않아도 되는 일 하나를 다음 칸으로 옮겨 봐요.','일과 일 사이 잠깐 창밖을 바라보는 시간을 넣어요.','아껴 둔 기운을 좋아하는 취미 한 가지에 써봐요.'],
 ['약속 장소와 출구가 맞는지 출발 전에 한 번 더 봐요.','가는 길에 들를 곳을 한 줄로 적어 동선을 맞춰요.','가까운 전시나 작은 서점에 잠시 들러 보세요.']
];
function dayReading(p,day,round,tone,serial){
 const A=root.TJ_ANALYSIS,self=A.STEM_EL[p.stem],sky=A.STEM_EL[day.stem],earth=A.BR_EL[day.branch];
 const kind=e=>(e-self+5)%5;
 const fit=e=>e===p.first?12:e===p.second?6:(p.top&(1<<e))?-10:-4;
 const tint=(fit(sky)*3+fit(earth)*2)/5;
 const hasBranch=Number.isInteger(p.branch)&&p.branch>=0&&p.branch<12;
 const diff=hasBranch?Math.abs(day.branch-p.branch):-1;
 const link=!hasBranch?0:diff===6?-2:(p.branch+day.branch)%12===1?2:[0,4,8].includes(diff)?1:0;
 const tandem=link===2?'육합':link===-2?'충':diff===0?'같은 일지':link===1?'삼합 두 글자':'';
 const mon=tone?.month,yr=tone?.year;
 const cycle=round+day.branch+p.stem+(hasBranch?p.branch:0)+(mon?mon.branch+mon.stem+yr.stem:0);
 const monthEl=mon?A.BR_EL[mon.branch]:earth;
 const yearEl=yr?A.STEM_EL[yr.stem]:sky;
 // 지지 한 바퀴를 네 계절로 나눠 이동운에만 변화 폭을 반영한다.
 const movement=!hasBranch?0:[3,9].includes(diff)?14:diff===6?7:[0,5,7].includes(diff)?-3:1;
 // 일간과 일진 천간의 음양이 같은지에 따라 분야별로 1~2점씩만 조절한다.
 const polarity=day.stem%2===p.stem%2?1:-1;
 const areas=fields.map(([label,weights,weight,icon,lines],idx)=>{
   const season=tone?Math.round((weights[kind(monthEl)]*2+weights[kind(yearEl)]+fit(monthEl))/9):0;
   const score=Math.max(40,Math.min(99,Math.round(71+tint+weights[kind(sky)]+weights[kind(earth)]*.55+weight*link+polarity*[2,-2,1,2,-1,-2][idx]+(idx===5?movement:0)+season)));
   const band=score>=83?2:score>=69?1:0;
   const index=(serial+Math.floor(serial/60)+idx+p.stem+(hasBranch?p.branch:0)+p.first)%4;
   return {label,icon,score,note:[...lines[band],moreNotes[idx][band]][(index+4)%4]};
 });
 const total=Math.round(areas.reduce((sum,f)=>sum+f.score,0)/areas.length);
 const ranked=areas.map((_,i)=>i).sort((a,b)=>areas[b].score-areas[a].score);
 const best=ranked[0],care=ranked[areas.length-1];
 // 일진에 첫 기운이 이미 있으면 두 번째를 더한다. 두 기운이 모두 있으면 첫 기운을 기준으로 삼는다.
 const present=e=>sky===e||earth===e;
 const extra=present(p.first)&&!present(p.second);
 const pick=extra?p.second:p.first;
 const [element,color,swatch,numbers,tips]=charms[pick];
 const dirs=A.DIRS.filter(d=>d.el===pick);
 const dir=dirs[Math.abs(cycle+Math.floor(round/6))%dirs.length];
 const number=numbers[Math.abs(cycle+Math.floor(day.stem/2)+Math.floor(round/6))%2];
 const reason=extra?`오늘 일진에 ${A.EL_K[p.first]} 기운이 있어요. 내게 두 번째로 필요한 ${A.EL_K[pick]} 기운을 더해 봐요.`:
   present(pick)?`내게 필요한 ${A.EL_K[pick]} 기운이 오늘 일진에도 있어요. 그 기운을 살려 봐요.`:`내게 필요한 ${A.EL_K[pick]} 기운이 오늘 일진에는 없어, 일상에서 보태면 좋아요.`;
 const direction=dir.name+'쪽';
 const options=tips.concat(extraTips[pick]);
 const cursor=serial+Math.floor(serial/60)+pick+p.stem+(hasBranch?p.branch:0);
 const tip=options[((cursor%options.length)+options.length)%options.length].replace('{방향}',direction).replace('{숫자}',String(number));
 const lucky={element,han:A.EL_H[pick],ko:A.EL_K[pick],color,swatch,number,direction,angle:dir.deg,tip,reason};
 return {total,areas,best,care,lucky,relation:tandem};
}
function daily(p,instant=Date.now()){
 if(!p||!Number.isFinite(instant)||![p.stem,p.first,p.second].every(Number.isInteger)||p.stem<0||p.stem>9||!charms[p.first]||!charms[p.second]||p.first===p.second)return null;
 const date=new Date(instant+32400000),y=date.getUTCFullYear(),m=date.getUTCMonth()+1,d=date.getUTCDate();
 const day=root.SajuEngine.dayInfo(y,m,d);
 if(!day)return null;
 const i=root.TJ_ANALYSIS.STEM_EL[day.stem],kind=(i-root.TJ_ANALYSIS.STEM_EL[p.stem]+5)%5;
 const name=root.TJ_CONTENT.DAY_MASTER[p.stem].name.split('(')[0],sign=root.SajuEngine.STEMS_KO[day.stem]+root.SajuEngine.BRANCHES_KO[day.branch]+'일';
 // 열흘 뒤 같은 천간으로 돌아와도 네 차례 다른 장면을 꺼낸다. 기기 시간대와 상관없이 한국 자정에 바뀐다.
 const round=Math.floor((Math.floor(date.getTime()/86400000)-day.stem)/10);
 const turn=((round+p.stem+p.first+2*p.second)%4+4)%4;
 const [subject,advice,caution,thought]=letters[kind][2*turn+day.stem%2];
 const tone=seasonAt(y,m,d),fortune=dayReading(p,day,round,tone,Math.floor(date.getTime()/86400000));
 const E=root.SajuEngine,signOf=v=>E.STEMS_KO[v.stem]+E.BRANCHES_KO[v.branch];
 const until=tone?Math.ceil((Date.parse(tone.month.end.slice(0,10)+'T00:00:00Z')-Date.UTC(y,m-1,d))/86400000):null;
 const period=tone?signOf(tone.year)+'년 '+signOf(tone.month)+'월 · '+tone.month.termName:'';
 return {day:date.toISOString().slice(0,10),date:m+'월 '+d+'일 · '+sign,until,period,name,subject,intro:(day.stem%2?later:mood)[kind],advice,caution,thought,why:fortune.lucky.reason,...fortune};
}
const namesOfDay=['오늘','내일','모레'];
function ofDate(msg,offset){
 return offset?msg.replace(/오늘은/g,offset===2?'모레는':'내일은').replace(/오늘/g,namesOfDay[offset]):msg;
}
function fieldNote(x,index,offset=0){
 const f=x.areas[index];
 const tag=f.score===x.areas[x.best].score?'가장 좋은 흐름':f.score===x.areas[x.care].score?'한 번 더 살펴요':f.score>=83?'기회를 살려요':f.score>=69?'평소 리듬대로':'여유를 두세요';
 return `<p class="luckAdvice"><b>${f.label} · ${tag}</b>${ofDate(f.note,offset)}</p>`;
}
function morningPage(p,offset,instant=Date.now()){
 const x=daily(p,instant+offset*86400000);
 if(!x)return '<p>이 날짜의 달력 자료가 없습니다.</p>';
 const t=namesOfDay[offset],l=x.lucky;
 const days=Array.from({length:7},(_,i)=>daily(p,instant+(offset-6+i)*86400000));
 const delta=x.total-(days[5]?.total??x.total);
 const change=delta===0?'전날과 같은 점수':'전날보다 '+Math.abs(delta)+'점 '+(delta>0?'높아요':'낮아요');
 const week=days.every(Boolean)?`<details class="luckFold"><summary>${change} · 7일 흐름</summary>
 <div class="weekDots">${days.map(a=>`<div><b>${a.total}</b><i style="height:${a.total-30}px"></i><small>${+a.day.slice(5,7)}/${+a.day.slice(-2)}</small></div>`).join('')}</div>
 <p>선택한 날까지 일주일을 같은 기준으로 다시 계산했어요. 점수는 하루를 계획할 때 가볍게 참고해 주세요.</p></details>`:'';
 const next=offset===0?daily(p,instant+86400000):null;
 const points=x.areas.map((f,i)=>`<button type="button" data-act="fortuneField" data-axis="${i}" aria-controls="luckDetail" aria-pressed="${i===x.best}">
  <span>${f.label}</span><strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${f.icon}"/></svg>${f.score}<small>점</small></strong>
 </button>`).join('');
 const first=x.areas[x.best],last=x.areas[x.care];
 const captions=['작은 돈을 챙기는 날','마음을 건네는 날','한 가지를 해내는 날','사람이 힘이 되는 날','내 리듬을 찾는 날','움직일수록 좋은 날'];
 return `<section class="dayReading" data-day="${x.day}" data-look="${offset}">
 <div class="luckHero">
   <div class="luckDial" aria-label="${t}의 종합운 ${x.total}점">
    <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="55" class="dialMarks"/><circle cx="60" cy="60" r="47"/><circle cx="60" cy="60" r="47" class="dialProgress" pathLength="100" stroke-dasharray="${x.total} 100" transform="rotate(-90 60 60)"/></svg>
    <span>종합운</span><strong>${x.total}<small>점</small></strong>
   </div>
   <div class="luckIntro"><p>${x.date}</p><h3>${first.score>=70?captions[x.best]:'여유를 두는 날'}</h3><p>${t}${offset===2?'는':'은'} <b>${first.label}</b>이 ${x.areas.some(f=>f!==first&&f.score===first.score)?'공동 1위예요.':'가장 좋아요.'}<br>${last.label}은 한 번 더 살펴요.</p></div>
 </div>
 <p class="luckLabel"><b>분야별 운세</b><span>점수를 눌러 조언을 보세요</span></p>
 <div class="luckTopics" role="group" aria-label="분야별 운세 점수와 조언">${points}</div>
 <div id="luckDetail" aria-live="polite">${fieldNote(x,x.best,offset)}</div>
 <p class="subtle">재물운은 일상에서 돈을 쓰고 챙기는 습관을 살펴요. 주식 종목이나 투자 시점과 무관해요.</p>
 ${week}
 ${next?`<p class="dayHint"><b>내일 미리보기 · ${next.areas[next.best].label}</b>${ofDate(next.areas[next.best].note,1)}${x.until==null?'':`<small>${x.until===0?'오늘 오후 월주가 바뀌어요.':'다음 절입까지 '+x.until+'일 남았어요.'}</small>`}</p>`:''}
 <section class="luckGuide"><div class="luckGuideTop">
  <span class="luckSeal" aria-hidden="true">${l.han}</span>
  <h3>${t}${offset===2?'는':'은'} <em>${l.element}(${l.ko})</em> 기운을 가까이</h3>
 </div>
 <div class="luckThings">
   <div><small>좋은 방향</small><b><svg class="luckCompass" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11"/><g transform="rotate(${l.angle} 12 12)"><path d="M12 3 16 12H8Z"/><path d="M12 21 8 12H16Z" opacity=".35"/></g></svg>${l.direction}</b></div>
   <div><small>행운의 색</small><b><i aria-hidden="true" style="background:${l.swatch}"></i>${l.color}</b></div>
   <div><small>행운의 숫자</small><b>${l.number}</b></div>
 </div>
 <p class="luckTip">${l.tip}</p><p class="luckReason">${ofDate(l.reason,offset)}</p>
 </section>
 <details class="luckFold" open><summary>호선생의 아침 편지 · ${ofDate(x.subject,offset)}</summary>
 <p>${x.name}의 아침입니다. ${ofDate(x.intro,offset)}</p>
 <p><b>작은 실천</b>${ofDate(x.advice,offset)}</p><p><b>한 번 더 살필 일</b>${ofDate(x.caution,offset)}</p><p><b>하루 한 질문</b>${ofDate(x.thought,offset)}</p></details>
 <details class="luckFold"><summary>점수와 행운의 선택은 어떻게 정했나요?</summary>
 <p>한국 시간 자정에 날짜가 바뀌어요. 태어난 날의 기운(${x.name})과 ${x.date.split(' · ')[1]}의 두 글자를 비교하고, 내게 필요한 오행이 있는지 살폈어요. ${x.period?'한국 시간 정오의 '+x.period+' 기준으로 월지와 연간의 오행도 조금씩 반영했어요. ':''}두 날의 음양에 따라 분야별로 1~2점을 조절해요.${x.relation?' 두 날의 지지 관계는 ‘'+x.relation+'’으로 읽었어요.':''}</p>
 <p>재물운은 자원을 다루는 힘, 직장·학업운은 책임을 맡는 힘에 무게를 뒀어요. 애정운은 마음의 표현, 대인운은 협력, 이동운은 두 날의 지지 사이 거리를 더 살폈어요. 활력운은 쉬고 움직이는 리듬을 뜻해요.${p.known===false?' 태어난 시간을 몰라 시주를 빼고 계산했어요.':''}</p>
 <p>종합운은 여섯 점수의 평균을 반올림한 값이에요. (${x.areas.map(f=>f.score).join(' + ')}) ÷ 6 ≈ ${x.total}점</p>
 <p>점수는 100점 기준으로 호선생이 만든 오락용 해석이에요. 방향과 색, 숫자는 오행에 맞춰 고른 상징이에요. 중요한 결정은 실제 상황을 살펴 내려 주세요.</p></details></section>`;
}
function interest(type){
 if(cloud)return panel(type==='guide'?'guide':'daily_view');
 if(!opted)return '';
 return `<button class="shareOutline interest" data-act="interest" data-kind="${type}">${type==='guide'?'한 쌍 4,900원':'월 900원'}이라면 관심 있어요</button>`;
}
function morning(p,canChange=false){
 const sample=!!p.example;
 return `<div class="dayUser"><span>${sample?'가상 예시':'내 사주'} · ${root.TJ_CONTENT.DAY_MASTER[p.stem].name.split('(')[0]} 일간</span>
 ${canChange?`<button type="button" data-act="morningBirth">${sample?'내 사주로 보기':'다른 사주로 보기'} <span aria-hidden="true">›</span></button>`:'<small>한국 시간 기준</small>'}</div>
 <div class="tasteTabs dayTabs" role="group" aria-label="날짜 선택">${namesOfDay.map((n,i)=>`<button type="button" data-act="tomorrow" data-offset="${i}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
 <div id="morningBody">${morningPage(p,0)}</div>
 <p class="subtle luckNotice">오락용 무료 풀이 · 월 900원 구독은 준비 중이에요. 결제와 자동 발송은 없어요.</p>${interest('daily')}`;
}
function dailyText(x){
 const l=x.lucky;
 return ['[호선생의 오늘 운세]',x.date+' · '+x.name+' · 종합운 '+x.total+'점',
   x.areas.slice(0,3).map(f=>f.label+' '+f.score+'점').join('  '),x.areas.slice(3).map(f=>f.label+' '+f.score+'점').join('  '),
   x.areas[x.best].label+' · '+x.areas[x.best].note,x.areas[x.care].label+' · '+x.areas[x.care].note,
   '행운의 선택 · '+l.element+'('+l.ko+') · '+l.direction+' · '+l.color+' · 숫자 '+l.number,l.tip,'하루 한 질문 · '+x.thought,'오락용 풀이입니다.'].join('\n');
}
root.HS_LAUNCH=Object.freeze({cloud,entry,groupEnabled,standalone,enabled,toggle,count,info,panel,observe,vote,daily,dailyText,morning,morningPage,fieldNote,interest});
})(typeof window!=='undefined'?window:globalThis);
