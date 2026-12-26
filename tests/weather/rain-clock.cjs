const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.setViewportSize({width:1280,height:800});await p.goto(uri);await enterGame(p);await ready();await wait(2180);await key('q');await act('firstRain');await wait(900);
 let prev=await st(),phase=[],start=Date.now();const original=prev.bag;assert.equal(prev.weatherWatch,true);
 for(let i=1;i<=37;i++){
  await wait(Math.max(50,i*5000-(Date.now()-start)));
  const w=(await read('#weather')).trim().split('　')[0];
  if(w!==phase.at(-1)){phase.push(w);console.log((Date.now()-start)/1000,w)}
  const o=await st();assert(!o.event);assert.deepEqual(o.bag,original);assert.equal(prev.hull,o.hull)
 }
 assert.equal((await st()).weatherWatch,false);assert.equal(phase.length,6);await key('q');await act('rainstep',2);await wait(675);await key('Escape');await wait(1110);
 const h=await st();assert(h.skyHold);await wait(3200);await key('l');assert.equal((await st()).shower,h.shower);
 await key('q');await act('rainstep','hold');await key('Escape');await wait(3400);await key('l');const go=await st();assert(!go.skyHold&&!go.weatherWatch);assert(go.shower>h.shower);
 console.log('complete front and resume',phase,h.shower,go.shower)
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
