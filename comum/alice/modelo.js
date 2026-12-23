// Monta a Alice em estilo anime: sombra em dois tons, contorno fino, olhos e boca pintados.
import * as THREE from 'three';
import {pintaOlho,pintaBoca} from './pintura.js';
const lin=h=>new THREE.Color(h),ss=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const LUZ=new THREE.Vector3(-.42,.50,1).normalize();
export const PELE='#d9a07a',PELE2='#b9765a',CONTORNO='#5a2d22';

/* ---- materiais ---- */
const VERT=`attribute vec3 cor;attribute float luz;varying vec3 vC,vN,vV;varying float vL;uniform float esp;
#ifdef CAPA
attribute float capa;varying float vK;
#endif
uniform vec3 balanco;
#ifdef FIO
attribute vec3 tang;attribute vec3 dado;attribute float grosso;varying vec3 vT,vD;varying float vT2;
#endif
#include <morphtarget_pars_vertex>
void main(){vec3 transformed=position;vec3 objectNormal=normal;
#include <morphinstance_vertex>
#include <morphtarget_vertex>
#include <morphnormal_vertex>
#ifdef FIO
transformed+=balanco*dado.z;vT=normalize(mat3(modelMatrix)*tang);vD=dado;
#endif

#ifdef FIO
vT2=smoothstep(.10,.55,position.y)*(1.-smoothstep(.95,1.25,position.y));transformed+=objectNormal*esp*grosso;
#else
transformed+=objectNormal*esp;
#endif
vC=cor;vL=luz;
#ifdef CAPA
vK=capa;
#endif
vN=normalize(mat3(modelMatrix)*objectNormal);vec4 w=modelMatrix*vec4(transformed,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
const toon=(frag,o={})=>new THREE.ShaderMaterial({vertexShader:VERT,fragmentShader:`varying vec3 vC,vN,vV;varying float vL;uniform vec3 L,sombra,extra;uniform float corte;
#ifdef CAPA
varying float vK;
#endif
#ifdef FIO
varying vec3 vT,vD;varying float vT2;
#endif
void main(){vec3 N=normalize(vN),V=normalize(vV);${frag}
#include <colorspace_fragment>
}`,uniforms:{esp:{value:0},balanco:o.balanco||{value:new THREE.Vector3()},L:{value:LUZ},sombra:{value:lin(o.sombra||'#fff')},extra:{value:lin(o.extra||'#fff')},corte:{value:o.corte??.06}},defines:o.fio?{FIO:1}:o.capa?{CAPA:1}:{},side:o.lado??THREE.FrontSide});
// pele e tecido: luz, sombra e um avermelhado na passagem entre as duas
const LISO=`vec3 vC=vC;
#ifdef CAPA
vC=mix(vC,extra,smoothstep(0.,.012,vK));
#endif
float d=dot(N,L)*.62+.30+vL;float k=smoothstep(corte-.035,corte+.035,d);vec3 c=mix(vC*sombra,vC,k);c=mix(c,c*vec3(1.05,.90,.86),(1.-abs(k*2.-1.))*.6);c+=vC*.16*smoothstep(.62,.95,1.-max(dot(N,V),0.))*k;gl_FragColor=vec4(c,1.);`;
// cabelo: três tons, brilho em faixa que acompanha os cachos e riscos finos de fio
const FIO=`float d=dot(N,L)*.60+.34+vL;float k=smoothstep(corte-.05,corte+.05,d),k2=smoothstep(corte+.44,corte+.56,d);vec3 T=normalize(vT);
float u=vD.x,r=vD.y;float risco=.5+.5*sin(u*43.98+r*50.);float t=dot(T,normalize(L+V*1.2));float s=sqrt(max(0.,1.-t*t));
vec3 c=mix(vC*sombra,vC,k);c=mix(c,vC*1.32+.004,k2*.65);c*=1.-.20*smoothstep(.72,.95,risco);
float f=smoothstep(.950,.992,s+(risco-.5)*.030)*smoothstep(corte+.10,corte+.34,d);c=mix(c,extra,f*mix(.16,.62,vT2));
gl_FragColor=vec4(c,1.);`;
const contorno=(esp,cor,o={})=>{const m=toon('gl_FragColor=vec4(sombra,1.);',{...o,sombra:cor,lado:THREE.BackSide});m.uniforms.esp.value=esp;return m};

export function carregaModelo(buf){
  const n=new Uint32Array(buf,0,1)[0],H=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),b0=4+n,Tt={int16:Int16Array,int8:Int8Array,uint8:Uint8Array,uint16:Uint16Array},pega=k=>{const[o,c,t]=H.partes[k];return new Tt[t](buf,b0+o,c)};
  const pos=k=>Float32Array.from(pega(k),v=>v/H.escala),nor=k=>Float32Array.from(pega(k),v=>v/127),A=(a,n)=>new THREE.BufferAttribute(a,n);
  const cabeca=new THREE.Group(),corpo=new THREE.Group(),balanco={value:new THREE.Vector3()};
  /* ---- rosto ---- */
  const G=new THREE.BufferGeometry(),P=pos('p_base'),N=nor('n_base'),ao=pega('ao_rosto'),cor=new Float32Array(P.length),luz=new Float32Array(ao.length),capa=new Float32Array(ao.length),pe=lin(PELE),ru=lin('#e08a72');
  for(let i=0;i<ao.length;i++){
    const x=Math.abs(P[i*3]),y=P[i*3+1],z=P[i*3+2],yb=-z,lim=yb<-.5?.76:Math.max(.76-1.7*(yb+.5),-.60),b=.50*Math.exp(-(((x-.56)/.19)**2+((y+.40)/.115)**2))*(z>.2?1:0);
    for(let k=0;k<3;k++){const q=['r','g','b'][k];cor[i*3+k]=pe[q]*(1-b)+ru[q]*b}
    // normais mais redondas: a sombra do rosto fica limpa, sem manchas
    const nx=P[i*3],ny=(y+.05)*.75,nz=z,l=Math.hypot(nx,ny,nz)||1,m=.72;for(const[k,v]of[[0,nx/l],[1,ny/l],[2,nz/l]])N[i*3+k]=N[i*3+k]*(1-m)+v*m;
    capa[i]=y-lim-.03;luz[i]=-.42*(1-ss(.16,.50,ao[i]/255));
  }
  G.setAttribute('position',A(P,3));G.setAttribute('normal',A(N,3));G.setAttribute('cor',A(cor,3));G.setAttribute('luz',A(luz,1));G.setAttribute('capa',A(capa,1));G.setIndex(A(pega('faces'),1));
  G.morphTargetsRelative=true;G.morphAttributes.position=[A(pos('p_puff').map((v,i)=>v-P[i]),3)];
  const mP=toon(LISO,{sombra:'#e6c2bc',corte:.03,capa:1,extra:'#39201a'}),rosto=new THREE.Mesh(G,mP),rostoC=new THREE.Mesh(G,contorno(.011,CONTORNO));rosto.updateMorphTargets();rostoC.updateMorphTargets();rostoC.morphTargetInfluences=rosto.morphTargetInfluences;cabeca.add(rosto,rostoC);
  /* ---- olhos e boca: pinturas pequenas sobre a pele, refeitas só quando mudam ---- */
  const decalque=(k,[nx,ny],esp,lw,lh,pinta)=>{
    const p=pos(k),g=new THREE.BufferGeometry(),uv=[],ix=[];const pf=pos(k+'_puff');if(esp)for(let i=0;i<p.length;i+=3){p[i]*=-1;pf[i]*=-1}
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const u=i/(nx-1);uv.push(esp?1-u:u,1-j/(ny-1))}
    for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+nx;esp?ix.push(a,a+1,b,a+1,b+1,b):ix.push(a,b,a+1,a+1,b,b+1)}
    g.setAttribute('position',A(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.morphTargetsRelative=true;g.morphAttributes.position=[A(pf.map((v,i)=>v-p[i]),3)];
    const c=document.createElement('canvas');c.width=lw;c.height=lh;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;t.premultiplyAlpha=true;
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.renderOrder=2;m.updateMorphTargets();m.morphTargetInfluences=rosto.morphTargetInfluences;cabeca.add(m);
    let chave='';return e=>{const q=Object.values(e).map(v=>Math.round(v*60)).join();if(q===chave)return;chave=q;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,lw,lh);x.setTransform(lw/2,0,0,lw/2,lw/2,lh/2);pinta(x,e);t.needsUpdate=true};
  };
  const olhos=[-1,1].map(d=>decalque('olho',H.gOlho,d<0,384,448,(x,e)=>pintaOlho(x,d,e))),boca=decalque('boca',H.gBoca,false,336,300,pintaBoca);
  /* ---- cabelo ---- */
  {const C=pos('cachos'),ra=pos('raio'),aoC=pega('ao_cabelo'),{nc,ng,ns,sd,sf}=H,NV=ns*(ng*sd+(nc-ng)*sf),p=new Float32Array(NV*3),no=new Float32Array(NV*3),co=new Float32Array(NV*3),ta=new Float32Array(NV*3),da=new Float32Array(NV*3),lu=new Float32Array(NV),gr=new Float32Array(NV),ix=new Uint32Array((ns-1)*(ng*sd+(nc-ng)*sf)*6);
    const t=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3(),a=new THREE.Vector3(),c1=lin('#301b17'),c2=lin('#4f2d23'),tom=new THREE.Color();let q=0,v0=0;
    for(let i=0;i<nc;i++){const m6=i<ng?sd:sf,rd=(i*.618)%1,at=k=>a.set(C[(i*ns+k)*3],C[(i*ns+k)*3+1],C[(i*ns+k)*3+2]);
      for(let k=0;k<ns;k++){t.copy(at(Math.min(ns-1,k+1)));t.sub(at(Math.max(0,k-1))).normalize();at(k);
        // mecha achatada, com o lado largo para fora
        u.set(a.x*1.0,a.y*.55,a.z+.1);u.addScaledVector(t,-u.dot(t)).normalize();w.crossVectors(t,u);const r=ra[i*ns+k],s=k/(ns-1);tom.copy(c1).lerp(c2,ss(.35,1,s)*.75+rd*.18);
        for(let j=0;j<m6;j++){const o=v0+k*m6+j,f=j*2*Math.PI/m6,cx=Math.cos(f),sx=Math.sin(f);
          for(const[d,l]of[[0,'x'],[1,'y'],[2,'z']]){p[o*3+d]=a[l]+r*(cx*.62*u[l]+sx*w[l]);no[o*3+d]=cx*1.25*u[l]+sx*.8*w[l];ta[o*3+d]=t[l]}
          const nl=Math.hypot(no[o*3],no[o*3+1],no[o*3+2]);for(let d=0;d<3;d++){no[o*3+d]/=nl}
          co.set([tom.r,tom.g,tom.b],o*3);lu[o]=-.62*(1-ss(.04,.34,aoC[o]/255));da[o*3]=j<=m6/2?j/(m6/2):(m6-j)/(m6/2);da[o*3+1]=rd;gr[o]=Math.min(1,r/.045);da[o*3+2]=ss(.2,1,s)*Math.min(1.6,Math.max(0,.75-a.y));
          if(k<ns-1){const j1=(j+1)%m6,b=v0+k*m6;ix.set([b+j,b+j1,b+m6+j,b+j1,b+m6+j1,b+m6+j],q);q+=6}}}
      v0+=ns*m6}
    const g=new THREE.BufferGeometry();g.setAttribute('position',A(p,3));g.setAttribute('normal',A(no,3));g.setAttribute('cor',A(co,3));g.setAttribute('luz',A(lu,1));g.setAttribute('tang',A(ta,3));g.setAttribute('dado',A(da,3));g.setAttribute('grosso',A(gr,1));g.setIndex(A(ix,1));
    const m=new THREE.Mesh(g,toon(FIO,{fio:1,balanco,sombra:'#a58791',extra:'#a8745c',corte:.10})),k=new THREE.Mesh(g,contorno(.0105,'#1d0f10',{fio:1,balanco}));m.frustumCulled=k.frustumCulled=false;cabeca.add(m,k)}
  /* ---- corpo ---- */
  const peca=(k,c,mat,esc)=>{const g=new THREE.BufferGeometry(),p=pos('p_'+k),a=pega('ao_'+k),q=new Float32Array(p.length),l=new Float32Array(a.length),C=lin(c);for(let i=0;i<a.length;i++){q.set([C.r,C.g,C.b],i*3);l[i]=esc(a[i]/255,p[i*3+1],p[i*3])}g.setAttribute('position',A(p,3));g.setAttribute('cor',A(q,3));g.setAttribute('luz',A(l,1));g.setIndex(A(pega('f_'+k).slice().reverse(),1));g.computeVertexNormals();return[new THREE.Mesh(g,mat),new THREE.Mesh(g,contorno(.010,CONTORNO))]};
  corpo.add(...peca('pescoco',PELE,toon(LISO,{sombra:'#d8a698',corte:.10}),(a,y)=>y>-1.24?-1:.0));
  corpo.add(...peca('camisa','#ff9cc4',toon(LISO,{sombra:'#dfa0c4',corte:.44}),(a,y,x)=>-.45*(1-ss(.25,.6,a))-(y>-1.52&&Math.abs(x)<.42?.35*(1-ss(.16,.36,Math.abs(x))):0)));
  const gG=new THREE.TorusGeometry(.372,.044,10,56),gn=gG.attributes.position.count,gc=lin('#ffd3e4');gG.setAttribute('cor',A(new Float32Array(gn*3).map((_,i)=>[gc.r,gc.g,gc.b][i%3]),3));gG.setAttribute('luz',A(new Float32Array(gn),1));
  const gola=new THREE.Group();gola.add(new THREE.Mesh(gG,toon(LISO,{sombra:'#e3a3c2',corte:.2})),new THREE.Mesh(gG,contorno(.009,CONTORNO)));gola.rotation.x=Math.PI/2+.30;gola.position.set(0,-1.375,-.15);corpo.add(gola);
  return{cabeca,corpo,rosto,olhos,boca,balanco};
}
