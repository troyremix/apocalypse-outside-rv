// Real-time Whitebird drive. A temporary offline context, a synthetic unlocked
// journey and the normal import dialog keep all user profiles out of scope.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/whitebird-visit'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1600,height:900}}),errors=[],writes=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.on('console',m=>{
  const line=m.text();
  if(m.type()==='error')errors.push(line.slice(0,420));
  if(line.startsWith('journey-write '))writes.push(line.slice(14))
 });
 // Observe successful writes, including pagehide. Only reject the explicit
 // arrival failure case. Restore capacity before reloading the journey.
 await p.addInitScript(slot=>{
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(k===slot&&window.failArrival){
    window.rejectedArrival=true;
    throw new DOMException('Full','QuotaExceededError')
   }
   const result=write.call(this,k,v);
   if(k===slot)console.debug('journey-write '+JSON.parse(v).whitebird);
   return result
  }
 },slot);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),panel=p.locator('#runPanel'),phase=p.locator('#runPhase');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(240);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 async function load(state){
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'three-relays.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(state))});
  await act('replace','read');await book.waitFor({state:'hidden'});
  await p.locator('#matte:not(.black)').waitFor({state:'attached'});await wait(850);
  const before=await read();
  for(const k of ['day','hour','site','turn','legs','bag','linked','whitebird','expanded','deck','crop','craftSide','rig'])
   assert.deepEqual(before[k],state[k],k);
  return before
 }
 async function start(){
  await panel.waitFor({timeout:45000});assert.match(await p.innerText('#runName'),/白鸟湾/);
  await phase.filter({hasText:'雪线公路'}).waitFor({timeout:45000})
 }
 async function depart(){
  await key('2');await act('craftBayGo');
  await p.locator('#craftLayout').waitFor();await wait(500);
  await key('b');await act('tab','map');await act('whitebirdGo');await start();
  assert(await p.isHidden('#craftLayout'))
 }
 async function arrival(){
  await panel.waitFor({state:'hidden',timeout:90000});
  await book.locator('[data-do="whitebirdCard"]').waitFor();
  assert.match(await book.innerText(),/白鸟湾/);
  await book.locator('img.spreadPhoto').waitFor();await wait(500)
 }
 async function settled(before,mark){
  const next=await read();assert.equal(next.whitebird,true);assert.match(next.log[0],/第一次.*白鸟湾/);
  assert.deepEqual(next.log.slice(1),before.log);
  assert.deepEqual(next,{...before,whitebird:true,log:next.log});
  assert.deepEqual(writes.slice(mark),['true'],'one arrival, one successful save');
  return next
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('q');await book.waitFor();
  const initial=await read(),guest=writes.length;
  assert.equal(initial.linked,0);assert(!initial.whitebird);
  await act('whitebirdVisit');await start();await snap('visitor');await p.click('#runSkip');await arrival();
  await snap('visitor-card');await key('Escape');await book.waitFor({state:'hidden'});await key('y');
  await p.locator('#toast.live').filter({hasText:'回到了自己的房车'}).waitFor();await wait(500);
  assert.deepEqual(await read(),initial);assert.deepEqual(writes.slice(guest),[],'guest trip wrote the original slot');
  console.log('PASS independent visit, postcard and return with zero saves');

  const fixture=structuredClone(initial);
  Object.assign(fixture,{linked:7,visit:7,gear:['bench','relay'],deck:true,expanded:true,crop:2,craftSide:1,pierTaken:true});
  Object.assign(fixture.rig,{owned:8320,equipped:8320});fixture.bag.fuel=0;
  const before=await load(fixture),mark=writes.length;
  await depart();await snap('before-reload');assert.deepEqual(await read(),before);
  await p.reload();await ready();assert(await panel.isHidden());assert.deepEqual(await read(),before);
  assert.deepEqual(writes.slice(mark),[],'a partial drive was saved');
  console.log('PASS mid-drive reload preserves both rooms, clock, fuel and undiscovered destination');

  const failed=writes.length;
  await depart();await p.evaluate(()=>{window.failArrival=true});await p.click('#runSkip');await arrival();
  assert(await p.evaluate(()=>window.rejectedArrival),'expected a rejected storage write');
  await book.locator('.bookfoot.err').filter({hasText:'到访未能保存'}).waitFor({timeout:5500});
  await snap('rejected');assert.deepEqual(await read(),before);
  await p.evaluate(()=>{window.failArrival=false});
  await p.reload();await ready();assert.deepEqual(await read(),before);
  assert.deepEqual(writes.slice(failed),[],'pagehide leaked a rejected arrival');
  console.log('PASS arrival quota failure, visible warning and cold reload without a visit');

  const early=writes.length;
  await depart();assert.deepEqual(await read(),before);await key('Escape');await arrival();
  await settled(before,early);await snap('skipped');
  console.log('PASS keyboard skip commits one visit and no travel cost');

  const again=await load(fixture),natural=writes.length;
  await depart();
  await phase.filter({hasText:'山腹隧道'}).waitFor({timeout:50000});await snap('tunnel');
  assert.deepEqual(await read(),again);
  await phase.filter({hasText:'停靠观海'}).waitFor({timeout:50000});await snap('coast');
  assert.deepEqual(await read(),again);assert.deepEqual(writes.slice(natural),[]);
  await arrival();await snap('arrived');const done=await settled(again,natural);
  await p.reload();await ready();assert.deepEqual(await read(),done);
  await key('2');await act('craftBayGo');await p.locator('#craftLayout').waitFor();await snap('parked');
  assert.deepEqual(await read(),done);assert.deepEqual(errors,[]);
  console.log('PASS full journey, coast before commit, first arrival, reload and workshop re-entry')
 }catch(e){console.error(errors,writes);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
