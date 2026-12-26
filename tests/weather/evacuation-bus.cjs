// node tests/weather/evacuation-bus.cjs "offline-game.html" "../coach-proof"
// Fresh offline session. Only read the save, exercise all controls through the game.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||'coach-proof'),file=x=>path.join(out,x);
fs.mkdirSync(out,{recursive:true});
const digest=()=>createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={sha:digest(),pass:false,frames:[],checks:[],errors:[],network:[]};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}});
 p.on('pageerror',e=>report.errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())});
 p.setDefaultTimeout(14000);p.setDefaultNavigationTimeout(75000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]');
 const button=(a,x='')=>book.locator('button[data-do="'+a+'"][data-ref="'+x+'"]');
 const open=async k=>{await key(k);await book.waitFor()};
 const act=async(a,x)=>{await button(a,x).first().click();await wait(670)};
 const seat=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(730);await key('c');await wait(680);
  if(await p.locator('#sound').getAttribute('aria-pressed')!=='true')await key('m');
  await p.locator('#sound[aria-pressed="true"]').waitFor({state:'attached'})
 };
 const shot=async(name,ms)=>{
  await wait(ms);assert.equal(await book.count(),0);
  await p.screenshot({path:file(name+'.jpg'),quality:95});report.frames.push(name);console.log(name)
 };
 const same=async(expected,label)=>{assert.deepEqual(await state(),expected,label);report.checks.push(label)};
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await seat();await open('x');await act('warn','virus');
  await shot('01-fog',2600);const active=await state();
  const listen=p.locator('#coachSet[open]'),answer=p.locator('#coachAnswer'),dial=p.locator('#coachBand');
  await p.mouse.click(706,249);await listen.waitFor();
  await shot('02-receiving',250);assert(await answer.isDisabled());
  await dial.focus();await key('Home');for(let i=0;i<36;i++)await key('ArrowRight');
  assert.equal(await dial.inputValue(),'916');assert(await answer.isEnabled());
  await shot('03-signal',130);await answer.click();await listen.waitFor({state:'hidden'});
  await shot('04-answer',1870);await shot('05-lit',4600);
  const inProgress={...active,event:{kind:'virus',answered:true}};
  await same(inProgress,'Reply changes only the event');
  await p.reload();await enterGame(p);await seat();await open('x');await act('coachRadio');await listen.waitFor();
  assert.match(await p.locator('#coachWords').innerText(),/车门/);
  await answer.click();await same(inProgress,'Saved reply plays back without cost');
  await open('x');await act('respond','wait');const settled=await state();
  assert.equal(settled.event,null);assert.equal(settled.rescues,1);
  await open('x');await act('warn','virus');await key('m');
  await p.setViewportSize({width:390,height:844});
  await open('x');await act('coachRadio');await listen.waitFor();
  await p.locator('#coachSeek').click();assert(await answer.isEnabled());
  assert(await listen.evaluate(e=>e.scrollWidth<=e.clientWidth&&e.getBoundingClientRect().bottom<=innerHeight));
  await shot('06-portrait',120);await key('Escape');await listen.waitFor({state:'hidden'});
  await open('x');await act('coachRadio');await answer.click();await wait(360);
  assert.equal((await state()).event.answered,true);
  await open('x');await act('respond','wait');await same(settled,'Replay leaves the journey untouched');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  assert.equal(digest(),report.sha);report.pass=true;console.log('PASS',report.sha)
 }catch(e){
  report.failure=e.stack;await p.screenshot({path:file('failure.jpg')}).catch(()=>{});throw e
 }finally{
  fs.writeFileSync(file('coach.json'),JSON.stringify(report,null,2));await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
