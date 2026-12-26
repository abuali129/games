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
   balloon(){a(new T.SphereGeometry(.78,24,18),mat(0x2f7de0),0,.3,0).scale.y=1.15;a(new T.ConeGeometry(.14,.22,12),mat(0x2f7de0),0,-.65,0);a(new T.CylinderGeometry(.02,.02,.7,6),mat(0x17324d),0,-1.05,0);},
   yarn(){for(let i=0;i<9;i++){const t=a(new T.TorusGeometry(.72,.13,8,28),mat(i%2?0x5b3fd0:0x7558ea));t.rotation.set(i*.7,i*1.1,0);}a(new T.SphereGeometry(.7,18,12),mat(0x4a32b0));},
   marble(){a(new T.SphereGeometry(.85,28,20),mat(0xbff5d8,0,{transparent:true,opacity:.42}));const w=a(new T.TorusGeometry(.38,.13,8,24,4),mat(0x1fa85f));w.rotation.x=.9;a(new T.SphereGeometry(.1,10,8),mat(0xffffff),-.3,.45,.62);},
   toy(){a(new T.SphereGeometry(.55,18,12),mat(0x23b04c));for(let i=0;i<46;i++){const y=1-2*(i+.5)/46,r=Math.sqrt(1-y*y),f=i*2.4,v=new T.Vector3(Math.cos(f)*r,y,Math.sin(f)*r),c=a(new T.ConeGeometry(.08,.5,6),mat(0x3bd868),v.x*.75,v.y*.75,v.z*.75);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v);}},
   sponge(){a(new T.DodecahedronGeometry(.95,1),mat(0xf0c04a)).scale.set(1.2,.75,.85);for(let i=0;i<20;i++){const f=i*2.4,y=1-2*(i+.5)/20,r=Math.sqrt(1-y*y);a(new T.SphereGeometry(.13,10,8),mat(0xa87420),Math.cos(f)*r*1.08,y*.68,Math.sin(f)*r*.76);}},
   clay(){a(new T.SphereGeometry(.8,14,10),mat(0xe2362c)).scale.set(1.1,.85,1);a(new T.SphereGeometry(.38,12,10),mat(0xe2362c),.62,.3,.2);a(new T.SphereGeometry(.3,12,10),mat(0xe2362c),-.6,-.2,.4);},
   pencil(){const P=(g,c,y)=>a(g,mat(c),0,y,0);P(new T.CylinderGeometry(.2,.2,1.6,6),0xffc928,0);P(new T.ConeGeometry(.2,.4,6),0xf3d3a4,1);P(new T.ConeGeometry(.07,.15,6),0x17324d,1.14);P(new T.CylinderGeometry(.2,.2,.25,12),0xff7eb6,-.92);G.rotation.z=.5;},
   cup(c,o){a(new T.CylinderGeometry(.62,.5,1.7,24,1,true),mat(0xd8f4ff,0,{transparent:true,opacity:.4,side:T.DoubleSide}));a(new T.CylinderGeometry(.55,.48,1.15,24),mat(c),0,-.24,0);a(new T.CylinderGeometry(.5,.5,.08,24),mat(0xffffff),0,-.86,0);},
   honey(){a(new T.CylinderGeometry(.68,.68,1.25,24),mat(0xf0a020),0,-.15,0);a(new T.CylinderGeometry(.6,.6,.35,24),mat(0xe2362c),0,.65,0);a(new T.CylinderGeometry(.7,.7,.5,24),mat(0xfff3cf),0,-.15,0);},
   ball(){a(new T.SphereGeometry(.88,24,18),mat(0xffffff));for(let i=0;i<8;i++){const y=1-2*(i+.5)/8,r=Math.sqrt(1-y*y),f=i*2.4;a(new T.SphereGeometry(.3,10,8),mat(0x17324d),Math.cos(f)*r*.66,y*.66,Math.sin(f)*r*.66);}},
   bubble(){a(new T.SphereGeometry(.9,28,20),mat(0xc9e8ff,0,{transparent:true,opacity:.38}));a(new T.SphereGeometry(.14,10,8),mat(0xffffff),-.35,.45,.62);a(new T.SphereGeometry(.3,18,12),mat(0xffd0f0,0,{transparent:true,opacity:.45}),.95,-.6,.2);},
   apple(){a(new T.SphereGeometry(.8,22,16),mat(0xe2362c)).scale.y=.92;a(new T.CylinderGeometry(.05,.05,.4,8),mat(0x5a3a22),0,.85,0);a(new T.SphereGeometry(.22,10,8),mat(0x3fbf6b),.22,.92,0).scale.y=.4;},
   cheese(){const m=a(new T.CylinderGeometry(1.1,1.1,.75,20,1,false,0,1.1),mat(0xffd24a,0,{side:T.DoubleSide}),-.5,0,-.6);for(const s of[0,1.1]){const p=a(new T.PlaneGeometry(1.1,.75),mat(0xffe07a,0,{side:T.DoubleSide}),-.5+Math.sin(s)*.55,0,-.6+Math.cos(s)*.55);p.rotation.y=s-Math.PI/2;}},
   fridge(){a(new T.BoxGeometry(1.3,2,1.1),mat(0xf3f7fb),0,.1,0);a(new T.BoxGeometry(1.32,.05,1.12),mat(0x8fa3b5),0,.45,0);for(const y of[.75,.1])a(new T.BoxGeometry(.08,.4,.1),mat(0x8fa3b5),-.45,y,.6);},
   ruler(){a(new T.BoxGeometry(2.4,.55,.1),mat(0xffd24a));for(let i=0;i<11;i++)a(new T.BoxGeometry(.03,i%5?.16:.28,.12),mat(0x17324d),-1.1+i*.22,.18,0);G.rotation.z=.25;},
   scale(){a(new T.BoxGeometry(1,.16,.6),mat(0xffc928),0,-.75,0);a(new T.BoxGeometry(.2,1,.2),mat(0xffc928),0,-.25,0);a(new T.BoxGeometry(2.2,.16,.3),mat(0xffc928),0,.25,0);a(new T.BoxGeometry(.8,.35,.6),mat(0xe2362c),-.95,.5,0);a(new T.BoxGeometry(.8,.35,.6),mat(0x2f7de0),.95,.5,0);},
   cyl(){a(new T.CylinderGeometry(.38,.38,2,24,1,true),mat(0xd8f4ff,0,{transparent:true,opacity:.45,side:T.DoubleSide}),0,.1,0);a(new T.CylinderGeometry(.34,.34,1,24),mat(0x2fb0a0),0,-.38,0);a(new T.CylinderGeometry(.65,.7,.14,24),mat(0x8fd0e0),0,-.95,0);for(let i=0;i<8;i++)a(new T.BoxGeometry(i%2?.14:.26,.03,.03),mat(0x17324d),0,-.7+i*.22,.38);},
   water(){this.cup(0x3aa7ff);},milk(){this.cup(0xffffff);},juice(){this.cup(0xff8a2a);},
   atom(){a(new T.SphereGeometry(.38,20,14),mat(0xe2362c));for(let i=0;i<3;i++){const t=a(new T.TorusGeometry(1.05,.035,8,48),mat(0xffffff));t.rotation.set(Math.PI/2.4,i*Math.PI/3,0);const q=new T.Vector3(1.05,0,0).applyEuler(t.rotation);a(new T.SphereGeometry(.14,12,8),mat(0xffd83d),q.x,q.y,q.z);}},
   panel(){const p=a(new T.BoxGeometry(2,.12,1.4),mat(0x1d4fa8),0,.3,0);p.rotation.x=.6;for(let i=-1;i<2;i++){const l=a(new T.BoxGeometry(.05,.14,1.4),mat(0xdfe8f0),i*.5,.31,0);l.rotation.x=.6;}a(new T.CylinderGeometry(.1,.1,1.2,12),mat(0x8fa3b5),0,-.4,0);},
   drop(){a(new T.SphereGeometry(.7,24,18),mat(0x3aa7ff),0,-.25,0);a(new T.ConeGeometry(.62,1.1,24),mat(0x3aa7ff),0,.6,0);},
   volcano(){a(new T.CylinderGeometry(.4,1.25,1.5,24),mat(0x7a4a2a),0,-.2,0);a(new T.CylinderGeometry(.42,.52,.25,24),mat(0xff5a2a),0,.5,0);for(const[x,y,r]of[[0,.95,.28],[.2,1.3,.36],[-.15,1.7,.42]])a(new T.SphereGeometry(r,14,10),mat(0xb9c2cc),x,y,0);},
   globe(){a(new T.SphereGeometry(1,32,22),mat(0x2f8fe0));for(const[x,y,z,r]of[[.5,.4,.72,.42],[-.62,.1,.72,.38],[.1,-.55,.78,.34],[-.2,.7,-.62,.45],[.75,-.1,-.6,.4]])a(new T.SphereGeometry(r,16,12),mat(0x4fb85a),x*.72,y*.72,z*.72);},
   bug(){a(new T.CapsuleGeometry(.12,.9,4,10),mat(0x5a3a22));for(const s of[-1,1]){const w=a(new T.CircleGeometry(.62,24),mat(0xff9a3d,0,{side:T.DoubleSide}),s*.6,.35,0),v=a(new T.CircleGeometry(.45,24),mat(0xffd24a,0,{side:T.DoubleSide}),s*.5,-.4,0);w.rotation.y=v.rotation.y=s*.35;}},
   rock(){a(new T.DodecahedronGeometry(.95),mat(0x9c9a94)).scale.y=.75;a(new T.DodecahedronGeometry(.45),mat(0xb8b5ac),.85,-.35,.35);},
   leaf(){a(new T.CylinderGeometry(.6,.45,.7,20),mat(0xd8743a),0,-.5,0);a(new T.CylinderGeometry(.06,.06,.9,8),mat(0x3a9c3c),0,.2,0);for(const s of[-1,1]){const l=a(new T.SphereGeometry(.42,16,10),mat(0x3fbf6b),s*.4,.6,0);l.scale.set(1.2,.35,.7);l.rotation.z=s*.5;}}})[k]();return G;}
// ---- drawings. Each one is made in a 512 x 400 box
const INK='#17324d',pen=(g,w=8)=>{g.lineWidth=w;g.lineCap=g.lineJoin='round';g.strokeStyle=INK;},
 el=(g,x,y,a,b,f,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);if(f){g.fillStyle=f;g.fill();}g.stroke();},
 ln=(g,...p)=>{g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke();},
 sh=(g,d,f)=>{const p=new Path2D(d);g.fillStyle=f;g.fill(p);g.stroke(p);},
 leafy=(g,x,y,k=1)=>{g.save();g.translate(x,y);g.scale(k,k);sh(g,'M0,0 Q-60,-70 -10,-120 Q70,-80 0,0Z','#4fb85a');g.restore();},
 hop=(g,k)=>{g.save();g.translate(256,215);g.scale(k,k);pen(g,8/k);ln(g,-60,40,-85,110);ln(g,-20,45,-25,115);sh(g,'M-150,-10 Q-120,-60 0,-45 Q130,-30 190,20 Q90,70 -60,55 Q-150,50 -150,-10Z','#8fae35');if(k>.8)sh(g,'M-70,-40 Q80,-70 205,25 Q70,25 -70,-10Z','#6f7f2c');ln(g,30,50,75,-75,130,115);el(g,-128,-8,46,50,'#a3c442');el(g,-140,-18,13,17,INK);ln(g,-135,-55,-165,-125);ln(g,-115,-58,-120,-130);g.restore();};
const DRAW={
 cups(g){const c=(d,w)=>{sh(g,w,'#3aa7ff');const p=new Path2D(d);g.stroke(p);};c('M40,60 L60,340 L190,340 L210,60','M52,220 L60,340 L190,340 L198,220Z');c('M300,190 Q290,350 395,350 Q500,350 490,190','M298,235 Q300,350 395,350 Q492,350 492,235Z');g.lineWidth=14;g.strokeStyle='#e2362c';g.beginPath();g.moveTo(215,45);g.quadraticCurveTo(330,20,390,130);g.stroke();ln(g,352,105,390,135,412,92);pen(g);},
 cyl(g,n){const X=n=>345-n*2.9;g.fillStyle='#4fc9b0';g.fillRect(196,X(n),120,345-X(n));ln(g,196,20,196,345,316,345,316,20);sh(g,'M150,345 L362,345 L380,382 L132,382Z','#bfe6f2');g.font='800 50px "Baloo Bhaijaan 2",sans-serif';g.fillStyle=INK;g.textAlign='left';for(let i=1;i<11;i++){g.lineWidth=5;ln(g,i%5?285:262,X(i*10),316,X(i*10));if(i%1===0&&(i%2)){g.fillText(num(i*10),330,X(i*10)+16);}}g.setLineDash([12,12]);g.strokeStyle='#e2362c';ln(g,120,X(n),196,X(n));g.setLineDash([]);pen(g);},
 c50(g){DRAW.cyl(g,50);},c90(g){DRAW.cyl(g,90);},
 stick(g){ln(g,256,10,256,110);g.lineWidth=16;g.strokeStyle='#d9822b';ln(g,60,60,452,160);pen(g);ln(g,60,60,60,100);sh(g,'M60,100 Q30,140 48,170 Q60,180 72,170 Q90,140 60,100Z','#2f7de0');ln(g,440,158,440,190);el(g,440,275,66,82,'#2f7de0');}};
const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
export function picture(k){const c=document.createElement('canvas');c.width=1024;c.height=576;const g=c.getContext('2d');g.fillStyle='#eaf7ff';g.fillRect(0,0,1024,576);g.translate(170,15);g.scale(1.36,1.36);pen(g);DRAW[k](g);return board(c,9.6,5.4);}
export function card(k,name){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.fillStyle='#fdfcf6';g.fillRect(0,0,512,512);g.save();pen(g);DRAW[k](g);g.restore();g.fillStyle=INK;g.direction='rtl';g.textAlign='center';g.font='800 92px "Baloo Bhaijaan 2",sans-serif';g.fillText(name,256,484);return board(c,3.7,3.7);}
// ---- a giant ruler to walk on, in metres
const RX=i=>2+i*2;
export const MAPS={ruler:{w:24,h:13.4,parts:[...Array(10)].map((_,k)=>{const i=k+1,x=RX(i);return['n'+i,num(i)+' سم',i%2?'#ffe27a':'#ffd24a',[`M${x-1},9.4 L${x+1},9.4 L${x+1},13 L${x-1},13 Z`],[x,12.2],''];}),
  extra(g){g.fillStyle='#ffd24a';g.fillRect(.6,9.4,2.4,3.6);g.strokeRect(.6,9.4,2.4,3.6);g.fillStyle=INK;g.textAlign='center';g.font='800 1.3px "Baloo Bhaijaan 2",sans-serif';for(let i=0;i<11;i++){g.lineWidth=.12;g.beginPath();g.moveTo(RX(i),9.4);g.lineTo(RX(i),10.1);g.stroke();g.fillText(num(i),RX(i),11.3);}
   const bar=(n,y,c)=>{g.fillStyle=c;g.fillRect(2,y-.8,n*2,1.6);g.lineWidth=.14;g.strokeRect(2,y-.8,n*2,1.6);g.setLineDash([.3,.3]);g.lineWidth=.12;for(const x of[2,2+n*2]){g.beginPath();g.moveTo(x,y+.8);g.lineTo(x,9.4);g.stroke();}g.setLineDash([]);},poly=(c,...p)=>{g.fillStyle=c;g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();g.fill();g.stroke();};
   bar(8,1.6,'#4c8dff');g.clearRect(16,.6,2.2,2);poly('#f3d3a4',[16,.8],[18,1.6],[16,2.4]);poly(INK,[17.4,1.36],[18,1.6],[17.4,1.84]);bar(5,4.4,'#7a4426');for(let i=1;i<5;i++){g.lineWidth=.1;g.strokeRect(2+i*2,3.6,.01,1.6);}bar(3,7.2,'#ff7eb6');g.fillStyle='#fff';g.fillRect(4,6.5,1.6,1.4);}}};
export function mapFloor(k){const M=MAPS[k],K=72,c=document.createElement('canvas');c.width=M.w*K;c.height=M.h*K;const g=c.getContext('2d'),P=M.parts.map(p=>p[3].map(d=>new Path2D(d))),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
  const draw=open=>{g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,M.w,M.h);if(k==='flower')M.extra(g);for(let i=P.length;i--;)for(const p of P[i]){g.fillStyle=M.parts[i][2];g.fill(p);g.lineWidth=.14;g.lineJoin='round';g.strokeStyle=INK;g.stroke(p);}if(k==='flower'){g.fillStyle='#e9f7d5';g.beginPath();g.ellipse(11,9.2,1,1.7,0,0,7);g.fill();}else M.extra?.(g);
    M.parts.forEach(([id,n,,,[x,y]])=>{if(!open.has(id))return;g.font='800 .92px "Baloo Bhaijaan 2",sans-serif';g.textAlign='center';g.direction='rtl';const w=g.measureText(n).width+.7;g.fillStyle='#fffdf5';g.beginPath();g.roundRect(x-w/2,y-.75,w,1.3,.3);g.fill();g.lineWidth=.08;g.stroke();g.fillStyle=INK;g.fillText(n,x,y+.24);});tx.needsUpdate=true;};
  return{M,tx,draw,at(x,y){g.setTransform(K,0,0,K,0,0);const i=P.findIndex(a=>a.some(p=>g.isPointInPath(p,x*K,y*K)));return i<0?null:M.parts[i];}};}
export function board(c,w,h){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const G=new T.Group(),p=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));p.position.z=.16;const f=mesh(new T.BoxGeometry(w+.5,h+.5,.3),mat(0x17324d));G.add(f,p);G.userData.free=t;return G;}
export function wrap(g,s,w){const o=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(l&&g.measureText(t).width>w){o.push(l);l=x;}else l=t;}o.push(l);return o;}
export function sign(text,w=3.6,h=1.7,{size=58,bg='#fffdf5',ink='#17324d'}={}){const c=document.createElement('canvas');c.width=w*128;c.height=h*128;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.direction='rtl';g.textAlign='center';g.textBaseline='middle';g.fillStyle=ink;
  let z=size,L;do{g.font=`800 ${z}px "Baloo Bhaijaan 2",sans-serif`;L=wrap(g,text,c.width-36);z-=3;}while(z>24&&(L.length*z*1.45>c.height-10||L.some(l=>g.measureText(l).width>c.width-24)));z+=3;L.forEach((l,i)=>g.fillText(l,c.width/2,c.height/2+(i-(L.length-1)/2)*z*1.42));return board(c,w,h);}
export {T};
