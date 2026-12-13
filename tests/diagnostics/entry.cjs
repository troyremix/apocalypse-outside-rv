const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
await p.goto(uri);await ready();await wait(500);assert.equal(await p.locator('dialog[open]').count(),0);await key('l');const saved=await st();assert(saved);await p.goto('about:blank');
 await p.goto(uri+'#playtest');await ready();await wait(600);assert(await p.locator('#study').isVisible());assert(!await p.locator('#trialBanner').isVisible());const initial=await st();assert.deepEqual(initial,saved);
 await click('button[data-study="close"]');assert.deepEqual(await st(),initial);
 await p.goto('about:blank');await p.goto(uri+'#performance');await ready();await wait(600);assert(await p.locator('#probePanel').isVisible());assert(await p.locator('[data-bench="begin"]').isVisible());await click('[data-bench="return"]');assert.deepEqual(await st(),initial);
 await p.goto('about:blank');await p.goto(uri);await ready();await wait(700);assert.equal(await p.locator('dialog[open]').count(),0);console.log('consent and start require confirmation. normal route unchanged')
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
