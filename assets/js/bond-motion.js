// 두 사람의 실제 글자가 부딪히는 네 장면. 기존 연출의 시계, 효과음, 건너뛰기와 동작 줄이기를 함께 쓴다.
(function(root){
'use strict';
const tau=2*Math.PI,clip=x=>Math.min(1,Math.max(0,x)),out=x=>1-(1-clip(x))**3;
const pace=1.27,impact=.51;
function setup(el,r){
 return {el,mode:'bond',r,hits:0,duration:r.phases.length*pace+1.5,mark:''};
}
function circle(g,x,y,r,color,line=0){
 g.beginPath();g.arc(x,y,r,0,tau);
 if(line){g.lineWidth=line;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
}
function heart(g,x,y,r,color){
 g.save();g.translate(x,y);g.scale(r/12,r/12);
 g.fillStyle=color;g.beginPath();g.moveTo(0,10);
 g.bezierCurveTo(-23,-5,-7,-17,0,-7);g.bezierCurveTo(7,-17,23,-5,0,10);g.fill();g.restore();
}
function blossom(g,x,y,r,color,angle){
 g.save();g.fillStyle=color;g.translate(x,y);g.rotate(angle);
 for(let j=0;j<5;j++){
  g.rotate(tau/5);g.beginPath();g.ellipse(0,-r*.54,r*.32,r*.52,0,0,tau);g.fill();
 }
 circle(g,0,0,r*.22,'#ffd985');g.restore();
}
function dial(g,t){
 g.save();g.rotate(t*.11);
 for(let j=0;j<60;j++){
  g.rotate(tau/60);const big=j%5===0;
  circle(g,0,156,big?2.2:.85,big?'#ffce90b8':'#f8c59288');
  if(big){
   g.strokeStyle='#ffdc9f42';g.lineWidth=.8;g.beginPath();g.arc(0,0,164,.05,.47);g.stroke();
   g.beginPath();g.arc(0,0,148,.1,.43);g.stroke();
  }
 }
 g.restore();
 for(let j=0;j<28;j++){
   const x=((j*73+t*14)%405)-202,y=((j*41+t*22)%420)-210;
   if(j%4===0)blossom(g,x,y,3+j%6,'#ffb5bd75',j+t);else circle(g,x,y,.9+j%3*.35,'#ffdeb688');
 }
}
function disk(g,text,side,x,y,angle,scale){
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
 const fill=g.createLinearGradient(-28,-43,32,46);
 fill.addColorStop(0,side<0?'#ffad90':'#fed5a1');fill.addColorStop(.32,side<0?'#dd6270':'#5b9190');fill.addColorStop(1,side<0?'#7e2645':'#24465b');
 g.shadowBlur=17;g.shadowColor=side<0?'#ff879b':'#ffdfa8';
 circle(g,0,0,48,fill);g.shadowBlur=0;
 circle(g,0,0,48,'#fed497',2);circle(g,0,0,43,'#ffe8c09c',1);
 for(let i=0;i<20;i++)circle(g,40*Math.sin(i*tau/20),40*Math.cos(i*tau/20),.9,'#ffe1acc4');
 g.fillStyle='#fff7dc';g.shadowColor='#481526';g.shadowBlur=4;g.font='bold 49px Batang,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,0,2);
 g.restore();
}
function shower(g,age,kind,big=false){
 const f=clip(age/(big?1.5:.8));
 if(!f||f>=1)return;
 const bounce=kind==='bounce',happy=kind==='heart';
 g.save();g.globalAlpha=(1-f)**.68;
 const wave=out(f)*(big?181:151);
 circle(g,0,0,wave,bounce?'#a3d2e0':'#ffdda2',2.5*(1-f)+.3);
 circle(g,0,0,wave*.81,'#ffd8ae77',.9);
 for(let i=0;i<(big?52:happy?33:21);i++){
   const ang=i*2.3999+.3,len=(42+(i*59)%138)*out(f*1.25);
   const x=Math.cos(ang)*len,y=Math.sin(ang)*len+74*f*f-22*f;
   g.save();g.translate(x,y);g.rotate(Math.sin(i*5)*.6+f*Math.sin(i));
   if(bounce){
    g.fillStyle=i%2?'#a0d9e6':'#ffe0b2';g.rotate(ang);
    g.beginPath();g.moveTo(8,0);g.lineTo(-5,2);g.lineTo(-9,-3);g.closePath();g.fill();
   }else if(happy&&i%3)heart(g,0,0,5+i%9,['#ff8c98','#fff0ba','#ffccd6','#ff4f77'][i%4]);
   else blossom(g,0,0,4+i%6,i%2?'#ffe4bd':'#f49992',f*4);
   g.restore();
 }
 g.restore();
}
function encounter(g,s,dt){
 const a=dt-impact,f=clip(dt/impact),z=clip(a/.72);
 const happy=s.kind==='heart',bounce=s.kind==='bounce';
 const close=48+106*(1-f*f);
 const rebound=happy?22*out(z*3):bounce?78*Math.sin(Math.min(1,z*1.55)*2.2):51*out(z*2.3);
 const x=close+rebound;
 const y=Math.sin(f*Math.PI)*32+(bounce?12*Math.sin(a*37)*Math.exp(-8*Math.max(a,0))*z:Math.sin(z*4)*6);
 g.save();g.globalAlpha=clip(dt*9)*clip((pace-dt)*9);
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    g.beginPath();g.moveTo(190*side,3+22*Math.sin(i+dt*4));
    g.bezierCurveTo(122*side,-110*side+i*24,88*side,130*side-i*23,side*x,side*y);
    g.lineWidth=i===0?2.5:.7;g.strokeStyle=i===0?'#ff7784':'#ffda90ac';g.stroke();
   }
   const jitter=bounce&&a>0?Math.sin(46*a)*.32*Math.exp(-4*a):0;
   disk(g,side<0?s.left:s.right,side,side*x,side*y,side*((1-f)*.7+jitter),.96+.09*Math.cos(z*12)*Math.exp(-3*z));
 }
 if(a>0){
   shower(g,a,s.kind);
   if(happy){
    const r=27*out(z*5)+8*Math.sin(z*11)*(1-z);
    g.shadowColor='#ffc7c2';g.shadowBlur=13;heart(g,0,0,r+3,'#fff1b5');heart(g,0,0,r,'#f74267');
   }else if(bounce){
    g.strokeStyle='#cdefff';g.shadowBlur=14;g.shadowColor='#8bc7ff';g.lineWidth=4;
    g.beginPath();g.moveTo(8,-44);g.lineTo(-11,-7);g.lineTo(9,-4);g.lineTo(-9,38);g.stroke();
   }else blossom(g,0,0,20*out(z*4),'#ffdaae',z);
 }
 g.restore();
}
function finish(g,r,dt){
 const z=clip(dt/1.5),s=out(z*4);
 g.save();g.scale(s,s);g.shadowBlur=18;g.shadowColor='#f68093';
 heart(g,0,0,116,'#ffd997');heart(g,0,0,113,'#af3753');g.shadowBlur=0;
 g.fillStyle='#fff4d9';g.font='bold 53px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
 g.fillText(Math.round(out(z*2)*r.score)+'',0,-14);
 g.font='600 14px sans-serif';g.fillText(r.mode.name+' 궁합',0,22);g.restore();
 shower(g,dt,r.score>=75?'heart':'wave',true);
}
function draw(v,t,strike){
 const {g,r}=v,i=Math.floor(t/pace),s=r.phases[i],dt=t-i*pace;
 const hit=dt>=impact;
 const mark=s?i+(hit?s.kind:'gather'):'reveal';
 if(v.mark!==mark){
   v.mark=mark;v.el.dataset.scene=s?(hit?s.kind:'gather'):'reveal';
   v.title.textContent=s?s.name:r.story.title;
   v.note.textContent=s?r.p.alias+'  ·  '+r.q.alias:r.mode.name+' 궁합을 풀었어요';
   v.result.textContent=s?(hit?s.word:'두 기운이 만나는 중'):r.p.alias+' ♥ '+r.q.alias;
   v.bottom.textContent=r.phases.map((b,j)=>!s||j<i||j===i&&hit?(b.kind==='heart'?'♥':b.kind==='bounce'?'ϟ':'✿'):'○').join('　');
   if(!s||hit)strike(!s?523:s.kind==='heart'?660:s.kind==='bounce'?247:440,!s||s.kind==='heart');
 }
 v.progress.style.transform='scaleX('+clip(t/v.duration)+')';
 dial(g,t);
 if(s)encounter(g,s,dt);else finish(g,r,t-r.phases.length*pace);
}
root.HS_BOND_MOTION=Object.freeze({draw,setup});
})(window);
