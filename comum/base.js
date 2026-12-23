// O que todos os jogos usam: tela de desenho, contas e som.
export const $=id=>document.getElementById(id);
export const W=1920,H=1080,TAU=Math.PI*2; // os jogos sempre desenham como se a tela tivesse 1920x1080
export const cv=$('c'),x=cv.getContext('2d');
export const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
export function resolucao(w){cv.width=w;cv.height=Math.round(w*9/16);x.setTransform(w/W,0,0,w/W,0,0)}
function ajusta(){const s=Math.min(innerWidth/W,innerHeight/H);cv.style.width=W*s+'px';cv.style.height=H*s+'px';const m=$('mesa').style;m.width=W*s+'px';m.height=H*s+'px';m.fontSize=s*100+'px'}
addEventListener('resize',ajusta);ajusta();resolucao(W);
export const FONTE='"Baloo 2","Trebuchet MS",sans-serif';

export function ell(c,X,Y,a,b,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(X,Y,a,b,rot,0,TAU);c.fill()}
export function star(c,X,Y,r,col,rot){c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const a=rot+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q)}c.fill()}
export function txt(s,X,Y,size,w,c,o){x.font='800 '+size+'px '+FONTE;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=w;x.strokeStyle=o;x.strokeText(s,X,Y);x.fillStyle=c;x.fillText(s,X,Y)}

/* endereço e conteúdo de um arquivo, a partir da raiz do site (na prévia, tudo vem embutido) */
const RAIZ=new URL('..',import.meta.url).href,LOCAL=globalThis.__LOCAL;
export const endereco=p=>LOCAL?LOCAL[p]:RAIZ+p;
export async function baixa(p){if(!LOCAL)return(await fetch(RAIZ+p)).arrayBuffer();const b=atob(LOCAL[p].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u.buffer}

/* carrega as imagens de um jogo: {nome: endereço} -> {nome: Image} */
export function imagens(lista){const o={};return Promise.all(Object.entries(lista).map(([k,u])=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok();i.onerror=()=>no(Error('imagem '+u));i.src=endereco(u);o[k]=i}))).then(()=>o)}

/* ---------- som ---------- */
export let ac=null,master=null;
let saidaTV=null,musica=null,passo=0,prox=0;
export function ligaSom(){
  if(ac){ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(saidaTV||ac.destination);setInterval(tocaMusica,200);
}
// com a TV ligada, o som sai só nela
export function somNaTV(liga){if(!ac)return null;master.disconnect();saidaTV=liga?ac.createMediaStreamDestination():null;master.connect(saidaTV||ac.destination);return saidaTV&&saidaTV.stream.getAudioTracks()[0]}
export function tone(f0,f1,d,type='sine',v=.3,delay=0){
  if(!ac)return;const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03);
}
export function noise(d,f,v=.3,delay=0){
  if(!ac)return;const t=ac.currentTime+delay,n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);
  for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
  const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.type='bandpass';q.frequency.value=f;g.gain.value=v;
  s.connect(q);q.connect(g);g.connect(master);s.start(t);
}
/* música de fundo: {notas, baixo} em Hz (0 = pausa), ou null para parar */
export function poeMusica(m){musica=m;passo=0;prox=0}
let mudo=false;export function mudaMusica(){mudo=!mudo}
function tocaMusica(){
  if(!musica||mudo||ac.state!=='running')return;
  if(prox<ac.currentTime)prox=ac.currentTime+.05;
  while(prox<ac.currentTime+.4){
    const d=prox-ac.currentTime,n=musica.notas,f=n[passo%n.length];if(f)tone(f,f,.24,'sine',.055,d);
    if(passo%4===0){const b=musica.baixo[(passo/4|0)%musica.baixo.length];tone(b,b,.4,'triangle',.08,d)}
    prox+=.21;passo++;
  }
}
/* falas gravadas: {nome: endereço} -> {nome: AudioBuffer}; a que falhar fica de fora */
export async function falas(lista){const o={};if(ac)await Promise.all(Object.entries(lista).map(async([k,u])=>{try{o[k]=await ac.decodeAudioData(await baixa(u))}catch(e){console.warn('fala',k,e)}}));return o}
let falando=null;
export function fala(buf,ritmo=1){calaFala();if(!ac||!buf)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=ritmo;g.gain.value=1.5;s.connect(g);g.connect(master);s.start();falando=s}
export function calaFala(){if(falando)try{falando.stop()}catch(e){}falando=null}

if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(X,Y,w,h,q){this.moveTo(X+q,Y);this.arcTo(X+w,Y,X+w,Y+h,q);this.arcTo(X+w,Y+h,X,Y+h,q);this.arcTo(X,Y+h,X,Y,q);this.arcTo(X,Y,X+w,Y,q);this.closePath()};
