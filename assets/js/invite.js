// 첫 화면 초대와 풀이 공유를 분리한다. 현재 주소나 입력 원본을 공유 주소로 사용하지 않는다.
(function(){
'use strict';
// 호선생의 사주풀이 웹 공개 키. 카카오 콘솔에서 두 앱의 공통 도메인으로 제한한다.
const kakaoKey='861fc3d39ea501adebc764fe6156238b';
const managed=!!window.HS_LAUNCH?.enabled;
const cloud=!!window.HS_LAUNCH?.cloud;
const base=managed?location.origin+'/':'https://freejcj87-gif.github.io/';
const topics={
 stock:{url:base+(cloud?'stock/':'geurujabi/'),name:'그루잡이',title:'그루잡이 · 사주로 찾는 나의 주식',
   question:'나의 투자 기질은?',button:'내 기질 알아보기',
   description:'아홉 가지 기질 중 나는 어떤 호선생일까요? 사주로 투자 기질과 종목 궁합을 풀어 보세요. 오락용 풀이이며 투자 권유가 아닙니다.',
   alt:'주판과 저울 앞에 앉은 그루잡이 호선생',qr:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA/jmuP4BBA3EQQC6fqSugF1WF9dALpoPi6AQV12EEA/qqqv4AASUGAABibJm0AFrFTtJAB+t8waABLlQfgAJ4rpcIBYdJbZwC7vgsOgEweLHYAB7Qq7EATtmN0sAgin3FoBm7412gDPOlkxADq44tpAPfylzKACNUcXkA/sFr/QAAfj1EQD+SFKugEEO9MbALoMifiAXQr4bEAut4RnYBBYBFsAD+O0qcgAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='},
 home:{url:base+(cloud?'home/':'teojabi/'),name:HOME_LABELS.name,...HOME_LABELS.invite,qr:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA/mouP4BBUyxQQC6UG2ugF13AtdALqeLC6AQTeH0EA/qqqv4AAZt3AABezNHtAA7b2YcAP9u4U+AJBehuQA97Vp8IAOekqoABWBYIqAD542aNAMepePgASHN+FcA55i3FoBgh1EHQDnEVqVgFpUd68AJN5ZXuARkEBmQA3/ob/QAActNFgD+dVmqAEFXQMeALrrPfmAXWsVq0AuizpnYBBXVEdwD+WCPYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='}
};
if(cloud){
 for(const key of ['stock','home']){
  const host=location.hostname==='hosaju.kr'?'brand':'stage';
  const code=document.querySelector('meta[name="hs-qr-'+host+'-'+key+'"]')?.content;
  if(code)topics[key].qr=code;
 }
}
const published=!!window.HS_LAUNCH?.standalone||Object.values(topics).some(t=>[t.url,t.url+'index.html'].includes(location.origin+location.pathname));
function address(product,fragment){
 if(cloud&&published){
   const [,part,token]=fragment.split('/');
   const route={bond:'love',group:'group',manual:'shop',morning:'daily'}[part];
   if(typeof route==='string')return base+route+'/'+fragment;
   if(part==='with'&&window.HS_TOGETHER.decode(token||'',product)?.ask)return base+'love/'+fragment;
   if(part==='with'){
     const p=window.HS_SOCIAL.single(token,product)?.profile||window.HS_TOGETHER.decode(token||'',product);
     if(p?.kind===0)return base+'me/'+fragment;
     if(!p&&window.HS_LAUNCH?.standalone)return location.origin+location.pathname+fragment;
   }
   if(['reading','year'].includes(window.HS_LAUNCH?.entry))return base+(window.HS_LAUNCH.entry==='year'?'year':'me')+'/'+fragment;
 }
 return published?topics[product].url+fragment:fragment;
}
function syncMeta(product){
 if(!published||window.HS_LAUNCH?.standalone)return;
 const t=topics[product];
 const tags={url:t.url,site_name:t.name,title:t.title,description:t.description,image:t.url+'assets/img/og.jpg','image:alt':t.alt};
 for(const [name,value] of Object.entries(tags)){
   const meta=document.querySelector(`meta[property="og:${name}"]`);
   if(meta)meta.content=value;
 }
 const canonical=document.querySelector('link[rel="canonical"]');
 if(canonical)canonical.href=t.url;
}
// 41칸에는 사방 네 칸의 여백도 포함된다. 검증도구의 check_qr.py로 생성·판독 확인.
function drawQR(g,product,x,y){
 const data=atob(topics[product].qr);
 g.fillStyle='#fff';g.fillRect(x,y,205,205);
 g.fillStyle='#102634';
 for(let i=0;i<41*41;i++){
   if(data.charCodeAt(i>>3)&(128>>(i&7)))g.fillRect(x+(i%41)*5,y+Math.floor(i/41)*5,5,5);
 }
}
function message(product,token){
 const t=topics[product];
 if(!token)return t;
 if(token.startsWith('s1.')){
   const data=window.HS_SOCIAL.single(token,product);
   if(!data)throw Error('공유 주소를 확인해 주세요.');
   const baseCard=message(product,token.split('.')[2]);
   const path='#'+product+'/with/'+token;
   const url=published?address(product,path):location.protocol==='file:'?path:location.origin+location.pathname+path;
   return {...baseCard,url,title:window.HS_SOCIAL.flavors[data.heat]+' · '+baseCard.title};
 }
 if(/^(q1|g1|live1)\./.test(token)){
   const data=window.HS_SOCIAL.special(token,product);
   if(!data)throw Error('공유 주소를 확인해 주세요.');
   const path='#'+product+'/'+data.path+'/'+token;
   const url=published?address(product,path):location.protocol==='file:'?path:location.origin+location.pathname+path;
   return {...data,url};
 }
 if(token.startsWith('r1.')){
   const bond=window.HS_BOND,pair=bond.unpack(token,product);
   if(!pair)throw new Error('올바른 궁합 코드가 아닙니다.');
   const r=bond.match(pair.a,pair.b,pair.mode);
   return {url:cloud?address(product,'#'+product+'/bond/'+token):t.url+'#'+product+'/bond/'+token,title:r.p.alias+' ♥ '+r.q.alias+' · '+r.mode.name+' 궁합',
     description:r.story.title+'. 두 사람이 서로에게 힘이 되는 순간을 확인해 보세요.',
     button:'우리 궁합 보기',image:'bond.jpg'};
 }
 const duo=window.HS_TOGETHER,profile=duo.decode(token,product);
 if(!profile)throw new Error('올바른 풀이 코드가 아닙니다.');
 const d=duo.describe(profile,product);
 if(profile.ask){
   const label=window.HS_BOND.modes[profile.mode||0].name;
   return {url:cloud?address(product,'#'+product+'/with/'+token):t.url+'#'+product+'/with/'+token,title:'나와 '+label+' 궁합 볼래요?',
     description:'내 사주 풀이를 보냈어요. 생일과 시간만 더하면 두 사람의 이야기가 펼쳐져요.',
     button:'사주 보고 궁합 풀기',image:'bond.jpg'};
 }
 if(!profile.kind){
   const piece=window.HS_READING.summary(profile),path='#'+product+'/with/'+token;
   return {url:cloud?address(product,path):t.url+path,title:(profile.example?'예시':'내')+' 사주 편지 · '+piece.name,description:piece.hook,button:'풀이와 궁합 보기',image:'share-letter.jpg'};
 }
 return {
   url:t.url+'#'+product+'/with/'+token,
   title:(profile.example?'예시':'내')+' 사주 풀이 · '+d.name+(d.title?' · '+d.title:''),
   description:d.image+'의 기운을 타고났어요. 내 풀이를 보고 우리 둘의 궁합도 확인해 보세요.'+(product==='stock'?' 오락용 풀이이며 투자 권유가 아닙니다.':''),
   button:'풀이와 궁합 보기',image:profile.kind?'og.jpg':'bond.jpg'
 };
}
async function copy(product,token){
 try{await navigator.clipboard.writeText(message(product,token).url);return true}catch{return false}
}
function shareLink(product,token){
 const {title,description,url}=message(product,token);
 return navigator.share({title,text:description,url});
}
// 도메인이 일치하고 공개 키가 설정된 경우에만 초대창을 열 때 로드한다.
const kakaoDomains=cloud?(document.querySelector('meta[name="hs-kakao-origins"]')?.content||'').split(' '):[];
const configured=published&&(!managed||kakaoDomains.includes(location.origin))&&!!kakaoKey;
let pending;
function prepareKakao(){
 if(!configured)return Promise.resolve(false);
 if(!pending){
   pending=new Promise(resolve=>{
     const script=document.createElement('script');
     script.src='https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
     script.integrity='sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';
     script.crossOrigin='anonymous';script.referrerPolicy='no-referrer';
     script.onerror=()=>{script.remove();pending=null;resolve(false)};
     script.onload=()=>{
       try{
         const sdk=window.Kakao;
         if(!sdk.isInitialized())sdk.init(kakaoKey);
         resolve(sdk.isInitialized()&&typeof sdk.Share?.sendDefault==='function');
       }catch{resolve(false)}
     };
     document.head.appendChild(script);
   });
 }
 return pending;
}
function sendKakao(product,token){
 const t=message(product,token),link={mobileWebUrl:t.url,webUrl:t.url};
 return window.Kakao.Share.sendDefault({
   objectType:'feed',
   content:{title:t.title,description:t.description,imageUrl:topics[product].url+'assets/img/'+(t.image||'og.jpg'),imageWidth:1200,imageHeight:630,link},
   buttons:[{title:t.button,link}]
 });
}
window.HS_INVITE=Object.freeze({address,syncMeta,drawQR,copy,shareLink,configured,prepareKakao,sendKakao,message,details:product=>topics[product]});
})();
