// Jogar na TV: o jogo roda no celular e vai para a TV como vídeo, com som.
// A ligação fica aberta ao trocar de jogo.
import {cv,resolucao,W,somNaTV} from './base.js';
// DashCast: receptor público e gratuito que abre uma página no Google Cast.
// Com registro próprio no Google Cast, troque só o CAST_APP.
const CAST_APP='84912283',CAST_NS='urn:x-cast:com.madmod.dashcast',PREFIXO='alice-games-';
const PEER=location.hostname==='localhost'?{host:'localhost',port:9000,path:'/',config:{iceServers:[]}}:{};
export const tv={ligada:false,vendo:false,info:''};
let castOK=false,link=null,video=null,envio=null,mudou=()=>{};
export function aoMudarTV(f){mudou=f}
window.__onGCastApiAvailable=ok=>{if(!ok)return;
  const c=cast.framework.CastContext.getInstance();c.setOptions({receiverApplicationId:CAST_APP,autoJoinPolicy:chrome.cast.AutoJoinPolicy.PAGE_SCOPED});castOK=true;
  c.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED,e=>{if(e.sessionState==='SESSION_ENDED'&&tv.ligada)desliga()})};
if(!globalThis.__LOCAL){const e=document.createElement('script');e.async=true;e.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';document.head.append(e)}

// H.264 primeiro: celulares e TVs costumam ter chip próprio para ele
function h264(sdp){return sdp.replace(/m=video (\d+) ([^ ]+) ([\d ]+)/,(m,p,t,l)=>{const a=l.trim().split(' '),h=a.filter(n=>new RegExp('a=rtpmap:'+n+' H264/').test(sdp));return'm=video '+p+' '+t+' '+[...h,...a.filter(n=>!h.includes(n))].join(' ')})}
function manda(id){
  const pc=link.call(id,video,{sdpTransform:h264}).peerConnection;
  pc.addEventListener('connectionstatechange',()=>{if(pc.connectionState!=='connected')return;
    for(const s of pc.getSenders())if(s.track&&s.track.kind==='video'){envio=s;const p=s.getParameters();if(!p.encodings||!p.encodings.length)return;p.encodings[0].maxBitrate=8e6;p.encodings[0].maxFramerate=30;p.degradationPreference='balanced';s.setParameters(p).catch(()=>{})}});
}
const abre=sala=>new Promise((ok,no)=>{
  let con=[];link=new Peer(PREFIXO+sala,PEER);const eu=link;
  eu.on('open',ok);eu.on('error',e=>{console.warn('peer',e.type);no(e)});eu.on('disconnected',()=>{if(!eu.destroyed)try{eu.reconnect()}catch(e){}});
  eu.on('connection',c=>{con.push(c);c.on('open',()=>{if(!video)return;manda(c.peer);tv.vendo=true;mudou()});c.on('close',()=>{con=con.filter(q=>q!==c);if(!con.length&&tv.ligada){tv.vendo=false;mudou()}})});
});
/* devolve '' se ligou, ou a mensagem do que deu errado (null se a pessoa desistiu) */
export async function liga(){
  if(tv.ligada)return'';
  if(!castOK)return'O botão da TV só funciona no Chrome, com internet. Abra por ele e tente de novo.';
  let etapa='cast';
  try{
    const c=cast.framework.CastContext.getInstance(),erro=await c.requestSession();if(erro)throw erro;
    tv.ligada=true;tv.vendo=false;resolucao(1280); // 720p: leve para o celular e bom na parede
    video=cv.captureStream(30);video.getVideoTracks()[0].contentHint='motion';const som=somNaTV(true);if(som)video.addTrack(som);mudou();
    etapa='link';const sala=Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('');await abre(sala);
    etapa='envia';await c.getCurrentSession().sendMessage(CAST_NS,{url:new URL('../tv.html#'+sala,import.meta.url).href,force:false,reload:false,reload_time:0});
    return'';
  }catch(e){
    console.warn('tv',etapa,e);desliga();
    return e==='cancel'?null:etapa==='cast'?'Não encontrei a TV. Ligue o projetor no mesmo Wi-Fi e tente de novo.':etapa==='link'?'Sem conexão para ligar o celular na TV. Confira a internet e tente de novo.':'A TV não abriu. Tente de novo.';
  }
}
export function desliga(){
  if(!tv.ligada)return;tv.ligada=tv.vendo=false;tv.info='';envio=null;
  if(castOK)try{const s=cast.framework.CastContext.getInstance().getCurrentSession();if(s)s.endSession(true)}catch(e){}
  if(link)try{link.destroy()}catch(e){}link=null;
  if(video)video.getTracks().forEach(t=>t.stop());video=null;somNaTV(false);resolucao(W);mudou();
}
setInterval(async()=>{if(!envio){tv.info='';return}try{(await envio.getStats()).forEach(r=>{if(r.type==='outbound-rtp'&&r.frameWidth)tv.info='vídeo '+r.frameWidth+' por '+r.frameHeight+' a '+Math.round(r.framesPerSecond||0)+' quadros por segundo'})}catch(e){}},1500);
