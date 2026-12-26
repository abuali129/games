// Serves the whole repository and opens one game. GAME=matter-jump PORT=8201 node bot.js ...
const{chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.join(__dirname,'../..'),GAME=process.env.GAME||'matter-jump',PORT=+process.env.PORT||8123;
const TYPE={'.js':'text/javascript','.html':'text/html','.woff2':'font/woff2','.jpg':'image/jpeg','.png':'image/png'};
exports.start=async(vp={width:1100,height:640},o={})=>{
  const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPE[path.extname(f)]||'text/plain'});r.end(d);});}).listen(PORT);
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:vp,...o}),p=await c.newPage();p.errs=[];
  p.on('pageerror',e=>{p.errs.push(e.message);console.log('ERR',e.stack.slice(0,500));});p.on('response',r=>{if(r.status()>399){p.errs.push(r.url());console.log(r.status(),r.url());}});
  await p.goto(`http://localhost:${PORT}/${GAME}/`);await p.waitForFunction(()=>document.getElementById('play').disabled===false,{timeout:20000});
  p.ids=await p.evaluate(async()=>(await import(new URL('js/data.js',location.href))).WORLDS.map(w=>w.id));return{b,p,srv};};
