// Visitas da Alice: abelhinha e borboleta, feitas de formas simples.
import * as THREE from 'three';
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.45,...o}),bola=(r,m,x=0,y=0,z=0,s=[1,1,1])=>{const b=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),m);b.position.set(x,y,z);b.scale.set(...s);return b};
export function abelha(){
  const g=new THREE.Group(),am=M('#ffc62b'),pr=M('#3a2414'),br=M('#ffffff',{transparent:true,opacity:.72,roughness:.2,side:THREE.DoubleSide}),bl=new THREE.MeshBasicMaterial({color:'#fff'});
  const corpo=new THREE.Group();g.add(corpo);
  // corpo listrado numa malha só
  const c=new THREE.SphereGeometry(1,28,20).rotateZ(Math.PI/2),p=c.attributes.position,cor=[],a=new THREE.Color('#ffc62b'),b=new THREE.Color('#3a2414');for(let i=0;i<p.count;i++){const q=(Math.sin(p.getX(i)*7.5+1.2)>.25&&p.getX(i)<.55)?b:a;cor.push(q.r,q.g,q.b)}c.setAttribute('color',new THREE.Float32BufferAttribute(cor,3));
  const m=new THREE.Mesh(c,M('#fff',{vertexColors:true}));m.scale.set(.155,.12,.12);corpo.add(m,bola(.105,am,.165,.03,0),new THREE.Mesh(new THREE.ConeGeometry(.025,.07,10).rotateZ(Math.PI/2).translate(-.175,0,0),pr));
  for(const z of[-1,1]){corpo.add(bola(.026,pr,.235,.05,z*.05),bola(.009,bl,.257,.06,z*.052),bola(.016,M('#ff8f8f'),.235,.005,z*.07));const t=new THREE.CatmullRomCurve3([[.19,.12,z*.03],[.22,.19,z*.05],[.27,.21,z*.07]].map(v=>new THREE.Vector3(...v)));corpo.add(new THREE.Mesh(new THREE.TubeGeometry(t,8,.007,6),pr),bola(.016,pr,.27,.21,z*.07))}
  const asas=[-1,1].map(z=>{const w=new THREE.Group();w.position.set(0,.09,z*.03);w.add(bola(.1,br,-.02,.09,z*.05,[.62,1.15,.16]),bola(.07,br,-.085,.05,z*.05,[.62,1,.16]));corpo.add(w);return w});
  g.bate=t=>{asas.forEach((w,i)=>w.rotation.x=(i?1:-1)*(.55+.5*Math.sin(t*55)))};return g;
}
export function borboleta(){
  const g=new THREE.Group(),pr=M('#4a3040'),asas=[];
  const forma=(pts)=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(...pts[0]);s.bezierCurveTo(...pts[1]);return new THREE.ShapeGeometry(s,10)};
  g.add(bola(.02,pr,0,0,0,[1,3.6,1]),bola(.025,pr,0,.08,0));
  for(const d of[-1,1]){const w=new THREE.Group(),a=new THREE.Mesh(forma([[.02,.17,.17,.24,.21,.14],[.23,.05,.08,0,0,0]]),M('#ff8ac2',{side:THREE.DoubleSide})),b=new THREE.Mesh(forma([[.10,-.01,.19,-.04,.16,-.12],[.12,-.18,.02,-.10,0,0]]),M('#b48bff',{side:THREE.DoubleSide})),p=new THREE.Mesh(new THREE.CircleGeometry(.03,16),M('#fff3a8',{side:THREE.DoubleSide}));p.position.set(.14,.12,.004);w.add(a,b,p);w.scale.x=d;const h=new THREE.Group();h.add(w);g.add(h);asas.push([h,d])}
  g.bate=(t,v=1)=>{asas.forEach(([h,d])=>h.rotation.y=-d*(.55+.6*Math.sin(t*13*v)))};g.scale.setScalar(1.25);return g;
}
