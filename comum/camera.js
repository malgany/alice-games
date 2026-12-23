// Câmera e detector de corpo (MediaPipe), iguais para todos os jogos.
import {$} from './base.js';
let detector=null,ultimo=-1;
export let lado='frente';
try{lado=localStorage.getItem('lado')||(matchMedia('(pointer:coarse)').matches?'tras':'frente')}catch(e){}
export function escolheLado(l){lado=l;$('cTras').setAttribute('aria-pressed',l==='tras');$('cFrente').setAttribute('aria-pressed',l!=='tras');try{localStorage.setItem('lado',l)}catch(e){}}

// ajuste inicial: espera o corpo inteiro aparecer
export const ajuste={ok:0,pronto:false,visto:0,cabe:false,fps:0,ms:0};
let n=0,t0=0;
export function recomecaAjuste(){ajuste.ok=0;ajuste.pronto=false;ajuste.visto=0}
export const temGente=()=>performance.now()-ajuste.visto<1200;
function confere(L){
  const v=i=>L&&L[i].visibility>.5&&L[i].y>.01&&L[i].y<.99,agora=performance.now();
  ajuste.cabe=[0,11,12,23,24,27,28].every(v);if(L)ajuste.visto=agora;
  n++;if(agora-t0>1000){ajuste.fps=Math.round(n*1000/(agora-t0));n=0;t0=agora}
  if(!ajuste.pronto){ajuste.ok=ajuste.cabe?ajuste.ok+1:Math.max(0,ajuste.ok-2);if(ajuste.ok>25)ajuste.pronto=true}
}
export function paraCamera(){const v=$('cam'),s=v.srcObject;if(s)s.getTracks().forEach(t=>t.stop());v.srcObject=null}
export async function ligaCamera(avisa=()=>{}){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Error('nocam');
  const v=$('cam');paraCamera();
  v.srcObject=await navigator.mediaDevices.getUserMedia({video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:30},facingMode:lado==='tras'?'environment':'user'},audio:false});await v.play();
  // usa o maior campo de visão que a câmera tiver
  try{const t=v.srcObject.getVideoTracks()[0],c=t.getCapabilities&&t.getCapabilities();if(c&&c.zoom&&c.zoom.min<1)await t.applyConstraints({advanced:[{zoom:c.zoom.min}]})}catch(e){}
  if(detector)return;
  avisa('Câmera ligada. Carregando o detector de movimento...');
  const u=p=>new URL('../lib/'+p,import.meta.url).href,V=await import('../lib/vision_bundle.mjs'),fs=await V.FilesetResolver.forVisionTasks(u('wasm'));
  const opt=d=>({baseOptions:{modelAssetPath:u('pose.task'),delegate:d},runningMode:'VIDEO',numPoses:1});
  try{detector=await V.PoseLandmarker.createFromOptions(fs,opt('GPU'))}catch(e){detector=await V.PoseLandmarker.createFromOptions(fs,opt('CPU'))}
}
/* lê um quadro novo, se houver, e entrega os 33 pontos: usa(pontos, proporção da imagem, tempo) */
export function leCamera(usa){
  const v=$('cam');if(!detector||v.readyState<2||v.currentTime===ultimo)return;ultimo=v.currentTime;const agora=performance.now();
  try{const r=detector.detectForVideo(v,agora),L=r.landmarks&&r.landmarks[0];ajuste.ms+=(performance.now()-agora-ajuste.ms)*.1;confere(L);if(L)usa(L,v.videoWidth/v.videoHeight,agora)}catch(e){console.warn(e)}
}
export function erroCamera(e){
  return e.name==='NotAllowedError'?'A câmera foi bloqueada. Libere a câmera nas permissões do site e tente de novo.':(e.name==='NotFoundError'||e.name==='OverconstrainedError'||e.message==='nocam')?'Não encontrei uma câmera. Troque a câmera escolhida e tente de novo.':'Não consegui carregar o detector de movimento. Confira a internet e tente de novo.';
}
