// 공유용 주소는 공개 첫 화면 두 개로 한정한다. 사용자 정보와 현재 URL을 받지 않는다.
(function(){
'use strict';
// 호선생의 사주풀이 웹 공개 키. 카카오 콘솔에서 두 앱의 공통 도메인으로 제한한다.
const kakaoKey='861fc3d39ea501adebc764fe6156238b';
const base='https://freejcj87-gif.github.io/';
const topics={
 stock:{url:base+'geurujabi/',name:'그루잡이',title:'그루잡이 · 사주로 찾는 나의 주식',
   question:'나의 투자 기질은?',button:'내 기질 알아보기',
   description:'아홉 가지 기질 중 나는 어떤 호선생일까요? 사주로 투자 기질과 종목 궁합을 풀어 보세요. 오락용 풀이이며 투자 권유가 아닙니다.',
   alt:'주판과 저울 앞에 앉은 그루잡이 호선생',qr:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA/jmuP4BBA3EQQC6fqSugF1WF9dALpoPi6AQV12EEA/qqqv4AASUGAABibJm0AFrFTtJAB+t8waABLlQfgAJ4rpcIBYdJbZwC7vgsOgEweLHYAB7Qq7EATtmN0sAgin3FoBm7412gDPOlkxADq44tpAPfylzKACNUcXkA/sFr/QAAfj1EQD+SFKugEEO9MbALoMifiAXQr4bEAut4RnYBBYBFsAD+O0qcgAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='},
 home:{url:base+'teojabi/',name:HOME_LABELS.name,...HOME_LABELS.invite,qr:'AAAAAAAAAAAAAAAAAAAAAAAAAAAA/mouP4BBUyxQQC6UG2ugF13AtdALqeLC6AQTeH0EA/qqqv4AAZt3AABezNHtAA7b2YcAP9u4U+AJBehuQA97Vp8IAOekqoABWBYIqAD542aNAMepePgASHN+FcA55i3FoBgh1EHQDnEVqVgFpUd68AJN5ZXuARkEBmQA3/ob/QAActNFgD+dVmqAEFXQMeALrrPfmAXWsVq0AuizpnYBBXVEdwD+WCPYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=='}
};
const published=Object.values(topics).some(t=>[t.url,t.url+'index.html'].includes(location.origin+location.pathname));
function address(product,fragment){
 return published?topics[product].url+fragment:fragment;
}
function syncMeta(product){
 if(!published)return;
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
async function copy(product){
 try{await navigator.clipboard.writeText(topics[product].url);return true}catch{return false}
}
function shareLink(product){
 const {title,description,url}=topics[product];
 return navigator.share({title,text:description,url});
}
// 도메인이 일치하고 공개 키가 설정된 경우에만 초대창을 열 때 로드한다.
const configured=published&&!!kakaoKey;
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
function sendKakao(product){
 const t=topics[product],link={mobileWebUrl:t.url,webUrl:t.url};
 return window.Kakao.Share.sendDefault({
   objectType:'feed',
   content:{title:t.title,description:t.description,imageUrl:t.url+'assets/img/og.jpg',imageWidth:1200,imageHeight:630,link},
   buttons:[{title:t.button,link}]
 });
}
window.HS_INVITE=Object.freeze({address,syncMeta,drawQR,copy,shareLink,configured,prepareKakao,sendKakao,details:product=>topics[product]});
})();
