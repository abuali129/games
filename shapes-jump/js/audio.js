// Sounds and a soft tune, made in code. Speech uses the device's own Arabic voice, when it has one.
let ac,master,mus,on=true,step=0,timer=0;
const hz=m=>440*2**((m-69)/12);
export function wake(){if(!ac){try{ac=new(self.AudioContext||self.webkitAudioContext)();}catch(e){return;}master=ac.createGain();master.gain.value=on?.5:0;master.connect(ac.destination);mus=ac.createGain();mus.gain.value=.2;mus.connect(master);timer=ac.currentTime+.2;}if(ac.state==='suspended')ac.resume().catch(()=>{});}
function tone(f,d,{t=0,to,type='triangle',v=.25,out=master}={}){if(!ac)return;const a=t||ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,a);if(to)o.frequency.exponentialRampToValueAtTime(to,a+d);g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.012);g.gain.exponentialRampToValueAtTime(.001,a+d);o.connect(g).connect(out);o.start(a);o.stop(a+d+.05);}
const run=(a,g=.08,o)=>a.forEach((m,i)=>tone(hz(m),.35,{t:ac?ac.currentTime+i*g:0,...o}));
export const sfx={jump:()=>tone(300,.16,{to:620,v:.13}),coin:()=>run([88,93],.06,{v:.12}),right:()=>run([72,76,79,84]),wrong:()=>tone(240,.4,{to:110,type:'square',v:.08}),fall:()=>tone(520,.5,{to:120,v:.13}),tag:n=>tone(hz(67+[0,2,4,5,7,9,11,12,14,16,17,19][n%12]),.4,{v:.22}),
  pad:()=>tone(220,.4,{to:900,v:.2}),check:()=>run([76,83],.1,{v:.18}),win:()=>run([67,72,76,79,84,79,84,88],.13,{v:.24}),take:()=>tone(500,.12,{to:800,v:.14}),click:()=>tone(660,.07,{v:.1}),zap:()=>tone(900,.3,{to:90,type:'sawtooth',v:.09})};
const CH=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],ML=[76,0,79,0,81,79,76,0,74,0,76,0,72,0,0,0,76,0,79,0,84,81,79,0,74,76,79,0,74,0,0,0];
export function music(){if(!ac||ac.state!=='running'||!on)return;if(timer<ac.currentTime-1)timer=ac.currentTime+.1;while(timer<ac.currentTime+.35){const i=step%64,c=CH[(i>>3)%4];tone(hz(c[[0,2,1,3][i%4]]),.32,{t:timer,v:.32,out:mus});if(i%8===0)tone(hz(c[0]-12),1.3,{t:timer,v:.55,type:'sine',out:mus});const m=ML[i%32];if(m&&step%128<64)tone(hz(m),.45,{t:timer,v:.4,type:'sine',out:mus});timer+=.235;step++;}}
export function setSound(v){on=v;if(master)master.gain.value=v?.5:0;if(!v)hush();}
let voice=null;const find=()=>{try{const v=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang));voice=v.find(x=>/natural|premium|enhanced/i.test(x.name))||v[0]||null;}catch(e){}};
if('speechSynthesis'in self){find();try{speechSynthesis.addEventListener('voiceschanged',find);}catch(e){}}
export const hasVoice=()=>!!voice;
export function hush(){try{speechSynthesis.cancel();}catch(e){}}
export function speak(s){if(!on||!voice)return;try{hush();const u=new SpeechSynthesisUtterance(s);u.voice=voice;u.lang=voice.lang;u.rate=.88;speechSynthesis.speak(u);}catch(e){}}
