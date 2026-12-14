// 한 기기 입력, 참여 링크 이어 붙이기와 선택형 실시간 모임을 같은 조합 엔진으로 처리한다.
(function(root){
'use strict';
const S=root.HS_SOCIAL,D=root.HS_TOGETHER,live=HS_LAUNCH.enabled;
const by=id=>document.getElementById(id);
function honors(items){
 const x=S.group(items),n=x.people.map(p=>p.name),duo=p=>n[p.i]+' · '+n[p.j];
 const prizes=[
 ['모임의 리더',x.leader.name,'의견을 모으고 역할을 나누는 대화·협업의 힘이 커요. 다음 약속의 선택지를 두 개로 좁혀 주세요.'],
 ['여행 전 꼭 상의할 둘',duo(x.travel),'여행 호흡 '+x.travel.trip+'점. '+x.travel.f.cards[3].advice+' 첫날의 기상 시각부터 맞춰 보세요.'],
 ['회비를 챙길 사람',x.cashier.name,'재물 분야에서 여러 사람에게 힘을 보태요. 사용 내역은 다 같이 확인해요.'],
 ['서로의 귀인',duo(x.kind),'마음을 보태고 대화하는 호흡이 좋아요. '+x.kind.f.scene],
 ['같이 일해 볼 짝꿍',duo(x.business),'동업 궁합 '+x.business.work.score+'점. '+x.business.work.cards[4].advice],
 ['우리 모임의 중심',x.star.name,'친구 궁합 평균 '+x.star.mean+'점. 서로 말문을 트기 어려운 두 사람을 이어 주세요.']
 ];
 const jobs=['먼저 안부를 묻는 사람','이야기의 실마리를 찾는 사람','비용을 한 번 더 살피는 사람','다 같이 쉬는 시간을 챙기는 사람','계획을 끝까지 챙기는 사람'];
 const tips=p=>p.f.cards[p.f.low];
 return `<section class="paper simple circleAwards"><p class="bondKicker">우리 방 시상식　·　${items.length}명</p><h2>우리 모임에서 나는?</h2>
 <ol>${prizes.map(([name,winner,reason],i)=>`<li><i>0${i+1}</i><div><small>${name}</small><h3>${winner}</h3><p>${reason}</p></div></li>`).join('')}</ol>
 <details class="circleNote"><summary>어떻게 뽑았나요?</summary>세 명부터 열 명까지 가능한 모든 쌍을 살펴요. 리더와 회비 담당은 해당 분야에서 각자가 보태는 힘을 더하고, 중심은 친구 점수 평균으로 골라요. 귀인은 우정에 두 배, 여행은 생활에 두 배 비중을 둬요. 여행은 대화·생활·재물에서 가장 조율할 게 많은 조합이에요. 동점이면 모임에 먼저 들어온 순서예요. 지목은 가벼운 놀이고 회비·사업에 관한 실제 판단은 직접 상의하세요.</details></section>
 <section class="paper simple allRoles"><h2>모두에게 한 자리씩</h2>${x.people.map(p=>`<p><b>${p.name} · ${p.role}</b><span>${jobs[p.best]}</span></p>`).join('')}</section>
 <section class="paper simple allPairs"><h2>둘씩 만나면　${x.pairs.length}쌍</h2>
 <label class="subtle" for="pairFilter">누구의 조합이 궁금하세요?</label><select class="ctl" id="pairFilter"><option value="">전체 조합</option>${n.map((s,i)=>`<option value="${i}">${s}</option>`).join('')}</select>
 ${x.pairs.map(p=>`<details data-duet="${p.i} ${p.j}"><summary>${duo(p)} <b>${p.f.score}점</b></summary>
 <p>${n[p.i]} · ${p.f.p.alias}　${n[p.j]} · ${p.f.q.alias}</p><p>${p.f.scene}</p>
 <p>${p.f.cards.map(c=>c.name+' '+c.score).join(' · ')}</p><p>${tips(p).name}에서 한 걸음　${tips(p).advice}</p></details>`).join('')}</section>`;
}
function create(ui){
 let topic,items=[],token='',expired=false,form=false,busy=false,timer=0,epoch=0,proof='',warn='',demo=false,owner=false,mode='start',reported=false;
 const together=()=>token.startsWith('live1.');
 const prefix='hs.room.v2.',key=()=>prefix+topic+'.'+token;
 const ttl=86400000,valid=v=>/^[a-f0-9]{32}$/.test(v||'');
 let ends=0,delay=10000,paused=false,waitingExit=false,operation='',joining=false;
 // 방 주소와 무작위 확인값만 남긴다. 사주, 별칭, 생년월일은 저장하지 않는다.
 function readReceipt(){
   try{
     const v=JSON.parse(localStorage.getItem(key()));
     if(v&&valid(v.key)&&/^[a-f0-9]{16}$/.test(v.id)&&v.until>Date.now())return v;
     if(v)localStorage.removeItem(key());
   }catch{}
   return null;
 }
 function cleanup(){
   try{
     for(let i=localStorage.length-1;i>=0;i--){
       const k=localStorage.key(i);
       if(!k?.startsWith(prefix))continue;
       try{if(!(JSON.parse(localStorage.getItem(k))?.until>Date.now()))localStorage.removeItem(k)}
       catch{localStorage.removeItem(k)}
     }
   }catch{}
 }
 if(live)cleanup();
 function forgetReceipt(){
   try{localStorage.removeItem(key());sessionStorage.removeItem('hs.room.'+token)}catch{}
 }
 function reserve(secret){
   const v=readReceipt()||{key:secret,id:S.random(),until:Date.now()+ttl};
   v.until=Math.min(v.until,ends||Date.now()+ttl);
   if(v.until<=Date.now())throw Error('expired');
   localStorage.setItem(key(),JSON.stringify(v));
   const saved=readReceipt();
   if(!saved)throw Error('storage');
   return saved;
 }
 function stop(){clearTimeout(timer);epoch++;busy=false;waitingExit=false;operation='';joining=false}
 function clear(){
   stop();items=[];token='';proof='';owner=false;warn='';demo=false;expired=false;form=false;mode='start';reported=false;
   ends=0;paused=false;delay=10000;
 }
 function address(replace=true){ui.enter(topic,token,replace)}
 function open(t,s='',push=false){
   clear();topic=t;
   if(s==='demo')sample(false);
   else if(s){
    token=s;
    if(/^live1\.[a-f0-9]{32}$/.test(s)&&live){
     try{
       proof=readReceipt()?.key||sessionStorage.getItem('hs.room.'+token)||'';
       if(!valid(proof))proof='';
     }catch{}
     mode='live';request('read');return;
    }
    const data=S.unpack(s,t);
    if(!data){ui.broken();return}
    items=data;mode='saved';
   }
   if(push)address(false);
   draw();
 }
 function sample(push=true){
   clear();demo=true;token='demo';mode='saved';
   items=[[1988,4,18],[1990,5,15],[1991,5,12],[1993,10,18],[1995,12,9]].map(([year,month,day],i)=>{
     const rd=TJ_ANALYSIS.analyze({calendar:'solar',year,month,day,hour:13,minute:20,unknownTime:false,useTrueSolarTime:true,ziMode:'whole',moveYear:new Date().getFullYear()},SajuEngine,TJ_REGIONS);
     return S.member(D.profile(rd,'saju',true),i,String(i+1).padStart(16,'0'));
   });
   if(push)address(false);
   draw();
 }
 function names(){
    const used=new Set(items.map(x=>x.nick));
    return S.names.map((n,i)=>`<option value="${i}" ${used.has(i)?'disabled':''}>${n}</option>`).join('');
 }
 const action=(code,cap,css='shareOutline')=>`<button type="button" class="${css}" data-room="${code}" ${busy?'disabled':''}>${cap}</button>`;
 function draw(){
  if(!ui.active())return;
  const isLive=together(),canAdd=!demo&&items.length<10&&(!isLive||!proof);
  const start=`<section class="paper simple"><p class="bondKicker">3명부터 10명까지</p><h1>우리 단톡방 궁합</h1>
  <p class="bodytext">여행 가면 누가 길을 정하고, 누가 회비를 챙길까요? 모임에서 각자 맡을 역할과 모든 짝의 궁합을 살펴봐요.</p>
  ${live?action('create','한 방에 모여 보기','mainbtn'):''}
  ${action('relay',live?'참여 링크 이어 보내기':'첫 사람 입력하기',live?'shareOutline':'mainbtn')}
  <p class="subtle">${live?'한 방에서는 같은 링크에 동시 참여할 수 있어요. 참여 링크 방식은':'한 기기에서 차례로 입력하거나'} 최신 링크를 단톡방에 이어 보내세요. 각자 입력한 링크 두 개를 합칠 수도 있어요.</p>${action('demo','다섯 친구 예시 보기')}</section>`;
  const roster=`<section class="paper simple guests">
  <p class="bondKicker">${demo?'가상 예시':isLive?'같이 참여하는 방 · 최대 24시간':'단톡방 궁합 · 참여 링크'}</p>
  <h1>${items.length}명 모였어요 <small>/ 10명</small></h1>
  <div class="guestList">${S.labels(items).map((name,i)=>`<span>${name}${items[i].profile.example?' · 예시':''}</span>`).join('')}</div>
  <p class="bodytext">${items.length<3?(3-items.length)+'명이 더 참여하면 시상식이 열려요.':'모든 짝의 궁합을 아래에서 확인하세요.'}</p>
  ${canAdd&&!form?action('add',isLive?'내 별칭으로 참여하기':'나도 참여하기 · 한 명 추가','mainbtn'):''}
  ${!demo&&!form?action('invite',isLive?'단톡방에 같은 링크 보내기':'최신 참여 링크 보내기',canAdd?'shareOutline':'mainbtn'):''}
  ${!demo&&!form?`<p class="subtle">${isLive?'열어 둔 사람에게는 멤버가 자동으로 반영돼요. 방 주소가 있는 사람은 결과를 볼 수 있어요.':'이 방식은 자동으로 모이지 않아요. 참여할 때마다 새 링크를 보내 주세요. 동시에 등록했다면 아래에서 합쳐요.'}</p>`:''}
  ${!form&&!demo&&isLive?`<div class="roomOptions">${action('refresh','새로고침','link')}${proof?action('exit',owner?'방 닫기':'방에서 나가기','link'):''}</div>`:''}
  ${!form&&!demo&&!isLive?`<details id="mergeBox"><summary>참여 링크 두 개 합치기</summary><label for="joinUrl">같은 모임의 다른 참여 링크</label><input class="ctl" id="joinUrl" maxlength="650" autocomplete="off" spellcheck="false">${action('merge','지금 명단과 합치기')}</details>`:''}
  ${!form?action('again','새 모임 만들기','link'):action('cancel','명단으로 돌아가기','link')}</section>`;
  const editor=`<section class="paper simple roomInfo"><h2>${mode==='live'?'실시간 모임 참여':'참여할 사람 입력'}</h2>
  <label for="nickname">단톡방에서 사용할 별칭</label><select id="nickname" class="ctl">${names()}</select>
  <p class="subtle">${mode==='live'?(HS_LAUNCH.cloud?'별칭과 일주·오행 요약을 모임을 연 때부터 최대 24시간 동안 Cloudflare에서 처리해요. 방에서 나가면 내 정보가, 방을 닫으면 모든 참여 정보가 지워져요. <a href="/privacy/" target="_blank" rel="noopener noreferrer">처리 안내</a>':'별칭과 일주·오행 요약을 방을 만든 시점부터 최대 24시간 동안 시험 서버에 보관해요. 나가거나 서버를 끄면 지워져요.'):'참여 링크에는 별칭과 일주·오행 요약이 담겨요. 이미 보낸 링크는 회수할 수 없어요.'} ${mode==='live'?'나가기 확인값을 이 브라우저에 최대 24시간 보관해요. 같은 브라우저에서 링크를 다시 열어 퇴장할 수 있어요. ':''}링크가 있는 누구나 보고 전달할 수 있어요. 이름과 생년월일시 원문은 제외합니다.</p>
  <label class="ck"><input type="checkbox" id="allowRoom">만 14세 이상이며, 본인 또는 허락받은 만 14세 이상 참여자의 정보로 모임에 참여하고 공유에 동의해요.</label></section>`;
  const header=`<header class="mast headerline"><button data-act="newPair" class="brand"><span class="stamp">緣</span>인연잡이</button><button data-act="leavePair" class="switch">첫 화면</button></header>`;
  const footer=`<footer class="foot"><p>단톡방 궁합은 재미로 보는 관계 풀이예요.</p>${HS_LAUNCH.cloud?'<button data-act="portal">모든 풀이</button>':''}<button data-act="privacy">개인정보·이용 안내</button><button data-act="reset">입력 지우기</button></footer>`;
  const top=expired?`<section class="paper simple"><h2>모임을 찾을 수 없어요</h2><p class="bodytext">방이 닫혔거나 기한이 끝난 주소입니다.</p>${action('again','새 모임 만들기')}</section>`:items.length?roster:mode==='start'?start:form?action('cancel','‹ 모임 선택으로','roomBack'):`<section class="paper simple">${warn||'모임을 여는 중이에요.'}${warn?action('refresh','다시 확인'):''}</section>`;
  ui.paint(header+`<div class="circleWrap"><img src="${ui.art}" alt="등불 아래 다과를 나누는 호랑이 친구들"><div class="subarea">${top}${form?editor:''}</div>${form?ui.birth():''}<div role="status" id="roomStatus">${warn}</div>${!form&&items.length>=3?'<div class="subarea">'+honors(items)+'</div>':''}</div>`+footer);
  if(form&&items.length)by('nickname')?.scrollIntoView({block:'center'});
  if(!form&&items.length>=3&&!reported){reported=true;if(!demo)HS_LAUNCH.count('group_result',topic)}
 }
 function status(s){warn=s;const el=by('roomStatus');if(el)el.textContent=s}
 function schedule(){
  clearTimeout(timer);
   if(!together()||!live||!ui.active()||form||expired||paused)return;
   timer=setTimeout(()=>document.hidden?schedule():request('read',null,true),delay);
 }
 async function request(op,item=null,quiet=false){
   if(!live)return;
   if(busy){
     if(op==='exit'&&operation==='read'){waitingExit=true;status('새로고침이 끝나면 바로 나가요.')}
     return;
   }
   if(!quiet){paused=false;delay=10000}
   clearTimeout(timer);busy=true;operation=op;
   const ticket=epoch;
   if(!items.length&&!form)draw();
   const post={op,topic,room:op==='create'?'':token,key:proof,entry:item?S.pack([item],topic):''};
   if(op==='read')post.key=readReceipt()?.key||proof;
   const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8500);
   if(by('startBtn'))by('startBtn').disabled=true;
   try{
     const res=await fetch('/api/room',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',body:JSON.stringify(post),signal:controller.signal});
     if(ticket!==epoch||!ui.active())return;
     if(res.status===429){
       paused=true;
       if(ticket===epoch&&ui.active()){
         status('잠시 쉬었다가 새로고침해 주세요. 자동 확인을 멈췄어요.');
         if(!items.length&&!form)draw();
       }
       return;
     }
     const data=await res.json();
     if(ticket!==epoch||!ui.active())return;
     if(data.closed||res.status===404||op==='exit'&&res.ok){
       forgetReceipt();
       if(op==='exit'&&res.ok){clear();address();draw();ui.notice('모임에서 나왔어요.');return}
       items=[];form=false;expired=true;draw();return;
     }
     if(!res.ok){
       delay=Math.min(120000,delay*2);
       if(item&&res.status===409){proof='';forgetReceipt()}
       status(res.status===409?'방이 가득 찼거나 이미 참여했어요. 명단을 확인하세요.':'잠시 후 다시 시도해 주세요.');
       if(!items.length&&!form)draw();return;
     }
     const result=S.unpack(data.list,topic);
     if(!result||data.room!==token)throw Error();
     const oldIndex=by('pairFilter')?.value;
     const focusId=oldIndex?items[Number(oldIndex)]?.id:null;
     const changed=S.pack(items,topic)!==data.list||!!proof!==data.joined;
     delay=changed?10000:Math.min(60000,delay*2);
     if(Number.isFinite(data.expires))ends=data.expires;
     if(data.joined){
       proof=post.key;
       try{reserve(proof);sessionStorage.removeItem('hs.room.'+token)}catch{}
     }else{
       proof='';
       // 응답을 잃은 직후 조회가 먼저 도착할 수 있어 재시도용 확인값은 만료까지 유지한다.
     }
     owner=data.owner;items=result;mode='live';form=false;warn='';busy=false;
     if(item){ui.erase();HS_LAUNCH.count('group_join',topic)}
     if(!quiet||changed){
        const scroll=window.scrollY,focus=focusId?items.findIndex(x=>x.id===focusId):-1;
       draw();
       if(quiet){
          if(focus>=0&&by('pairFilter')?.options[focus+1]){by('pairFilter').value=String(focus);by('pairFilter').dispatchEvent(new Event('change',{bubbles:true}))}
         window.scrollTo(0,scroll);
       }
     }else status('');
   }catch{
     if(ticket===epoch&&ui.active()){
        delay=Math.min(120000,delay*2);
        status(item?'참여 응답이 늦어요. 같은 링크에서 명단을 다시 확인할 수 있어요.':'연결을 확인해 주세요. 모임을 불러오지 못했어요.');
       if(!form&&!items.length)draw();
     }
   }finally{
     clearTimeout(timeout);
      if(ticket===epoch&&ui.active()){
        busy=false;operation='';if(by('startBtn'))by('startBtn').disabled=false;
        document.querySelectorAll('[data-room]:disabled').forEach(b=>b.disabled=false);
        if(waitingExit){waitingExit=false;if(proof&&!expired){request('exit');return}}
        schedule();
      }
   }
 }
 async function submit(profile){
   profile={...profile,kind:0,known:false};
   if(!form||busy||joining||!by('allowRoom'))return;
   if(!by('allowRoom').checked){status('참여하기 전 공유 범위를 확인하고 동의해 주세요.');by('allowRoom').focus();return}
   const nick=+by('nickname').value;
   if(mode==='live'){
     const ticket=epoch,opening=!token;
     joining=true;
     try{
       const secret=S.random(16);
       if(opening){
         const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('hs:create:'+topic+':'+secret));
         if(ticket!==epoch||!form)return;
         token='live1.'+Array.from(new Uint8Array(buf,0,16),n=>n.toString(16).padStart(2,'0')).join('');
       }
       const send=async()=>{
         if(ticket!==epoch||!form)return;
         const ticketInfo=reserve(secret);
         proof=ticketInfo.key;
         if(opening)address();
         await request(items.length?'join':'create',S.member(profile,nick,ticketInfo.id));
       };
       if(root.navigator?.locks)await root.navigator.locks.request(key(),send);else await send();
     }catch{
       if(ticket===epoch){
         if(opening)token='';
         status('나가기 확인값을 저장할 수 없어요. 저장이 가능한 브라우저를 쓰거나 참여 링크 방식을 선택하세요.');
       }
     }finally{if(ticket===epoch)joining=false}
     return;
   }
   const p=S.member(profile,nick);
   if(items.length>=10)return;
   items.push(p);token=S.pack(items,topic);form=false;mode='saved';warn='';ui.erase();address();draw();HS_LAUNCH.count('group_join',topic);
 }
 function act(k){
   if(k==='invite'){ui.share(token);return}
   if(k==='refresh'){request('read');return}
   if(k==='exit'){
    if(root.confirm(owner?'이 방의 모든 참여 정보를 지우고 모임을 닫을까요?':'내 참여 정보를 지우고 방에서 나갈까요?'))request('exit');
    return;
   }
   if(k==='merge'){
    const value=by('joinUrl').value.trim().split('#').pop().split('/');
    try{
     if(value.length!==3||value[0]!==topic||value[1]!=='group')throw Error('같은 앱과 모임의 참여 주소를 넣어 주세요.');
     items=S.merge(items,S.unpack(value[2],topic),topic);token=S.pack(items,topic);address();warn='';draw();ui.notice('합쳤어요. 새 링크를 보내 주세요.');
    }catch(e){by('joinUrl').focus();status(e.message)}
    return;
   }
    if(k==='cancel'&&(busy||joining)){status('참여 여부를 확인하고 있어요. 잠시 기다려 주세요.');return}
    if(k==='cancel'&&together()&&proof){
      form=false;ui.erase();request('read');return;
    }
    stop();warn='';ui.erase();
   if(k==='again'){clear();address()}
   if(k==='demo'){sample();return}
   if(k==='cancel'){form=false;if(!items.length)mode='start'}
   else if(['create','relay','add'].includes(k)){
    if(k==='create'&&!live)return;
    if(!items.length)mode=k==='create'?'live':'saved';
    form=true;
   }
   draw();schedule();
 }
 return {open,act,submit,clear,stop};
}
root.HS_CIRCLE=Object.freeze({create,honors});
})(window);
