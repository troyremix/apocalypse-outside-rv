// node tests/travel/paired-bays.cjs "game.html" "fresh-evidence-directory"
// Play the offline build using its own controls and a disposable Chrome profile.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {createHash}=require('node:crypto');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/paired-bays'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3',both=8320,loft=128;
const fields=['site','detour','day','hour','turn','legs','bag','gear','deck','expanded','crop',
 'craftSide','rig','travel','express','warmSeat','rocker','bayCabinet','teaTray','reserve'];
function check(actual,base,changes={}){
 const expected={...base,...changes};
 for(const k of fields)assert.deepEqual(actual[k],expected[k],k);
 return actual
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const context=await browser.newContext({offline:true,viewport:{width:1600,height:900}});
 const p=await context.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&/shader|context lost|INVALID_/i.test(m.text()))errors.push(m.text().slice(0,500))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultNavigationTimeout(120000);p.setDefaultTimeout(20000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),layout=p.locator('#craftLayout'),stairs=p.locator('#loftBtn');
 const bench=p.locator('#use').filter({hasText:'工作台'});
 const button=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x)=>button(a,x).click();
 const capture=name=>p.screenshot({path:path.join(out,name+'.jpg'),quality:93});
 const map=async()=>{await key('b');await book.waitFor();await act('tab','map')};
 const close=async()=>{await key('Escape');await book.waitFor({state:'hidden'});await wait(350)};
 async function ready(){
  await p.locator('#load.done').waitFor({state:'attached',timeout:99000});await wait(1100);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 }
 async function enter(){
  await key('2');await book.waitFor();await act('craftBayGo');
  await layout.waitFor();await bench.waitFor();
  assert.equal(await stairs.getAttribute('aria-pressed'),'true');
  await key('z');await p.locator('#craftEdit[open]').waitFor();
  assert.match((await p.locator('#craftOrder').innerText()).replace(/\s/g,''),/左材料柜.*右工作台/);
  await p.locator('#craftCancel').click();await wait(400)
 }
 async function reject(base,paired){
  await p.evaluate(()=>{window.blockWrites=true;window.failures=0});
  if(paired){
   await map();await act('parkBoth','fold');
   await book.locator('.bookfoot.err').waitFor();await button('parkBoth','fold').waitFor()
  }else{
   await key('u');await p.locator('#toast.live').filter({hasText:/保存|失败|保留/}).waitFor()
  }
  assert(await p.evaluate(()=>window.failures>0),'quota guard was never reached');
  await capture(paired?'fold-rejected':'greenhouse-rejected');
  assert.deepEqual(await read(),base,'storage changed on rejected write');
  if(!paired){await key('b');await book.waitFor()}
  // Export uses the live game state. A stale successful snapshot in storage
  // alone cannot prove a failed fold put the room and its contents back.
  await act('tab','notes');
  const [download]=await Promise.all([p.waitForEvent('download'),act('export')]);
  const live=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
  assert.deepEqual(live,base,'failed fold changed the live trip');
  await p.evaluate(()=>window.blockWrites=false);
  await close();await layout.waitFor();await bench.waitFor();
  assert.equal(await stairs.getAttribute('aria-pressed'),'true')
 }
 async function travel(base,action,destination,hours,fuel,detour,name){
  if(action==='go')await map();else{await key('o');await book.waitFor()}
  await act(action,destination);
  await p.locator('#crossing:visible').waitFor();
  assert(!await layout.isVisible()&&!await p.isVisible('#runPanel'));
  const total=base.hour+hours;
  const saved=check(await read(),base,{site:1,detour,legs:base.legs+1,turn:base.turn+1,
   day:base.day+Math.floor(total/24),hour:total%24,bag:{...base.bag,fuel:base.bag.fuel-fuel},
   crop:Math.min(4,base.crop+Number(base.expanded))});
  await p.locator('#crossing[hidden]').waitFor({state:'attached'});await wait(400);
  // Check the on-screen control before any shortcut can cause a HUD refresh.
  assert(await stairs.isVisible(),'missing loft button on arrival at '+name);
  assert.equal(await stairs.getAttribute('aria-pressed'),'false');
  assert.deepEqual(await read(),saved,'arrival applied a second transaction');
  await capture(name);return saved
 }
 try{
  console.log('file',file,createHash('sha256').update(fs.readFileSync(file)).digest('hex'),browser.version());
  await p.goto(pathToFileURL(file).href);await ready();await key('b');await book.waitFor();
  const q=await read();assert.equal(q.rig.owned,0);assert.equal(q.site,0);
  Object.assign(q.rig,{owned:both,equipped:both});
  Object.assign(q,{craftSide:1,quiet:true,express:true,deck:true,expanded:true,crop:1,gear:['bench'],hour:21});
  q.bag.fuel=5;
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'paired-bays.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(q))});
  await act('replace','read');await book.waitFor({state:'hidden'});
  await p.locator('#matte:not(.black)').waitFor({state:'attached'});await wait(1200);
  const initial=check(await read(),q);
  await p.evaluate(k=>{
   const write=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key===k&&window.blockWrites){window.failures++;throw new DOMException('Full','QuotaExceededError')}
    return write.call(this,key,value)
   }
  },slot);
  await enter();await capture('workshop');await reject(initial,true);
  await map();await act('parkBoth','fold');await button('parkBoth','open').waitFor();
  const folded=check(await read(),initial,{rig:{...initial.rig,equipped:loft},expanded:false});
  await capture('folded');await close();await layout.waitFor({state:'hidden'});
  await map();await act('parkBoth','open');await button('parkBoth','fold').waitFor();
  const opened=check(await read(),folded,{rig:initial.rig,expanded:true});
  await capture('open');await close();await enter();
  console.log('PASS paired fold failure, preserved position, retry, reopen and unchanged resources');
  await reject(opened,false);await key('u');await wait(450);await layout.waitFor();await bench.waitFor();
  const single=check(await read(),opened,{expanded:false});
  console.log('PASS single greenhouse failure, retry from inside the workshop');
  const port=await travel(single,'go',1,4,2,0,'express-port');
  await enter();await capture('after-express');
  const airport=await travel(port,'layby',3,1,1,3,'layby-airport');
  await enter();await capture('after-layby');
  console.log('PASS express and roadside arrival controls, only workshop deployed');
  await key('2');await book.waitFor();await act('rig','toggle:craftbay');await close();
  await layout.waitFor({state:'hidden'});await key('u');await wait(600);
  const greenhouse=check(await read(),airport,{rig:folded.rig,expanded:true});
  const home=await travel(greenhouse,'layby',0,1,0,0,'back-to-port');
  await p.reload();await ready();check(await read(),home);
  await key('2');await book.waitFor();assert(!await button('craftBayGo').count());
  await act('terraceVisit');await book.waitFor({state:'hidden'});await wait(1300);
  await capture('greenhouse-only');check(await read(),home);
  assert.deepEqual(errors,[]);
  console.log('PASS greenhouse only, fuel-free return, reload and no extra inventory or time changes')
 }catch(err){
  await capture('failure').catch(()=>{});console.error(err.stack,errors);process.exitCode=1
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
