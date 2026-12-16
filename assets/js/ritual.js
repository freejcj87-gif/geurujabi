/* 호선생 · 사주와 주식의 전환 연출. 시간 단위는 초, 좌표는 중심 기준 400칸. */
(function(){
// 같은 계산 결과를 시간에 따라 그린다. 새 명식을 생성하거나 종목을 다시 고르지 않는다.
'use strict';
const A=window.TJ_ANALYSIS;
const tau=Math.PI*2, {sin,cos,PI}=Math;
const clamp=v=>Math.max(0,Math.min(1,v));
const seg=(t,a,b)=>clamp((t-a)/(b-a));
const smooth=v=>v*v*(3-2*v);
const ease=(t,a,b)=>smooth(seg(t,a,b));
const out=u=>1-(1-u)**3;
const mix=(a,b,t)=>a+(b-a)*t;
const serif='"Noto Serif KR","Batang","AppleMyungjo","Songti SC",serif';
const sans='"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif';
const mono='Consolas,"SFMono-Regular",monospace';
const ink='#0b222d',ivory='#fff4d6',gold='#f1cc83',jade='#94efd9';
const tone=['#93eaba','#ffab66','#efcb78','#e0e5ef','#8fcdfc'];
const deep=['#167453','#c14a18','#996320','#59677f','#205b92'];
const han=A.EL_K;
const timings={saju:5.05,stock:5.25};
const beat=[.62,.84,1.12,1.31,1.58,1.75,1.98,2.13];
const strikes=[2.02,2.28,2.51,2.72,2.90];
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let playing=null, audio=null, enabled=false;

function ray(g,x,y,r,c,a){
 if(a<=.001||r<=0)return;
 g.save();g.globalAlpha*=clamp(a);
 const v=g.createRadialGradient(x,y,0,x,y,r);
 v.addColorStop(0,c);v.addColorStop(.5,c+'55');v.addColorStop(1,c+'00');
 g.fillStyle=v;g.fillRect(x-r,y-r,2*r,2*r);g.restore();
}
function ring(g,x,y,r,c,w=1,a=1,start=0,arc=tau){
 if(a<=0||r<=0)return;
 g.save();g.globalAlpha*=clamp(a);g.lineWidth=w;g.strokeStyle=c;
 g.beginPath();g.arc(x,y,r,start,start+arc);g.stroke();g.restore();
}
function disc(g,x,y,r,c){
 if(r<=0)return;
 g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill();
}
function mark(g,x,y,r,c){
 if(r<.1)return;
 g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);
 for(let i=0;i<4;i++){
   const a=PI*i/2;
   g.quadraticCurveTo(x,y,x+cos(a)*r,y+sin(a)*r);
 }
 g.fill();
}
function line(g,x,y,u,v,w,c){
 g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
}
function text(g,value,x,y,size,c,weight=700,font=serif,limit=380){
 g.font=weight+' '+size+'px '+font;g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=c;g.fillText(value,x,y,limit);
}
function card(g,x,y,w,h,r){
 const d=Math.min(w/2,h/2,r);
 g.beginPath();g.moveTo(x+d,y);g.arcTo(x+w,y,x+w,y+h,d);g.arcTo(x+w,y+h,x,y+h,d);
 g.arcTo(x,y+h,x,y,d);g.arcTo(x,y,x+w,y,d);g.closePath();
}
function tilt(g,x,y,v,angle=0){g.translate(x,y);g.rotate(angle);g.scale(v,v)}
function gradient(g,y,z,first,last){
 const a=g.createLinearGradient(0,y,0,z);a.addColorStop(0,first);a.addColorStop(1,last);return a;
}
// 퍼지는 모든 궤적은 같은 시점에 같은 위치에 그린다.
function burst(g,x,y,age,color,power=1){
 if(age<0||age>.68)return;
 const t=age/.68,e=out(t);
 g.save();g.translate(x,y);g.scale(power,power);
 ring(g,0,0,12+e*62,color,1.7*(1-t)+.2,.80*(1-t)**2);
 ring(g,0,0,11+e*48,ivory,.65,.68*(1-t)**2);
 ray(g,0,0,74,color,.54*(1-t)**4);
 for(let i=0;i<22;i++){
   const a=i*2.39996,r=12+(32+((i*31)%55))*e;
   const xx=cos(a)*r,yy=sin(a)*r+11*t*t;
   g.globalAlpha=clamp(1-t**.78);
   if(i%5===0)mark(g,xx,yy,(1-t)*6.8,ivory);
   else line(g,xx,yy,xx+cos(a)*(1-t)*12,yy+sin(a)*(1-t)*12,i%3?.9:1.9,i%2?color:ivory);
 }
 g.restore();
}
function stars(g,t,c){
 for(let i=0;i<68;i++){
   const a=i*2.4+t*(.018+.014*(i%5)),r=58+(i*71)%181;
   const x=cos(a)*r,y=sin(a)*r+sin(i+t*.75)*5,v=.55+.43*sin(i*3.57+t*2.36);
   g.globalAlpha=v*.78;
   if(i%6===0)mark(g,x,y,1.5+v*4.8,i%3?c:gold);
   else disc(g,x,y,.4+i%3*.38,i%2?c:gold);
 }
 g.globalAlpha=1;
}
// 섬세한 눈금은 정적인 그림판에 한 번만 긋고 서로 다른 속도로 돌린다.
function makeDial(px){
 const el=document.createElement('canvas');el.width=el.height=px;
 const g=el.getContext('2d');
 g.translate(px/2,px/2);g.scale(px/400,px/400);
 ring(g,0,0,185,gold,.75,.72);ring(g,0,0,180,gold,.75,.4);
 ring(g,0,0,161,gold,.9,.64);ring(g,0,0,131,gold,.65,.54);
 ring(g,0,0,125,gold,1.8,.30);
 for(let i=0;i<120;i++){
   const a=i/120*tau;g.save();g.rotate(a);
   const major=i%10===0;
   line(g,0,-178,0,major?-162:i%5===0?-166:-172,major?1.6:.65,major?gold:'#cfb47899');
   if(major){
     mark(g,0,-185,4.5,gold);disc(g,0,-161,1.9,gold);
     ring(g,0,0,151,gold,1,.42,-PI/2-.19,.38);
   }
   g.restore();
 }
 for(let i=0;i<8;i++){
   const a=i*PI/4;g.save();g.rotate(a);
   ring(g,0,0,121,gold,1,.4,0,.52);
   ring(g,0,0,139,gold,.5,.29,.23,.54);
   g.restore();
 }
 return el;
}
function heavens(g,v,t,spin,color,intensity=1){
 stars(g,t,color);
 g.save();
 g.globalAlpha*=intensity;g.rotate(spin);g.drawImage(v.dial,-200,-200,400,400);
 g.restore();
 for(let i=0;i<12;i++){
   const a=i*tau/12-PI/2-spin*.72;
   const x=146*cos(a),y=146*sin(a);
   g.save();g.globalAlpha*=intensity;
   disc(g,x,y,11,'#102a32');text(g,A.BR_H[i],x,y+1,14,'#ebd197',500);
   g.restore();
 }
 for(let k=0;k<3;k++){
   const a=spin*2.2+k*tau/3,r=170-9*k;
   ring(g,0,0,r,color,1.15,.57,a-.71,.71);
   const x=r*cos(a),y=r*sin(a);ray(g,x,y,12,color,.70);mark(g,x,y,6,ivory);
 }
}

// 위·아래 칸에 천간·지지 글자 띠를 흘리다가 정확한 글자로 감속한다.
function reel(g,p,r,lock,t){
 const left=lock-t,after=-left,hit=left<=0;
 const chars=r?A.BR_H:A.STEM_H;
 const o=r?p.branch:p.stem,c=tone[o.el];
 const speed=left>.30?left*12-1.8:1.8*(left/.30)**2;
 const offset=hit?0:(r?1:-1)*speed;
 const pop=hit ? .19*Math.exp(-10*after)*sin(after*33):0;
 g.save();g.scale(1+pop,1+pop);
 const w=60,h=79;
 if(hit)ray(g,0,0,58,c,.56*(1-ease(after,0,.48))+.22);
 card(g,-w/2,-h/2,w,h,8);
 g.fillStyle=hit?gradient(g,-39,39,'#fff2d2',c):gradient(g,-39,39,'#12353d','#0b202b');
 g.fill();g.lineWidth=hit?1.6:1.1;g.strokeStyle=hit?'#ffecb9':'#c4a46c';g.stroke();
 g.save();g.clip();
 const flip=Math.floor(offset),frac=offset-flip;
 for(let i=-1;i<=1;i++){
   const index=(o.idx+flip+i+100*chars.length)%chars.length;
   const y=(i-frac)*67;
   if(Math.abs(y)>61)continue;
   const actual=hit&&i===0;
   text(g,chars[index],0,y+(actual?-6:2),actual?38:33,actual?ink:'#f5dea5',700,serif,49);
 }
 if(!hit){
   const shade=gradient(g,-40,40,'#071820dd','#071820dd');
   shade.addColorStop(.33,'#07182000');shade.addColorStop(.67,'#07182000');
   g.fillStyle=shade;g.fillRect(-30,-40,60,80);
 }else{
   text(g,o.kor+' · '+han[o.el],0,24,12,ink,700,sans);
   if(after<.3){g.globalAlpha*=1-after/.3;g.fillStyle='#fff8d766';g.fillRect(-30,-40,60,80)}
 }
 g.restore();card(g,-26,-35,52,70,5);
 g.strokeStyle=hit?'#49331655':'#f6d89c40';g.lineWidth=.8;g.stroke();g.restore();
}
function pillars(g,v,t){
 const n=v.cols.length,join=ease(t,2.55,3.04);
 if(join>=1)return;
 g.save();g.globalAlpha=(1-join)*.83;
 ray(g,0,0,174,'#081d25',.78);g.restore();
 const hits=[];
 for(let j=0;j<n;j++)for(let r=0;r<2;r++){
   const i=(n-j-1)*2+r,lock=v.beats[i];
   const p=v.cols[j],o=r?p.branch:p.stem;
   const birth=out(seg(t,.018*i,.018*i+.34));
   const dx=(j-(n-1)*.5)*69,dy=r?44:-44;
   const x=dx*(1-join)+sin(join*PI)*dy*.37,y=dy*(1-join)-sin(join*PI)*dx*.45;
   g.save();g.globalAlpha=birth*(1-join*.95);
   tilt(g,x,y+29*(1-birth),(.73+birth*.27)*(1-.91*join),-.12*(1-birth)+join*.29);
   reel(g,p,r,lock,t);g.restore();
   if(t>=lock&&t<lock+.61)hits.push([x,y,t-lock,tone[o.el]]);
 }
 for(const [x,y,age,c] of hits)burst(g,x,y,age,c,.82);
}
// 다섯 오행의 결을 다르게 그린다. 나뭇잎, 불꽃, 산, 결정, 물결.
function elementInk(g,t,k,scale){
 const c=tone[k],d=deep[k];
 g.save();g.scale(scale,scale);
 ray(g,0,0,176,d,.96);ray(g,0,0,140,c,.40);
 if(k===1){
   // 불길은 끝마다 높이와 휘는 양이 다르다.
   for(let i=0;i<13;i++){
     const u=(i*1.733+t*(.74+.10*(i%4)))%1;
     const x=sin(i*2.7)*85+8*cos(6*t+i),y=-44-123*u+Math.abs(x)*.35;
     const neck=x+22*sin(4.0*t+i*1.8);
     g.save();g.globalAlpha=sin(u*PI)*.89;
     g.fillStyle=gradient(g,y-12,0,'#ffde72','#f5601400');g.beginPath();
     g.moveTo(x-24,0);g.bezierCurveTo(x-40,-62,neck,y+24,x,y);
     g.bezierCurveTo(x+2,y+22,neck+37,-55,x+28,0);g.fill();g.restore();
   }
   for(let i=0;i<15;i++){
     const a=i*tau/15,phase=t*(3.4+i%4*.27)+i*2.33,h=90+21*sin(phase)+8*sin(phase*2.7);
     g.save();g.rotate(a+sin(phase)*.024);
     const sway=17*sin(phase);
     g.beginPath();g.moveTo(-28,-56);
     g.bezierCurveTo(-38,-94,13,-99,sway+8,-h-54);
     g.bezierCurveTo(1,-h-18,44,-109,23,-51);g.closePath();
     g.fillStyle=gradient(g,-53,-h-55,'#ffdf78d9','#ff65210d');
     g.fill();g.strokeStyle='#f99a4955';g.lineWidth=.95;g.stroke();g.restore();
   }
 }else if(k===2){
   for(let i=0;i<6;i++){
     g.save();g.rotate(i*tau/6+t*.058);
     for(let j=0;j<4;j++){
       const a=j*8+3*sin(i+t*1.7);
       g.beginPath();g.moveTo(-65,-67);g.lineTo(-22,-131+a);g.lineTo(-8,-117+a);
       g.lineTo(16,-148+a);g.lineTo(70,-67);g.strokeStyle='#eec882a0';g.lineWidth=1;g.stroke();
       g.fillStyle='#bc81332d';g.fill();
     }
     g.restore();
   }
 }else if(k===3){
   for(let i=0;i<12;i++){
     g.save();g.rotate(i*tau/12+t*.22);
     const tip=127+15*cos(i*PI+t*2.7);
     g.beginPath();g.moveTo(0,-tip);g.lineTo(-26,-79);g.lineTo(0,-64);g.lineTo(26,-79);g.closePath();
     g.fillStyle=gradient(g,-tip,-68,'#fbfaffab','#7195bd00');g.fill();
     g.lineWidth=.9;g.strokeStyle='#ecf0ffbb';g.stroke();
     line(g,0,-tip,0,-78,1.2,'#ffffff91');g.restore();
   }
 }else if(k===4){
   for(let i=0;i<10;i++){
     g.beginPath();
     for(let j=0;j<=140;j++){
       const a=j*tau/140,r=79+5.5*i+12*sin(5*a+i*.2+t*3.7)+7*sin(3*a-t*2.6);
       g.lineTo(r*cos(a),r*sin(a));
     }
     g.strokeStyle=i%3?'#73bdee98':'#c7edffbb';g.lineWidth=i%3?.95:1.8;g.stroke();
   }
 }else{
   for(let i=0;i<16;i++){
     g.save();g.rotate(i*PI/8+t*.14);
     const x=14+15*sin(i+t*2.5),y=-127-18*cos(i*2.49+t*2);
     g.beginPath();g.moveTo(0,-65);g.quadraticCurveTo(-34,-102,x,y);g.quadraticCurveTo(31,-98,0,-65);
     g.fillStyle=gradient(g,-75,y,'#56c78538','#a1f9a19c');g.fill();
     g.strokeStyle='#b5ffbfcc';g.lineWidth=.8;g.stroke();line(g,0,-65,x*.75,y+7,.8,'#e9ffba99');g.restore();
   }
 }
 for(let i=0;i<39;i++){
   const u=(t*(.33+.19*(i%4))+i*.618)%1,a=i*2.4+t*.28;
   const x=(80+98*u)*cos(a),y=(80+98*u)*sin(a)-9*u;
   g.save();g.globalAlpha*=sin(PI*u);
   if(i%4===0)mark(g,x,y,4.8,c);
   else if(k===1)line(g,x,y,x+2,y-5-u*5,1.8,c);
   else disc(g,x,y,1.7,c);
   g.restore();
 }
 g.restore();
}
function reveal(g,v,t){
 const cycle=ease(t,2.66,3.13),finish=ease(t,3.13,3.68);
 if(cycle===0)return;
 const tie=v.strong.length>1,k=v.strong[0],c=tie?gold:tone[k];
 if(finish>0){
   g.save();g.globalAlpha=finish;
   if(!tie)elementInk(g,t,k,.64+.36*finish);
   else ray(g,0,0,154,gold,.65);
   g.restore();
 }
 for(let i=0;i<5;i++){
   const a=i*tau/5-PI/2-(1-cycle)*1.8+finish*1.34+(t-3)*.55;
   const r=90*cycle*(1-finish),x=r*cos(a),y=r*sin(a);
   g.save();g.globalAlpha=cycle*(1-finish);ray(g,x,y,48,tone[i],.7);
   disc(g,x,y,25,ink);ring(g,x,y,25,tone[i],1.6);text(g,A.EL_H[i],x,y+1,27,tone[i]);g.restore();
 }
 if(finish>0){
   const hit=t-3.68;
   g.save();g.globalAlpha=finish;
   const zoom=.5+.50*finish+(hit>=0?.16*sin(17*hit)*Math.exp(-6*hit):0);
   g.scale(zoom,zoom);
   disc(g,0,0,79,'#0a1d26');
   const glow=gradient(g,-74,74,tie?'#614c30':deep[k],'#091d25');
   disc(g,0,0,74,glow);ring(g,0,0,80,c,2);ring(g,0,0,74,gold,.9,.78);
   for(let j=0;j<4;j++){
     const a=j*PI/2+t*.48;
     ring(g,0,0,86,gold,1,.7,a+.12,PI/2-.24);
     mark(g,86*cos(a),86*sin(a),5.4,ivory);
   }
   text(g,v.strong.map(i=>A.EL_H[i]).join(''),0,tie?1:-8,tie?48:94,ivory,800,serif,118);
   if(!tie)text(g,han[k],0,49,19,c,700);
   g.restore();
   burst(g,0,0,hit,c,2.20);
 }
}
function sajuFrame(g,v,t){
 const spin=.24*t+.56*out(seg(t,0,.84))+1.52*ease(t,2.2,3.8);
 heavens(g,v,t,spin,gold,.73-.23*ease(t,2.48,3.68));
 pillars(g,v,t);reveal(g,v,t);
}

// 실종목 코드는 배경의 흐름만 표현한다. 선택하거나 결과로 정해진 종목은 흘리지 않는다.
function stockCodes(stocks,reading){
 const marketPicks=['kr','us'].flatMap(m=>GR_STOCK.selectFive(reading.all,m));
 const omit=new Set([...reading.top,...marketPicks,...reading.picks].map(s=>s.code));
 const list=[];
 // 종목표의 정렬 순서에 치우치지 않도록 전체 구간을 고르게 읽는다.
 for(let i=0;i<192;i++){
   const z=stocks[Math.floor(((i*.618033989+.133)%1)*stocks.length)];
   if(z&&!omit.has(z.c)&&/^(?:\d{6}|[A-Z]{3,5})$/.test(z.c)&&z.c!==z.n.toUpperCase())list.push(z.c);
 }
 return list;
}
function ticker(g,v,t){
 const pull=ease(t,1.80,3.02),pool=v.codes;
 if(!pool.length||pull>=1)return;
 g.save();g.globalAlpha=(1-pull)*ease(t,0,.31);
 for(let l=0;l<6;l++){
   const sign=l%2?1:-1,depth=l%3,k=l<3?1:-1;
   const y=k*(56+depth*49);
   const shift=(t*(2.02+depth*.59)+pull*3.7+.2*l)*sign;
   const step=Math.floor(shift);
   const size=.9+depth*.12;
   for(let j=-4;j<=4;j++){
     const index=((l+1)*25+j-step+pool.length*3)%pool.length;
     const value=pool[index];
     const xx=(j+shift-step)*82*size;
     if(Math.abs(xx)>247)continue;
     const yy=y+k*(14-xx*xx*.0006)+sin(t*2+l)*5;
     const a=sign*pull*(1.06+depth*.52);
     const x=(xx*cos(a)-yy*sin(a))*(1-.89*pull);
     const z=(xx*sin(a)+yy*cos(a))*(1-.89*pull);
     g.save();
     g.globalAlpha*=clamp((242-Math.abs(xx))/74)*(.58+depth*.20);
     tilt(g,x,z,size*(1-pull*.6),-k*xx*.00125+a);
     const c=index%4?jade:gold;
     const w=value.length>5?72:62;
     card(g,-w/2,-12,w,24,4);
     g.fillStyle=index%4?'#103f41':'#483d2d';g.fill();g.lineWidth=.85;
     g.strokeStyle=index%4?'#7adbc98c':'#efc7758c';g.stroke();
     text(g,value,0,1,15,c,600,mono,w-8);
     line(g,-sign*w*.5,0,-sign*(w*.5+10),0,1,c+'88');
     g.restore();
   }
 }
 g.restore();
}
function stockFrame(g,v,t){
 const grow=ease(t,0,.47),inward=ease(t,1.52,2.49),reveal=ease(t,3.24,3.76);
 const spin=t*.48+inward*1.72+reveal*1.05;
 ray(g,0,0,181,'#129784',.42);heavens(g,v,t,-spin,jade,.43+reveal*.4);
 ticker(g,v,t);
 const n=v.tiles.length,swirl=1-ease(t,2.08,2.48);
 // 팔자의 천간과 지지가 각각 한 바퀴 안쪽으로 모인다.
 if(swirl>0){
   const r=(88+22*grow)*(1-.92*inward);
   g.save();g.globalAlpha=swirl*grow;
   ray(g,0,0,130,'#0a1f26',1);disc(g,0,0,r,'#09242de3');
   ring(g,0,0,r,gold,1.2,.84);ring(g,0,0,r-6,gold,.65,.55);
   for(let i=0;i<n;i++){
     const a=i*tau/n+spin-.5*PI,dx=r*cos(a),dy=r*sin(a);
     line(g,dx,dy,r*cos(a+3*tau/n),r*sin(a+3*tau/n),.8,'#ffeda355');
     disc(g,dx,dy,18,'#0e242d');ring(g,dx,dy,18,gold,1.7);
     text(g,v.tiles[i].hanja,dx,dy+1,23,tone[v.tiles[i].el]);
   }
   g.restore();
 }
 // 전체 업종에 쓰인 오행과 간지를 대조하는 중심 인장.
 if(t<2.35){
   const size=(.7+.30*grow)*(1-ease(t,1.78,2.35));
   g.save();g.scale(size,size);ray(g,0,0,95,'#40d5ae',.44);
   disc(g,0,0,57,'#0b3c38');ring(g,0,0,56,jade,1.2);ring(g,0,0,50,gold,.8);
   text(g,'合',0,2,64,ivory,800);
   for(let i=0;i<2;i++)ring(g,0,0,64,jade,1.6,.84,-spin*3+i*PI,1.78);
   g.restore();
 }
 // 다섯 개의 동등한 인장에 실제 선정된 다섯 일주를 한 번씩 새긴다.
 const points=[];
 for(let i=0;i<v.matches.length;i++){
   const a=i*tau/5-PI/2+(1-reveal)*.14;
   const r=101+27*reveal;
   points.push([cos(a)*r,sin(a)*r]);
 }
 const fade=1-ease(t,3.81,4.46);
 if(fade>0){
   for(let i=0;i<5;i++){
     const k=i*2%5,age=t-strikes[i];
     if(age<0)continue;
     const [x,y]=points[k],next=points[(k+2)%5];
     const part=out(seg(age,0,i<4?strikes[i+1]-strikes[i]:.22));
     g.save();g.globalAlpha=fade;
     line(g,x,y,mix(x,next[0],part),mix(y,next[1],part),1.5,jade+'bf');
     line(g,x,y,0,0,.9,gold+'b3');g.restore();
   }
   for(let i=0;i<5;i++){
     const age=t-strikes[i];
     if(age<0)continue;
     const [x,y]=points[i*2%5];
     const p=out(seg(age,0,.17));
     g.save();g.globalAlpha=fade;
     tilt(g,x,y,(.33+.67*p)*(1+.27*sin(21*age)*Math.exp(-6*age)),(1-p)*.48);
     ray(g,0,0,49,jade,.63);
     disc(g,0,0,29,'#124c47');ring(g,0,0,29,gold,1.6);ring(g,0,0,25,jade,.85,.67);
     const count=v.matches.filter(mark=>mark===v.matches[i]).length;
     text(g,v.matches[i],0,count>1?-5:1,18,ivory,700,serif,42);
     if(count>1)text(g,'×'+count,0,12,12,gold,700,serif,25);
     g.restore();
     burst(g,x,y,age,gold,.93);
   }
 }
 if(reveal>0){
   g.save();g.globalAlpha=reveal;
   const r=102*out(reveal);
   ray(g,0,0,197,gold,.41);disc(g,0,0,r,gradient(g,-104,104,'#fff2bd','#d59e51'));
   ring(g,0,0,r+5,gold,1.2);ring(g,0,0,r+12,gold,.75,.73);
   // 월륜이 열릴 때만 원화를 드러내고 그림 자체의 형태는 바꾸지 않는다.
   g.save();g.beginPath();g.arc(0,0,132*reveal,0,tau);g.clip();
   if(v.image?.naturalWidth&&v.index>=0){
     const w=v.image.naturalWidth/3,h=v.image.naturalHeight/3,i=v.index;
     g.drawImage(v.image,i%3*w+5,Math.floor(i/3)*h+5,w-10,h-10,-122,-120,244,244);
   }else text(g,v.type.hanja,0,0,91,ink);
   g.restore();g.restore();
   burst(g,0,0,t-3.64,gold,2.35);
   for(let i=0;i<10;i++){
     const a=i*tau/10+t*.25;
     mark(g,126*cos(a),126*sin(a),4+2*sin(5*t+i),ivory);
   }
 }
}

// 효과음은 이 화면에서 명시적으로 켠 경우에만 합성한다. 음량·진동 설정은 건드리지 않는다.
function strike(hz,finish=false){
 if(!enabled||audio?.state!=='running')return;
 const start=audio.currentTime;
 const partials=finish?[[1,.049,.59],[1.5,.032,.76],[2,.011,.56]]:[[1,.071,.090],[2.58,.027,.067],[3.83,.015,.037]];
 for(const [ratio,volume,life] of partials){
   const tone=audio.createOscillator(),amp=audio.createGain();
   const begin=start+(finish?(.038*(ratio-1)):0);
   tone.type='sine';tone.frequency.setValueAtTime(hz*ratio*(finish?1:1.22),begin);
   tone.frequency.exponentialRampToValueAtTime(hz*ratio,begin+.028);
   amp.gain.setValueAtTime(.0001,begin);amp.gain.exponentialRampToValueAtTime(volume,begin+.004);
   amp.gain.exponentialRampToValueAtTime(.0001,begin+life);
   tone.connect(amp);amp.connect(audio.destination);tone.start(begin);tone.stop(begin+life+.02);
 }
}
function audioButton(v){
 const el=v.sound;
 el.hidden=!(window.AudioContext||window.webkitAudioContext);
 el.setAttribute('aria-pressed',String(enabled));
 el.setAttribute('aria-label',enabled?'효과음 끄기':'효과음 켜기');
 el.innerHTML=`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/>${enabled?'<path d="M15 9q3 3 0 6m3-9q6 6 0 12"/>':'<path d="m16 10 5 5m0-5-5 5"/>'}</svg><span>${enabled?'소리 켬':'소리 끔'}</span>`;
}
async function toggleSound(){
 const v=playing;
 if(!v)return;
 try{
   enabled=!enabled;
   if(enabled){
     if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
     if(audio.state!=='running')await audio.resume();
     if(playing===v)strike(465);else if(!playing)audio.suspend().catch(()=>{});
   }else if(audio?.state==='running')await audio.suspend();
 }catch{enabled=false}
 if(v===playing)audioButton(v);
}
function readout(v,t){
 const stage=v.mode==='saju'?(t<2.48?0:t<3.6?1:2):(t<1.97?0:t<3.52?1:2);
 const hits=v.beats.filter(b=>t>=b).length;
 if(hits>v.hits){
   const chord=hits===v.beats.length;
   if(t-v.beats[hits-1]<.2)strike(chord?523:[368,414,492,552,492,552,620,736][hits-1],chord);
   v.hits=hits;
 }
 v.progress.style.transform='scaleX('+clamp(t/v.duration)+')';
 if(stage===0&&v.mode==='saju'&&v.lit!==hits){
   v.lit=hits;
   v.bottom.replaceChildren();
   v.cols.forEach((c,i)=>{
     const order=2*(v.cols.length-1-i);
     const s=document.createElement('span'),b=document.createElement('b');
     b.textContent=(hits>order?c.stem.kor:'·')+(hits>order+1?c.branch.kor:'·');
     s.style.setProperty('--tone',hits>order+1?gold:'#b9c8c4');
     s.append(c.label,b);v.bottom.append(s);
   });
 }
 if(stage===v.stage)return;
 v.stage=stage;v.el.dataset.scene=['gather','join','reveal'][stage];
 const name=v.strong.map(i=>han[i]+'('+A.EL_H[i]+')').join(' · ');
 const multiple=v.strong.length>1;
 const stat=v.forces[v.strong[0]]+'%';
 const known=v.cols.length===4;
 let copy;
 if(v.mode==='saju'){
   copy=[
     [known?'사주팔자를 세웁니다':'여섯 글자를 세웁니다',known?'태어난 해부터 시각까지 한 글자씩':'태어난 시간을 몰라 시주는 비워 둡니다',known?'여덟 글자':'여섯 글자'],
     ['오행을 모읍니다','다섯 기운이 차지하는 비중을 살펴봅니다','오행의 분포'],
     [multiple?'가장 강한 기운들':'가장 강한 기운','명식에서 차지하는 비중입니다',name+(multiple?'  각각 ':'  ')+stat]
   ][stage];
 }else{
   copy=[
     [known?'팔자와 종목을 맞춰 봅니다':'명식과 종목을 맞춰 봅니다','업종과 첫 거래일의 기운을 견줍니다',v.sectorCount+'개 업종 · '+v.total+'개 종목'],
     ['다섯 종목의 일주를 봅니다','일주가 같은 종목도 함께 보여요',v.total+'개 종목 대조'],
     ['나의 투자 기질',v.type.line,v.type.name]
   ][stage];
 }
 v.title.textContent=copy[0];v.note.textContent=copy[1];v.result.textContent=copy[2];
 if(v.mode==='saju'){
   if(stage===0)return;
   v.bottom.replaceChildren();
   v.forces.forEach((x,i)=>{
     const s=document.createElement('span');
     s.style.setProperty('--tone',tone[i]);
     const b=document.createElement('b');b.textContent=han[i];s.append(b,x+'%');
     if(v.strong.includes(i))s.classList.add('strong');
     v.bottom.append(s);
   });
 }else v.bottom.textContent='전통 명리에 따른 오락용 풀이이며 투자 권유가 아닙니다.';

}
function update(v,t){
 const g=v.g;
 g.setTransform(v.px/400,0,0,v.px/400,v.px/2,v.px/2);g.clearRect(-201,-201,402,402);
 g.lineCap='round';g.lineJoin='round';
 g.save();
 if(v.mode==='bond'){window.HS_BOND_MOTION.draw(v,t,strike);g.restore();return}
 if(v.mode==='saju')sajuFrame(g,v,t);else stockFrame(g,v,t);
 g.restore();readout(v,t);
}
function stop(){
 const v=playing;if(!v)return;
 playing=null;cancelAnimationFrame(v.frame);clearTimeout(v.backup);
 if(audio?.state==='running')audio.suspend().catch(()=>{});
 if(v.el.open)v.el.close();
 v.el.classList.remove('celestial');v.el.replaceChildren();
 delete v.el.dataset.mode;delete v.el.dataset.scene;
}
function play(el,mode,opt){
 stop();
 if(reduced.matches||(!timings[mode]&&mode!=='bond')||typeof el.showModal!=='function')return;
 let v;
 const stock=mode==='stock';
 if(mode==='bond')v=window.HS_BOND_MOTION.setup(el,opt);
 else{
 const cols=opt.reading.chart.filter(o=>!o.unknown);
 const forces=opt.reading.forces,top=Math.max(...forces);
 const strong=forces.map((_,i)=>i).filter(i=>forces[i]===top);
 const matches=stock?opt.reading.stock.stocks:null;
 const locks=beat.slice(0,cols.length*2).map((b,i)=>b+(cols.length===3?.11*Math.floor(i/2):0));
 v={el,mode,cols,forces,strong,tiles:cols.flatMap(p=>[p.stem,p.branch]),
   codes:stock?stockCodes(opt.stocks,matches):[],
   matches:stock?matches.top.map(s=>A.STEM_H[s.pillars[4]]+A.BR_H[s.pillars[5]]).sort():[],
   image:opt.image,index:opt.index,type:opt.type,sectorCount:opt.sectorCount,
   total:stock?matches.evaluated.toLocaleString('ko-KR'):'',duration:timings[mode],
   hits:0,beats:[...(stock?strikes:locks),stock?3.67:3.68],stage:-1};
 }
 playing=v;
 try{
   el.classList.add('celestial');el.dataset.mode=mode;
   el.innerHTML=`<div class="ritualBox">
     <svg class="rLand" aria-hidden="true"><use href="#land"/></svg>
     <div class="rTop"><span class="rBrand">${mode==='bond'?'두 사람의 궁합':stock?'주식풀이':'사주풀이'}</span><button class="rSound" type="button" data-act="sound"></button></div>
     <div class="rHeading" aria-live="polite"><h2></h2><p></p></div>
     <canvas class="rStage" aria-hidden="true"></canvas>
     <div class="rBelow"><strong class="rResult" role="status"></strong><div class="rInfo"></div></div>
     <div class="rFoot"><div class="rProgress" aria-hidden="true"><i></i></div>
     <button type="button" data-act="skip" class="rSkip" autofocus>바로 보기 <svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-arrow"/></svg></button></div>
   </div>`;
   const get=s=>el.querySelector(s);
   v.sound=get('.rSound');v.result=get('.rResult');v.title=get('h2');v.note=get('.rHeading p');
   v.bottom=get('.rInfo');v.progress=get('.rProgress i');audioButton(v);
   if(enabled&&audio?.state==='suspended')audio.resume().catch(()=>{enabled=false;audioButton(v)});
   el.showModal();
   const canvas=get('canvas');
   const px=Math.min(900,Math.max(400,Math.ceil(canvas.getBoundingClientRect().width*Math.min(2.5,window.devicePixelRatio||1))));
   canvas.width=canvas.height=v.px=px;v.g=canvas.getContext('2d');if(mode!=='bond')v.dial=makeDial(px);
   let speed=1;
   try{
    const key='hs.animation.v1.'+mode;
    if(!opt.replay&&mode!=='bond'&&sessionStorage.getItem(key))speed=v.duration/1.9;
    sessionStorage.setItem(key,'seen');
   }catch{}
   const start=performance.now();
   v.backup=setTimeout(()=>{if(v===playing)stop()},v.duration*1000/speed+360);
   function frame(now){
     if(v!==playing)return;
     const t=Math.max(0,(now-start)*speed/1000);
     if(t>=v.duration||document.hidden||reduced.matches){stop();return}
     try{update(v,t)}catch(error){stop();console.error(error);return}
     v.frame=requestAnimationFrame(frame);
   }
   frame(start);
 }catch(error){stop();console.error(error)}
}
window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
reduced.addEventListener?.('change',()=>{if(reduced.matches)stop()});
window.HS_RITUAL=Object.freeze({play,stop,toggleSound});
})();
