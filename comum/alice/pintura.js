// Olhos, sobrancelhas e boca, desenhados em 2D no estilo anime.
// Unidade: metade da largura do desenho; y cresce para baixo; d = lado de fora do olho (-1 ou 1).
const mix=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const bz=(p,t)=>{const u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,d=t*t*t;return[a*p[0]+b*p[2]+c*p[4]+d*p[6],a*p[1]+b*p[3]+c*p[5]+d*p[7]]};
const LINHA='#2a1412',PI=Math.PI;
function estrela(x,X,Y,r){x.beginPath();for(let i=0;i<8;i++){const a=i*PI/4,q=i%2?r*.20:r;x.lineTo(X+Math.sin(a)*q*.8,Y-Math.cos(a)*q)}x.closePath();x.fill()}

export function pintaOlho(x,d,e){
  const f=e.feliz,ab=lim(e.abre,0,1.25),q=1-f;x.save();x.lineJoin=x.lineCap='round';
  // sobrancelha macia, afinando para fora
  {const y=-.93-.13*e.sobe,g=.10*e.brava,b=[-.40*d,y+.03+g,-.10*d,y-.13+g*.4,.28*d,y-.13,.60*d,y+.07];x.fillStyle='#5a3225';x.beginPath();const n=18;for(let i=0;i<=n;i++){const[a,c]=bz(b,i/n);x.lineTo(a,c-.030*Math.sin(PI*Math.min(1,.18+i/n*.82)))}for(let i=n;i>=0;i--){const[a,c]=bz(b,i/n);x.lineTo(a,c+.030*Math.sin(PI*Math.min(1,.18+i/n*.82)))}x.fill()}
  // contorno do olho: a pálpebra de cima desce até a de baixo
  const bx=.10,I=[-.62*d,.24+.12*f],O=[.70*d,.10+.20*f],cy=mix(mix(.62,-.74,ab),-.16,f),cima=[...I,-.50*d,cy-.02,.40*d,cy,...O],cb=mix(.66,.90,Math.min(1,ab)),baixo=[...I,-.42*d,cb,.46*d,cb-.02,...O],aberto=ab*q;
  if(aberto>.06){
    x.save();x.beginPath();x.moveTo(...I);x.bezierCurveTo(...cima.slice(2));x.bezierCurveTo(baixo[4],baixo[5],baixo[2],baixo[3],...I);x.clip();
    x.fillStyle='#fffaf5';x.fillRect(-1,-1.2,2,2.4);
    // íris
    const ix=e.gx*.52-.03*d,iy=.13-e.gy*.42,k=ab>1?1-(ab-1)*.35:1,rx=.455*k,ry=.585*k;
    x.save();x.beginPath();x.ellipse(ix,iy,rx,ry,0,0,2*PI);x.clip();
    let g=x.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,'#2a100c');g.addColorStop(.34,'#4a1f14');g.addColorStop(.62,'#74381d');g.addColorStop(.86,'#b56f36');g.addColorStop(1,'#dda05a');x.fillStyle=g;x.fillRect(-1.5,-1.5,3,3);
    // raios claros embaixo
    x.globalAlpha=.45;x.strokeStyle='#ffd998';x.lineWidth=.016;for(let i=0;i<13;i++){const a=.32+i*(PI-.64)/12;x.beginPath();x.moveTo(ix+Math.cos(a)*rx*.58,iy+Math.sin(a)*ry*.58);x.lineTo(ix+Math.cos(a)*rx*.86,iy+Math.sin(a)*ry*.86);x.stroke()}x.globalAlpha=1;
    x.fillStyle='#1b0908';x.beginPath();x.ellipse(ix,iy-.03,rx*.44,ry*.47,0,0,2*PI);x.fill();
    g=x.createLinearGradient(0,iy-ry,0,iy);g.addColorStop(0,'rgba(18,5,8,.85)');g.addColorStop(1,'rgba(18,5,8,0)');x.fillStyle=g;x.fillRect(-1.5,-1.5,3,3);
    x.fillStyle='rgba(255,170,120,.35)';x.beginPath();x.ellipse(ix,iy+ry*.62,rx*.58,ry*.22,0,0,2*PI);x.fill();x.restore();
    x.strokeStyle='#2a100c';x.lineWidth=.045;x.beginPath();x.ellipse(ix,iy,rx-.01,ry-.01,0,0,2*PI);x.stroke();
    // sombra da pálpebra
    g=x.createLinearGradient(0,mix(.45,-.52,ab),0,mix(.70,-.16,ab));g.addColorStop(0,'rgba(120,62,70,.62)');g.addColorStop(1,'rgba(120,62,70,0)');x.fillStyle=g;x.fillRect(-1,-1.2,2,2.4);
    // brilhos: sempre do mesmo lado, como a luz
    x.fillStyle='#fff';x.beginPath();x.ellipse(ix-.15,iy-.20,.115,.150,-.25,0,2*PI);x.fill();x.beginPath();x.ellipse(ix+.17,iy+.24,.055,.070,0,0,2*PI);x.fill();x.globalAlpha=.95;estrela(x,ix+.16,iy-.16,.085);x.beginPath();x.arc(ix-.19,iy+.13,.026,0,2*PI);x.fill();x.restore();
    // linha de baixo, só do meio para fora
    x.strokeStyle='#7a3f30';x.lineWidth=.026;x.beginPath();for(let i=0;i<=12;i++){const[a,b]=bz(baixo,.42+.50*i/12);x.lineTo(a,b)}x.stroke();
    // dobrinha da pálpebra
    x.strokeStyle='rgba(140,78,58,.75)';x.lineWidth=.022;x.beginPath();for(let i=0;i<=14;i++){const t=.22+.62*i/14,[a,b]=bz(cima,t);x.lineTo(a*1.02,b-.17-.02*Math.sin(PI*t))}x.stroke();
  }
  // cílios: traço grosso em cima, com pontinha para fora
  {const C=cima,n=26,gr=mix(.095,.062,f)*mix(.72,1,Math.min(1,ab+f)),pt=[],w=t=>gr*(.22+.95*Math.sin(PI*Math.min(1,t*.70+.04))**.9);for(let i=0;i<=n;i++)pt.push([...bz(C,i/n),i/n]);
    const g=x.createLinearGradient(-.6*d,0,.8*d,0);g.addColorStop(0,'#5a2a22');g.addColorStop(.35,LINHA);x.fillStyle=g;x.beginPath();for(const[a,b,t]of pt)x.lineTo(a,b+w(t)*.35);x.lineTo(.84*d,O[1]-.10+.02*f);for(const[a,b,t]of pt.slice().reverse())x.lineTo(a+.05*d*t,b-w(t)*.95);x.fill();
    if(f<.6){x.fillStyle=LINHA;for(const[t,L,k]of[[.80,.17,.55],[.92,.15,.35]]){const[a,b]=bz(C,t);x.beginPath();x.moveTo(a-.05*d,b-.05);x.quadraticCurveTo(a+L*.6*d,b-.06-L*.25,a+L*d,b-.05-L*k-.03);x.quadraticCurveTo(a+L*.5*d,b+.0,a+.03*d,b+.03);x.fill()}}}
  x.restore();
}

export function pintaBoca(x,e){
  x.save();x.lineCap=x.lineJoin='round';const L='#8f4232';
  // nariz: só um risquinho de sombra
  x.fillStyle='rgba(176,98,74,.75)';x.beginPath();x.moveTo(.015,-.745);x.quadraticCurveTo(.075,-.70,.035,-.655);x.quadraticCurveTo(.02,-.69,.015,-.745);x.fill();
  const r=lim(e.riso,0,1.1),o=lim(e.oh,0,1),pf=lim(e.puff,0,1),lg=lim(e.lingua,0,1),ab=Math.max(r,o,lg*.45),Y=.02;
  if(ab>.07){
    // boca aberta: em cima quase reta, embaixo redonda; sem dentes
    const w=mix(mix(.24,.46,Math.min(1,r*1.2)),.14,o*(1-r)),h=mix(.52*r**.85,.28,o*(1-r))+.10*lg*(1-r),c=.075*Math.min(1,r*1.6)*(1-o*.7),t=o*(1-r)*.11;
    const m=new Path2D();m.moveTo(-w,Y-c);m.bezierCurveTo(-w*.5,Y+.02-t*1.3,w*.5,Y+.02-t*1.3,w,Y-c);m.bezierCurveTo(w*.92,Y+h*.75,w*.45,Y+h,0,Y+h);m.bezierCurveTo(-w*.45,Y+h,-w*.92,Y+h*.75,-w,Y-c);m.closePath();
    x.fillStyle='#7c2a2c';x.fill(m);x.save();x.clip(m);x.fillStyle='#ec8d8b';x.beginPath();x.ellipse(0,Y+h*1.02,w*.72,h*.50,0,0,2*PI);x.fill();x.fillStyle='rgba(60,12,18,.35)';x.fillRect(-1,Y-.2,2,.2+h*.16);x.restore();
    x.strokeStyle=L;x.lineWidth=.034;x.stroke(m);
  }else{
    // fechada: um sorriso fininho, mais grosso no meio
    const w=mix(mix(.25,.37,e.sorri),.12,pf),c=mix(mix(.065,.125,e.sorri),-.01,pf)-e.triste*.09,p=[-w,Y-c*.5,-w*.45,Y+c,w*.45,Y+c,w,Y-c*.5],n=20;x.fillStyle=L;x.beginPath();for(let i=0;i<=n;i++){const[a,b]=bz(p,i/n);x.lineTo(a,b-.017*Math.sin(PI*i/n)-.006)}for(let i=n;i>=0;i--){const[a,b]=bz(p,i/n);x.lineTo(a,b+.020*Math.sin(PI*i/n)+.006)}x.fill();
    x.strokeStyle='rgba(176,98,74,.45)';x.lineWidth=.020;x.beginPath();x.moveTo(-.06,Y+c+.115);x.quadraticCurveTo(0,Y+c+.135,.06,Y+c+.115);x.stroke();
  }
  if(lg>.05){const h=.42*lg;x.fillStyle='#f08f92';x.strokeStyle='#a84a4c';x.lineWidth=.024;x.beginPath();x.moveTo(-.17,Y+.03);x.bezierCurveTo(-.21,Y+.03+h*1.25,.21,Y+.03+h*1.25,.17,Y+.03);x.closePath();x.fill();x.stroke();x.beginPath();x.moveTo(0,Y+.05);x.lineTo(0,Y+.03+h*.55);x.stroke()}
  x.restore();
}
