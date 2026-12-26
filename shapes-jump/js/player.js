// The blocky player: looks, movement and what counts as solid ground.
import {T,mesh,mat,glow,solid,sign} from './shapes.js';
export const SKIN=[0xf6d0ab,0xe6b184,0xc68a5a,0x9a6238,0x6b4226],CLOTH=[0xe2362c,0x2f7de0,0x2fa65a,0xffc928,0x8a5be0,0xff7eb6,0xffffff,0x24344a];
export const HEAD=['شَعْرٌ قَصيرٌ','شَعْرٌ طَويلٌ','حِجابٌ','غُتْرَةٌ'];
export const SHOP=[['none','بِلا قُبَّعَةٍ',0,'hat'],['cone','قُبَّعَةُ المَخْروطِ',20,'hat'],['cylinder','قُبَّعَةُ الأُسْطُوانَةِ',35,'hat'],['pyramid','قُبَّعَةُ الهَرَمِ',50,'hat'],['cube','قُبَّعَةُ المُكَعَّبِ',70,'hat'],['crown','تاجُ البَطَلِ',150,'hat'],
  ['none','بِلا رَفيقٍ',0,'pet'],['sphere','الكُرَةُ كُوكي',40,'pet'],['cuboid','عُلْبوبٌ',60,'pet'],['pyramid','الهَرَمُ هُمام',80,'pet'],['cylinder','أُسْطونٌ',100,'pet']];
let faceT;const face=()=>{if(faceT)return faceT;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#17324d';for(const x of[42,86]){g.beginPath();g.ellipse(x,56,8,12,0,0,7);g.fill();}g.fillStyle='#fff';for(const x of[45,89]){g.beginPath();g.arc(x,51,3.5,0,7);g.fill();}g.lineWidth=6;g.lineCap='round';g.strokeStyle='#17324d';g.beginPath();g.arc(64,70,20,.35,2.8);g.stroke();faceT=new T.CanvasTexture(c);faceT.colorSpace=T.SRGBColorSpace;return faceT;};
export function hatOf(k){const G=new T.Group(),a=(m)=>(G.add(m),m);if(k==='cone'){const m=a(solid('cone',.42));m.position.y=.38;}if(k==='pyramid'){const m=a(solid('pyramid',.45));m.position.y=.38;}
  if(k==='cube'){const m=a(solid('cube',.45));m.position.y=.36;m.rotation.y=.6;}if(k==='cylinder'){const m=a(solid('cylinder',.42,0x24344a));m.position.y=.38;a(mesh(new T.CylinderGeometry(.56,.56,.07,24),mat(0x24344a),0,.04,0));}
  if(k==='crown'){a(mesh(new T.CylinderGeometry(.42,.38,.24,8,1,true),new T.MeshLambertMaterial({color:0xffc928,side:T.DoubleSide}),0,.14,0));for(let i=0;i<8;i++){const m=a(solid('sphere',.08,i%2?0xe2362c:0x2f7de0));m.position.set(Math.cos(i*.785)*.42,.32,Math.sin(i*.785)*.42);}}return G;}
export function petOf(k){const G=new T.Group();if(k==='none')return G;const m=solid(k,.42);G.add(m);const f=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map:face(),transparent:true}));f.position.z=k==='pyramid'?.4:.44;f.position.y=k==='pyramid'?-.12:0;f.renderOrder=2;G.add(f);return G;}
export function avatar(L){const G=new T.Group(),B=new T.Group();G.add(B);const b=(w,h,d,c,x,y,z,p=B)=>{const m=mesh(new T.BoxGeometry(w,h,d),mat(c),x,y,z);p.add(m);return m;};
  const limb=(x,y,w,h,c,c2)=>{const g=new T.Group();g.position.set(x,y,0);b(w,h,.36,c,0,-h/2,0,g);if(c2!==undefined)b(w+.02,.16,.38,c2,0,-h+.08,0,g);B.add(g);return g;};
  b(.76,.72,.4,CLOTH[L.shirt],0,1.02,0);const sk=SKIN[L.skin],lL=limb(-.2,.68,.36,.68,CLOTH[L.pants],0x24344a),lR=limb(.2,.68,.36,.68,CLOTH[L.pants],0x24344a),aL=limb(-.55,1.36,.32,.7,CLOTH[L.shirt],sk),aR=limb(.55,1.36,.32,.7,CLOTH[L.shirt],sk);
  const H=new T.Group();H.position.y=1.38;B.add(H);b(.62,.56,.56,sk,0,.29,0,H);const f=new T.Mesh(new T.PlaneGeometry(.56,.56),new T.MeshBasicMaterial({map:face(),transparent:true}));f.position.set(0,.29,.286);H.add(f);
  const hair=0x3a2417;if(L.head===0){b(.68,.16,.62,hair,0,.6,-.01,H);b(.68,.36,.12,hair,0,.44,-.27,H);}if(L.head===1){b(.68,.16,.62,hair,0,.6,-.01,H);b(.7,.9,.16,hair,0,.2,-.3,H);for(const s of[-1,1])b(.1,.6,.4,hair,s*.34,.32,-.1,H);}
  if(L.head===2){const c=CLOTH[(L.shirt+4)%8];b(.7,.14,.64,c,0,.61,0,H);b(.72,.8,.18,c,0,.25,-.28,H);for(const s of[-1,1])b(.12,.72,.62,c,s*.34,.26,0,H);b(.72,.16,.62,c,0,-.04,.02,H);}
  if(L.head===3){b(.7,.1,.64,0xffffff,0,.62,0,H);b(.78,.95,.12,0xffffff,0,.16,-.32,H);for(const s of[-1,1])b(.08,.75,.5,0xffffff,s*.37,.26,-.1,H);b(.76,.1,.7,0x222222,0,.6,0,H);}
  const h=hatOf(L.hat);h.position.y=L.head===3||L.head===2||L.head<2?.68:.58;H.add(h);
  G.userData={B,lL,lR,aL,aR,H,t:0};return G;}
export function animate(G,dt,sp,air,carry){const u=G.userData;u.t+=dt*(sp>.5?11:2.4);const s=Math.sin(u.t),k=sp>.5&&!air?.85:0,to=(o,v)=>o.rotation.x+=(v-o.rotation.x)*Math.min(1,dt*16);to(u.lL,air?.5:s*k);to(u.lR,air?-.4:-s*k);to(u.aL,carry||air?-2.8:-s*k);to(u.aR,carry||air?-2.8:s*k);u.B.position.y=k?Math.abs(s)*.06:Math.sin(u.t)*.012;}
// ---- movement. A collider: {x,y,z,ry,r, top(lx,lz)->height above y or null, bot, on}
const G=28,JUMP=11.2,SPEED=7.4,STEP=.55,FEET=[[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]],BODY=[[.42,0],[-.42,0],[0,.42],[0,-.42],[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]];
export class Mover{
  constructor(){this.p=new T.Vector3();this.v=new T.Vector3();this.face=Math.PI;this.ground=null;this.coy=0;this.buf=0;this.lock=0;this.trap=0;}
  at(list,x,z,y,yes){for(const c of list){if(!c.on)continue;let a=x-c.x,b=z-c.z;if(a*a+b*b>c.r*c.r)continue;if(c.ry){const s=Math.sin(c.ry),k=Math.cos(c.ry);[a,b]=[a*k-b*s,a*s+b*k];}const t=c.top(a,b);if(t===null)continue;yes(c,c.y+t,c.y+c.bot);}}
  floor(list,x,z,y){let best=-1e9,who=null;for(const[a,b]of FEET)this.at(list,x+a,z+b,y,(c,t)=>{if(t<=y+STEP&&t>best){best=t;who=c;}});return[best,who];}
  stuck(list,x,z,y){let hit=false;for(const[a,b]of BODY)this.at(list,x+a,z+b,y,(c,t,o)=>{if(t>y+STEP&&o<y+1.75)hit=true;});return hit;}
  step(dt,list,wx,wz,jump){const p=this.p,v=this.v;if(this.ground&&this.ground.dx!==undefined&&this.ground.on){p.x+=this.ground.dx;p.z+=this.ground.dz;}
    if(jump)this.buf=.14;this.buf-=dt;this.coy-=dt;this.lock-=dt;this.trap-=dt;
    if(this.lock<=0){const k=1-Math.exp(-dt*(this.ground?16:9)),s=this.trap>0?0:SPEED;v.x+=(wx*s-v.x)*k;v.z+=(wz*s-v.z)*k;}
    if(this.buf>0&&this.coy>0&&this.trap<=0&&this.lock<=0){v.y=JUMP;this.coy=this.buf=0;this.ground=null;this.jumped=true;}
    v.y=Math.max(-30,v.y-G*dt);
    const nx=p.x+v.x*dt,nz=p.z+v.z*dt,in0=this.stuck(list,p.x,p.z,p.y);if(in0||!this.stuck(list,nx,nz,p.y)){p.x=nx;p.z=nz;}else if(!this.stuck(list,nx,p.z,p.y))p.x=nx;else if(!this.stuck(list,p.x,nz,p.y))p.z=nz;
    let ny=p.y+v.y*dt;if(v.y>0){let cap=false;this.at(list,p.x,p.z,p.y,(c,t,o)=>{if(o>=p.y+1.2&&o<ny+1.8)cap=true;});if(cap){v.y=0;ny=p.y;}}
    const[h,c]=this.floor(list,p.x,p.z,p.y);const was=this.ground;
    if(v.y<=0&&(ny<=h||was&&p.y-h<.45)){p.y=h;v.y=0;this.ground=c;this.coy=.12;if(!was)this.lock=Math.min(this.lock,0);}else{p.y=ny;this.ground=null;}
    if(Math.hypot(wx,wz)>.1&&this.lock<=0){const t=Math.atan2(wx,wz);let d=((t-this.face+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;this.face+=d*Math.min(1,dt*13);}
  }
  launch(x,y,z,t){const p=this.p;this.v.set((x-p.x)/t,(y-p.y+.5*G*t*t)/t,(z-p.z)/t);this.lock=t+.05;this.ground=null;this.coy=0;}
}
