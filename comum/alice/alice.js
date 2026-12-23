// A Alice da tela inicial: pose, piscadas, olhar e as animações.
import * as THREE from 'three';
import {carregaModelo} from './modelo.js';
import {abelha,borboleta} from './bichos.js';
const sen=Math.sin,PI=Math.PI,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),suave=(a,b,x)=>{const t=lim((x-a)/(b-a),0,1);return t*t*(3-2*t)},entre=(t,a,b,f=.25)=>suave(a,a+f,t)*(1-suave(b-f,b,t)),acaso=(a,b)=>a+Math.random()*(b-a);
export const FORA=90; // segundos que ela fica longe quando sai

export async function criaAlice(buf,largura=1280){
  const altura=largura*9/16|0,r=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power',preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(largura,altura,false);
  const cena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,16/9,.1,40);cam.position.set(0,.06,8.5);cam.lookAt(0,.06,0);
  cena.add(new THREE.HemisphereLight('#ffffff','#f1e2ea',2.4));const l1=new THREE.DirectionalLight('#ffffff',1.6);l1.position.set(-3,4,6);cena.add(l1);
  const m=carregaModelo(buf),tudo=new THREE.Group(),pesc=new THREE.Group();tudo.add(m.corpo,pesc);pesc.position.set(0,-.95,-.12);m.cabeca.position.set(0,.95,.12);pesc.add(m.cabeca);cena.add(tudo);
  const bee=abelha(),fly=borboleta();bee.visible=fly.visible=false;cena.add(bee,fly);
  await(r.compileAsync?r.compileAsync(cena,cam):0);

  /* ---- pose: o alvo volta ao neutro a cada quadro e a animação muda o que quiser ---- */
  const NEUTRO={x:0,y:0,rx:0,ry:0,rz:0,abre:1,aperta:0,fechada:0,riso:0,oh:0,puff:0,lingua:0,sobe:0,brava:0,vesgo:0,piscaE:0,piscaD:0,estica:0,feliz:0,sorri:.55};
  const VEL={x:7,y:9,rx:7,ry:6,rz:6,abre:16,aperta:10,fechada:9,riso:11,oh:12,puff:12,lingua:12,sobe:10,brava:10,vesgo:12,piscaE:26,piscaD:26,estica:14,feliz:13,sorri:5};
  const P={...NEUTRO},A={...NEUTRO},olho={x:0,y:0,ax:0,ay:0};let T=0,pisca=2,ultimaPisca=9,alvo=null,rapido=1;
  const solto={x:0,y:0,t:0},humor={v:0,t:0};
  const ponto=new THREE.Vector3(),tela=(x,y,z=1.6)=>ponto.set(x,y,z);

  /* ---- animações: cada uma recebe o tempo e devolve false quando acaba ---- */
  const lista={
    abelha:{nome:'Abelhinha passando',faz(t){
      const k=t/9;if(k>=1)return false;bee.visible=true;const x=-3.6+7.4*k,vx=1;bee.position.set(x+.35*sen(t*1.7),.55+.45*sen(t*1.35)+.18*sen(t*3.1),1.7+.3*sen(t*.9));bee.rotation.set(0,-.35+.3*sen(t*1.7),.25*Math.cos(t*1.35)*vx);
      alvo=bee.position;A.fechada=1-entre(t,2.5,7);A.sobe=.5*entre(t,.8,6);A.riso=.5*entre(t,6.4,8.8);if(k>.93)alvo=null}},
    nariz:{nome:'Abelhinha no nariz',faz(t){
      if(t>=11.5)return false;bee.visible=t<10.6;const no=suave(1.2,3.4,t),vai=suave(7.4,10.4,t),n=ponta();
      bee.position.set(3.4*(1-no)+(n.x+.0)*no-4.2*vai,1.0*(1-no)+(n.y+.075)*no+1.0*vai+.12*sen(t*4)*(1-no+vai),1.9*(1-no)+(n.z+.07)*no+.3*sen(PI*vai));bee.rotation.set(0,PI+.55*no*(1-vai),0);bee.scale.setScalar(1-.25*no*(1-vai));
      const la=entre(t,3.2,7.5,.4);alvo=t>2.9&&t<7.6?null:bee.position;if(!alvo){solto.x=solto.y=0}A.vesgo=la;A.oh=.8*entre(t,3.3,5.2);A.fechada=entre(t,5.2,6.4);A.sobe=la;A.abre=1+.25*entre(t,3.3,5.4);A.rx=-.05*la;ri(t-6.5,3.6);if(t>9.8)alvo=null}},
    borboleta:{nome:'Borboleta no cabelo',faz(t){
      if(t>=12)return false;fly.visible=true;const ch=suave(.2,3.6,t),vai=suave(8.6,11.8,t);fly.position.set(-3.6*(1-ch)+.62*ch+3.4*vai+.25*sen(t*2.3)*(1-ch+vai),.2*(1-ch)+1.27*ch+.8*vai+.25*sen(t*3)*(1-ch+vai),1.8-.75*ch+.9*vai);fly.rotation.set(-.5*ch*(1-vai),.25,.25*sen(t*1.5)-.35*ch);fly.bate(T,ch>.98&&!vai?.35:1);
      alvo=fly.position;A.sobe=.8*entre(t,1,9);A.fechada=entre(t,1,4.4);A.rz=.10*entre(t,3.6,8.6);A.oh=.45*entre(t,3.6,4.9);A.riso=.45*entre(t,5.4,8);if(t>11.2)alvo=null}},
    sai:{nome:'Sai e volta depois',longa:true,faz(t,e){
      const d=e.d||(e.d=Math.random()<.5?-1:1),v=2.4+1.7+e.fora;
      if(t<2.4){alvo=tela(d*3.2,.1+.15*sen(t*3),1.4);A.fechada=1;A.sobe=.8*entre(t,.7,2.2);A.rz=-d*.05;A.oh=.35*entre(t,.9,1.9)}
      else if(t<4.1){const k=(t-2.4)/1.7;P.x=d*5.4*k*k*(1.6-.6*k);A.x=P.x;A.y=.07*Math.abs(sen(k*PI*4));A.ry=d*.75;A.rz=-d*.10*sen(k*PI*4);A.fechada=.3}
      else if(t<v){tudo.visible=false;e.longe=true;P.x=A.x=-d*5.4;P.ry=0}
      else{e.longe=false;tudo.visible=true;const q=t-v;if(q>8.2)return false;
        // espia pelo outro lado e entra rindo
        const espia=suave(0,.8,q)*(1-0),entra=suave(2.4,3.9,q);A.x=-d*(5.4-2.95*espia-2.45*entra);P.x+=(A.x-P.x)*.25;A.rz=d*(.20*espia*(1-entra))+.08*sen(q*9)*entre(q,2.4,3.9);A.y=.07*Math.abs(sen(q*8))*entre(q,2.4,3.9);A.ry=d*.25*(1-entra);A.fechada=1-suave(1.2,1.6,q);A.abre=1.15;A.sobe=.6*(1-entra);ri(q-4,3.8)}}},
    risada:{nome:'Risada',faz(t){if(t>4.4)return false;ri(t,4.4)}},
    esconde:{nome:'Esconde-esconde',faz(t){
      if(t>10.5)return false;const y=-3.05*suave(.6,1.4,t)+1.72*entre(t,2.8,5.2,.5)-0+3.05*suave(6.6,6.95,t);A.y=y;P.y+=(y-P.y)*.3;A.fechada=1-suave(6.4,6.7,t);A.sobe=.7*entre(t,.2,6.4);A.abre=1.1;if(t>3.1&&t<5)alvo=tela(t<3.9?-3:3,-.6,2);A.estica=.10*entre(t,6.7,7.3,.2);ri(t-6.9,3.4)}},
    careta:{nome:'Careta',faz(t){if(t>5.6)return false;const k=entre(t,.6,3.6,.2);A.vesgo=k;A.lingua=k;A.rz=.20*k*sen(t*5.5);A.abre=1+.2*k;A.sobe=.6*k;A.fechada=t<.6?1:0;ri(t-3.6,2)}},
    espirro:{nome:'Espirro',faz(t){
      if(t>6.5)return false;const a=entre(t,.4,1.3),b=entre(t,1.6,2.6),c=entre(t,2.85,3.35,.12);A.rx=-.16*a-.26*b+.42*c;A.oh=.5*a+.9*b;A.abre=1-.55*a-.85*b-1*c;A.sobe=.7*a+1*b;A.riso=.35*c;A.y=-.10*c;A.estica=-.07*c;if(t>3.4){A.abre=1.15-.15*suave(4.4,5,t);A.oh=.5*entre(t,3.45,4.3);A.rz=.09*sen(t*16)*entre(t,3.5,4.1);A.riso=.6*entre(t,4.4,6.3)}}},
    sono:{nome:'Com soninho',faz(t){
      if(t>11)return false;if(t<7.4){const s=suave(.5,5.6,t),c=suave(4.6,6.8,t);A.abre=1-.55*s-.5*c+.22*entre(t,2.2,3.1)*(1-c);A.fechada=1;A.rx=.10*s+.30*c+.02*sen(t*2);A.rz=.14*c;A.y=-.05*c;A.sobe=-.4*s+.7*entre(t,2.2,3.1);A.oh=.95*entre(t,3.2,4.7,.4);A.fechada=1-A.oh;A.abre-=.35*A.oh}
      else{const q=t-7.4;rapido=q<.4?3:1;A.abre=1.25-.25*suave(1,1.6,q);A.rx=-.08*entre(q,0,.7,.1);A.sobe=1*entre(q,0,1.2,.1);A.ry=.35*sen(q*13)*entre(q,1.1,1.9,.2);A.oh=.4*entre(q,0,.8,.1);A.riso=.4*entre(q,2,3.5)}}},
    danca:{nome:'Dancinha',faz(t){if(t>8)return false;const k=entre(t,0,8,.6),b=t*2*PI*1.05;A.x=.30*sen(b/2)*k;A.rz=-.13*sen(b/2)*k;A.y=.07*Math.abs(sen(b/2+PI/2))*k;A.ry=.18*sen(b/4)*k;A.fechada=t%4<2?1:0;A.sobe=.35*k;A.aperta=.5*k;alvo=tela(.0,.2,8)}},
    bochecha:{nome:'Bochecha de balão',faz(t){if(t>6.6)return false;const k=suave(.4,1.5,t)*(1-suave(3.6,3.68,t));A.puff=k;A.abre=1+.18*k;A.sobe=.5*k;A.brava=.0;if(t>1.7&&t<3.3)alvo=tela(t<2.5?-3:3,0,2);A.rz=.05*sen(t*3)*k;if(t>3.6)rapido=2;A.oh=.7*entre(t,3.6,4.1,.1);ri(t-4,2.6)}},
    piscadinha:{nome:'Piscadinha',faz(t){if(t>3)return false;const k=entre(t,.5,1.5,.12);A.piscaE=k;A.rz=-.12*entre(t,.3,2.2);A.ry=.10*entre(t,.3,2.2);A.riso=.15*k;A.sobe=.4*k;alvo=tela(0,.06,8.5)}},
    jogos:{nome:'Olha para os jogos',faz(t){if(t>6.8)return false;if(t<4.2)alvo=tela(-2.6,1.05,1.2);A.sobe=.8*entre(t,.5,2.2);A.oh=.4*entre(t,.7,1.7);A.fechada=entre(t,1.8,4);if(t>4.2){alvo=tela(0,.06,8.5);A.rx=.13*sen((t-4.4)*8)*entre(t,4.4,6);A.riso=.25*entre(t,4.4,6.6)}}},
  };
  function ri(t,d){if(t<0||t>d)return;const k=entre(t,0,d,.3),b=sen(t*17);A.riso=k*(.82+.18*b);A.fechada=0;A.y+=.035*b*k;A.rx=-.10*k+.025*b*k;A.rz+=.06*sen(t*2.6)*k;A.sobe=.45*k;A.feliz=Math.max(A.feliz,k)}
  const v3=new THREE.Vector3(),ponta=()=>v3.set(0,-.30,.93).applyMatrix4(m.cabeca.matrixWorld);

  /* ---- escolha das animações ---- */
  let atual=null,e={},ta=0,espera=3.5,saco=[],desdeSaida=0,semSair=false;
  const sorteia=()=>{if(!saco.length){saco=Object.keys(lista);for(let i=saco.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[saco[i],saco[j]]=[saco[j],saco[i]]}}let n=saco.pop();if(n==='sai'&&desdeSaida<150){saco.unshift(n);n=saco.pop()}return n};
  function toca(n,op={}){termina();atual=lista[n];e={fora:op.fora??FORA};ta=0;if(n==='sai')desdeSaida=0}
  function termina(){atual=null;alvo=null;rapido=1;bee.visible=fly.visible=false;bee.scale.setScalar(1);tudo.visible=true;espera=acaso(4,9)}

  const mx=new THREE.Vector3(),vel={x:0,y:0,px:0,py:0,vx:0,vy:0};
  function atualiza(dt,desenha=true){
    dt=Math.min(dt,.05);T+=dt;desdeSaida+=dt;Object.assign(A,NEUTRO);alvo=null;rapido=1;
    if(atual){ta+=dt;if(atual.faz(ta,e)===false)termina()}
    else{
      // parada: respira, troca o sorriso e olha em volta de leve
      humor.t-=dt;if(humor.t<0){humor.t=acaso(3,7);humor.v=Math.random()<.5?1:0}A.sorri=.35+.65*humor.v;espera-=dt;if(espera<0)toca(sorteia());
    }
    if(e.longe&&atual)return false; // ela saiu: não gasta nada desenhando
    solto.t-=dt;if(solto.t<0){solto.t=acaso(1.2,3.8);const c=Math.random()<.55;solto.x=c?0:acaso(-.22,.22);solto.y=c?0:acaso(-.10,.10)}
    A.y+=.012*sen(T*1.9);A.rx+=.012*sen(T*1.9+1)+.01*sen(T*.7);A.ry+=.03*sen(T*.43)+.02*sen(T*.91);A.rz+=.02*sen(T*.57+2);
    let gx=solto.x,gy=solto.y;
    if(alvo){mx.copy(alvo).sub(tudo.position);mx.y-=.02;mx.z-=.35;const h=Math.atan2(mx.x,mx.z),v=Math.atan2(mx.y,Math.hypot(mx.x,mx.z));A.ry+=lim(h*.55,-.62,.62);A.rx+=lim(-v*.45,-.3,.3);gx=h-P.ry;gy=v+P.rx}
    for(const k in P)P[k]+=(A[k]-P[k])*(1-Math.exp(-dt*VEL[k]*rapido));
    const ko=1-Math.exp(-dt*18);olho.x+=(lim(gx,-.60,.60)-olho.x)*ko;olho.y+=(lim(gy,-.36,.34)-olho.y)*ko;
    // piscada
    pisca-=dt;if(pisca<0){ultimaPisca=0;pisca=Math.random()<.18?.28:acaso(2,5)}ultimaPisca+=dt;const pc=ultimaPisca<.20?sen(ultimaPisca/.20*PI)**.7:0;
    aplica(pc,dt);if(desenha)r.render(cena,cam);return true;
  }
  function aplica(pc,dt){
    tudo.position.set(P.x,P.y,0);pesc.rotation.set(P.rx,P.ry,P.rz,'YXZ');m.corpo.rotation.set(0,P.ry*.18,P.rz*.35);const s=1+P.estica;m.cabeca.scale.set(1/Math.sqrt(s),s,1/Math.sqrt(s));
    m.rosto.morphTargetInfluences[0]=lim(P.puff,0,1.1);
    [-1,1].forEach((d,i)=>{const w=d<0?P.piscaE:P.piscaD,ab=P.abre*(1-Math.max(pc,w)),vx=lim(olho.x*1.15-d*P.vesgo*.62,-.62,.62),vy=lim(olho.y*1.1-P.vesgo*.18,-.40,.40);
      m.olhos[i]({abre:ab,feliz:lim(P.feliz,0,1)*(1-w),gx:vx,gy:vy,sobe:P.sobe,brava:P.brava})});
    m.boca({riso:P.riso,oh:P.oh,puff:P.puff,lingua:P.lingua,sorri:P.sorri,triste:0});
    // cachos atrasam em relação à cabeça
    const hx=P.x*.9+P.ry*1.1-P.rz*1.0,hy=P.y;const ax=(hx-vel.px)/dt,ay=(hy-vel.py)/dt;vel.px=hx;vel.py=hy;vel.vx+=(-vel.x*55-vel.vx*7-ax*1.9)*dt;vel.vy+=(-vel.y*70-vel.vy*8-ay*2.2)*dt;vel.x=lim(vel.x+vel.vx*dt,-.30,.30);vel.y=lim(vel.y+vel.vy*dt,-.16,.16);
    // cabelo solto pende para baixo quando a cabeça inclina
    m.balanco.value.set(vel.x+P.rz*.28,vel.y,-.10*P.rx);
    if(bee.visible)bee.bate(T);if(fly.visible&&!atual)fly.bate(T);
  }
  return{canvas:r.domElement,atualiza,toca,lista,get ausente(){return!!(atual&&e.longe)},volta(){if(atual&&e.longe)e.fora=Math.max(0,ta-4.1)},info:r.info};
}
