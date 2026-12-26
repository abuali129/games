// Shapes, solids, real things and signs, all made in code.
import * as T from 'three';
import {PLANE,SOLID,PICTURE} from './data.js';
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
export function thing(k){const G=new T.Group(),a=o=>(G.add(o),o),b=(w,h,d,c,x,y,z)=>a(mesh(new T.BoxGeometry(w,h,d),typeof c==='number'?mat(c):c,x,y,z));
  const cyl=(r,q,h,c,y=0)=>a(mesh(new T.CylinderGeometry(r,q,h,28),typeof c==='number'?mat(c):c,0,y,0));
  ({gift(){b(1.5,1.5,1.5,0x2f7de0);b(1.54,1.54,.3,0xffd83d);b(.3,1.54,1.54,0xffd83d);for(const s of[-1,1]){const o=a(mesh(new T.TorusGeometry(.24,.09,8,16),mat(0xffd83d),s*.24,.95,0));o.rotation.z=s*.5;}},
   dice(){b(1.5,1.5,1.5,once('dice',()=>art(128,128,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='#ccd';g.lineWidth=6;g.strokeRect(0,0,128,128);g.fillStyle='#e2362c';for(const[x,y]of[[32,32],[96,32],[64,64],[32,96],[96,96]]){g.beginPath();g.arc(x,y,13,0,7);g.fill();}})));},
   cereal(){b(1.4,2,.6,once('cer',()=>art(128,180,(g)=>{g.fillStyle='#1f7ad1';g.fillRect(0,0,128,180);g.fillStyle='#ffd83d';g.beginPath();g.arc(64,62,34,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(64,140,50,24,0,0,7);g.fill();g.fillStyle='#d98b2b';for(let i=0;i<14;i++){g.beginPath();g.arc(28+i*37%72,130+i*13%20,7,0,7);g.fill();}g.fillStyle='#17324d';g.beginPath();g.arc(53,56,4,0,7);g.arc(75,56,4,0,7);g.fill();g.lineWidth=4;g.strokeStyle='#17324d';g.beginPath();g.arc(64,64,14,.3,2.8);g.stroke();})));},
   book(){b(1.7,.5,1.3,0xb9322b);b(1.62,.36,1.34,0xfff8e6,.06);b(1.74,.1,1.36,0xb9322b,0,.22);b(1.74,.1,1.36,0xb9322b,0,-.22);b(.9,.02,.5,0xffd83d,0,.29);G.rotation.x=.5;},
   ball(){a(mesh(new T.SphereGeometry(.95,28,20),mat(0xe8762c)));for(const r of[[0,0],[Math.PI/2,0],[0,Math.PI/2]]){const t=a(mesh(new T.TorusGeometry(.95,.03,6,40),mat(0x3a2015)));t.rotation.set(r[0],r[1],0);}},
   orange(){a(mesh(new T.SphereGeometry(.9,28,20),mat(0xff9a1f)));const l=a(mesh(new T.SphereGeometry(.22,10,6),mat(0x3a9c3c),.15,.93,0));l.scale.set(1.5,.35,.8);},
   can(){cyl(.7,.7,1.5,once('can',()=>art(256,128,(g)=>{g.fillStyle='#21a05a';g.fillRect(0,0,256,128);g.fillStyle='#ffde59';g.fillRect(0,40,256,48);g.fillStyle='#ff7a2b';for(let i=0;i<4;i++){g.beginPath();g.arc(32+i*64,64,18,0,7);g.fill();}})));cyl(.66,.7,.1,0xd5dde6,.8);cyl(.7,.66,.1,0xd5dde6,-.8);},
   drum(){cyl(.95,.95,1.1,0xd43a3a);cyl(1,1,.14,0xffd83d,.52);cyl(1,1,.14,0xffd83d,-.52);cyl(.92,.92,.04,0xfff6e0,.6);},
   hat(){a(mesh(new T.ConeGeometry(.85,1.8,28),once('hat',()=>art(256,128,(g)=>{const c=['#ff4f8b','#ffd83d','#39b7ff','#6bd45e'];for(let y=0;y<4;y++)for(let x=0;x<12;x++){g.fillStyle=c[(x+y)%4];g.fillRect(x*22,y*32,22,32);}}))));},
   icecone(){const c=a(mesh(new T.ConeGeometry(.7,2,28),once('ice',()=>art(128,128,(g)=>{g.fillStyle='#e3a457';g.fillRect(0,0,128,128);g.strokeStyle='#b8752e';g.lineWidth=4;for(let i=-128;i<256;i+=20){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i+128,0);g.lineTo(i,128);g.stroke();}}))));c.rotation.x=Math.PI;},
   tent(){G.add(solid('pyramid',1,0xe6533a));const d=a(mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-.3,-.84,.92,.3,-.84,.92,0,-.05,.5],3)),glow(0x4a1d12),0,0,0,false));d.renderOrder=1;},
   giza(){for(let i=0;i<6;i++){const w=1.9-i*.32;b(w,.3,w,i%2?0xd9b36a:0xcda257,0,-.75+i*.3,0);}}})[k]();return G;}
// ---- drawings on canvas
const css=n=>'#'+n.toString(16).padStart(6,'0');
export function path(g,p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();}
export function drawPlane(g,k,x,y,s,rot=0,col=css(PLANE[k].c),v=0,line=3){path(g,poly(k,v,rot*Math.PI/180).map(([a,b])=>[x+a*s,y-b*s]));g.fillStyle=col;g.fill();g.lineWidth=line;g.lineJoin='round';g.strokeStyle='#17324d';g.stroke();}
const CUTS={c6:[[[-1.2,.7],[1.2,.7],[.6,-.7],[-.6,-.7]],[[[-.6,-.7],[0,.7]],[[.6,-.7],[0,.7]]]],c7:[[[-1,0],[-.5,.87],[.5,.87],[1,0],[.5,-.87],[-.5,-.87]],[[[-1,0],[1,0]]]],
  c8:[[[-1.2,-.7],[1.2,-.7],[.6,.7],[-.6,.7]],[[[-.6,.7],[0,-.7]]]],c9:[[[-1.1,-.95],[1.1,-.95],[0,.95]],[[[-.55,0],[.55,0]],[[-.55,0],[0,-.95]]]]};
export function picture(k,find){const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d');g.fillStyle='#fdfcf6';g.fillRect(0,0,1024,576);
  if(k==='count'){g.fillStyle='#d8f1ff';g.fillRect(0,0,1024,470);g.fillStyle='#c4e8a6';g.fillRect(0,470,1024,106);for(const[s,x,y,z,r,col]of PICTURE)drawPlane(g,s,x*64,576-y*64,z*64*(s==='square'?1/1.15:1),r,col,0,4);}
  else{const[p,l]=CUTS[k],q=([x,y])=>[512+x*290,288-y*270];path(g,p.map(q));g.fillStyle='#ffe08a';g.fill();g.lineWidth=12;g.lineJoin='round';g.strokeStyle='#17324d';g.stroke();g.setLineDash([26,20]);g.strokeStyle='#e2362c';g.lineWidth=11;for(const[a,b]of l){g.beginPath();g.moveTo(...q(a));g.lineTo(...q(b));g.stroke();}}
  return board(c,9.6,5.4);}
export function board(c,w,h){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const G=new T.Group(),p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));p.position.z=.16;const f=mesh(new T.BoxGeometry(w+.5,h+.5,.3),mat(0x17324d));G.add(f,p);G.userData.free=t;return G;}
export function wrap(g,s,w){const o=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(l&&g.measureText(t).width>w){o.push(l);l=x;}else l=t;}o.push(l);return o;}
export function sign(text,w=3.6,h=1.7,{size=58,bg='#fffdf5',ink='#17324d'}={}){const c=document.createElement('canvas');c.width=w*128;c.height=h*128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
  let z=size,L;do{g.font=`800 ${z}px "Baloo Bhaijaan 2",sans-serif`;L=wrap(g,text,c.width-36);z-=3;}while(z>24&&(L.length*z*1.45>c.height-10||L.some(l=>g.measureText(l).width>c.width-24)));z+=3;L.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(L.length-1)/2)*z*1.42));return board(c,w,h);}
export {T};
