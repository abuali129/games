// Shapes, solids, real things and signs, all made in code.
import * as T from 'three';
import {SOLID} from './data.js';
const R=(a,b)=>a.map(([x,y])=>{const c=Math.cos(b),s=Math.sin(b);return[x*c-y*s,x*s+y*c];}),ngon=(n,a=0,r=1)=>Array.from({length:n},(_,i)=>[Math.cos(a+i*2*Math.PI/n)*r,Math.sin(a+i*2*Math.PI/n)*r]);
// flat shapes, about 1 in radius, counter-clockwise. The second one is a turned or stretched version
const P2={circle:[ngon(40,0,.95)],triangle:[ngon(3,Math.PI/2,1.12),[[-.95,-.8],[1.15,-.8],[-.95,1.1]]],square:[[[-.86,-.86],[.86,-.86],[.86,.86],[-.86,.86]]],
  rectangle:[[[-1.12,-.66],[1.12,-.66],[1.12,.66],[-1.12,.66]]],para:[[[-1.2,-.68],[.6,-.68],[1.2,.68],[-.6,.68]]],hexagon:[ngon(6,0,1.03),[[-1.2,0],[-.55,-.72],[.55,-.72],[1.2,0],[.55,.72],[-.55,.72]]],
  trapezoid:[[[-1.2,-.7],[1.2,-.7],[.6,.7],[-.6,.7]]]};
P2.square[1]=R(P2.square[0],.5);P2.rectangle[1]=R(P2.rectangle[0],1.1);P2.para[1]=R(P2.para[0],1.3);P2.trapezoid[1]=R(P2.trapezoid[0],2.2);P2.circle[1]=P2.circle[0];
export const poly=(k,v=0,rot=0)=>R(P2[k][v?1:0],rot);
export const inPoly=(p,x,y)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c;}return c;};
// ---- materials with a studded top
const stud=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#d9d9d9';g.beginPath();g.arc(33,35,18,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(32,31,17,0,7);g.fill();g.strokeStyle='#e8e8e8';g.lineWidth=2;g.stroke();const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;return t;})();
const mats={};
export const mat=(c,st,o)=>{const k=c+'/'+(st?1:0)+JSON.stringify(o||0);return mats[k]||(mats[k]=new T.MeshLambertMaterial({color:c,map:st?stud:null,...o}));};
export const glow=(c,op=1)=>{const k='g'+c+op;return mats[k]||(mats[k]=new T.MeshBasicMaterial({color:c,transparent:op<1,opacity:op,depthWrite:op===1,side:T.DoubleSide}));};
const inkL=new T.LineBasicMaterial({color:0x17324d,transparent:true,opacity:.55});
export const mesh=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;return o;};
export function boxGeo(w,h,d){const g=new T.BoxGeometry(w,h,d),u=g.attributes.uv,s=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let i=0;i<24;i++){const[a,b]=s[i>>2];u.setXY(i,u.getX(i)*Math.max(1,Math.round(a)),u.getY(i)*Math.max(1,Math.round(b)));}return g;}
export const box=(w,h,d,c,x,y,z,st)=>mesh(boxGeo(w,h,d),mat(c,st),x,y,z);
export function prismGeo(p,h){const s=new T.Shape(p.map(a=>new T.Vector2(...a))),g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false});g.rotateX(-Math.PI/2);return g;}
export const edged=m=>{m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry,25),inkL));return m;};
export const prism=(p,h,c,st)=>edged(mesh(prismGeo(p,h),mat(c,st)));
// ---- solids, about 1 in radius, centred
export function solid(k,s=1,c=SOLID[k].c){
  const g={sphere:()=>new T.SphereGeometry(.95,28,20),cube:()=>new T.BoxGeometry(1.5,1.5,1.5),cuboid:()=>new T.BoxGeometry(2.1,1.1,1.1),cone:()=>new T.ConeGeometry(.9,1.8,32),cylinder:()=>new T.CylinderGeometry(.75,.75,1.7,32),
    pyramid:()=>{const g=new T.ConeGeometry(1.25,1.7,4,1).toNonIndexed();g.rotateY(Math.PI/4);g.computeVertexNormals();return g;}}[k]();g.scale(s,s,s);return k==='sphere'?mesh(g,mat(c)):edged(mesh(g,mat(c)));}
const art=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:t});};
const memo={},once=(k,f)=>memo[k]||(memo[k]=f());
export function thing(k){const G=new T.Group(),a=(g,m,x=0,y=0,z=0)=>{const o=mesh(g,m,x,y,z);G.add(o);return o;},glass=mat(0xd8f4ff,0,{transparent:true,opacity:.45});
  ({flask(){a(new T.ConeGeometry(.92,1.2,28,1),mat(0xff4f8b),0,-.35,0).scale.set(.93,.8,.93);a(new T.CylinderGeometry(.27,.98,1.4,28),glass,0,-.25,0);a(new T.CylinderGeometry(.27,.27,.7,20),glass,0,.75,0);a(new T.TorusGeometry(.29,.06,8,20),mat(0xffffff),0,1.1,0).rotation.x=Math.PI/2;},
   atom(){a(new T.SphereGeometry(.38,20,14),mat(0xe2362c));for(let i=0;i<3;i++){const t=a(new T.TorusGeometry(1.05,.035,8,48),mat(0xffffff));t.rotation.set(Math.PI/2.4,i*Math.PI/3,0);const q=new T.Vector3(1.05,0,0).applyEuler(t.rotation);a(new T.SphereGeometry(.14,12,8),mat(0xffd83d),q.x,q.y,q.z);}},
   panel(){const p=a(new T.BoxGeometry(2,.12,1.4),mat(0x1d4fa8),0,.3,0);p.rotation.x=.6;for(let i=-1;i<2;i++){const l=a(new T.BoxGeometry(.05,.14,1.4),mat(0xdfe8f0),i*.5,.31,0);l.rotation.x=.6;}a(new T.CylinderGeometry(.1,.1,1.2,12),mat(0x8fa3b5),0,-.4,0);},
   drop(){a(new T.SphereGeometry(.7,24,18),mat(0x3aa7ff),0,-.25,0);a(new T.ConeGeometry(.62,1.1,24),mat(0x3aa7ff),0,.6,0);},
   volcano(){a(new T.CylinderGeometry(.4,1.25,1.5,24),mat(0x7a4a2a),0,-.2,0);a(new T.CylinderGeometry(.42,.52,.25,24),mat(0xff5a2a),0,.5,0);for(const[x,y,r]of[[0,.95,.28],[.2,1.3,.36],[-.15,1.7,.42]])a(new T.SphereGeometry(r,14,10),mat(0xb9c2cc),x,y,0);},
   leaf(){a(new T.CylinderGeometry(.6,.45,.7,20),mat(0xd8743a),0,-.5,0);a(new T.CylinderGeometry(.06,.06,.9,8),mat(0x3a9c3c),0,.2,0);for(const s of[-1,1]){const l=a(new T.SphereGeometry(.42,16,10),mat(0x3fbf6b),s*.4,.6,0);l.scale.set(1.2,.35,.7);l.rotation.z=s*.5;}}})[k]();return G;}
// ---- pictures of reactions: coloured parts on top, the formula and the names underneath
const U=['c','#e2362c'],V=['s','#2f7de0'],X=['t','#2fa65a'],Y=['d','#ffb400'],EQ={
  mu:[[[U],[V]],[[U,V]]],md:[[[U,V]],[[U],[V]]],ms:[[[U,V],[X,Y]],[[U,Y],[X,V]]],
  fe:[[[U],[V]],[[U,V]],'2Fe + O₂  →  2FeO','حديد + أكسجين ← أكسيد الحديد'],co2:[[[U,V]],[[U],[V]],'H₂CO₃  →  CO₂ + H₂O','حمض الكربونيك ← ثاني أكسيد الكربون + ماء'],
  salt:[[[U,V],[X,Y]],[[X,V],[U,Y]],'HCl + NaOH  →  NaCl + H₂O','حمض + قاعدة ← ملح + ماء']};
export function picture(k){const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d'),[L,R,f,n]=EQ[k],z=k==='salt'||k==='ms'?50:f?60:74,y=f?170:288;g.fillStyle='#fdfcf6';g.fillRect(0,0,1024,576);
  const part=([t,col],x)=>{g.beginPath();if(t==='c')g.arc(x,y,z,0,7);if(t==='s')g.rect(x-z*.9,y-z*.9,z*1.8,z*1.8);if(t==='t'){g.moveTo(x,y-z);g.lineTo(x+z,y+z*.85);g.lineTo(x-z,y+z*.85);}if(t==='d'){g.moveTo(x,y-z*1.1);g.lineTo(x+z,y);g.lineTo(x,y+z*1.1);g.lineTo(x-z,y);}g.closePath();g.fillStyle=col;g.fill();g.lineWidth=6;g.strokeStyle='#17324d';g.stroke();};
  const w=m=>m.length*z*1.85,all=[...L,...R].reduce((s,m)=>s+w(m),0)+(L.length+R.length-2)*z+z*2;let x=512-all/2;const put=(M)=>M.forEach((m,i)=>{if(i){g.fillStyle='#17324d';g.fillRect(x+z*.2,y-6,z*.6,12);g.fillRect(x+z*.5-6,y-z*.3,12,z*.6);x+=z;}m.forEach(p=>{part(p,x+z*.925);x+=z*1.85;});});
  put(L);g.strokeStyle='#17324d';g.lineWidth=14;g.beginPath();g.moveTo(x+z*.4,y);g.lineTo(x+z*1.6,y);g.moveTo(x+z*1.2,y-z*.35);g.lineTo(x+z*1.6,y);g.lineTo(x+z*1.2,y+z*.35);g.stroke();x+=z*2;put(R);
  if(f){g.textAlign='center';g.fillStyle='#17324d';g.direction='ltr';g.font='800 74px "Baloo Bhaijaan 2",sans-serif';g.fillText(f,512,370);g.direction='rtl';let q=54;do g.font=`800 ${q--}px "Baloo Bhaijaan 2",sans-serif`;while(g.measureText(n).width>960);g.fillText(n,512,490);}
  return board(c,9.6,5.4);}
export function board(c,w,h){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const G=new T.Group(),p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));p.position.z=.16;const f=mesh(new T.BoxGeometry(w+.5,h+.5,.3),mat(0x17324d));G.add(f,p);G.userData.free=t;return G;}
export function wrap(g,s,w){const o=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(l&&g.measureText(t).width>w){o.push(l);l=x;}else l=t;}o.push(l);return o;}
export function sign(text,w=3.6,h=1.7,{size=58,bg='#fffdf5',ink='#17324d'}={}){const c=document.createElement('canvas');c.width=w*128;c.height=h*128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
  let z=size,L;do{g.font=`800 ${z}px "Baloo Bhaijaan 2",sans-serif`;L=wrap(g,text,c.width-36);z-=3;}while(z>24&&(L.length*z*1.45>c.height-10||L.some(l=>g.measureText(l).width>c.width-24)));z+=3;L.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(L.length-1)/2)*z*1.42));return board(c,w,h);}
export {T};
