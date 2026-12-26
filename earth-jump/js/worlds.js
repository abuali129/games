// Places to play in: the plaza with its gates, and the jumping courses built piece by piece.
import {T,poly,inPoly,mat,glow,mesh,box,boxGeo,prism,edged,solid,thing,picture,card,mapFloor,sign} from './shapes.js';
import {ar,mix,rnd,WORLDS,COURSE,anyQ} from './data.js';
import {sfx} from './audio.js';
const BRIGHT=[0xff5a4e,0x4c8dff,0x3fbf6b,0xffc928,0x9b6bff,0xff7eb6,0x35b8b0,0xffa62b],INK=0x17324d,WHITE=0xffffff,PALE=0xe3ebf2;
const flat=(w,d)=>(x,z)=>Math.abs(x)<=w/2&&Math.abs(z)<=d/2?0:null;
class Place{
  constructor(game){this.game=game;this.g=new T.Group();this.col=[];this.ticks=[];this.coins=[];this.t=0;this.y=0;this.spawn=new T.Vector3();this.seg=null;}
  put(o,x=o.position.x,y=o.position.y,z=o.position.z){o.position.set(x,y,z);(this.seg?this.seg.g:this.g).add(o);return o;}
  solid(c){c={ry:0,bot:-.6,on:true,seg:this.seg,...c};this.col.push(c);return c;}
  every(f){this.ticks.push({f,seg:this.seg});return f;}
  // a floor: top at y
  slab(w,d,x,y,z,c,h=.6){const m=this.put(box(w,h,d,c,0,0,0,true),x,y-h/2,z);return this.solid({x,y,z,r:Math.hypot(w,d)/2+.5,top:flat(w,d),bot:-h,m});}
  disc(r,x,y,z,c,h=.6){const m=this.put(mesh(new T.CylinderGeometry(r,r,h,40),mat(c)),x,y-h/2,z);return this.solid({x,y,z,r:r+.4,top:(a,b)=>a*a+b*b<=r*r?0:null,bot:-h,m});}
  block(w,h,d,x,y,z,c,o){const m=this.put(edged(mesh(new T.BoxGeometry(w,h,d),o||mat(c))),x,y+h/2,z);return this.solid({x,y:y+h,z,r:Math.hypot(w,d)/2+.5,top:flat(w,d),bot:-h,m});}
  coin(x,y,z){const m=this.put(mesh(coinG(),mat(0xffc928)),x,y+.9,z);m.rotation.z=Math.PI/2;this.coins.push({m,seg:this.seg});}
  pad(x,y,z,to,t=1.05){const m=this.put(mesh(new T.CylinderGeometry(1.15,1.3,.25,28),mat(0xff7eb6)),x,y+.12,z);const a=this.put(mesh(new T.ConeGeometry(.5,.7,4),glow(WHITE),0,0,0,false),x,y+1.3,z);this.every(()=>{a.position.y=y+1.2+Math.sin(this.t*5)*.2;const p=this.game.P;if(p.lock<=0&&p.p.y-y<.7&&p.p.y>y-.3&&Math.hypot(p.p.x-x,p.p.z-z)<1.2){p.launch(...to(),t);sfx.pad();}});}
  update(dt){this.t+=dt;for(const o of[...this.ticks])o.f(dt);const p=this.game.P.p;this.coins=this.coins.filter(c=>{c.m.rotation.y=this.t*3;if(Math.abs(p.x-c.m.position.x)<1.1&&Math.abs(p.z-c.m.position.z)<1.1&&Math.abs(p.y+.9-c.m.position.y)<1.5){c.m.removeFromParent();this.game.coin(1);sfx.coin();return false;}return true;});}
  free(o){o.traverse(m=>{m.geometry?.dispose();m.userData.free?.dispose();if(m.isLineSegments||m.isMesh)return;});o.removeFromParent();}
  leave(){this.free(this.g);}
}
let CG;const coinG=()=>CG=new T.CylinderGeometry(.42,.42,.12,20);
export const cloud=(s=1)=>{const G=new T.Group();for(const[x,y,z,r]of[[0,0,0,2],[1.9,-.3,.2,1.5],[-1.9,-.3,0,1.6],[.6,.9,-.3,1.4]]){const m=new T.Mesh(new T.SphereGeometry(r,14,10),CLOUD);m.position.set(x,y,z);m.scale.y=.7;G.add(m);}G.scale.setScalar(s);return G;};
const CLOUD=new T.MeshLambertMaterial({color:WHITE,emissive:0x8899aa,emissiveIntensity:.5});
const tree=(a,x,z,k)=>{a.put(mesh(new T.CylinderGeometry(.35,.4,1.6,12),mat(0x9a6233)),x,.8,z);if(k)a.put(mesh(new T.ConeGeometry(1.6,3.4,20),mat(0x2fa65a)),x,3.1,z);else a.put(mesh(new T.SphereGeometry(1.5,18,14),mat(0x3fbf6b)),x,2.8,z);a.solid({x,y:1.6,z,r:1,top:(p,q)=>Math.hypot(p,q)<.5?0:null,bot:-1.6});};

export class Plaza extends Place{
  constructor(game){super(game);this.spawn.set(0,.1,9);this.disc(25,0,0,0,0x57c84d,1.4);this.put(mesh(new T.ConeGeometry(25,22,40),mat(0x9a6233)),0,-12.4,0).rotation.x=Math.PI;
    this.put(mesh(new T.CylinderGeometry(6.5,6.5,.1,40),mat(0xf6e2ae)),0,.03,2);this.gates=[];
    WORLDS.forEach((w,i)=>{const a=(i-2.5)*.47,x=Math.sin(a)*18.5,z=4-Math.cos(a)*18.5;this.gate(x,z,-a,BRIGHT[[2,7,6,1,3,5][i]],w,()=>game.enter(w.id));this.put(mesh(new T.PlaneGeometry(2.6,13),mat(0xf6e2ae)),Math.sin(a)*11.5,.05,4-Math.cos(a)*11.5).rotation.set(-Math.PI/2,0,-a);});
    this.gate(-15.5,12.5,Math.PI*.72,0x24344a,{name:'برج التحدي',les:'٣ قلوب',id:'tower'},()=>game.enter('tower'));
    // the shop stand
    const s=[15.5,10];this.block(4.4,1.1,1.4,s[0],0,s[1],0xe2362c).m.rotation.y=0;for(const k of[-2,2])this.put(box(.25,3.4,.25,WHITE),s[0]+k,1.7,s[1]);this.put(box(5.2,.3,2.6,0xffc928,0,0,0),s[0],3.5,s[1]);const sg=this.put(sign('المتجر',3.6,1.1,{bg:'#ffc928'}),s[0],4.5,s[1]);['cone','pyramid','sphere'].forEach((k,i)=>this.put(solid(k,.42),s[0]-1.3+i*1.3,1.55,s[1]));
    const ring=this.put(mesh(new T.CylinderGeometry(1.5,1.5,.12,32),glow(0xffe27a)),s[0],.08,s[1]+2.8);let was=false;this.every(()=>{ring.scale.setScalar(1+Math.sin(this.t*4)*.05);const p=game.P.p,n=Math.hypot(p.x-s[0],p.z-s[1]-2.8)<1.5;if(n&&!was)game.shop();was=n;});
    // a science garden
    [['globe',-8,-1,'الأرض'],['bug',8,-1,'فراشة'],['volcano',-9.5,6.5,'بركان'],['rock',9.5,5,'صخرة'],['drop',-5,14,'ماء'],['leaf',5,15,'نبات']].forEach(([k,x,z,nm],i)=>{this.block(2.6,.8,2.6,x,0,z,WHITE);const o=this.put(thing(k),x,2.2,z);this.every(dt=>o.rotation.y+=dt*.6);this.put(sign(nm,2.4,.62,{size:50}),x,.42,z+1.35);});
    for(const[x,z,k]of[[-21,3,1],[21,2,0],[-20,8,0],[-9,19,1],[10,20,0],[20,15,1],[0,21,0],[-13,-3,0],[13.5,-3.5,1]])tree(this,x,z,k);
    this.pad(0,0,-3,()=>[0,7,-3.01],.9);this.slab(5,5,0,6,-8,0xffc928);this.pad(1.6,6,-8,()=>[0,.2,6],1.2);for(let i=0;i<5;i++)this.coin(-1.6+i*.8,6,-9.4);
    for(let i=0;i<12;i++){const a=i*.524+.2;this.coin(Math.cos(a)*5.4,0,2+Math.sin(a)*5.4);}
  }
  gate(x,z,ry,c,w,go){const G=new T.Group(),dark=w.id==='tower';G.position.set(x,0,z);G.rotation.y=ry;const a=(o)=>(G.add(o),o);for(const s of[-1,1]){a(box(.9,4.6,.9,c,s*2.2,2.3,0));a(solid('sphere',.55,0xffd83d)).position.set(s*2.2,5,0);}a(box(5.3,.9,1,c,0,4.6,0));
    const sh=a(new T.Mesh(new T.PlaneGeometry(3.5,4.2),glow(dark?0x9b6bff:0xc9f4ff,.75)));sh.position.set(0,2.1,0);const n=a(sign(w.name,5,1.25,{size:62}));n.position.set(0,6.35,.1);const l=a(sign(w.les,1.9,.75,{size:56,bg:'#ffd83d'}));l.position.set(0,4.62,.55);
    const st=this.game.save.stars[w.id]||0;for(let i=0;i<(dark?0:3);i++){const m=a(solid('sphere',.3,i<st?0xffc928:0x8fa3b5));m.position.set((1-i)*.85,7.45,.1);}
    this.put(G);this.every(()=>{sh.material.opacity=.6+Math.sin(this.t*3+x)*.15;const p=this.game.P.p,dx=p.x-x,dz=p.z-z,a=dx*Math.cos(ry)-dz*Math.sin(ry),b=dx*Math.sin(ry)+dz*Math.cos(ry);if(Math.abs(a)<1.7&&Math.abs(b)<.7&&p.y<3)go();});}
}

export class Course extends Place{
  constructor(game,id,from=0){super(game);this.id=id;this.w=WORLDS.find(w=>w.id===id);this.list=id==='tower'?[['rows',null]]:COURSE[id];this.n=this.list.length;this.i=from-1;this.z=0;this.miss=0;this.segs=[];this.c1=this.w?this.w.floor:0x4d5fb0;this.score=0;this.lives=3;this.next(true);this.spawn.set(0,.1,-2.2);}
  say(t,s){this.game.prompt(t,s);}
  // ---- building the way
  next(first){const i=++this.i,s=this.seg={g:new T.Group(),i,rise:first?0:-7};this.segs.push(s);this.g.add(s.g);const s0=s;this.every(dt=>{if(s0.rise<0){s0.rise=Math.min(0,s0.rise+dt*16);s0.g.position.y=s0.rise;}});
    while(this.segs.length>5){const o=this.segs.shift();this.free(o.g);this.col=this.col.filter(c=>c.seg!==o);this.ticks=this.ticks.filter(c=>c.seg!==o);this.coins=this.coins.filter(c=>c.seg!==o);}
    const y=this.y,z=this.z-2.5,c=this.slab(9,5,0,y,z,PALE),end=i>=this.n;const pole=this.put(box(.14,1.7,.14,INK),-4.2,y+.85,z+1.9),fl=this.put(mesh(new T.BoxGeometry(.9,.55,.08),mat(0x8fa3b5)),-3.7,y+1.4,z+1.9);s.start=()=>{};
    c.step=()=>{if(s.hit)return;s.hit=true;fl.material=mat(0x3fbf6b);this.spawn.set(0,y+.1,z);if(!first)sfx.check();this.game.progress(i,this.n);s.start();};this.z-=5;
    if(end)return this.finish(s);const[k,a]=this.list[i];this[k](s,a);if(['steps','lava','movers','spin','bounce','roll','quake'].includes(k)){s.start=()=>this.say(a||{quake:'المنصات تهتز وتسقط! لا نقف طويلًا.',steps:'هيا نقفز فوق المنصات!',lava:'انتباه! الأحمر خطر.',movers:'ننتظر المنصة ثم نقفز.',spin:'هيا نقفز فوق العصا الدوارة!',bounce:'هيا نقفز على الزنبركات الوردية!',roll:'انتباه! كرات تتدحرج.'}[k]);this.next();}}
  won(s,msg){if(s.over)return;s.over=true;this.view=this.up=0;setTimeout(()=>{for(const m of[...s.g.children])if(m.userData.free)this.free(m);},s.keep||1100);sfx.win();this.game.toast(msg,1,6);this.game.coin(5);this.game.pop(this.game.P.p);this.next();}
  oops(why){this.miss++;sfx.wrong();this.game.toast(why,-1,6);}
  back(why){if(why){sfx.zap();}const P=this.game.P;P.p.copy(this.spawn);P.v.set(0,0,0);P.lock=P.trap=0;P.ground=null;this.redo?.();this.redo=null;this.game.puff();}
  update(dt){super.update(dt);const P=this.game.P;P.ground?.step?.();if(P.p.y<this.spawn.y-9){sfx.fall();this.back();}}
  finish(s){const y=this.y,z=this.z-4;this.slab(11,8,0,y,z,0xffc928);this.block(2.4,1,2.4,0,y,z-1,WHITE);const G=new T.Group();G.add(mesh(new T.CylinderGeometry(.8,.35,1.1,24),mat(0xffc928),0,1.2,0),mesh(new T.CylinderGeometry(.15,.15,.5,12),mat(0xffc928),0,.45,0),mesh(new T.CylinderGeometry(.55,.6,.25,24),mat(0xffa62b),0,.12,0));for(const q of[-1,1]){const t=mesh(new T.TorusGeometry(.32,.08,8,18),mat(0xffc928),q*.85,1.25,0);G.add(t);}G.scale.setScalar(1.3);this.put(G,0,y+1,z-1);
    s.start=()=>this.say('وصلنا! هيا نلمس الكأس.');this.every(dt=>{G.rotation.y+=dt*1.5;const p=this.game.P.p;if(!this.ended&&p.distanceTo(G.position)<3){this.ended=true;sfx.win();this.game.done(this);}});}
  // ---- plain jumping parts
  steps(){let x=0;for(let i=0;i<6;i++){this.z-=3.9;x=[-2.4,1.4,-1.2,2.6,.4,0][i];const k=i%3,y=this.y;if(k===0)this.disc(1.6,x,y,this.z,BRIGHT[i],1.6);else if(k===1)this.block(2.8,1.6,2.8,x,y-1.6,this.z,BRIGHT[i]);else{const p=poly('hexagon').map(q=>q.map(v=>v*1.65));this.tile(p,x,y,this.z,BRIGHT[i],1.2);}if(i%2)this.coin(x,y,this.z);}this.z-=3.4;}
  lava(){const L=20,z0=this.z-1.6;this.slab(8,L,0,this.y,z0-L/2,this.c1);for(let i=0;i<4;i++){const z=z0-3.5-i*4.4,full=i%2===1,x=full?0:i?2:-2,w=full?8:4.2;const m=this.put(mesh(new T.BoxGeometry(w,.35,.9),glow(0xff2d2d)),x,this.y+.18,z);this.every(()=>{const p=this.game.P.p;if(Math.abs(p.x-x)<w/2+.2&&Math.abs(p.z-z)<.6&&p.y<this.lvl(m)+.35)this.back(1);});if(!full)this.coin(-x*1.1,this.y,z);}this.z=z0-L-1.4;}
  lvl(m){return m.position.y-.18;}
  movers(){for(let i=0;i<3;i++){this.z-=4.6;const c=this.slab(3.4,3.4,0,this.y,this.z,BRIGHT[i+3]),s=i%2?-1:1;let q=i*1.7;this.every(dt=>{q+=dt*.95;const x=Math.sin(q)*3.6*s;c.dx=x-c.x;c.dz=0;c.x=c.m.position.x=x;});this.coin(0,this.y+.4,this.z);}this.z-=3.6;}
  spin(){const z=this.z-8.2,y=this.y;this.disc(6.6,0,y,z,this.c1);this.put(mesh(new T.CylinderGeometry(.5,.6,1.1,20),mat(INK)),0,y+.55,z);const b=this.put(mesh(new T.BoxGeometry(12.6,.4,.4),glow(0xff2d2d)),0,y+.4,z);let a=.5;this.every(dt=>{a+=dt*.62;b.rotation.y=a;const p=this.game.P.p,x=p.x,w=p.z-z,u=x*Math.cos(a)-w*Math.sin(a),v=x*Math.sin(a)+w*Math.cos(a);if(Math.abs(v)<.42&&Math.abs(u)<6.4&&p.y-y<.55&&p.y>y-.5)this.back(1);});for(const q of[-4,4])this.coin(q,y,z);this.z=z-8;}
  bounce(){for(let i=0;i<3;i++){const y=this.y,z=this.z-3.4,x=i%2?-1.5:1.5;this.slab(5,4.4,x,y,z,BRIGHT[i+4]);const nx=i===2?0:i%2?1.5:-1.5,nz=i===2?z-5.4:z-6.4+1.2,ny=y+3;this.pad(x,y,z-1,()=>[nx,ny+.1,nz]);this.coin((x+nx)/2,y+4.3,(z-1+nz)/2);this.y+=3;this.z-=6.4;}}
  roll(){const L=26,z0=this.z-1.4,y=this.y;this.slab(11.6,L,0,y,z0-L/2,this.c1);this.put(mesh(new T.BoxGeometry(11.6,.06,1.6),mat(INK)),0,y+.02,z0-4.6);[-4,0,4].forEach((x,i)=>{for(let j=0;j<2;j++){const m=this.put(solid('sphere',1.1,BRIGHT[i+j*3]),x,y+1.05,0),st=this.put(mesh(new T.TorusGeometry(1.05,.05,6,30),mat(WHITE)),x,y+1.05,0);let q=(i*.31+j*.5)%1;this.every(dt=>{q+=dt*.19;if(q>1)q-=1;m.position.z=st.position.z=z0-L+q*(L-4.4);m.position.y=st.position.y=y+1.05-(q>.96?(q-.96)*60:0);st.rotation.set(q*24,Math.PI/2,0,'YXZ');const p=this.game.P.p;if(q<.97&&Math.hypot(p.x-x,p.z-m.position.z)<1.15&&p.y-y<1.7)this.back(1);});}});for(const x of[-2,2])for(let j=0;j<3;j++)this.coin(x,y,z0-6-j*7);this.z=z0-L-1.4;}
  tile(p,x,y,z,c,h=.6){const m=this.put(prism(p,h,c),x,y-h,z),r=Math.max(...p.map(a=>Math.hypot(...a)));return this.solid({x,y,z,r:r+.4,top:(a,b)=>inPoly(p,a,-b)?0:null,bot:-h,m});}
  // ---- choosing rows: one right platform, the others fall
  rows(s,make){const qs=make?make():null;let j=0;
    const ask=()=>{const q=s.q;this.say(q.say,qs?`${ar(j+1)} من ${ar(qs.length)}`:`الطابق ${ar(this.score+1)}`);};
    const look=q=>{this.view=q.pic?.26:.36;this.up=q.pic?1.9:0;};const lay=(q,tries)=>{this.seg=s;s.q=q;if(s.hit)look(q);const T0=mix(q.tiles),n=T0.length,gap=n>3?4.1:4.5,zc=this.z-4.1,y=this.y,bits=[];let open=true;const mark=s.g.children.length;
      T0.forEach((t,k)=>{const x=(k-(n-1)/2)*gap;let c;{c=this.slab(n>3?3.3:3.5,3.5,x,y,zc,this.c1);const o=sign(t.text,3.9,2.1,{size:84});this.put(o,x,y+2.4,zc-1.5);c.o=o;}
        c.t=t;bits.push(c);if(t.ok&&tries>1){const h=this.put(mesh(new T.CylinderGeometry(2.2,2.2,.08,32),glow(0xffe27a,.7)),x,y-.62,zc);this.every(()=>h.scale.setScalar(1+Math.sin(this.t*6)*.12));}
        c.step=()=>{if(!open)return;open=false;this.game.stat(this.id,t.ok,q,t);if(t.ok){c.m.material=mat(0x35d07f);sfx.right();this.game.toast(rnd(['رائع!','ممتاز!','إجابة صحيحة!'])+' '+t.why,1,5);this.game.coin(2);this.game.pop(this.game.P.p);s.sol=null;for(const b of bits)if(b!==c)sink(b);if(t.text)setTimeout(()=>this.free(c.o),900);
            this.score++;const land=this.slab(13,3.2,0,y,zc-5.6,PALE);land.m.position.y-=5;this.every(dt=>{land.m.position.y=Math.min(y-.3,land.m.position.y+dt*14);});this.spawn.set(0,y+.1,zc-5.6);this.z=zc-7.2;if(s.pic){const p=s.pic;s.pic=null;setTimeout(()=>this.free(p),900);}
            j++;setTimeout(()=>{if(this.game.at!==this)return;if(!qs||j<qs.length){lay(qs?qs[j]:anyQ(),0);ask();}else this.won(s,'اكتمل هذا الجزء! هيا إلى الأمام.');},750);}
          else{this.oops(t.why);c.m.material=mat(0xe2362c);this.game.P.trap=.7;this.lives--;setTimeout(()=>sink(c),180);this.redo=()=>{if(this.id==='tower'&&this.lives<=0){this.game.done(this);return;}for(const b of bits)this.drop(b);for(const m of[...s.g.children.slice(mark)])if(m!==s.pic)this.free(m);lay(q,tries+1);ask();};if(this.id==='tower')this.game.hearts(this.lives);}};});
      const sink=c=>{c.on=false;let v=0;this.seg=s;this.every(dt=>{v+=dt*22;c.m.position.y-=v*dt;if(c.o)c.o.position.y-=v*dt;if(v>40)c.m.visible=false;});};
      s.sol=()=>{const c=bits.find(b=>b.t.ok);return[c.x,c.y,c.z];};
      if(q.pic&&!s.pic){this.seg=s;const p=this.put(picture(q.pic),0,y+6.9,zc-7);s.pic=p;}
      this.seg=this.segs[this.segs.length-1];};
    lay(qs?qs[0]:anyQ(),0);s.start=()=>{look(s.q);ask();};}
  drop(c){this.col=this.col.filter(x=>x!==c);}
  // ---- places with a task
  arena(w,d){const y=this.y,z=this.z-d/2;this.slab(w,d,0,y,z,this.c1);this.z-=d+1.2;return[y,z];}
  board(t,y,z){this.put(sign(t,9,2),0,y+6.5,z);}
  label(t,w=3.9,h=1.5,o){return sign(t,w,h,{size:72,...o});}
  collect(s,a){const[y,z]=this.arena(20,17),spots=mix([[-7,-4.5],[-2.5,-6],[2.5,-6],[7,-4.5],[-7,1],[7,1],[0,-1.4]]);const all=a.items.filter(i=>i[1]).length;let left=all;const ask=()=>this.say(a.say,`${ar(all-left)} من ${ar(all)}`);s.start=()=>{this.view=.5;this.up=1.2;ask();};const its=[];
    a.items.forEach(([t,ok],i)=>{const[x,w]=spots[i],o=this.put(this.label(t),x,y+2.7,z+w-.6),ring=this.put(mesh(new T.CylinderGeometry(1.35,1.35,.08,28),mat(WHITE)),x,y+.05,z+w),hy=w<-4?4.5:w<0?2.9:2.1,it={x,z:z+w,ok,live:true};o.position.y=y+hy;its.push(it);let cool=0;
      this.every(dt=>{if(!it.live)return;cool-=dt;if(!s.over)o.position.y=y+hy+Math.sin(this.t*2.5+i)*.1;const P=this.game.P,p=P.p;if(s.over||cool>0||Math.hypot(p.x-x,p.z-z-w)>1.25||p.y-y>2.2)return;this.game.stat(this.id,ok,{},{text:t});
        if(ok){it.live=false;left--;ring.material=mat(0x35d07f);sfx.tag(all-left);this.game.pop(ring.position);this.game.toast('نعم! '+t+'.',1,3);ask();if(!left)this.won(s,'اكتملت المجموعة!');}else{cool=1.4;this.oops('لا. '+t+' ليس من المطلوب.');const d=Math.hypot(p.x-x,p.z-z-w)||1;P.v.set((p.x-x)/d*9,5,(p.z-z-w)/d*9);P.lock=.35;P.ground=null;}});});s.sol=()=>{const i=its.find(i=>i.live&&i.ok);return i&&[i.x,y,i.z];};}
  // carry each card to its place; three cards at a time
  sort(s,a){const[y,z]=this.arena(20,17),n=a.bins.length,cols=[0xe2362c,0x2f7de0,0x2fa65a],queue=mix(a.items),all=queue.length;let left=all,carry=null,cool=0;const ask=()=>this.say(a.say,`${ar(all-left)} من ${ar(all)}`);s.start=()=>{this.view=.42;this.up=1.4;ask();};
    const hold=c=>{carry=c;this.game.carry(c?c.m:null);if(c){c.m.scale.setScalar(.8);c.m.position.y=2.7;c.m.rotation.y=Math.PI;}};s.g.userData.leave=()=>{if(carry){const c=carry;hold(null);c.slot.card=c.it;c.slot.show();}};
    const bins=a.bins.map((t,i)=>{const x=(i-(n-1)/2)*(n>2?5.6:7),w=z-5.4;this.put(mesh(new T.CylinderGeometry(2,2,.14,32),mat(cols[i])),x,y+.07,w);this.put(this.label(t,4.8,1.5,{size:86,bg:'#ffe27a'}),x,y+3.6,w-1.8);return{x,z:w,i};});
    const slots=[-4.6,0,4.6].map(x=>{const q={x,z:z+2.6,card:queue.pop()||null,m:null};this.put(mesh(new T.CylinderGeometry(1.35,1.35,.08,28),mat(WHITE)),x,y+.05,q.z);q.show=()=>{q.m?.removeFromParent();q.m=null;if(q.card){const o=this.seg;this.seg=s;q.m=this.put(this.label(q.card[0]),x,y+1.7,q.z-.7);this.seg=o;}};q.show();return q;});
    this.every(dt=>{cool-=dt;if(s.over||cool>0)return;const p=this.game.P.p;if(p.y-y>2||p.y<y-.5)return;const near=(o,r)=>Math.hypot(p.x-o.x,p.z-o.z)<r;
      if(!carry){const q=slots.find(q=>q.card&&near(q,1.3));if(q){const it=q.card;q.card=null;q.show();hold({it,slot:q,m:this.label(it[0])});sfx.take();this.game.toast(it[0],0,2.2);}return;}
      const b=bins.find(b=>near(b,1.9));if(!b)return;const{it,slot}=carry,ok=it[1]===b.i;hold(null);cool=.4;this.game.stat(this.id,ok,{},{text:it[0]});
      if(ok){left--;sfx.right();this.game.pop(p);this.game.toast(it[2],1,4);slot.card=queue.pop()||null;slot.show();ask();if(!left)this.won(s,'كل شيء في مكانه الصحيح!');}else{slot.card=it;slot.show();this.oops('ليس هنا. '+it[2]);}});
    s.sol=()=>{const o=carry?bins[carry.it[1]]:slots.find(q=>q.card);return o&&[o.x,y,o.z];};}
  // a glass tank whose reaction speeds up with heat, concentration and pressure
  reactor(s){const[y,z]=this.arena(20,17),B=[],C=[['رفع الحرارة',1],['زيادة التركيز',1],['زيادة الضغط',1],['خفض الحرارة'],['تقليل التركيز']],order=mix(C);let sp=1.2,got=0;const ask=()=>this.say('هيا نسرّع التفاعل! أي ثلاثة أزرار تزيد سرعته؟',`${ar(got)} من ٣`);s.start=()=>{this.view=.4;this.up=2;ask();};
    this.put(mesh(new T.BoxGeometry(8,4,3),mat(0xd8f4ff,0,{transparent:true,opacity:.28})),0,y+7.2,z-6);for(let i=0;i<16;i++){const m=this.put(solid('sphere',.3,i%2?0xe2362c:0x2f7de0),(Math.random()-.5)*7,y+5.7+Math.random()*3,z-6+(Math.random()-.5)*2),v=new T.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();this.every(dt=>{const p=m.position;p.addScaledVector(v,dt*sp);if(Math.abs(p.x)>3.6)v.x=-Math.sign(p.x)*Math.abs(v.x);if(Math.abs(p.y-y-7.2)>1.6)v.y=-Math.sign(p.y-y-7.2)*Math.abs(v.y);if(Math.abs(p.z-z+6)>1.1)v.z=-Math.sign(p.z-z+6)*Math.abs(v.z);});}
    order.forEach(([t,ok],i)=>{const x=[-6.6,0,6.6,-4.4,4.4][i],w=z+[-1.6,-1.2,-1.6,3.6,3.6][i],m=this.put(mesh(new T.CylinderGeometry(1.2,1.35,.3,28),mat(0xffc928)),x,y+.1,w);this.put(this.label(t,3.7,1.3),x,y+(i<3?3.7:2.1),w-.6);const b={x,z:w,ok,m};B.push(b);let cool=0;
      this.every(dt=>{cool-=dt;const p=this.game.P.p;if(s.over||b.on||cool>0||p.y-y>1||p.y<y-.5||Math.hypot(p.x-x,p.z-w)>1.2)return;this.game.stat(this.id,ok,{},{text:t});if(ok){b.on=true;got++;sp*=2.1;m.material=mat(0x35d07f);m.position.y=y-.02;sfx.tag(got*2);this.game.pop(m.position);this.game.toast(t+': زادت سرعة التفاعل!',1,3);ask();if(got===3)this.won(s,'الحرارة والتركيز والضغط: زيادتها تسرّع التفاعل!');}else{cool=2.5;this.oops(t+': يبطئ التفاعل.');}});});
    s.sol=()=>{const b=B.find(b=>b.ok&&!b.on);return b&&[b.x,y,b.z];};}
  // platforms that shake under your feet, fall, then come back
  quake(){for(let i=0;i<6;i++){this.z-=3.9;const x=[0,2.2,-.6,-2.6,.4,0][i],y=this.y,c=this.slab(3.2,3.2,x,y,this.z,BRIGHT[i]),y0=c.m.position.y;let q=0;this.every(dt=>{const P=this.game.P;if(q<=0&&P.ground===c)q=.001;if(q<=0)return;q+=dt;c.m.position.x=x+(q<1.5?Math.sin(q*48)*.09:0);if(q>1.5){c.on=false;c.m.position.y=y0-(q-1.5)**2*16;}if(q>3.6){q=0;c.on=true;c.m.position.set(x,y0,c.m.position.z);}});if(i%2)this.coin(x,y,this.z);}this.z-=3.5;}
  // touch the picture cards in the right order
  order(s,a){const[y,z]=this.arena(20,16),n=a.items.length,sp=mix(n>3?[[-6.9,0],[-2.4,-4.4],[2.4,-4.4],[6.9,0]]:[[-5.4,-1],[0,-4.4],[5.4,-1]]);let k=0;const ask=()=>this.say(a.say,`${ar(k)} من ${ar(n)}`),its=[];s.start=()=>{this.view=.42;this.up=1.2;ask();};
    a.items.forEach(([t,pic],i)=>{const[x,w]=sp[i],hy=w<-3?4.3:3.1,o=this.put(card(pic,t),x,y+hy,z+w-.8),ring=this.put(mesh(new T.CylinderGeometry(1.35,1.35,.08,28),mat(WHITE)),x,y+.05,z+w);its.push([x,y,z+w]);let cool=0;
      this.every(dt=>{cool-=dt;const p=this.game.P.p;if(s.over||i<k||cool>0||Math.hypot(p.x-x,p.z-z-w)>1.25||Math.abs(p.y-y)>2)return;const ok=i===k;this.game.stat(this.id,ok,{},{text:t});if(ok){k++;ring.material=mat(0x35d07f);sfx.tag(k*2);this.game.pop(ring.position);if(k<n){this.game.toast(ar(k)+'. '+t,1,3);this.put(sign(ar(k),1.1,1.1,{size:110,bg:'#a8f0c4'}),x,y+hy-2.6,z+w-.5);}ask();if(k===n)this.won(s,a.end);}else{cool=2;this.oops(k?'ليس الآن. ماذا يأتي بعد '+a.items[k-1][0]+'؟':'ليس الآن. كيف تبدأ الحياة؟');}});});s.keep=3500;s.sol=()=>its[k];}
  // a giant picture on the floor: stand on a part for a moment to choose it
  map(s,{kind,asks,end}){const F=mapFloor(kind),{w:W,h:H}=F.M,[y,z]=this.arena(W+2,H+2),open=new Set();F.draw(open);const pl=this.put(new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshBasicMaterial({map:F.tx,transparent:true})),0,y+.05,z);pl.rotation.x=-Math.PI/2;this.g.userData.txs=[...(this.g.userData.txs||[]),F.tx];
    const mark=this.put(new T.Mesh(new T.CylinderGeometry(1,1,.06,32),glow(0xffffff,.6)),0,y+.09,z);mark.visible=false;let k=0,on=null,used=null,hold=0;const ask=()=>this.say(asks[k][1]+' (نقف لحظة)',`${ar(k+1)} من ${ar(asks.length)}`);s.start=()=>{this.view=.95;this.up=1.6;ask();};
    this.every(dt=>{if(s.over)return;const P=this.game.P,p=P.p,t=P.ground&&Math.abs(p.y-y)<.3?F.at(p.x+W/2,p.z-z+H/2):null,id=t?t[0]:null;if(id!==on){on=id;hold=0;if(id!==used)used=null;}mark.visible=!!t&&id!==used;if(!mark.visible)return;if(Math.hypot(P.v.x,P.v.z)<1.2)hold+=dt;else hold=0;const r=Math.max(.05,hold/.8)*1.1;mark.position.set(p.x,y+.09,p.z);mark.scale.set(r,1,r);if(hold<.8)return;
      hold=0;used=id;const ok=id===asks[k][0],nm=t[1]+(t[5]?': '+t[5]:'')+'.';open.add(id);F.draw(open);this.game.stat(this.id,ok,{},{text:t[1]});if(ok){sfx.right();this.game.pop(p);this.game.coin(1);k++;if(k===asks.length){k--;mark.visible=false;this.won(s,end);}else{this.game.toast('نعم! '+nm,1,4);ask();}}else this.oops('هنا '+nm);});
    s.sol=()=>{const[x,h]=F.M.parts.find(p=>p[0]===asks[k][0])[4];return[x-W/2,y,z+h-H/2];};}
}
