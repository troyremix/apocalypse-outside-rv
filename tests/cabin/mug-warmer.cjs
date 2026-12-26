// node tests/cabin/mug-warmer.cjs "offline-game.html" "../warmer-proof"
// Fresh offline session. Only read the save, exercise all controls through the game.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path'),{pathToFileURL}=require('node:url'),{createHash}=require('node:crypto');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||'warmer-proof'),file=x=>path.join(out,x);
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
 const act=async(a,x)=>{await button(a,x).first().click();await wait(720)};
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
 const noBuild=async()=>assert.equal(await button('warmBuild').count(),0);
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await seat();await open('x');
  const initial=await state();assert.equal(initial.event,null);assert.equal(initial.turn,0);
  assert(!initial.gear.includes('bench'));assert.equal(initial.cupHeat,undefined);
  await act('warn','ice');await shot('01-frost',5000);
  const active=await state();assert.equal(active.event.kind,'ice');assert.deepEqual(active.bag,initial.bag);
  await open('x');assert.equal(await button('warmToggle').count(),0);
  await act('warmBuild');await shot('02-warming',4400);
  const built=await state(),expected=structuredClone(active);
  expected.bag.steel--;expected.bag.wire--;expected.cupHeat=2;
  assert.match(built.log[0],/暖杯座/);expected.log.unshift(built.log[0]);
  await same(expected,'First install uses exactly one metal and one component, no workbench or turn');
  await open('x');await noBuild();await act('warmToggle');await shot('03-cooling',3700);
  await same({...built,cupHeat:1},'Switch off from the ice warning at no cost');
  // A hazard may have framed an outdoor landmark. Sit back down for the
  // default desk projection of the brass dial at (0.326, 0.797, -1.174).
  await key('c');await wait(690);await key('c');await wait(690);
  await p.mouse.click(1077,636);await wait(400);
  await same(built,'Switch back on at the physical dial without drinking');
  await key('t');await shot('04-sip',950);await wait(1850);
  const sip=await state();assert.equal(sip.sips,1);assert.equal(sip.cupHeat,2);
  assert.deepEqual(sip.bag,built.bag);assert.equal(sip.turn,initial.turn);
  await p.reload();await enterGame(p);await seat();await same(sip,'One sip, active warning and warm setting survive reload');
  await shot('05-restored',3900);
  await p.mouse.click(664,212);await wait(490);
  const called=structuredClone(sip);called.event.called=true;
  await same(called,'Click the fan through the glass for a free radio call');
  await shot('05a-reply',5700);
  await p.reload();await enterGame(p);await seat();await same(called,'Restored radio call without a second charge');
  await open('x');assert.equal(await button('heatCall').count(),0);await key('Escape');
  await open('x');await noBuild();await act('respond','wait');
  const settled=await state();assert.equal(settled.event,null);assert.equal(settled.turn,1);
  assert.equal(settled.places[0].trace,'ice');assert.equal(settled.cupHeat,2);
  if(await book.count())await key('Escape');
  await open('b');await act('tab','home');await noBuild();await act('warmToggle');
  await same({...settled,cupHeat:1},'Free living-room switch after the ice warning');
  await p.reload();await enterGame(p);await seat();await same({...settled,cupHeat:1},'Off state survives a second reload');
  await open('b');await act('tab','home');await noBuild();await act('warmToggle');
  await same(settled,'Reheating from the living-room panel does not charge for installation again');
  await shot('06-settled',2800);
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[]);
  assert.equal(digest(),report.sha);report.pass=true;console.log('PASS',report.sha)
 }catch(e){
  report.failure=e.stack;await p.screenshot({path:file('failure.jpg')}).catch(()=>{});throw e
 }finally{
  fs.writeFileSync(file('warmer.json'),JSON.stringify(report,null,2));await b.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
