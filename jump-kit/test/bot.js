const{start}=require('./shot');const w=process.argv[2],D=process.argv[3],vp=process.argv[4]==='p'?{width:390,height:844}:{width:1000,height:480};
(async()=>{const{b,p,srv}=await start(vp,process.argv[4]==='p'?{hasTouch:true,isMobile:true,deviceScaleFactor:1}:{});await p.click('#play');await p.evaluate(w=>__go(w,true),w);await p.waitForTimeout(900);
await p.evaluate(()=>{window.L=[];window.shot=null;const g=__game,P=g.P,U=__ui,zz=ms=>new Promise(r=>setTimeout(r,ms));let falls=0;const c=g.at,ob=c.back.bind(c);c.back=y=>{falls++;L.push('fall '+c.list[seg]?.[0]+' i'+seg+' at '+[P.p.x,P.p.y,P.p.z].map(v=>v.toFixed(1))+(y?' hazard':''));ob(y);};let seg=0;
 const fl=(x,z)=>P.floor(c.col,x,z,P.p.y)[0];
 const hop=(tx,tz,r=.5,max=9,stop)=>new Promise(async res=>{let n=0,t=0;const f0=falls;while(t<max*60){if(stop&&stop())break;const dx=tx()-P.p.x,dz=tz()-P.p.z,d=Math.hypot(dx,dz);if(d<r&&P.ground)break;const k=Math.min(1,d/.8),ux=dx/(d||1),uz=dz/(d||1);U.drive([ux*k,uz*k]);if(P.ground&&d>1&&fl(P.p.x+ux*.55,P.p.z+uz*.55)<P.p.y-1.2)U.jump();U.tick(1/60);t++;if(falls>f0+0)break;if(++n%240===0)await zz(1);}U.drive([0,0]);res(falls===f0&&t<max*60);});
 const to=(x,z,r,m,s)=>hop(()=>x,()=>z,r,m,s);const settle=async n=>{U.drive([0,0]);for(let i=0;i<n;i++)U.tick(1/60);await zz(1);};
 window.run=(async()=>{const T0=performance.now();for(;;){const s=c.segs.find(s=>s.i===seg);if(!s){L.push('no seg '+seg);break;}const kind=c.list[seg]?.[0];const pad=c.col.find(k=>k.seg===s&&k.step);
   if(!s.hit){for(let i=0;i<8&&!s.hit;i++)await to(0,pad.z,.6,6,()=>s.hit);if(!s.hit){L.push('PAD MISSED '+seg);break;}}
   if(!kind){for(let i=0;i<5&&!c.ended;i++)await to(0,pad.z-7.2,.5,3,()=>c.ended);L.push('END '+c.ended+' miss '+c.miss+' falls '+falls);break;}
   window.shot=seg+kind;await settle(30);while(window.shot)await zz(20);
   const f0=falls;let ok=false,t1=performance.now();const over=()=>c.i>seg||s.over;
   if(kind==='rows'){window.wantRow=1;for(let g2=0;g2<40&&!over();g2++){await settle(2);const q=s.sol&&s.sol();if(!q){await zz(100);await settle(3);continue;}if(P.p.z-q[2]>8)await to(0,c.spawn.z,.6,4);await to(q[0],Math.min(P.p.z,c.spawn.z),.5,4);await to(q[0],q[2],.6,4,()=>!s.sol);await settle(20);window.row=(window.row||0)+1;await zz(850);await settle(30);if(!over())await to(0,c.spawn.z,.7,4);if(window.wantRow){window.shot=seg+'row'+row;while(window.shot)await zz(20);}}}
   else if(['steps','lava','movers','spin','bounce','roll','quake'].includes(kind)){const nx=c.segs.find(x=>x.i===seg+1),np=c.col.find(k=>k.seg===nx&&k.step);const plats=c.col.filter(k=>k.seg===s&&k!==pad).sort((a,b)=>b.z-a.z);for(let a=0;a<25&&!nx.hit;a++){let good=true;
       if(kind==='bounce'){for(let i=0;i<3&&good;i++){const q=plats[i];good=await to(q.x,q.z-1,.35,4,()=>P.lock>0);await settle(75);}}
       else if(kind==='steps'||kind==='quake')for(const q of plats){good=await to(q.x,q.z,.5,4);if(!good)break;}
       else if(kind==='movers')for(const q of plats){for(let i=0;i<600&&Math.abs(q.x-P.p.x)>.9;i++)await settle(1);good=await hop(()=>q.x,()=>q.z,.6,4);if(!good)break;}
       else if(kind==='lava'){const z0=plats[0].z+10;for(const[i,x]of[[0,2.8],[1,0],[2,-2.8],[3,0]]){const z=z0-3.5-i*4.4;good=await to(x,z+1.5,.4,4);if(!good)break;if(i%2)U.jump();good=await to(x,z-1.4,.5,4);if(!good)break;}}
       else if(kind==='spin'){const z=plats[0].z;good=await to(1.6,z+5,.5,4);let t=0;const bar=s.g.children.find(m=>m.geometry?.parameters?.width===12.6);while(good&&t++<900&&P.p.z>z-5.3){const a=bar.rotation.y,x=P.p.x,w=P.p.z-z,u=x*Math.sin(a)+w*Math.cos(a);if(Math.abs(u)<2.1&&P.ground)U.jump();U.drive([w>0?.25:-.02,-.75]);const f=falls;U.tick(1/60);if(falls>f)good=false;if(t%200===0)await zz(1);}}
       else if(kind==='roll'){const x=-2;good=await to(x,plats[0].z+11,.4,4)&&await to(x,plats[0].z-12.4,.6,8);}
       if(good)for(let i=0;i<3&&!nx.hit;i++)await to(0,np.z,.6,5,()=>nx.hit);}
     if(!nx.hit){L.push('STUCK '+kind);break;}}
   else if(['collect','sort','order','map','table','reactor','measure','balance','pump','dots','build'].includes(kind)){for(let i=0;i<70&&!over();i++){const q=s.sol();if(!q){await settle(5);continue;}if(kind==='collect'){P.p.set(q[0],q[1],q[2]+1.6);}await to(q[0],q[2],.4,6,over);await settle(kind==='map'||kind==='table'?70:30);if(i===2&&!window['m'+seg]){window['m'+seg]=1;window.shot=seg+kind+'B';while(window.shot)await zz(20);}}}
   else{const y=s.pts;const zc=pad.z-2.5-(kind==='edges'?8.5:9.5);let W;if(kind==='verts')W=[[-5.4,5.4],[5.4,5.4],[5.4,-5.4],[-5.4,-5.4],[0,0]];else if(kind==='faces')W=[[0,4],[4.2,4],[4.2,0],[4.2,-4],[0,-4],[-4.2,-4],[-4.2,0],[-4.2,4],[0,4],[0,0],[0,4.2],[7.6,4.2],[7.6,1]];else W=[[0,3.6],[4.8,3.5],[4.9,0],[4.8,-3.5],[0,-3.6],[-4.8,-3.5],[-4.9,0],[-4.8,3.5],[0,3.6],[8,3.6],[8,2]];
     for(const[x,z]of W)await to(x,zc+z,.4,5,()=>over()||P.lock>0);await settle(90);if(kind==='edges')for(const[x,z]of[[0,2.4],[3.7,0],[0,-2.4],[-3.7,0]])await to(x,zc+z,.4,4,over);L.push(kind+' got '+y.filter(p=>p.got).length+'/'+y.length);
     if(!over()){L.push('STUCK '+kind);break;}for(let i=0;i<3;i++)await to(kind==='edges'?-6.5:6.5,zc+3,.5,3);}
   L.push(seg+' '+kind+' ok, falls '+(falls-f0));seg++;await settle(40);}
  window.over=true;})().catch(e=>{L.push('EX '+e.stack.slice(0,300));window.over=true;});});
const t=Date.now();while(Date.now()-t<100000){const s=await p.evaluate(()=>[window.shot,window.over]);if(s[0]){await p.waitForTimeout(250);await p.screenshot({path:`${D}/${w}-${s[0]}${process.argv[4]||''}.png`});await p.evaluate(()=>{window.shot=null;});}if(s[1])break;await p.waitForTimeout(40);}
await p.waitForTimeout(500);await p.screenshot({path:`${D}/${w}-end${process.argv[4]||''}.png`});console.log(w,(Date.now()-t)/1000|0,'s\n '+(await p.evaluate(()=>L)).join('\n '));await b.close();srv.close();})();
