// Tela inicial e troca de telas: inicio -> jogo (antes de jogar) -> jogando. "Sair" volta uma tela.
import {$,W,H,x,TAU,FONTE,txt,imagens,baixa,ligaSom,calaFala,mudaMusica,cv} from './base.js';
import {ajuste,recomecaAjuste,temGente,ligaCamera,paraCamera,leCamera,erroCamera,escolheLado,lado} from './camera.js';
import {tv,liga,desliga,aoMudarTV} from './tv.js';
import {JOGOS} from '../jogos/lista.js';
const DICA='O corpo inteiro precisa aparecer. A imagem da câmera não sai do aparelho.';
let nivel=0,jogo=null,abrindo=null,modo='',recado='',icones={},alice=null,toque=null;

/* ---------- tela inicial ---------- */
const TAM=200,LUG=[...Array(8)].map((_,i)=>({x:i<4?175:W-175,y:165+(i%4)*250}));
imagens(Object.fromEntries(JOGOS.map(j=>[j.id,'jogos/'+j.id+'/icone.webp']))).then(i=>icones=i).catch(console.warn);
for(const j of JOGOS){const b=document.createElement('button'),p=LUG[j.lugar],q=v=>v/W*100+'%';b.className='ic';b.setAttribute('aria-label','Abrir '+j.nome);Object.assign(b.style,{left:q(p.x-TAM/2),top:(p.y-TAM/2)/H*100+'%',width:q(TAM),height:(TAM+50)/H*100+'%'});
  b.onpointerdown=()=>toque=j.id;b.onpointerup=b.onpointerleave=()=>toque=null;b.onclick=()=>abre(j);$('mesa').append(b)}
function desenhaInicio(){
  x.fillStyle='#fff';x.fillRect(0,0,W,H);if(alice&&!alice.ausente)x.drawImage(alice.canvas,0,0,W,H);
  for(const j of JOGOS){const p=LUG[j.lugar],i=icones[j.id],s=toque===j.id||abrindo===j.id?.93:1,t=TAM*s;x.save();x.translate(p.x,p.y);
    x.shadowColor='rgba(40,25,60,.22)';x.shadowBlur=22;x.shadowOffsetY=8;x.fillStyle='#ffd648';x.beginPath();x.roundRect(-t/2,-t/2,t,t,t*.225);x.fill();x.shadowColor='transparent';
    if(i){x.save();x.beginPath();x.roundRect(-t/2,-t/2,t,t,t*.225);x.clip();x.drawImage(i,-t/2,-t/2,t,t);x.restore()}
    x.fillStyle='#4a4553';x.font='600 30px '+FONTE;x.textAlign='center';x.textBaseline='top';x.fillText(abrindo===j.id?'Abrindo...':j.nome,0,t/2+14);x.restore()}
}
// a Alice vem depois dos ícones, para a tela abrir na hora
(async()=>{try{const{criaAlice}=await import('./alice/alice.js');alice=await criaAlice(await baixa('comum/alice/alice.bin'));globalThis.__alice=alice}catch(e){console.warn('alice',e)}})();

/* ---------- telas ---------- */
function mostra(){
  document.body.className=nivel?'jogo':'';$('mesa').hidden=$('barra').hidden=nivel>0;$('menu').hidden=nivel!==1;$('sair').hidden=nivel===0||(nivel===2&&tv.ligada);
  const cam=nivel===2&&modo==='cam';$('natv').hidden=!(nivel===2&&tv.ligada);$('box').hidden=!(cam&&!tv.ligada);(tv.ligada?$('tcam'):$('box')).prepend($('cam'));$('box').className='';
  if(nivel===1)$('msg').textContent=recado||DICA;recado='';
}
function sobe(){nivel++;history.pushState({n:nivel},'');mostra()}
function desce(){if(nivel===2){jogo.para();calaFala();paraCamera()}else if(nivel===1)jogo=null;nivel--;mostra()}
history.replaceState({n:0},'');
addEventListener('popstate',e=>{const n=(e.state&&e.state.n)||0;if(n>nivel)return history.back();while(nivel>n)desce()});
const sair=m=>{if(nivel){recado=m||'';history.back()}};
$('sair').onclick=$('tSai').onclick=()=>sair();
let tav=0;function avisa(t){$('aviso').textContent=t;$('aviso').hidden=!t;clearTimeout(tav);if(t)tav=setTimeout(()=>$('aviso').hidden=true,5000)}

async function abre(j){
  if(abrindo||nivel)return;ligaSom();abrindo=j.id;
  try{const g=(await j.abre()).default;if(!g.pronto){await g.carrega();g.pronto=true}jogo=g;sobe()}catch(e){console.warn(e);avisa('Não consegui abrir o jogo. Confira a internet e tente de novo.')}
  abrindo=null;
}
function comeca(m){modo=m;recomecaAjuste();sobe();jogo.comeca(m);acorda();if(!tv.ligada&&!document.fullscreenElement&&matchMedia('(pointer:coarse)').matches)cheia()}
$('bDedo').onclick=()=>{ligaSom();comeca('mouse')};
$('bJogar').onclick=async()=>{
  if(globalThis.__LOCAL)return $('msg').textContent='Nesta prévia a câmera não funciona. Use o teste com o dedo ou o mouse.';
  ligaSom();$('bJogar').disabled=true;$('msg').textContent='Ligando a câmera. Se o navegador perguntar, toque em Permitir.';
  try{await ligaCamera(t=>$('msg').textContent=t);if(nivel===1)comeca('cam');else paraCamera()}catch(e){console.warn(e);paraCamera();$('msg').textContent=erroCamera(e)}
  $('bJogar').disabled=false;
};
$('cTras').onclick=()=>escolheLado('tras');$('cFrente').onclick=()=>escolheLado('frente');escolheLado(lado);
$('tTroca').onclick=async()=>{escolheLado(lado==='tras'?'frente':'tras');recomecaAjuste();try{await ligaCamera()}catch(e){$('tp').textContent=erroCamera(e)}};
if(!matchMedia('(pointer:coarse)').matches)$('bDedo').textContent='Testar com o mouse';

/* ---------- TV ---------- */
aoMudarTV(()=>{$('bTV').classList.toggle('on',tv.ligada);$('bst').textContent=tv.ligada?(tv.vendo?'Na TV':'Conectando...'):'';$('bTV').title=tv.ligada?'Parar de transmitir':'Transmitir para a TV';if(nivel===2)mostra()});
$('bTV').onclick=async()=>{ligaSom();if(tv.ligada)return desliga();$('bTV').disabled=true;const e=await liga();$('bTV').disabled=false;if(e)avisa(e)};
let certo=0;
setInterval(()=>{
  if(nivel!==2||modo!=='cam'){if(nivel===2&&tv.ligada){$('th').textContent='Jogando na TV';$('tp').textContent='Modo de teste com o dedo.'}return}
  const g=temGente(),cor=!g?'#ff5d73':ajuste.pronto||ajuste.cabe?'#5fe05a':'#ffb020',f=ajuste.pronto?'':!g?'Procurando alguém...':ajuste.cabe?'Isso! Fica aí...':'Afaste até aparecer da cabeça aos pés';
  if(tv.ligada){$('tcam').style.borderColor=cor;$('th').textContent=tv.vendo?'Jogando na TV':'Conectando na TV...';$('tp').textContent=f||'Deixe o celular parado, com a câmera virada para a criança.';$('tst').textContent=[ajuste.fps+' leituras por segundo',tv.info].filter(Boolean).join(', ')}
  else{$('box').style.borderColor=cor;$('info').textContent=f||(certo?ajuste.fps+' leituras/s, '+Math.round(ajuste.ms)+' ms':'Tudo certo! Pode brincar!')}
  if(ajuste.pronto&&!certo){certo=1;setTimeout(()=>{if(nivel===2)$('box').hidden=true},2500)}if(!ajuste.pronto)certo=0;
},300);

/* ---------- toque, teclado, tela ---------- */
const onde=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
addEventListener('pointermove',e=>{if(jogo)jogo.ponteiro(...onde(e))});
addEventListener('pointerdown',e=>{ligaSom();if(e.target.closest('button'))return;if(jogo)jogo.ponteiro(...onde(e));if(nivel===2&&modo==='cam'&&ajuste.pronto&&!tv.ligada){$('box').className='mini';$('box').hidden=!$('box').hidden}});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if(e.code==='Space'&&nivel===2){e.preventDefault();if(!e.repeat)jogo.pula()}if(e.key==='m')mudaMusica();if(e.key==='f')cheia()});
function cheia(){const d=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})}
$('bCheia').onclick=cheia;
function acorda(){if(navigator.wakeLock&&!document.hidden)navigator.wakeLock.request('screen').catch(()=>{})}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(nivel===2||tv.ligada)){acorda();ligaSom();const v=$('cam');if(v.srcObject&&v.paused)v.play().catch(()=>{})}});
let ip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;$('bInst').hidden=false});$('bInst').onclick=()=>{if(ip){ip.prompt();ip=null;$('bInst').hidden=true}};
if('serviceWorker'in navigator&&location.protocol.startsWith('http')&&!globalThis.__LOCAL)navigator.serviceWorker.register('sw.js').catch(console.warn);

/* ---------- laço principal ---------- */
let ant=performance.now(),acu=0,custo=0;
function passo(n){
  requestAnimationFrame(passo);const dt=(n-ant)/1000;ant=n;
  if(nivel===0){ // tela inicial a 30 quadros por segundo, para não esquentar o celular
    acu+=dt;if(acu<Math.max(1/32,custo*2.2))return;const d=Math.min(acu,.1),t=performance.now();acu=0;if(alice)alice.atualiza(d);desenhaInicio();
    custo+=((performance.now()-t)/1000-custo)*.15;return} // aparelho lento: menos quadros, nunca mais de metade do tempo
  const d=Math.min(.05,dt);if(nivel===2&&modo==='cam')leCamera(jogo.corpo);jogo.atualiza(d);jogo.desenha();
  if(nivel===2&&modo==='cam'&&!ajuste.pronto&&temGente())txt(ajuste.cabe?'Isso! Fica aí...':'Afaste até aparecer da cabeça aos pés',W/2,680,58,18,'#6a2fb0','#fff');
}
mostra();requestAnimationFrame(passo);
export const estado=()=>({nivel,modo,alice});
