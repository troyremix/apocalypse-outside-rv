// node tests/weather/storm-mast.cjs "game.html" "../proof"
// Native game controls in a fresh offline context. Timed frames are for visual
// review. A change in the weather alone cannot prove the pole has moved.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const dir=path.resolve(process.argv[3]||'pole-proof');
fs.mkdirSync(dir,{recursive:true});
const file=x=>path.join(dir,x),sha=()=>createHash('sha256').update(fs.readFileSync(game)).digest('hex');
const report={sha:sha(),pass:false,frames:[],checks:[],errors:[],network:[]};

async function run(){
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 try{
  const p=await browser.newPage({offline:true,viewport:{width:1440,height:810},deviceScaleFactor:1});
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
  p.on('request',r=>{if(/^https?:/i.test(r.url()))report.network.push(r.url())});
  p.setDefaultTimeout(15000);p.setDefaultNavigationTimeout(70000);
  const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
  const same=async(expected,label)=>{
   assert.deepEqual(await state(),expected,label);
   report.checks.push(label)
  };
  const book=p.locator('#book[open]'),warning=p.locator('#warning:not([hidden])');
  const button=(action,ref)=>book.locator('button[data-do="'+action+'"]'+(ref===undefined?'':'[data-ref="'+ref+'"]'));
  const replay=button('poleWatch'),storm=button('warn','storm');
  const relight=button('relight'),viewLights=button('lampView');
  const start=async b=>{
   await b.click();
   const time=performance.now();
   await book.waitFor({state:'hidden'});
   return time
  };
  const seat=async()=>{
   await p.locator('#load.done').waitFor({state:'attached',timeout:60000});
   await wait(730);await key('c');
   await p.locator('#seat').filter({hasText:'起身'}).waitFor({state:'attached'});
   await wait(360);
   if(await p.locator('#sound').getAttribute('aria-pressed')!=='true')await key('m');
   await p.locator('#sound[aria-pressed="true"]').waitFor({state:'attached'})
  };
  const danger=async()=>{
   if(await p.locator('body.silent').count())await key('h');
   if(!await book.count())await key('x');
   await book.waitFor();await button('quiet').waitFor({state:'attached'})
  };
  const shot=async(name,t0,ms)=>{
   await wait(Math.max(1,t0+ms-performance.now()));
   assert.equal(await book.count(),0,'The hazard should not force the handbook open');
   const elapsed=Math.round(performance.now()-t0);
   await p.screenshot({path:file(name+'.jpg'),quality:95});
   report.frames.push({name,elapsed});
   console.log(name,elapsed)
  };
  const checkSequence=async(prefix,time,expected)=>{
   for(const [frame,ms] of [['standing',1550],['break',6150],['hanging',9600]]){
    await shot(prefix+'-'+frame,time,ms);
    assert.equal(await warning.count(),expected.event?1:0,'Replay changed the warning');
    await same(expected,prefix+'-'+frame+' save unchanged')
   }
  };
  await p.goto(pathToFileURL(game).href);await enterGame(p);
  await seat();await danger();await storm.waitFor({state:'attached'});
  assert.equal(await replay.count(),0,'A fresh vehicle has no storm to replay');
  assert.equal(await relight.count(),0,'Lights require a resolved storm');
  const initial=await state();
  assert.equal(initial.site,0);assert.equal(initial.turn,0);assert.equal(initial.event,null);
  const t=await start(storm);
  await warning.waitFor({state:'attached'});
  const active=await state();
  assert.equal(active.event.kind,'storm');assert.equal(active.turn,initial.turn);
  assert.deepEqual(active.bag,initial.bag);assert.equal(active.hull,initial.hull);
  assert.equal(active.seen.storm,1);assert.equal(active.places[0].trace,'');
  await checkSequence('01-warning',t,active);
  await danger();assert.equal(await relight.count(),0);
  await checkSequence('02-restart',await start(replay),active);
  await danger();await button('respond','wait').click();
  await warning.waitFor({state:'detached'});
  const settled=await state(),place=settled.places[0];
  assert.equal(settled.event,null);assert.equal(settled.turn,initial.turn+1);
  assert.equal(settled.rescues,initial.rescues+1);
  assert.equal(settled.aftermath,'storm');assert.equal(place.trace,'storm');
  assert.equal(place.salvage,'storm');assert.deepEqual(place.backlog,[]);
  assert.deepEqual(place.settled,['storm']);
  if(await book.count())await key('Escape');
  await shot('03-settled',performance.now(),1750);
  await p.reload();await enterGame(p);await seat();
  await same(settled,'Reload keeps the storm trace, pending salvage and complete save');
  await shot('04-reloaded',performance.now(),950);
  await danger();await checkSequence('05-memory',await start(replay),settled);
  await wait(2000);await same(settled,'Memory ends without creating a warning, turn or reward');
  // The regular warning replay remains a separate operation. End it before
  // the break to cover early dismissal and any later animation callbacks.
  await danger();await start(storm);await wait(950);
  assert.equal((await state()).event.kind,'storm');
  await danger();await button('respond','wait').click();await warning.waitFor({state:'detached'});
  if(await book.count())await key('Escape');
  await shot('06-early-exit',performance.now(),8350);
  await same(settled,'Early dismissal of an already resolved storm gives no extra reward');
  await danger();
  assert.equal(await viewLights.count(),0);
  const lightTime=await start(relight);
  const paid=structuredClone(settled);
  paid.bag.wire--;paid.bag.energy-=6;paid.places[0].guide=true;
  await shot('07-lighting',lightTime,1040);
  const receipt=(await state()).log[0];
  assert.match(receipt,/引路灯/);
  paid.log.unshift(receipt);
  await same(paid,'Connect once, exactly one part and six energy, no turn');
  await shot('08-three-lights',lightTime,3180);
  await p.reload();await enterGame(p);await seat();
  await same(paid,'Lights survive a second reload');
  await danger();
  assert.equal(await relight.count(),0,'No duplicate purchase after reload');
  await shot('09-revisit',await start(viewLights),1540);
  await same(paid,'Looking at the lights is free');
  await danger();await shot('10-lit-memory',await start(replay),9400);
  await same(paid,'Replaying the mast preserves the three paid lights');
  await danger();await start(button('warn','ice'));await wait(950);await danger();
  assert.equal(await replay.count(),0,'Hide the independent replay during another warning');
  await button('respond','wait').click();await warning.waitFor({state:'detached'});
  await danger();
  const changed=await state();
  assert.equal(changed.places[0].trace,'ice');
  assert.equal(changed.places[0].guide,true,'Later weather must not erase the lights');
  assert.equal(await replay.count(),0,'Hide the replay after a newer trace replaces the pole');
  assert.equal(await relight.count(),0);
  await shot('11-new-trace',await start(viewLights),1590);
  await same(changed,'Guide lights remain viewable without restoring a stale storm trace');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  assert.equal(sha(),report.sha);report.pass=true
 }catch(e){
  report.failure=e.stack;throw e
 }finally{
  fs.writeFileSync(file('pole.json'),JSON.stringify(report,null,2));await browser.close()
 }
}
run().then(()=>console.log('PASS',report.sha)).catch(e=>{console.error(e);process.exitCode=1});
