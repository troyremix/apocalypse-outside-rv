const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},hasTouch:true,offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 await p.goto(uri);await enterGame(p);await ready();await wait(1330);await key('l');
 const o=await st(),study=s=>click('button[data-study="'+s+'"]');
 assert(o,'正式旅程必须有独立存档');
 const buildBench=async()=>{await key('b');await tab('shop');await act('build','bench');await key('Escape');await wait(310)};
 await click('#guide');await click('#testMenu');await snap('Opt');await study('start');await wait(480);await key('c');await wait(780);await key('c');await wait(830);
 const record=async()=>{
  const [file]=await Promise.all([p.waitForEvent('download'),study('export')]);
  return JSON.parse(require('fs').readFileSync(await file.path(),'utf8'))
 };
 await buildBench();
 // P moves the camera into the desk. T looks out and returns automatically.
 await key('p');await click('#startGame');await wait(920);await key('t');
 await p.waitForSelector('#pc.deskSky');await p.waitForSelector('#pc.deskSky',{state:'detached'});
 await key('p');await key('F8');const lookedUp=await record();
 assert(lookedUp.sit&&lookedUp.build);assert.equal(lookedUp.returnToWindow,null);assert.equal(lookedUp.deskLook,null);
 // A manual look after the drink counts separately. A later shortcut cannot replace it.
 await key('F8');await key('p');await p.waitForSelector('#pc.deskScene');
 await key('Space');await p.waitForSelector('#pc.deskSky');await key('Space');await key('q');
 await p.waitForSelector('#pc.byGlass');await key('p');await key('F8');
 const peeked=await record();
 assert.equal(peeked.deskLook?.source,'manual-board');assert.equal(peeked.deskLook.action,'space');
 assert(peeked.deskLook.at>=peeked.build.at);assert.equal(peeked.returnToWindow,null);
 await key('F8');await key('c');await wait(760);await key('c');await wait(720);
 await key('F9');await key('F8');await wait(400);await p.locator('[data-question="view"]').fill('回归测试');await snap('Results');
 const report=await record();console.log(report);assert.equal(report.edition,'07.58.0');assert(report.build&&report.sit&&report.stuck&&report.returnToWindow);
 assert.equal(report.returnToWindow.source,'manual-seat');assert.equal(report.returnToWindow.where,'desk');
 assert.deepEqual(report.deskLook,peeked.deskLook);
 assert.equal(report.answers.view,'回归测试');assert.deepEqual(await st(),o);await study('end');await study('confirm');await wait(620);assert.deepEqual(await st(),o);
 // Fresh isolated sessions, no manually selected seat. All exports stay in the test context.
 for(const action of ['q','button','tap','drag']){
  await click('#guide');await click('#testMenu');await study('start');await buildBench();
  await key('p');await click('#startGame');await wait(1120);
  if(action==='q')await key('q');
  if(action==='button')await click('#deskLook');
  if(action==='tap')await p.touchscreen.tap(1000,180);
  if(action==='drag'){
   await p.mouse.move(1000,180);await p.mouse.down();await p.mouse.move(1060,185,{steps:4});await p.mouse.up()
  }
  await p.waitForSelector('#pc.deskSky',{timeout:5000});await key('p');await key('F8');
  const event=await record();
  assert.equal(event.deskLook?.source,'manual-board');assert.equal(event.deskLook.action,action);
  assert(event.deskLook.at>=event.build.at);assert.equal(event.sit,null);assert.equal(event.returnToWindow,null);
  await study('end');await study('confirm');assert.deepEqual(await st(),o);
  console.log('manual-board',action,'isolated')
 }
 await p.reload();await enterGame(p);await ready();await wait(720);assert.deepEqual(await st(),o);await snap('Resumed')
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
