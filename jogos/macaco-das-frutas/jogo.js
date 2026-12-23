// Macaco das Frutas: pegue as frutas e jogue para o macaco. Pular faz chover fruta.
import {x,W,H,TAU,rnd,pick,clamp,hyp,ell,star,txt,FONTE,imagens,tone,noise,falas,fala,poeMusica} from '../../comum/base.js';
const GROUND=955,G=1800,arq=p=>'jogos/macaco-das-frutas/'+p;
const sfx={
  grab(){tone(420,900,.13,'sine',.4)},
  throw(){noise(.25,1400,.5);tone(300,800,.2,'triangle',.15)},
  thud(){tone(170,60,.16,'sine',.45)},
  chew(){for(let i=0;i<4;i++){noise(.1,700,.8,i*.24);tone(240,130,.1,'square',.07,i*.24)}},
  yum(){[523,659,784,1047].forEach((f,i)=>tone(f,f,.22,'triangle',.22,i*.09))},
  bonk(){tone(700,180,.18,'square',.13);for(let i=0;i<7;i++)tone(i%2?340:520,i%2?520:340,.16,'sine',.2,.18+i*.15)},
  shake(){for(let i=0;i<5;i++)noise(.16,2600,.4,i*.09);tone(110,50,.3,'sine',.5)},
  miss(){tone(500,190,.5,'triangle',.25)},
  party(){[523,523,659,784,659,784,1047].forEach((f,i)=>tone(f,f,.2,'square',.07,i*.12))},
  monkey(){for(let i=0;i<4;i++)tone(480+i*50,760+i*50,.1,'triangle',.22,i*.13)}
};
const MUSICA={notas:[523,0,659,0,784,0,659,0,698,0,587,0,494,0,392,0,523,0,659,0,880,0,784,0,698,587,494,587,523,0,0,0],baixo:[131,98,175,98,131,175,98,131]};
const FALAS={oi:'Oi! Eu tô com fome!',nham:'Nham, nham! Que gostoso!',delicia:'Hummm! Que delícia!',mais:'Que gostoso! Quero mais!',maca:'Eu adoro maçã!',banana:'Uau, banana!',laranja:'Que laranja docinha!',morango:'Oba! Moranguinho!',pera:'Que pera gostosa!',tonto:'Ui, ui, ui! Fiquei tonto!',girando:'Eita! Tá tudo girando!',quase:'Opa! Quase!',fugiu:'Ih, caiu! Joga outra!',chuva:'Uau! Choveu fruta!',eba:'Eba! Quanta fruta!',festa:'Oba, oba! Que festa!'};
let bubble={text:'',t:0};
function say(k,delay=0){setTimeout(()=>{if(!running)return;bubble={text:FALAS[k],t:2.4};monkey.talk=VB[k]?VB[k].duration:1.4;fala(VB[k],rnd(.97,1.05))},delay)}

/* ---------- imagens (renderizadas no Blender) ---------- */
// nome: [centro x, centro z, largura, altura] em unidades do modelo
const SP={m_smile:[0,.12,2.7,2.3],m_big:0,m_blink:0,m_chew:0,m_yum:0,m_dizzy:0,m_sad:0,m_body:[.35,.85,2.7,4],m_upper:[0,-.35,.7,1.2],m_fore:[0,-.5,.8,1.5],m_leg:[.05,-.4,.9,1.3],m_pupil:[0,0,.4,.4],
g_smile:[0,-.05,1.9,2.1],g_big:0,g_blink:0,g_yay:0,g_back:[0,-.42,2.1,2.4],g_bodice:[0,-.3,1.1,1.4],g_skirt:[0,-.56,2.2,1.6],g_upper:[0,-.25,.7,1.1],g_fore:[0,-.45,.7,1.25],g_leg:[0,-.42,.6,1.2],
maca:[.02,.07,1.1,1.15],laranja:[.02,.07,1.1,1.15],pera:[.02,.1,1.1,1.25],morango:[0,.03,1.1,1.2],banana:[.03,.1,1.15,1.15],cipo:[0,-2.5,.9,5],bg:[9.6,5.4,19.2,10.8],canopy:[9.6,9.7,20,2.6]};
{let l;for(const k in SP){if(SP[k])l=SP[k];else SP[k]=l}}
let IM={},VB={};
function spr(n,u){const s=SP[n];x.drawImage(IM[n],(s[0]-s[2]/2)*u,-(s[1]+s[3]/2)*u,s[2]*u,s[3]*u)}

/* ---------- estado ---------- */
const MAXX=1080,MINX=140;            // ela e as frutas ficam nos 60% da esquerda
const GU=112,SHY=724,ARM1=.60*GU,ARM2=.70*GU,REACH=(ARM1+ARM2)*.985; // tamanho dela
const MU=106,BX=1590,BY=180;         // tamanho do macaco e ponto do galho
let running=false,mode='demo',time=0,shake=0,eaten=0;
const KINDS=['maca','banana','laranja','morango','pera'];
const spots=[[190,550],[455,515],[725,560],[1000,525]].map(([X,L])=>({x:X,y:L,f:null,wait:0,a:0,v:0}));
let fruits=[],parts=[];
const monkey={state:'idle',t:0,sw:0,sv:0,food:null,hx:1545,hy:300,blink:2,lx:0,ly:0,talk:0};
const P={x:600,lift:0,seen:0,joints:null,happy:0,yay:0,blink:2,sway:0,sv:0,px:600,hair:0,hv:0};
const hands=[0,1].map(i=>({x:600+(i?90:-90),y:840,tx:600,ty:840,vx:0,vy:0,rx:null,ry:null,f:null,held:0,arm:0,peak:0,pvx:0,pvy:0}));
function mk(kind,X,Y,st){const f={k:kind,x:X,y:Y,vx:0,vy:0,r:0,vr:0,st,cool:0,s:st==='vine'?0:1,age:0,thrown:false};fruits.push(f);return f}
let lastK='';function nk(){let k;do k=pick(KINDS);while(k===lastK);return lastK=k}
for(const s of spots)s.f=mk(nk(),s.x,s.y,'vine');
[[330],[610],[900]].forEach(([X])=>mk(nk(),X,GROUND,'ground'));
function burst(X,Y,n,cols,type='star',sp=420){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.3,1)*sp;parts.push({x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-150,l:rnd(.6,1.2),c:pick(cols),type,r:rnd(0,6),z:rnd(9,20)})}}
function doJump(){
  shake=1;sfx.shake();P.happy=P.yay=1.3;monkey.sv+=pick([-1,1])*1.9;for(const s of spots)s.v+=rnd(-2.5,2.5);
  for(let i=0;i<34;i++)parts.push({x:rnd(0,W),y:rnd(120,210),vx:rnd(-60,60),vy:rnd(40,160),l:rnd(1.8,3),c:pick(['#7ccb3f','#4fae3a','#b6e04f','#ff9ed2']),type:'leaf',r:rnd(0,6),z:rnd(12,22)});
  const n=fruits.filter(f=>f.st==='ground'||f.st==='drop'||f.st==='fly').length,add=clamp(6-n,0,6);
  for(let i=0;i<add;i++){const f=mk(nk(),clamp(MINX+(i+rnd(.2,.8))*(MAXX-MINX)/add,MINX,MAXX),rnd(-140,60),'drop');f.vy=rnd(0,200);f.vx=rnd(-40,40);f.vr=rnd(-4,4)}
  if(add>1&&monkey.state==='idle')say(pick(['chuva','eba']),350);
}
function setM(s){monkey.state=s;monkey.t=0}
function feed(f){
  f.st='gone';monkey.food=f.k;setM('eat');monkey.sv+=.5;sfx.monkey();setTimeout(sfx.chew,450);eaten++;
  if(eaten%5===0){setTimeout(()=>{sfx.party();burst(monkey.hx-100,360,60,['#ff5d73','#ffd23f','#4cc9f0','#b388eb','#7ae582'],'conf',900)},1600);say('festa',1600)}
  else{setTimeout(sfx.yum,1450);say(pick(['nham','delicia','mais',f.k,f.k]),1450)}
}
function bonk(f){
  setM('dizzy');monkey.sv+=clamp(f.vx/450,-2,2)||1.5;sfx.bonk();burst(f.x,f.y,12,['#ffd23f','#fff3b0'],'star');
  f.vx=-rnd(220,420);f.vy=-350;f.st='drop';f.thrown=false;say(pick(['tonto','girando']),250);
}

/* ---------- atualização ---------- */
function shoulder(i){const j=P.joints,a=bodyAng(j);return[j.s[0]+(i?1:-1)*.33*GU*Math.cos(a),j.s[1]+(i?1:-1)*.33*GU*Math.sin(a)+10]}
function bodyAng(j){return -Math.atan2(j.h[0]-j.s[0],j.h[1]-j.s[1])}
function updHand(h,i,dt){
  const S=shoulder(i),dx=h.tx-S[0],dy=h.ty-S[1],d=hyp(dx,dy),q0=d>REACH?REACH/d:1;
  const k=1-Math.exp(-dt*22);h.x+=(S[0]+dx*q0-h.x)*k;h.y+=(S[1]+dy*q0-h.y)*k;
  // velocidade relativa ao corpo: andar ou pular não solta a fruta
  const rx=h.x-P.x,ry=h.y-P.lift;
  if(h.rx!==null&&dt>0){const q=1-Math.exp(-dt*25);h.vx+=((rx-h.rx)/dt-h.vx)*q;h.vy+=((ry-h.ry)/dt-h.vy)*q}
  h.rx=rx;h.ry=ry;const sp=hyp(h.vx,h.vy);
  if(h.f){
    h.held+=dt;const f=h.f;f.x=h.x;f.y=h.y-26;f.r*=.9;
    if(h.held>.25&&sp>600){h.arm+=dt;if(sp>h.peak){h.peak=sp;h.pvx=h.vx;h.pvy=h.vy}}
    if(h.arm>0&&(sp<h.peak*.8||h.arm>.14))release(h);
  }else if(P.seen>0||(mode==='mouse'&&i===1)){
    let best=null,bd=1e9;
    for(const f of fruits){
      if(f.cool>0||!['vine','ground','drop','fly'].includes(f.st))continue;
      const d=hyp(f.x-h.x,f.y-h.y),ok=f.st==='ground'?(h.y>893&&Math.abs(f.x-h.x)<90):d<92;
      if(ok&&d<bd){bd=d;best=f}
    }
    if(best){for(const s of spots)if(s.f===best){s.f=null;s.wait=2.5;s.v+=rnd(-2,2)}
      best.st='held';h.f=best;h.held=0;h.arm=0;h.peak=0;sfx.grab();P.happy=.9;burst(best.x,best.y,8,['#fff','#ffe066','#ffb9dd'],'star',260)}
  }
}
function release(h){
  const f=h.f;h.f=null;f.st='fly';f.thrown=true;f.cool=.7;f.vr=rnd(-9,9);P.happy=.8;
  let vx=h.pvx,vy=h.pvy;const dx=monkey.hx-f.x,dy=monkey.hy-f.y,d=hyp(dx,dy);
  let da=Math.abs(Math.atan2(vy,vx)-Math.atan2(dy,dx));if(da>Math.PI)da=TAU-da;
  const boa=da<.7||(vx>150&&vy<0);if(boa||da<1.1){const T=clamp(d/1150,.5,1.05),w=boa?1:.78;vx=dx/T*w;vy=(dy/T-G*T/2)*(w<1?.9:1)} // ajudinha na mira
  else{const m=Math.min(1.3,1500/hyp(vx,vy));vx*=m;vy=vy*m-250}
  f.vx=vx;f.vy=vy;h.arm=0;h.peak=0;sfx.throw();
}
function update(dt){
  time+=dt;shake=Math.max(0,shake-dt*1.3);P.happy-=dt;P.yay-=dt;P.seen-=dt;bubble.t-=dt;
  if(mode==='mouse')mouseBody(dt);else if(mode==='cam')camBody(dt);else demoBody();
  const m=monkey;m.t+=dt;m.talk-=dt;m.sv+=(-m.sw*7-m.sv*.8)*dt+Math.sin(time*1.6)*.22*dt;m.sw=clamp(m.sw+m.sv*dt,-.3,.3);
  const ox=-.42*MU,oy=1.15*MU;m.hx=BX+ox*Math.cos(m.sw)-oy*Math.sin(m.sw);m.hy=BY+ox*Math.sin(m.sw)+oy*Math.cos(m.sw);
  m.blink-=dt;if(m.blink<-.14)m.blink=rnd(2,4);P.blink-=dt;if(P.blink<-.14)P.blink=rnd(2,4.5);
  if(m.state==='eat'&&m.t>3.2)setM('idle');if(m.state==='dizzy'&&m.t>3.2)setM('idle');if(m.state==='sad'&&m.t>1.5)setM('idle');
  const near=fruits.find(f=>f.st==='fly')||fruits.find(f=>f.st==='held')||{x:P.x,y:SHY};const la=Math.atan2(near.y-m.hy,near.x-m.hx),e=Math.min(1,dt*6);m.lx+=(Math.cos(la)-m.lx)*e;m.ly+=(Math.sin(la)-m.ly)*e;
  // saia e cabelo balançam com o movimento dela
  const vx=(P.x-P.px)/Math.max(dt,.001);P.px=P.x;P.sv+=(-P.sway*60-P.sv*6-vx*.05)*dt;P.sway=clamp(P.sway+P.sv*dt,-.28,.28);P.hv+=(-P.hair*38-P.hv*4-vx*.045)*dt;P.hair=clamp(P.hair+P.hv*dt,-.3,.3);
  if(running&&P.joints)hands.forEach((h,i)=>updHand(h,i,dt));
  for(const s of spots){s.v+=(-s.a*9-s.v*.7)*dt+Math.sin(time*1.2+s.x)*.12*dt;s.a=clamp(s.a+s.v*dt,-.22,.22);
    if(!s.f){s.wait-=dt;if(s.wait<=0)s.f=mk(nk(),s.x,s.y,'vine')}
    if(s.f){s.f.x=s.x+Math.sin(s.a)*(s.y-60)+(s.f.k==='banana'?36:0);s.f.y=60+Math.cos(s.a)*(s.y-60);s.f.r=-s.a}}
  for(const f of fruits){
    f.age+=dt;f.cool-=dt;f.s+=(1-f.s)*Math.min(1,dt*7);
    if(f.st==='fly'||f.st==='drop'){
      f.vy+=G*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;
      if(f.st==='fly'){const d=hyp(f.x-m.hx,f.y-m.hy);
        if((m.state==='idle'||m.state==='sad')&&d<135)feed(f);else if(m.state!=='idle'&&d<105)bonk(f)}
      if(f.x<110||f.x>W-130){f.x=clamp(f.x,110,W-130);f.vx*=-.5}
      if(f.y>GROUND&&f.vy>0){f.y=GROUND;
        if(f.thrown){f.thrown=false;if(m.state==='idle'){setM('sad');sfx.miss();say(pick(['quase','fugiu']))}}
        if(f.vy>260){f.vy*=-.38;f.vx*=.6;sfx.thud()}else{f.st='ground';f.vx=f.vy=0}}
    }else if(f.st==='ground'){ // fruta que caiu do lado do macaco rola de volta para ela
      if(f.x>MAXX+30)f.roll=true;
      if(f.roll){f.x-=330*dt;f.r-=330/45*dt;if(f.x<MAXX-60-(f.age*37%160))f.roll=false}else f.r+=(Math.round(f.r/TAU)*TAU-f.r)*Math.min(1,dt*6);
    }
  }
  fruits=fruits.filter(f=>f.st!=='gone');
  const gr=fruits.filter(f=>f.st==='ground');if(gr.length>6){gr.sort((a,b)=>b.age-a.age);fruits.splice(fruits.indexOf(gr[0]),1)}
  for(let i=0;i<gr.length;i++)for(let j=i+1;j<gr.length;j++){const a=gr[i],b=gr[j],d=b.x-a.x;if(Math.abs(d)<92){const q=(d<0?-1:1)*70*dt;a.x=clamp(a.x-q,MINX-20,W);b.x+=q}}
  for(const p of parts){p.l-=dt;if(p.type==='leaf'){p.x+=(p.vx+Math.sin(time*4+p.r)*90)*dt;p.vy=Math.min(p.vy,170)}else{p.vy+=700*dt;p.x+=p.vx*dt}p.y+=p.vy*dt;p.r+=dt*3}
  parts=parts.filter(p=>p.l>0);
}

/* ---------- corpo: mouse ---------- */
const mouse={x:700,y:840};let mj=0;
function stand(X,lift,cr=0){const sy=SHY+lift+cr;return{s:[X,sy],h:[X,sy+GU],n:[X,sy-.7*GU],la:[X-.2*GU,GROUND-8+lift],ra:[X+.2*GU,GROUND-8+lift]}}
function mouseBody(dt){
  mj-=dt;const lift=mj>0?-Math.sin(mj/.6*Math.PI)*95:0,cr=clamp(mouse.y-880,0,85);
  P.x+=(clamp(mouse.x-95,MINX,MAXX)-P.x)*Math.min(1,dt*5);P.lift=lift+cr;
  hands[1].tx=mouse.x;hands[1].ty=mouse.y;hands[0].tx=P.x-68;hands[0].ty=SHY+142+lift+cr;P.joints=stand(P.x,lift,cr);P.joints.n[0]+=clamp((mouse.x-P.x)*.06,-10,10);
}
function demoBody(){P.x=P.px=330;P.joints=stand(330,0);const s=shoulder(1);hands[1].x=s[0]+70+Math.sin(time*6)*24;hands[1].y=s[1]-112;hands[0].x=330-66;hands[0].y=SHY+142;P.happy=1}


/* ---------- corpo: câmera ---------- */
const T={base:null,torso:null,prevHip:null,vel:0,cool:0,pt:0};
function onPose(L,asp,now){
  const q=i=>({x:(1-L[i].x)*asp,y:L[i].y,v:L[i].visibility??1}),mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  // depois de espelhar, 11 (ombro esquerdo dela) fica do lado esquerdo da tela
  const hip=mid(q(23),q(24)),sh=mid(q(11),q(12)),tor=Math.max(.06,hyp(hip.x-sh.x,hip.y-sh.y));
  const dt=clamp((now-T.pt)/1000,.01,.2);T.pt=now;T.cool-=dt;
  if(T.base===null||P.seen<-1.5){T.base=hip.y;T.torso=tor;T.prevHip=hip.y;T.vel=0;T.cool=1}
  T.torso+=(tor-T.torso)*Math.min(1,dt*1.5);
  T.vel+=((hip.y-T.prevHip)/dt/T.torso-T.vel)*.6;T.prevHip=hip.y;
  const diff=(hip.y-T.base)/T.torso;T.base+=(hip.y-T.base)*dt*(Math.abs(diff)<.15?.6:.12);
  if(diff<-.2&&T.vel<-1&&T.cool<=0){T.cool=.9;doJump()}
  const S=GU/T.torso,cx=MINX+clamp(((hip.x/asp)-.5)*1.3+.5,0,1)*(MAXX-MINX),lift=clamp((hip.y-T.base)*S,-140,100),HY=SHY+GU+lift;
  const m=i=>{const p=q(i);return[cx+(p.x-hip.x)*S,HY+(p.y-hip.y)*S]};
  const bl=Math.max(.01,hyp(sh.x-hip.x,sh.y-hip.y)),s=[cx+(sh.x-hip.x)/bl*GU,HY+(sh.y-hip.y)/bl*GU],nose=q(0);
  const j={s,h:[cx,HY],n:[s[0]+(nose.x-sh.x)*S,s[1]-.7*GU]};
  const legs=[27,28].every(i=>q(i).v>.5),d=stand(cx,Math.min(0,lift),Math.max(0,lift));
  j.la=legs?m(27):d.la;j.ra=legs?m(28):d.ra;for(const k of['la','ra'])j[k][1]=clamp(j[k][1],HY+.5*GU,GROUND-8);
  // mão = ombro do desenho + movimento do braço dela
  [[11,15,19],[12,16,20]].forEach(([o,w,f],i)=>{if(q(w).v<.3)return;const S0=q(o),A=q(w),B=q(f),hx=A.x+(B.x-A.x)*.7,hy=A.y+(B.y-A.y)*.7;hands[i].tx=s[0]+(i?1:-1)*.33*GU+(hx-S0.x)*S*1.08;hands[i].ty=s[1]+10+(hy-S0.y)*S*1.08});
  P.target=j;P.tx=cx;P.tl=lift;P.seen=.5;
}
function camBody(dt){
  if(!P.target)return;
  const k=1-Math.exp(-dt*20);P.x+=(P.tx-P.x)*k;P.lift+=(P.tl-P.lift)*k;
  if(!P.joints||!P.live){P.joints=JSON.parse(JSON.stringify(P.target));P.live=true}
  for(const n in P.target){const a=P.joints[n],b=P.target[n];a[0]+=(b[0]-a[0])*k;a[1]+=(b[1]-a[1])*k}
}


/* ---------- desenho ---------- */
function drawFruit(k,X,Y,r,s){x.save();x.translate(X,Y);x.rotate(r);spr(k,104*s);x.restore()}
// cotovelo de um braço de dois ossos
function ik(ax,ay,bx,by,l1,l2,side){const dx=bx-ax,dy=by-ay,d=clamp(hyp(dx,dy),Math.abs(l1-l2)+1,l1+l2-.5),a=Math.atan2(dy,dx),c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));return[ax+Math.cos(a+c*side)*l1,ay+Math.sin(a+c*side)*l1]}
// peça que vai do ponto a ao b (o modelo aponta para baixo)
function bone(n,ax,ay,bx,by,u,flip=1,sy=1){x.save();x.translate(ax,ay);x.rotate(Math.atan2(by-ay,bx-ax)-Math.PI/2);x.scale(flip,sy);spr(n,u);x.restore()}
function drawMonkey(){
  const m=monkey,s=m.state,eat=s==='eat',diz=s==='dizzy',u=MU;
  x.save();x.translate(BX,BY);x.rotate(m.sw);x.translate(-.42*u,2.35*u);
  const reach=!eat&&!diz&&fruits.some(f=>f.st==='fly'&&hyp(f.x-m.hx,f.y-m.hy)<620),wv=Math.sin(time*2.6)*.1,k=Math.sin(time*2)*.12+(diz?Math.sin(time*11)*.2:0);
  for(const d of[-1,1]){x.save();x.translate(d*.27*u,.5*u);x.rotate(-d*(.22+k*d*.6));x.scale(d,1);spr('m_leg',u);x.restore()}
  x.save();x.scale(1,1+Math.sin(time*2.4)*.008);spr('m_body',u);x.restore();
  // cabeça
  const talk=m.talk>0&&Math.sin(time*21)>-.2;let h='smile';
  if(diz)h='dizzy';else if(eat){h=m.t<.4?'big':m.t<1.4?(Math.sin(m.t*26)>0?'chew':'yum'):talk||m.talk<=0?'yum':'blink'}
  else if(s==='sad')h='sad';else if(reach||talk)h='big';else if(m.blink<0)h='blink';
  const hy=-1.2*u;x.save();x.translate(0,hy+.5*u);x.rotate(Math.sin(time*1.5)*.05+(diz?Math.sin(time*8)*.13:0)+(eat&&m.t>1.4?Math.sin(time*9)*.07:0));x.translate(0,-.5*u);
  const sq=eat&&m.t<1.4?Math.sin(m.t*26)*.018:0;x.scale(1+sq,1-sq);spr('m_'+h,u);
  if(['smile','big','sad'].includes(h))for(const d of[-1,1]){x.save();x.translate((d*.26+m.lx*.055)*u,(-.17+m.ly*.065)*u);spr('m_pupil',u);x.restore()}
  if(diz)for(const d of[-1,1]){x.strokeStyle='#4a1f78';x.lineWidth=4.5;x.lineCap='round';x.beginPath();for(let a=0;a<13.5;a+=.35){const r=a*1.35,t=a+time*9*d;x.lineTo(d*.27*u+Math.cos(t)*r,-.17*u+Math.sin(t)*r*1.12)}x.stroke()}
  if(eat&&m.t<1.4)drawFruit(m.food,0,.5*u,0,.85*(1-clamp((m.t-.45)/.9,0,1)));
  if(diz)for(let i=0;i<5;i++){const a=time*4+i*TAU/5;star(x,Math.cos(a)*1.05*u,-.98*u+Math.sin(a)*24,17,i%2?'#ffd23f':'#fff',a)}
  x.restore();
  // braços
  for(const d of[-1,1]){
    let t=[d*(1.05+wv*.6),-.75-wv*d*2];                       // aceno parado
    if(reach)t=[d*1.0-.12,-1.5+Math.sin(time*16+d)*.06];
    if(eat)t=m.t<1.4?[d*.27,-.62+Math.sin(m.t*26)*.02]:[d*.98,-1.35+Math.sin(time*13+d)*.14];
    if(diz)t=[d*.62,-1.95];if(s==='sad')t=[d*.62,.5];
    const a=[d*.40*u,-.33*u],b=[t[0]*u,t[1]*u],L=1.4*u,q=hyp(b[0]-a[0],b[1]-a[1]);if(q>L){b[0]=a[0]+(b[0]-a[0])*L/q;b[1]=a[1]+(b[1]-a[1])*L/q}
    const e=ik(a[0],a[1],b[0],b[1],.66*u,.78*u,b[1]<a[1]-.9*u?d:-d);
    const e2=ik(a[0],a[1],b[0],b[1],.66*u,.78*u,d),e1=ik(a[0],a[1],b[0],b[1],.66*u,.78*u,-d),E=(e1[0]*d>e2[0]*d)?e1:e2;
    bone('m_upper',...a,...E,u,d);bone('m_fore',...E,...b,u,d);
  }
  x.restore();
}
function drawPlayer(){
  const j=P.joints;if(!j||(mode==='cam'&&P.seen<-1))return;
  const u=GU,a=bodyAng(j),air=Math.max(0,GROUND-8-Math.max(j.la[1],j.ra[1]));
  ell(x,(j.la[0]+j.ra[0])/2,GROUND+12,95-air*.25,15-air*.05,'rgba(20,70,20,.28)');
  const at=(px,py)=>[j.s[0]+px*u*Math.cos(a)-py*u*Math.sin(a),j.s[1]+px*u*Math.sin(a)+py*u*Math.cos(a)];
  const N=at(0,-.3),tilt=clamp((j.n[0]-N[0])/(u*.9),-.4,.4)*.8+a*.3,hc=[N[0]+Math.sin(tilt)*.5*u,N[1]-Math.cos(tilt)*.5*u];
  x.save();x.translate(hc[0],hc[1]);x.rotate(tilt*.6);x.transform(1,0,P.hair,1,0,0);spr('g_back',u);x.restore();
  for(const[i,q]of[[-1,j.la],[1,j.ra]]){const h=at(i*.17,.98),L=hyp(q[0]-h[0],q[1]-h[1]);bone('g_leg',h[0],h[1],q[0],q[1],u,i,clamp(L/(.93*u),.45,1.35))}
  const w=at(0,.78);x.save();x.translate(w[0],w[1]);x.rotate(a*.7);x.transform(1,0,-P.sway,1,0,0);x.scale(1+air*.0012+Math.abs(P.sway)*.2,.76-air*.0009);spr('g_skirt',u);x.restore();
  x.save();x.translate(j.s[0],j.s[1]);x.rotate(a);spr('g_bodice',u);x.restore();
  const E=hands.map((h,i)=>{const s=shoulder(i),d=i?1:-1,p=ik(s[0],s[1],h.x,h.y,ARM1,ARM2,1),q=ik(s[0],s[1],h.x,h.y,ARM1,ARM2,-1),e=p[0]*d>q[0]*d?p:q;bone('g_upper',s[0],s[1],e[0],e[1],u,d);return e});
  x.save();x.translate(hc[0],hc[1]);x.rotate(tilt);spr('g_'+(P.yay>0?'yay':P.happy>0?'big':P.blink<0?'blink':'smile'),u);x.restore();
  hands.forEach((h,i)=>{const g=x.createRadialGradient(h.x,h.y,8,h.x,h.y,52+Math.sin(time*5)*4);g.addColorStop(0,'rgba(255,255,210,.75)');g.addColorStop(1,'rgba(255,255,210,0)');x.fillStyle=g;x.fillRect(h.x-60,h.y-60,120,120);bone('g_fore',E[i][0],E[i][1],h.x,h.y,u,i?1:-1)});
}
function drawBubble(){
  if(bubble.t<=0||!running)return;const a=Math.min(1,bubble.t*4,(2.4-bubble.t)*8+.2);
  x.save();x.translate(monkey.hx-170,monkey.hy+10);x.scale(a,a);x.font='800 42px '+FONTE;const w=x.measureText(bubble.text).width+64;
  x.fillStyle='#fff';x.beginPath();x.moveTo(-14,-16);x.lineTo(38,6);x.lineTo(-14,22);x.fill();x.beginPath();x.roundRect(-w,-44,w,88,42);x.fill();
  x.fillStyle='#6a2fb0';x.textBaseline='middle';x.textAlign='center';x.fillText(bubble.text,-w/2,3);x.restore();
}
function draw(){
  x.save();if(shake>0){x.translate(W/2,H/2);x.scale(1.012,1.012);x.translate(-W/2+Math.sin(time*55)*8*shake,-H/2+Math.cos(time*47)*7*shake)}
  x.drawImage(IM.bg,0,0,W,H+10);
  for(const s of spots){const L=s.f?(s.y-60)-34:300;x.save();x.translate(s.x,60);x.rotate(-s.a);const im=IM.cipo,q=im.width/90;x.drawImage(im,0,im.height-L*q,im.width,L*q,-45,0,90,L);x.restore()}
  drawMonkey();
  x.drawImage(IM.canopy,-40+Math.sin(time*42)*16*shake+Math.sin(time*.9)*4,-20+Math.sin(time*37)*9*shake,2000,260);
  for(const f of fruits)if(f.st==='vine')drawFruit(f.k,f.x,f.y,f.r,f.s*(1.1+Math.sin(time*3+f.x)*.03));
  drawPlayer();
  for(const f of fruits)if(f.st==='ground'||f.st==='drop'){if(f.st==='ground')ell(x,f.x,GROUND+40,42,9,'rgba(20,70,20,.3)');drawFruit(f.k,f.x,f.y,f.r,f.s)}
  for(const f of fruits)if(f.st==='held'||f.st==='fly')drawFruit(f.k,f.x,f.y,f.r,1.0);
  for(const p of parts){x.globalAlpha=Math.min(1,p.l*2);if(p.type==='leaf')ell(x,p.x,p.y,p.z,p.z*.5,p.c,p.r);else if(p.type==='conf'){x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.z/2,-p.z/3,p.z,p.z*.65);x.restore()}else star(x,p.x,p.y,p.z,p.c,p.r)}
  x.globalAlpha=1;drawBubble();x.restore();
  if(!running)txt('Macaco das Frutas',870,430,120,28,'#ffd23f','#6a2fb0');
}

/* ---------- o que a parte comum chama ---------- */
function solta(){
  hands.forEach((h,i)=>{if(h.f){h.f.st='drop';h.f.vx=h.f.vy=0;h.f=null}h.rx=null;h.vx=h.vy=0;h.x=h.tx=600+(i?90:-90);h.y=h.ty=835});
  P.x=P.px=600;P.joints=P.target=null;P.live=false;P.seen=P.lift=P.happy=0;T.base=null;bubble.t=0;setM('idle');
}
export default{
  async carrega(){
    const img={},voz={};for(const k in SP)img[k]=arq('img/'+k+'.webp');for(const k in FALAS)voz[k]=arq('voz/'+k+'.mp3');
    [IM,VB]=await Promise.all([imagens(img),falas(voz)]);
  },
  comeca(m){solta();mode=m;running=true;poeMusica(MUSICA);say('oi',900)}, // m: 'cam' ou 'mouse'
  para(){running=false;mode='demo';solta();poeMusica(null)},
  atualiza:update,desenha:draw,corpo:onPose,
  ponteiro(X,Y){mouse.x=X;mouse.y=Y},
  pula(){if(mode==='mouse'&&mj<=0)mj=.6;doJump()},
};
