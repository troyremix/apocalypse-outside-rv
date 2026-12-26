const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.setViewportSize({width:1080,height:675});const fs=require('node:fs'),sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(require('url').fileURLToPath(uri))).digest('hex');
 const minutes=Number(process.argv[4]||30);assert([30,60].includes(minutes));
 const logPath=process.argv[3]||'pcIdle.jsonl',line=d=>fs.appendFileSync(logPath,JSON.stringify({...d,utc:new Date().toISOString()})+'\n');assert(!fs.existsSync(logPath),'use a new log file');
 await p.goto(uri);await enterGame(p);await ready();await wait(1100);await click('#guide');await click('#quality');await key('Escape');await wait(370);
 await key('m');await key('x');await act('warn','storm');await wait(1730);await key('p');await p.waitForSelector('#startGame');await click('#startGame');await wait(1150);await p.locator('#tiles button').nth(11).click();await key('t');await wait(4180);
 const before=await st();assert.equal(before.table.up,12);assert.equal(before.sips,1);assert.equal(before.event.kind,'storm');assert.equal(await p.evaluate(()=>localStorage.getItem('weather.rover07.atmos.v1.quality')),'fast');
 await p.evaluate(()=>{window.statsIdle={count:0,switched:0};document.addEventListener('visibilitychange',()=>statsIdle.switched++);function measure(){statsIdle.count++;requestAnimationFrame(measure)}requestAnimationFrame(measure)});
 const start=Date.now();line({stage:'start',sha,minutes,bag:before.bag,up:before.table.up,sips:before.sips,event:before.event.kind});let count=0;
 for(let n=1;n<=minutes;n++){
  await wait(Math.max(10,n*60000-(Date.now()-start)));
  assert.deepEqual(await st(),before);
  const o=await p.evaluate(()=>({frames:statsIdle.count,switched:statsIdle.switched,hidden:document.hidden,lost:document.querySelector('#stage').getContext('webgl2').isContextLost(),heapMiB:Math.round(performance.memory.usedJSHeapSize/1048576),pc:document.querySelector('#pc').open,up:document.querySelectorAll('#tiles .open').length}));
  line({stage:'sample',n,secs:Math.round((Date.now()-start)/1000),...o,errors:errors.length});assert.equal(errors.length,0);assert(o.frames-count>0);count=o.frames;assert(!o.hidden&&!o.lost&&o.pc&&o.up===1&&o.switched===0);
  if([1,15,30,45,60].includes(n))await snap('idleCard'+n,1)
 }
 await key('Escape');await wait(360);await key('b');await tab('notes');let [f]=await Promise.all([p.waitForEvent('download'),act('export')]);const live=JSON.parse(fs.readFileSync(await f.path(),'utf8'));assert.deepEqual(live,before);fs.writeFileSync(logPath+'.export.json',JSON.stringify(live,null,2));
 await p.reload();await enterGame(p);await ready();await wait(840);assert.deepEqual(await st(),before);await key('p');await click('#startGame');await wait(1010);assert.equal(await p.locator('#tiles .open').count(),1);await snap('idleRestore');line({stage:'pass',elapsed:(Date.now()-start)/1000,sha,errors:errors.length});console.log('passed',sha)
 
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
