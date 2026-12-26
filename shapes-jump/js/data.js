// All words and lesson content. Names and counts follow the textbook, chapter 7.
export const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
// n: name, d: "the ..." after a preposition, g: after "shape of", f: feminine, p: description
export const SOLID={
  sphere:{n:'كُرَةٌ',d:'الكُرَةِ',g:'كُرَةٍ',f:1,p:'بِلا أَوْجُهٍ ولا أَحْرُفٍ ولا رُؤوسٍ',c:0xff5a4e},
  cube:{n:'مُكَعَّبٌ',d:'المُكَعَّبِ',g:'مُكَعَّبٍ',p:'٦ أَوْجُهٍ، ١٢ حَرْفًا، ٨ رُؤوسٍ',c:0x3fbf6b},
  pyramid:{n:'هَرَمٌ',d:'الهَرَمِ',g:'هَرَمٍ',p:'٥ أَوْجُهٍ، ٨ أَحْرُفٍ، ٥ رُؤوسٍ',c:0xffa62b},
  cone:{n:'مَخْروطٌ',d:'المَخْروطِ',g:'مَخْروطٍ',p:'وَجْهٌ واحِدٌ، ٠ حَرْف، رَأْسٌ واحِدٌ',c:0xff7eb6},
  cylinder:{n:'أُسْطُوانَةٌ',d:'الأُسْطُوانَةِ',g:'أُسْطُوانَةٍ',f:1,p:'وَجْهانِ، ٠ حَرْف، ٠ رَأْس',c:0x4c8dff},
  cuboid:{n:'مُتَوازي مُسْتَطيلاتٍ',d:'مُتَوازي المُسْتَطيلاتِ',g:'مُتَوازي مُسْتَطيلاتٍ',p:'٦ أَوْجُهٍ، ١٢ حَرْفًا، ٨ رُؤوسٍ',c:0x9b6bff}};
export const PLANE={
  circle:{n:'دائِرَةٌ',d:'الدّائِرَةِ',f:1,s:0,p:'٠ ضِلْع و٠ رَأْس',c:0xff5a4e},
  triangle:{n:'مُثَلَّثٌ',d:'المُثَلَّثِ',s:3,p:'٣ أَضْلاعٍ و٣ رُؤوسٍ',c:0x3fbf6b},
  square:{n:'مُرَبَّعٌ',d:'المُرَبَّعِ',s:4,p:'٤ أَضْلاعٍ و٤ رُؤوسٍ',c:0x9b6bff},
  rectangle:{n:'مُسْتَطيلٌ',d:'المُسْتَطيلِ',s:4,p:'٤ أَضْلاعٍ و٤ رُؤوسٍ',c:0x4c8dff},
  para:{n:'مُتَوازي أَضْلاعٍ',d:'مُتَوازي الأَضْلاعِ',s:4,p:'٤ أَضْلاعٍ و٤ رُؤوسٍ',c:0xff7eb6},
  hexagon:{n:'شَكْلٌ سُداسِيٌّ',d:'الشَّكْلِ السُّداسِيِّ',s:6,p:'٦ أَضْلاعٍ و٦ رُؤوسٍ',c:0xffc928},
  trapezoid:{n:'شِبْهُ مُنْحَرِفٍ',d:'شِبْهِ المُنْحَرِفِ',s:4,p:'٤ أَضْلاعٍ و٤ رُؤوسٍ',c:0xf0483e}};
export const OBJ={
  gift:['هَدِيَّةٌ','cube'],dice:['مُكَعَّبُ لَعِبٍ','cube'],cereal:['عُلْبَةُ رَقائِقَ','cuboid'],book:['كِتابٌ','cuboid'],
  ball:['كُرَةُ سَلَّةٍ','sphere'],orange:['بُرْتُقالَةٌ','sphere'],can:['عُلْبَةُ عَصيرٍ','cylinder'],drum:['طَبْلٌ','cylinder'],
  hat:['قُبَّعَةُ حَفْلَةٍ','cone'],icecone:['قِمْعُ مُثَلَّجاتٍ','cone'],tent:['خَيْمَةٌ','pyramid'],giza:['هَرَمٌ حَجَرِيٌّ','pyramid']};
const rnd=a=>a[Math.random()*a.length|0],mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
export {rnd,mix};
// ---- question makers. A question: {say, tiles:[{solid|obj|plane|text, ok, why}], pair?, pic?}
const this_=o=>o.f?'هٰذِهِ ':'هٰذا ';
export const solidQ=(k,others)=>({say:`اِقْفِزْ عَلى مِنَصَّةِ ${SOLID[k].d}!`,tiles:[k,...others].map(s=>({solid:s,ok:s===k,why:this_(SOLID[s])+SOLID[s].n+'.'}))});
export const objQ=(o,others)=>{const k=OBJ[o][1];return{say:`أَيُّ شَيْءٍ لَهُ شَكْلُ ${SOLID[k].d}؟`,tiles:[o,...others].map(s=>({obj:s,ok:s===o,why:`${OBJ[s][0]}: عَلى شَكْلِ ${SOLID[OBJ[s][1]].g}.`}))};};
export const propQ=(k,others)=>({say:`أَيُّ مُجَسَّمٍ لَهُ: ${SOLID[k].p}؟`,tiles:[k,...others].map(s=>({solid:s,ok:s===k,why:`${SOLID[s].n}: ${SOLID[s].p}.`}))});
export const planeQ=(k,others,v)=>({say:`اِقْفِزْ عَلى ${PLANE[k].d}!`,tiles:[k,...others].map(s=>({plane:s,v:s===k?v:0,ok:s===k,why:this_(PLANE[s])+PLANE[s].n+'.'}))});
export const sideQ=(k,others,v)=>({say:`أَيُّ شَكْلٍ لَهُ ${PLANE[k].p}؟`,tiles:[k,...others].map(s=>({plane:s,v:s===k?v:0,ok:s===k,why:`${PLANE[s].n}: ${PLANE[s].p}.`}))});
export const cmpQ=(a,b,same,right,w1,w2,hint)=>({pair:[a,b],say:same?`فيمَ يَتَشابَهُ هٰذانِ الشَّكْلانِ؟`:`لِماذا هٰذانِ الشَّكْلانِ مُخْتَلِفانِ؟`,
  tiles:[[right,1],[w1],[w2]].map(([text,ok])=>({text,ok:!!ok,why:hint}))});
export const CMP=[
  cmpQ('triangle','square',0,'عَدَدُ الأَضْلاعِ مُخْتَلِفٌ','لِلْمُثَلَّثِ ٤ أَضْلاعٍ','لَيْسَ لِلْمُرَبَّعِ رُؤوسٌ','لِلْمُثَلَّثِ ٣ أَضْلاعٍ، ولِلْمُرَبَّعِ ٤ أَضْلاعٍ.'),
  cmpQ('cylinder','sphere',1,'لَيْسَ لَهُما رُؤوسٌ','لَهُما ٦ أَوْجُهٍ','لَهُما ٨ رُؤوسٍ','الأُسْطُوانَةُ والكُرَةُ: لا أَحْرُفَ ولا رُؤوسَ.'),
  cmpQ('cube','sphere',0,'لِلْمُكَعَّبِ أَوْجُهٌ ولَيْسَ لِلْكُرَةِ أَوْجُهٌ','لِلْكُرَةِ ٨ رُؤوسٍ','المُكَعَّبُ يَتَدَحْرَجُ والكُرَةُ لا','لِلْمُكَعَّبِ ٦ أَوْجُهٍ، والكُرَةُ بِلا أَوْجُهٍ.'),
  cmpQ('trapezoid','square',1,'لِكُلٍّ مِنْهُما ٤ أَضْلاعٍ','لِكُلٍّ مِنْهُما ٣ رُؤوسٍ','لَيْسَ لَهُما أَضْلاعٌ','نَعُدُّ الأَضْلاعَ: ٤ في شِبْهِ المُنْحَرِفِ، و٤ في المُرَبَّعِ.'),
  cmpQ('cube','cuboid',1,'لِكُلٍّ مِنْهُما ٦ أَوْجُهٍ','لِكُلٍّ مِنْهُما ٥ رُؤوسٍ','لَيْسَ لَهُما أَحْرُفٌ','لِكُلٍّ مِنْهُما ٦ أَوْجُهٍ و١٢ حَرْفًا و٨ رُؤوسٍ.'),
  cmpQ('hexagon','rectangle',0,'لِلسُّداسِيِّ ٦ أَضْلاعٍ ولِلْمُسْتَطيلِ ٤','لِلْمُسْتَطيلِ ٦ أَضْلاعٍ','لِلسُّداسِيِّ ٣ رُؤوسٍ','السُّداسِيُّ: ٦ أَضْلاعٍ. المُسْتَطيلُ: ٤ أَضْلاعٍ.'),
  cmpQ('pyramid','cone',0,'لِلْهَرَمِ ٥ رُؤوسٍ ولِلْمَخْروطِ رَأْسٌ واحِدٌ','لَيْسَ لِلْهَرَمِ أَوْجُهٌ','لِلْمَخْروطِ ٨ أَحْرُفٍ','نَعُدُّ الرُّؤوسَ: ٥ في الهَرَمِ، و١ في المَخْروطِ.'),
  cmpQ('para','trapezoid',1,'لِكُلٍّ مِنْهُما ٤ رُؤوسٍ','لِكُلٍّ مِنْهُما ٦ رُؤوسٍ','لَهُما ٣ أَضْلاعٍ','نَعُدُّ الرُّؤوسَ: ٤ في كُلِّ شَكْلٍ.')];
// the picture to count in: [shape,x,y,size,rotation in degrees,colour] on a 16x9 field, y up
const ray=i=>['triangle',12.6+Math.cos(i*Math.PI/3)*1.95,6.9+Math.sin(i*Math.PI/3)*1.95,.5,i*60-90,'#ffb400'];
export const PICTURE=[['para',7.4,.75,1.5,0,'#a9b4c2'],['circle',12.6,6.9,1.15,0,'#ffd83d'],...[0,1,2,3,4,5].map(ray),
  ['square',4,2.9,2.3,0,'#ff9f6e'],['triangle',4,5.9,2.25,0,'#e2453c'],['rectangle',4,1.95,.75,90,'#7a4a2a'],['square',3,3.7,.55,0,'#bfe8ff'],['square',5,3.7,.55,0,'#bfe8ff'],
  ['rectangle',9.6,2.3,1,90,'#9a6233'],['hexagon',9.6,4.4,1.4,0,'#35b35f'],['trapezoid',13.2,1.5,1.35,180,'#d8432f']];
export const countQ=k=>{const n=PICTURE.filter(p=>p[0]===k).length,o=n<2?[n+1,n+2]:[n-1,n+1];const N={circle:'دائِرَةً',triangle:'مُثَلَّثًا',square:'مُرَبَّعًا',rectangle:'مُسْتَطيلًا',hexagon:'شَكْلًا سُداسِيًّا',trapezoid:'شِبْهَ مُنْحَرِفٍ'};
  return{pic:'count',find:k,say:`كَمْ ${N[k]} في اللَّوْحَةِ؟`,tiles:[n,...o].map(v=>({text:ar(v),big:1,ok:v===n,why:'عُدَّ مَرَّةً أُخْرى، شَكْلًا بَعْدَ شَكْلٍ.'}))};};
export const cutQ=(pic,right,w1,w2,why)=>({pic,say:'المِقَصُّ يَقُصُّ عِنْدَ الخَطِّ المُتَقَطِّعِ. ما الأَشْكالُ النّاتِجَةُ؟',tiles:[[right,1],[w1],[w2]].map(([text,ok])=>({text,ok:!!ok,why}))});
export const CUT=[
  cutQ('c6','٣ مُثَلَّثاتٍ','مُرَبَّعانِ','مُسْتَطيلٌ ومُثَلَّثٌ','اُنْظُرْ إلى كُلِّ قِطْعَةٍ: لَها ٣ أَضْلاعٍ.'),
  cutQ('c7','شِبْها مُنْحَرِفٍ','مُثَلَّثانِ','مُسْتَطيلانِ','كُلُّ نِصْفٍ لَهُ ٤ أَضْلاعٍ، ضِلْعٌ طَويلٌ وضِلْعٌ قَصيرٌ.'),
  cutQ('c8','مُتَوازي أَضْلاعٍ ومُثَلَّثٌ','مُرَبَّعٌ ومُثَلَّثٌ','شَكْلانِ سُداسِيّانِ','قِطْعَةٌ لَها ٤ أَضْلاعٍ مائِلَةٌ، وقِطْعَةٌ لَها ٣ أَضْلاعٍ.'),
  cutQ('c9','مُثَلَّثانِ ومُتَوازي أَضْلاعٍ','دائِرَةٌ ومُثَلَّثٌ','٣ مُرَبَّعاتٍ','نَعُدُّ القِطَعَ: مُثَلَّثٌ في الأَعْلى، ومُثَلَّثٌ ومُتَوازي أَضْلاعٍ في الأَسْفَلِ.')];
const S=['sphere','cube','pyramid','cone','cylinder','cuboid'];
export const WORLDS=[
 {id:'w1',les:'٧-١',name:'المُجَسَّماتُ',sky:[0x3aa7ff,0xc9f0ff],floor:0x57c84d,learn:['لِلْمُجَسَّمِ ثَلاثَةُ أَبْعادٍ.','تَعَرَّفْتَ عَلى الكُرَةِ والمُكَعَّبِ والهَرَمِ والمَخْروطِ والأُسْطُوانَةِ ومُتَوازي المُسْتَطيلاتِ.','الكُرَةُ تَتَدَحْرَجُ لِأَنَّها بِلا أَوْجُهٍ.']},
 {id:'w2',les:'٧-٢',name:'وَصْفُ المُجَسَّماتِ',sky:[0x7d6bff,0xffd9f3],floor:0xf2a93b,learn:['الوَجْهُ سَطْحٌ مُسْتَوٍ.','الحَرْفُ التِقاءُ وَجْهَيْنِ.','الرَّأْسُ نُقْطَةُ التِقاءِ ٣ أَوْجُهٍ أَوْ أَكْثَرَ.','نَعُدُّ الأَوْجُهَ الظّاهِرَةَ وغَيْرَ الظّاهِرَةِ.']},
 {id:'w3',les:'٧-٣',name:'الأَشْكالُ المُسْتَوِيَةُ',sky:[0xff8f5a,0xfff0c4],floor:0x35b8b0,learn:['لِلشَّكْلِ المُسْتَوي بُعْدانِ فَقَطْ.','المُثَلَّثُ يَبْقى مُثَلَّثًا ولَوْ دارَ أَوْ كَبُرَ أَوْ صَغُرَ.']},
 {id:'w4',les:'٧-٥',name:'وَصْفُ الأَشْكالِ المُسْتَوِيَةِ',sky:[0x1c2f6e,0x8a6bd1],floor:0x5a6fe0,learn:['نَصِفُ الشَّكْلَ بِعَدَدِ أَضْلاعِهِ وعَدَدِ رُؤوسِهِ.','عَدَدُ أَضْلاعِ المُثَلَّثِ يُساوي عَدَدَ رُؤوسِهِ، والمُرَبَّعُ كَذٰلِكَ.','الدّائِرَةُ: ٠ ضِلْع و٠ رَأْس.']},
 {id:'w5',les:'٧-٦',name:'مُقارَنَةُ الأَشْكالِ',sky:[0x25b0a0,0xe6ffd9],floor:0xe8d38a,learn:['نُقارِنُ بَيْنَ شَكْلَيْنِ مُسْتَوِيَيْنِ بِالأَضْلاعِ والرُّؤوسِ.','نُقارِنُ بَيْنَ مُجَسَّمَيْنِ بِالأَوْجُهِ والأَحْرُفِ والرُّؤوسِ.']},
 {id:'w6',les:'٧-٧',name:'تَكْوينُ الأَشْكالِ',sky:[0xff6f91,0xffe3c2],floor:0x7bc96f,learn:['مُرَبَّعانِ مَعًا يُكَوِّنانِ مُسْتَطيلًا.','شِبْها مُنْحَرِفٍ يُكَوِّنانِ شَكْلًا سُداسِيًّا.','نُكَوِّنُ أَشْكالًا جَديدَةً بِالتَّرْكيبِ أَوْ بِالقَصِّ.']}];
export const COURSE={
 w1:[['rows',()=>[solidQ('sphere',['cube','cone']),solidQ('cube',['cylinder','pyramid']),solidQ('pyramid',['cone','sphere']),solidQ('cuboid',['cylinder','cone'])]],['steps'],
  ['rows',()=>[objQ('can',['ball','book']),objQ('hat',['drum','gift']),objQ('tent',['icecone','orange']),objQ('cereal',['can','hat'])]],['roll'],
  ['collect',{say:'حَفْلَةٌ! اِجْمَعْ كُلَّ شَيْءٍ عَلى شَكْلِ مَخْروطٍ.',items:[['obj','hat',1],['obj','icecone',1],['obj','hat',1],['obj','icecone',1],['obj','gift'],['obj','ball'],['obj','drum'],['obj','tent']]}],['spin']],
 w2:[['verts'],['faces'],['steps'],['edges'],['rows',()=>[propQ('cube',['sphere','pyramid']),propQ('sphere',['cylinder','cone']),propQ('cone',['cylinder','sphere']),propQ('cylinder',['cone','cuboid']),propQ('pyramid',['cube','cone'])]],['movers'],
  ['rows',()=>[{say:'أَيُّ مُجَسَّمٍ مُخْتَلِفٌ عَنِ الباقي؟',tiles:['cube','cone','sphere','cylinder'].map(s=>({solid:s,ok:s==='cube',why:'المُخْتَلِفُ هُوَ الَّذي لَيْسَ فيهِ سَطْحٌ مُنْحَنٍ.'}))}]]],
 w3:[['rows',()=>[planeQ('circle',['square','hexagon']),planeQ('triangle',['trapezoid','square']),planeQ('rectangle',['triangle','circle']),planeQ('hexagon',['circle','para'])]],['lava'],
  ['rows',()=>[planeQ('para',['triangle','trapezoid']),planeQ('trapezoid',['hexagon','triangle']),planeQ('triangle',['para','rectangle'],1),planeQ('hexagon',['square','trapezoid'],1)]],['movers'],
  ['collect',{say:'اِجْمَعْ كُلَّ شِبْهِ مُنْحَرِفٍ. قَدْ يَكونُ مائِلًا!',items:[['plane','trapezoid',1],['plane','trapezoid',1,100],['plane','trapezoid',1,200],['plane','para'],['plane','hexagon'],['plane','triangle'],['plane','circle']]}],
  ['rows',()=>[countQ('square'),countQ('triangle'),countQ('rectangle'),countQ('hexagon')]]],
 w4:[['dots','triangle'],['dots','trapezoid'],['bounce'],['rows',()=>[sideQ('triangle',['square','circle'],1),sideQ('circle',['hexagon','triangle']),sideQ('rectangle',['triangle','hexagon']),sideQ('hexagon',['para','circle'],1)]],['dots','rectangle'],['spin'],['dots','hexagon'],
  ['rows',()=>[sideQ('para',['circle','triangle']),sideQ('triangle',['hexagon','trapezoid'])]]],
 w5:[['rows',()=>CMP.slice(0,4)],['spin'],['rows',()=>CMP.slice(4)],['lava'],
  ['collect',{say:'اِجْمَعِ الأَشْكالَ الَّتي لَها ٤ رُؤوسٍ.',byV:1,items:[['plane','square',1],['plane','rectangle',1],['plane','trapezoid',1],['plane','para',1],['plane','triangle'],['plane','circle'],['plane','hexagon']]}],['movers']],
 w6:[['build','rect'],['build','hex2'],['steps'],['build','trap3'],['build','tri4'],['roll'],['rows',()=>CUT],['build','hex4'],['build','hexp']]};
// one random question for the endless tower
export function anyQ(){const r=Math.random(),k=rnd(S),others=(k,bad)=>mix(S.filter(s=>s!==k&&!bad.includes(s))).slice(0,2),same=k==='cube'||k==='cuboid'?['cube','cuboid']:[];
  if(r<.2)return solidQ(k,others(k,[]));if(r<.4)return propQ(k,others(k,same));
  if(r<.55){const o=rnd(Object.keys(OBJ)),t=OBJ[o][1],b=['cube','cuboid'].includes(t)?['cube','cuboid']:[t];return objQ(o,mix(Object.keys(OBJ).filter(x=>!b.includes(OBJ[x][1]))).slice(0,2));}
  const p=rnd(Object.keys(PLANE)),four=PLANE[p].s===4;
  if(r<.7)return planeQ(p,mix(Object.keys(PLANE).filter(x=>x!==p&&!(four&&PLANE[x].s===4))).slice(0,2),Math.random()<.5);
  if(r<.85)return sideQ(p,mix(Object.keys(PLANE).filter(x=>PLANE[x].s!==PLANE[p].s)).slice(0,2),Math.random()<.5);
  return rnd([...CMP,...CUT]);}
// things to build: slots in units of one triangle side
const H=Math.sqrt(3)/2,V=[0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]),O=[0,0],up=a=>a.map(([x,y])=>[x,y-H/2]);
export const BUILD={
 rect:{s:3.8,say:'سُدَّ الفَجْوَةَ! كَوِّنْ مُسْتَطيلًا مِنْ مُرَبَّعَيْنِ.',end:'مُرَبَّعانِ يُكَوِّنانِ مُسْتَطيلًا!',slots:[['square',[[-1,-.5],[0,-.5],[0,.5],[-1,.5]]],['square',[[0,-.5],[1,-.5],[1,.5],[0,.5]]]],extra:['triangle','trapezoid']},
 hex2:{s:3.6,say:'كَوِّنْ شَكْلًا سُداسِيًّا مِنْ قِطْعَتَيْنِ مُتَشابِهَتَيْنِ.',end:'شِبْها مُنْحَرِفٍ يُكَوِّنانِ شَكْلًا سُداسِيًّا!',slots:[['trapezoid',[V[3],V[4],V[5],V[0]]],['trapezoid',[V[0],V[1],V[2],V[3]]]],extra:['square','triangle']},
 trap3:{s:4,say:'كَوِّنْ شِبْهَ مُنْحَرِفٍ مِنَ المُثَلَّثاتِ.',end:'٣ مُثَلَّثاتٍ تُكَوِّنُ شِبْهَ مُنْحَرِفٍ!',slots:[['triangle',up([O,V[0],V[1]])],['triangle',up([O,V[1],V[2]])],['triangle',up([O,V[2],V[3]])]],extra:['square','trapezoid']},
 tri4:{s:3.6,say:'كَوِّنْ مُثَلَّثًا كَبيرًا مِنْ مُثَلَّثاتٍ صَغيرَةٍ.',end:'٤ مُثَلَّثاتٍ صَغيرَةٍ تُكَوِّنُ مُثَلَّثًا كَبيرًا!',slots:[['triangle',[[-1,-H],[0,-H],[-.5,0]]],['triangle',[[0,-H],[1,-H],[.5,0]]],['triangle',[[-.5,0],[0,-H],[.5,0]]],['triangle',[[-.5,0],[.5,0],[0,H]]]],extra:['square','para']},
 hex4:{s:3.6,say:'كَوِّنْ شَكْلًا سُداسِيًّا مِنْ شِبْهِ مُنْحَرِفٍ واحِدٍ و٣ مُثَلَّثاتٍ.',end:'شِبْهُ مُنْحَرِفٍ و٣ مُثَلَّثاتٍ تُكَوِّنُ شَكْلًا سُداسِيًّا!',slots:[['trapezoid',[V[3],V[4],V[5],V[0]]],['triangle',[O,V[0],V[1]]],['triangle',[O,V[1],V[2]]],['triangle',[O,V[2],V[3]]]],extra:['square']},
 hexp:{s:3.6,say:'كَوِّنْ شَكْلًا سُداسِيًّا مِنْ مُتَوازِيَيْ أَضْلاعٍ ومُثَلَّثَيْنِ.',end:'مُتَوازِيا أَضْلاعٍ ومُثَلَّثانِ يُكَوِّنانِ شَكْلًا سُداسِيًّا!',slots:[['para',[O,V[3],V[4],V[5]]],['triangle',[O,V[5],V[0]]],['para',[O,V[0],V[1],V[2]]],['triangle',[O,V[2],V[3]]]],extra:['square']}};
// dots to connect, on the book's grid, in order round the shape
export const DOTS={triangle:[[0,1.4],[2,-1],[-2,-1]],trapezoid:[[-1,1.2],[1,1.2],[2,-1.2],[-2,-1.2]],rectangle:[[-1,1.5],[1,1.5],[1,-1.5],[-1,-1.5]],hexagon:[[-1,1.7],[1,1.7],[2,0],[1,-1.7],[-1,-1.7],[-2,0]]};
