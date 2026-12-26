// Screen, controls, camera, menus and saving.
import {T,glow} from './shapes.js';
import {ar,WORLDS,SOLID,PLANE,OBJ,COURSE} from './data.js';
import {avatar,animate,petOf,Mover,SKIN,CLOTH,HEAD,SHOP} from './player.js';
import {Plaza,Course,cloud} from './worlds.js';
import {wake,sfx,music,setSound,speak,hush,hasVoice} from './audio.js';
const $=i=>document.getElementById(i),KEY='shapes-obby-1',clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const save={coins:0,own:['hat-none','pet-none'],look:{skin:1,shirt:1,pants:7,head:0,hat:'none',pet:'none'},stars:{},at:{},best:0,stat:{},sound:true};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s)Object.assign(save,s,{look:{...save.look,...s.look}});}catch(e){}
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save));}catch(e){}};
// ---- picture
const rend=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});rend.shadowMap.enabled=true;rend.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,260),sun=new T.DirectionalLight(0xfff4dd,2.5),amb=new T.HemisphereLight(0xdff1ff,0xb8a58c,2.1);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:1,far:70});sun.shadow.bias=-.0008;sun.shadow.normalBias=.04;scene.add(sun,sun.target,amb);
scene.fog=new T.Fog(0xffffff,45,150);const sky=new T.Mesh(new T.SphereGeometry(200,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(-.12,.55,h)),1.);\n#include <colorspace_fragment>\n}'}));sky.frustumCulled=false;scene.add(sky);
const clouds=new T.Group();for(let i=0;i<16;i++){const c=cloud(1.3+Math.random()*1.6);c.userData={x:(i%2?1:-1)*(27+Math.random()*32),y:-12+Math.random()*30,z:i*9};clouds.add(c);}scene.add(clouds);
const tint=([a,b])=>{sky.material.uniforms.a.value.set(a);sky.material.uniforms.b.value.set(b);scene.fog.color.set(b);};
let dpr=Math.min(2,devicePixelRatio||1),W=0,H=0;function size(){W=innerWidth;H=innerHeight;rend.setPixelRatio(dpr);rend.setSize(W,H,false);cam.aspect=W/H;cam.fov=W<H?78:58;cam.updateProjectionMatrix();}addEventListener('resize',size);size();
// ---- player
const P=new Mover();let me,pet=new T.Group(),held=null;const blob=new T.Mesh(new T.CircleGeometry(.55,24),glow(0x0b1c2c,.35));blob.rotation.x=-Math.PI/2;scene.add(blob,pet);
function dress(){if(me)scene.remove(me);me=avatar(save.look);scene.add(me);scene.remove(pet);pet=petOf(save.look.pet);scene.add(pet);if(held)me.add(held);}
const bits=[];const bitG=[new T.BoxGeometry(.2,.2,.2),new T.ConeGeometry(.14,.24,4),new T.SphereGeometry(.12,8,6)];
function burst(p,n,c){for(let i=0;i<n;i++){const m=new T.Mesh(bitG[i%3],glow(c[i%c.length]));m.position.set(p.x,p.y+1,p.z);m.userData={v:new T.Vector3((Math.random()-.5)*8,4+Math.random()*5,(Math.random()-.5)*8),t:1};scene.add(m);bits.push(m);}}
// ---- the game object that the places talk to
let mode='title',yaw=0,pitch=.36,drag=9,lastAsk='',toastT=0,ask2='';
const game={P,save,at:null,
  coin(n){save.coins+=n;$('coins').textContent=ar(save.coins);store();},
  prompt(t,s=''){$('ask').hidden=false;if($('askT').textContent!==t){$('askT').textContent=t;$('ask').classList.remove('in');void $('ask').offsetWidth;$('ask').classList.add('in');if(t!==lastAsk)speak(t);lastAsk=t;}$('askN').textContent=s;$('askN').hidden=!s;},
  toast(t,k,secs=3){const e=$('toast');e.textContent=t;e.className=k>0?'good':k<0?'bad':'';e.hidden=false;toastT=secs;if(k<0||secs>=6)speak(t);},
  pop(p){burst(p,16,[0xffc928,0xff5a4e,0x3fbf6b,0x4c8dff,0xffffff]);},puff(){burst(P.p,8,[0xffffff,0xc9f4ff]);yaw=0;held&&game.at?.seg?.g?.userData?.leave?.();},
  carry(m){if(held)held.removeFromParent();held=m;if(m){m.position.set(0,2.35,0);m.rotation.set(0,0,0);me.add(m);}},
  progress(i,n){const c=game.at;if(!c||!c.w)return;$('bar').style.width=i/n*100+'%';if(i<n&&i>0){save.at[c.id]=i;store();}},
  stat(id,ok,q,t){const s=save.stat[id]=save.stat[id]||{ok:0,no:0,mix:{}};if(ok)s.ok++;else{s.no++;const n=t.solid?SOLID[t.solid].n:t.plane?PLANE[t.plane].n:t.obj?OBJ[t.obj][0]:t.text;if(n)s.mix[n]=(s.mix[n]||0)+1;}store();},
  hearts(n){$('hearts').textContent='♥'.repeat(Math.max(0,n));},
  enter(id){if(game.busy)return;go(id);},shop(){if(mode==='play')openShop();},
  done(c){mode='card';hush();const w=c.w;if(!w){const b=c.score>save.best;if(b)save.best=c.score;game.coin(c.score);card('بُرْجُ التَّحَدّي',b?'رَقْمٌ قِياسِيٌّ جَديدٌ!':'أَحْسَنْتَ اللَّعِبَ!',[`وَصَلْتَ إلى الطّابِقِ ${ar(c.score)}.`,`أَفْضَلُ نَتيجَةٍ: ${ar(save.best)}.`],0,'tower','العَبْ مَرَّةً أُخْرى');return;}
    const st=c.miss<=2?3:c.miss<=6?2:1;save.stars[c.id]=Math.max(save.stars[c.id]||0,st);delete save.at[c.id];game.coin(10+st*5);burst(P.p,40,[0xffc928,0xff5a4e,0x3fbf6b,0x4c8dff,0xff7eb6]);const n=WORLDS[WORLDS.indexOf(w)+1];card(w.name,'ماذا تَعَلَّمْنا؟',w.learn,st,n?n.id:'tower',n?'العالَمُ التّالي':'إلى بُرْجِ التَّحَدّي');}};
function go(id,fresh){game.busy=true;$('fade').classList.add('on');hush();setTimeout(()=>{game.at?.leave();if(held)game.carry(null);let c;if(id){const from=fresh||!COURSE[id]?0:Math.min(save.at[id]||0,COURSE[id].length-1);c=new Course(game,id,from);tint(c.w?c.w.sky:[0x101a44,0x6a3f9c]);}else{c=new Plaza(game);tint([0x2f9bff,0xd3f3ff]);}
    game.at=c;scene.add(c.g);P.p.copy(c.spawn);P.v.set(0,0,0);P.lock=P.trap=0;P.ground=null;P.face=Math.PI;yaw=0;pitch=.36;lastAsk='';camP.set(0,99,0);$('ask').hidden=true;$('toast').hidden=true;$('track').hidden=!id||id==='tower';$('hearts').hidden=id!=='tower';if(id==='tower')game.hearts(3);$('home').hidden=!id;$('dress').hidden=!!id;if(c.w)$('bar').style.width=(c.i/c.n*100)+'%';
    if(mode!=='title')mode='play';hud();$('fade').classList.remove('on');game.busy=false;if(!id&&mode==='play')game.prompt('أَهْلًا! اِخْتَرْ بَوّابَةً وادْخُلْ.');},260);}
const hud=()=>{document.body.dataset.mode=mode;};
// ---- panels
function open(id){for(const p of document.querySelectorAll('.panel'))p.hidden=p.id!==id;mode=id?'panel':'play';if(id==='shop')mode='shop';hud();keys.clear();joy=null;stick(0,0);}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
function card(h,k,lines,st,next,label){$('cardH').textContent=h;$('cardK').textContent=k;$('cardL').replaceChildren(...lines.map(l=>el('li','',l)));$('cardS').innerHTML=st?[1,2,3].map(i=>`<svg viewBox="0 0 24 24" class="${i<=st?'on':''}"><path d="M12 1.8l3.1 6.6 7.1.9-5.2 5 1.3 7.2L12 18l-6.3 3.5L7 14.3l-5.2-5 7.1-.9z"/></svg>`).join(''):'';$('cardN').textContent=label;$('cardN').onclick=()=>{sfx.click();open(null);go(next,true);};open('card');mode='panel';speak(k+' '+lines.join(' '));}
function openMap(){const m=$('worlds');m.replaceChildren(...WORLDS.map((w,i)=>{const b=el('button','world');b.style.setProperty('--c','#'+w.sky[0].toString(16).padStart(6,'0'));b.append(el('small','',`الدَّرْسُ ${w.les}`),el('b','',w.name),el('i','','★'.repeat(save.stars[w.id]||0)+'☆'.repeat(3-(save.stars[w.id]||0))));b.onclick=()=>{sfx.click();open(null);go(w.id);};return b;}));const t=el('button','world tower');t.append(el('small','',save.best?`أَفْضَلُ نَتيجَةٍ: ${ar(save.best)}`:'٣ قُلوبٍ'),el('b','','بُرْجُ التَّحَدّي'),el('i','','أَسْئِلَةٌ مِنْ كُلِّ الدُّروسِ'));t.onclick=()=>{sfx.click();open(null);go('tower');};m.append(t);open('map');}
let tab='hat';
function openShop(){open('shop');drawShop();yaw=0;}
function drawShop(){for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===tab);const G=$('goods'),L=save.look,sw=(k,list)=>{const r=el('div','sw');list.forEach((c,i)=>{const b=el('button',L[k]===i?'on':'');b.style.background='#'+c.toString(16).padStart(6,'0');b.setAttribute('aria-label',`${k} ${i+1}`);b.onclick=()=>{L[k]=i;ok();};r.append(b);});return r;},ok=()=>{sfx.click();dress();store();drawShop();};
  if(tab==='look'){const h=el('div','sw txt');HEAD.forEach((n,i)=>{const b=el('button',L.head===i?'on':'',n);b.onclick=()=>{L.head=i;ok();};h.append(b);});G.replaceChildren(el('p','','الرَّأْسُ'),h,el('p','','لَوْنُ البَشَرَةِ'),sw('skin',SKIN),el('p','','القَميصُ'),sw('shirt',CLOTH),el('p','','البِنْطالُ'),sw('pants',CLOTH));return;}
  G.replaceChildren(...SHOP.filter(s=>s[3]===tab).map(([k,n,cost])=>{const id=tab+'-'+k,own=save.own.includes(id),on=L[tab]===k,b=el('button','item'+(on?' on':''));b.append(el('b','',n),el('span','',on?'تَلْبَسُهُ الآنَ':own?'اِخْتَرْ':ar(cost)+' قِطْعَةً'));b.disabled=!own&&save.coins<cost;b.onclick=()=>{if(!own){game.coin(-cost);save.own.push(id);sfx.win();}L[tab]=k;ok();};return b;}));}
function openGrown(){const R=$('rows'),any=WORLDS.filter(w=>save.stat[w.id]);R.replaceChildren(...(any.length?any.map(w=>{const s=save.stat[w.id],t=s.ok+s.no,p=Math.round(s.ok/t*100),d=el('div','rep'),bar=el('div','meter'),i=el('i');i.style.width=p+'%';bar.append(i);const top=Object.entries(s.mix).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]);d.append(el('b','',`${w.les} ${w.name}`),el('span','',`صحيح ${ar(s.ok)} من ${ar(t)} (${ar(p)}٪)`),bar,el('small','',top.length?'اختيارات خاطئة متكررة: '+top.join('، '):'لا أخطاء حتى الآن'));return d;}):[el('p','','لم يلعب طفلك أي درس بعد. ستظهر هنا نتائج كل درس وأكثر الأشكال التي يخلط بينها.')]));open('grown');}
for(const b of document.querySelectorAll('[data-close]'))b.onclick=()=>{sfx.click();open(null);};
for(const b of $('tabs').children)b.onclick=()=>{tab=b.dataset.t;sfx.click();drawShop();};
$('cardB').onclick=()=>{open(null);go(null);};$('home').onclick=()=>{sfx.click();go(null);};$('mapB').onclick=()=>{sfx.click();openMap();};$('dress').onclick=()=>{sfx.click();openShop();};$('grownB').onclick=()=>openGrown();
$('say').onclick=()=>{wake();const t=$('askT').textContent;if(hasVoice())speak(t);else game.toast('لا يوجَدُ صَوْتٌ عَرَبِيٌّ في هٰذا الجِهازِ.',0,3);};
const snd=()=>{$('snd').setAttribute('aria-pressed',save.sound);setSound(save.sound);};$('snd').onclick=()=>{save.sound=!save.sound;snd();store();};snd();
$('play').onclick=()=>{wake();sfx.win();mode='play';$('title').hidden=true;hud();yaw=0;game.prompt('أَهْلًا! اِخْتَرْ بَوّابَةً وادْخُلْ.');};
// ---- controls
const keys=new Set();let joy=null,look=null,jumpQ=false,sx=0,sy=0,idle=9;const K={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
addEventListener('keydown',e=>{if(mode==='title'&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();$('play').click();return;}if(e.code==='Escape'&&(mode==='panel'||mode==='shop')&&$('card').hidden)open(null);if(mode!=='play')return;if(K[e.code]||e.code==='Space')e.preventDefault();if(K[e.code])keys.add(K[e.code]);if(e.code==='Space'&&!e.repeat)jumpQ=true;wake();});
addEventListener('keyup',e=>keys.delete(K[e.code]));addEventListener('blur',()=>{keys.clear();joy=null;stick(0,0);});
function stick(x,y){sx=x;sy=y;$('knob').style.transform=`translate(${x*38}px,${y*38}px)`;}
const cv=$('c');cv.addEventListener('pointerdown',e=>{wake();if(mode!=='play')return;document.activeElement?.blur?.();try{cv.setPointerCapture(e.pointerId);}catch(x){}if(e.pointerType!=='mouse'&&e.clientX<W*.5&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY};const j=$('joy');j.style.left=e.clientX+'px';j.style.top=e.clientY+'px';j.classList.add('on');}else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY};});
cv.addEventListener('pointermove',e=>{if(joy?.id===e.pointerId){let x=(e.clientX-joy.x)/52,y=(e.clientY-joy.y)/52;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}stick(x,y);}if(look?.id===e.pointerId){yaw-=(e.clientX-look.x)*.006;pitch=clamp(pitch+(e.clientY-look.y)*.004,.05,1.15);look.x=e.clientX;look.y=e.clientY;idle=0;}});
const up=e=>{if(joy?.id===e.pointerId){joy=null;stick(0,0);const j=$('joy');j.classList.remove('on');j.style.left=j.style.top='';}if(look?.id===e.pointerId)look=null;};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('wheel',e=>{drag=clamp(drag+e.deltaY*.01,5,14);},{passive:true});cv.addEventListener('contextmenu',e=>e.preventDefault());
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();wake();jumpQ=true;});$('jump').addEventListener('contextmenu',e=>e.preventDefault());if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');addEventListener('touchstart',()=>document.body.classList.add('touch'),{once:true,passive:true});
let padA=false;function pads(){let g=null;try{g=[...navigator.getGamepads()].find(v=>v&&v.mapping==='standard');}catch(e){}if(!g)return[0,0];const a=g.buttons[0].pressed;if(a&&!padA&&mode==='play')jumpQ=true;padA=a;const d=v=>Math.abs(v)<.2?0:v;if(d(g.axes[2])||d(g.axes[3])){yaw-=d(g.axes[2])*.045;pitch=clamp(pitch+d(g.axes[3])*.03,.05,1.15);idle=0;}return[d(g.axes[0]),d(g.axes[1])];}
// ---- camera
const camP=new T.Vector3(0,99,0),want=new T.Vector3(),tgt=new T.Vector3();
function camera(dt){if(mode==='title'){const a=performance.now()*.00006;cam.position.set(Math.sin(a)*8,W<H?13:9,29);cam.lookAt(0,W<H?6:3.4,-6);return;}
  let d=drag+(W<H?1.5:0),pi=pitch,ya=yaw,h=1.7;if(mode==='shop'){d=W<H?5.4:4.6;pi=.12;ya=P.face+Math.PI*1;ya=P.face;h=W<H?.1:1.1;}
  if(mode==='play'){idle+=dt;if(idle>1.6&&game.at?.w!==undefined&&!look){const w=Math.atan2(Math.sin(yaw),Math.cos(yaw));yaw=w*Math.exp(-dt*1.6);pitch+=((game.at.view||.36)-pitch)*(1-Math.exp(-dt*2.2));}}
  tgt.set(P.p.x,P.p.y+h,P.p.z);const fx=Math.sin(ya)*Math.cos(pi),fy=Math.sin(pi),fz=Math.cos(ya)*Math.cos(pi);let r=d;if(game.at&&mode==='play')for(let i=1;i<=12;i++){const t=d*i/12;let hit=false;P.at(game.at.col,tgt.x+fx*t,tgt.z+fz*t,0,(c,top,bot)=>{const y=tgt.y+fy*t;if(y<top+.2&&y>bot-.2)hit=true;});if(hit){r=Math.max(2,t-d/12);break;}}
  want.set(tgt.x+fx*r,tgt.y+fy*r,tgt.z+fz*r);if(camP.y===99)camP.copy(want);camP.lerp(want,1-Math.exp(-dt*(mode==='shop'?6:11)));cam.position.copy(camP);cam.lookAt(tgt.x,tgt.y+(mode==='play'?.9+(game.at?.up||0):0),tgt.z);if(mode==='shop'&&W>=H){cam.translateX(1.7);}}
// ---- the loop
let bot=null,last=performance.now(),slow=0,n=0;
function tick(dt){const g=pads();let x=sx+g[0]+(keys.has('r')?1:0)-(keys.has('l')?1:0),y=sy+g[1]+(keys.has('d')?1:0)-(keys.has('u')?1:0);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l;}if(mode!=='play')x=y=0;const s=Math.sin(yaw),c=Math.cos(yaw);let wx=x*c+y*s,wz=-x*s+y*c;if(bot){wx=bot[0];wz=bot[1];}
  P.jumped=false;if(game.at&&mode!=='panel'){P.step(dt,game.at.col,wx,wz,jumpQ);jumpQ=false;if(P.jumped)sfx.jump();game.at.update(dt);}}
function frame(now){requestAnimationFrame(frame);let dt=Math.min(.1,(now-last)/1000);last=now;if(document.hidden)return;
  for(let t=dt;t>1e-5;t-=1/60)tick(Math.min(t,1/60));const sp=Math.hypot(P.v.x,P.v.z);me.visible=mode!=='title';pet.visible=me.visible;blob.visible=me.visible;me.position.copy(P.p);me.rotation.y=P.face;animate(me,dt,sp,!P.ground,!!held);
  const k=1-Math.exp(-dt*5);pet.position.lerp(want.set(P.p.x+Math.cos(P.face)*1.3-Math.sin(P.face)*.7,P.p.y+1.6+Math.sin(now*.003)*.15,P.p.z-Math.sin(P.face)*1.3-Math.cos(P.face)*.7),k);if(pet.position.distanceTo(P.p)>12)pet.position.copy(P.p);pet.rotation.y=P.face;
  if(game.at){const[h]=P.floor(game.at.col,P.p.x,P.p.z,P.p.y);blob.position.set(P.p.x,h+.03,P.p.z);blob.visible=blob.visible&&h>-1e8;blob.scale.setScalar(clamp(1.1-(P.p.y-h)*.12,.35,1.1));}
  for(let i=bits.length;i--;){const m=bits[i],u=m.userData;u.t-=dt;u.v.y-=16*dt;m.position.addScaledVector(u.v,dt);m.rotation.x+=dt*8;m.scale.setScalar(Math.max(.01,u.t));if(u.t<=0){scene.remove(m);bits.splice(i,1);}}
  if(toastT>0&&(toastT-=dt)<=0)$('toast').hidden=true;camera(dt);const f=mode==='title'?new T.Vector3():P.p;sky.position.copy(cam.position);for(const c of clouds.children){const u=c.userData,q=u.z+now*.0006-f.z;c.position.set(u.x,f.y+u.y,f.z+45-((q%144)+144)%144);}sun.position.set(f.x+9,f.y+26,f.z+12);sun.target.position.copy(f);music();rend.render(scene,cam);
  if(dt>.03)slow++;if(++n===90){if(slow>45&&dpr>1){dpr=Math.max(1,dpr-.5);size();}n=slow=0;}}
self.__game=game;self.__go=go;self.__ui={get mode(){return mode;},jump(){jumpQ=true;},drive(v){bot=v;},tick,set yaw(v){yaw=v;}};
Promise.race([Promise.all([document.fonts.load('800 40px "Baloo Bhaijaan 2"','شكل٣'),document.fonts.load('600 20px "Baloo Bhaijaan 2"','شكل')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}).then(()=>{$('coins').textContent=ar(save.coins);dress();go(null);hud();$('play').disabled=false;$('play').textContent='هَيّا نَلْعَبْ!';requestAnimationFrame(frame);});
