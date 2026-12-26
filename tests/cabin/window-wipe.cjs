const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
await p.setViewportSize({width:1440,height:900});
 await p.goto(uri);await enterGame(p);await ready();await wait(420);await key('m');await key('q');await act('rainstep','1');
 await act('cloth');await wait(2100);assert(await p.locator('#clothDone').isVisible());
 const before=await st();await snap('Cloud');
 await p.mouse.move(70,560);await p.mouse.down();await p.mouse.move(800,540,{steps:33});await p.mouse.move(72,428,{steps:23});await p.mouse.move(166,293,{steps:8});await p.mouse.up();await snap('Swipe');
 await click('#clothDone');await wait(260);await key('c');await wait(760);await key('c');await wait(660);
 await p.keyboard.down('Shift');await p.mouse.move(900,219);await p.mouse.down();await p.mouse.move(1200,303,{steps:16});await p.mouse.up();await p.keyboard.up('Shift');
 assert.deepEqual(await st(),before);await key('q');await act('cloth');await wait(710);await key('Escape');await wait(235);
 assert((await p.locator('#clothDone').isVisible())===false);await p.setViewportSize({width:390,height:844});await key('q');await act('cloth');await wait(680);await click('#clothDone');assert.deepEqual(await st(),before);console.log('cloth and shift ok')
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
