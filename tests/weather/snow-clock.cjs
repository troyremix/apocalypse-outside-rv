const {enterGame}=require('../helpers/enter-game.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html')),uri=require('node:url').pathToFileURL(file).href,base=path.resolve(process.argv[3]||'snowday');
const hash=b=>require('crypto').createHash('sha256').update(b).digest('hex'),sha=hash(fs.readFileSync(file));
fs.mkdirSync(base,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({offline:true,viewport:{width:1600,height:900},acceptDownloads:true}),errors=[],online=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,570))});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('err',m.text().slice(0,900))}});p.on('request',r=>{if(/^https?:/i.test(r.url()))online.push(r.url())});
 p.setDefaultTimeout(27000);
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click(),read=s=>p.locator(s).first().innerText(),btn=(a,x='')=>'#book button[data-do="'+a+'"][data-ref="'+x+'"]',act=(a,x)=>click(btn(a,x)),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:60000}),shot=async(n,t=320)=>{await wait(t);await p.screenshot({path:path.join(base,n+'.jpg'),quality:93})};
 try{await p.goto(uri);await enterGame(p);await ready();await wait(1170);
 await p.setViewportSize({width:1440,height:810});await key('m');await key('q');await act('snowstep','start');await wait(1180);
const begin=await st(),clock=Date.now(),rows=[],stages=[];
assert(begin.weatherWatch&&begin.snowTime>0&&!begin.wet&&!begin.skyHold);
const saved=x=>{const {weatherWatch,snowTime,...real}=x;return real};
const line=r=>fs.appendFileSync(path.join(base,'front.jsonl'),JSON.stringify(r)+'\n');
line({sha,begin});
for(let i=0;i<=45;i++){
 await wait(Math.max(20,clock+i*5000-Date.now()));
 const o=await st(),health=await p.evaluate(()=>({title:document.querySelector('#weather span').innerText,hidden:document.hidden,lost:document.querySelector('#stage').getContext('webgl2').isContextLost(),heap:Math.round(performance.memory.usedJSHeapSize/1048576)}));
 const row={i,t:(Date.now()-clock)/1000,...health,watch:o.weatherWatch,checkpoint:o.snowTime};
 assert.deepEqual(saved(o),saved(begin));assert(!health.hidden&&!health.lost);assert.deepEqual(errors,[]);rows.push(row);line(row);
 if(health.title!==stages.at(-1)){
  stages.push(health.title);console.log(row);await shot('phase'+stages.length,100)
 }
 if(i===17||i===19||i===26||i===32)await shot('weather'+i,20);
 if(!o.weatherWatch){assert.equal(o.snowTime,1800);break}
}
const end=await st();assert(!end.weatherWatch&&end.snowTime===1800);
assert.deepEqual(stages.map(k=>k.split('　')[0]),['雪 · 初雪','雪 · 横风','雪 · 白障','雪 · 风隙','雪 · 雪霁']);
await key('q');await act('snowstep','2');await wait(810);await key('Escape');await wait(2510);await key('l');
const hold=await st();assert.equal(hold.snowTime,886);assert(hold.skyHold&&hold.weatherWatch);
await key('q');await act('snowstep','hold');await key('Escape');await wait(3280);await key('l');
const resumed=await st();assert(!resumed.skyHold&&resumed.weatherWatch&&resumed.snowTime>886);
await key('r');await wait(1390);const rain=await st();assert(!rain.skyHold&&!rain.weatherWatch&&rain.snowTime===0&&rain.wet);
await key('r');await wait(360);const regular=await st();assert(!regular.wet&&!regular.snowTime&&!regular.weatherWatch);
const output={sha,stages,begin,end,rows,hold,resumed,rain,regular};line({pass:true});fs.writeFileSync(path.join(base,'front.json'),JSON.stringify(output,null,1));
assert.equal(sha,hash(fs.readFileSync(file)));assert.deepEqual(errors,[]);assert.deepEqual(online,[]);console.log('PASS',sha)
}catch(e){await shot('failure');console.error(e);console.log((await read('body')).slice(-430));process.exitCode=1}finally{await b.close()}
})()