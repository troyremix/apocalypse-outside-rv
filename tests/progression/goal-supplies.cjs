// Select one target, collect each delivery and build through the normal offline journal.
// All old saves are synthetic. No browser installation data is imported.
'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/goal-supplies'));
fs.mkdirSync(out,{recursive:true});
const slot='weather.rover07.snowlight.v3';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,hasTouch:true,viewport:{width:1600,height:900}}),errors=[];
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(120000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,420))});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 await p.addInitScript(slot=>{
  const set=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   if(window.noSpace&&k===slot)throw new DOMException('Full','QuotaExceededError');
   return set.call(this,k,v)
  }
 },slot);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
 const quota=f=>p.evaluate(v=>window.noSpace=v,f),read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot);
 const book=p.locator('#book[open]'),goal=book.locator('.rigGoal'),supply=goal.locator('.goalSupply');
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const snap=async name=>{await wait(300);await p.screenshot({path:path.join(out,name+'.jpg'),quality:95})};
 const ready=async()=>{
  await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1000);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const compact=async el=>(await el.innerText()).replace(/\s+/g,'');
 const places=['松岭隘口','北港码头','枞林水电站'],bonus=['cloth','steel','wire'];
 const button=(verb,arg)=>goal.locator('button[data-do="'+verb+'"][data-ref="'+arg+'"]');
 const next=()=>supply.locator('[data-do=gather],[data-do=power]');
 async function load(base,site,overrides={},bench=false){
  const old=structuredClone(base);
  Object.assign(old,{site,visit:1<<site,quiet:true,pierTaken:true,gear:bench?['bench']:[]});
  Object.assign(old.bag,overrides);
  if(!await book.count())await key('b');
  await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'stationary.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(old))});
  await act('replace','read');await book.waitFor({state:'hidden'});
  await p.locator('#matte:not(.black)').waitFor({state:'attached'});await wait(800);
  await key('2');await act('rigGoal','craftbay');await goal.waitFor();
  const s=await read();assert.equal(s.rigGoal,'craftbay');assert.equal(s.site,site);assert.deepEqual(s.bag,old.bag);
  assert.deepEqual(s.gear,old.gear);assert.equal(s.legs,0);assert.equal(s.turn,0);
  assert.match(await compact(goal.locator('.goalParts')),/金属9.*元件5.*织物4.*156路票/);
  if(bench){
   assert.equal(await goal.locator('.goalKit').count(),0);assert.equal(await button('build','bench').count(),0)
  }else assert.match(await compact(goal.locator('.goalKit')),/折叠工作台.*金属12.*元件6.*织物4.*200路票/);
  assert((await compact(supply)).includes(places[site]));
  return s
 }
 async function check(s,bag,changes={}){
  const state=await read(),expected={...s,...changes,bag};
  for(const k of ['bag','gear','rig','rigGoal','craftSide','turn','day','hour','hunger','spirit','site','detour','visit','legs','haul','event','battery','dish'])
   assert.deepEqual(state[k],expected[k],k);
  assert.equal(state.log.length,s.log.length+1,'one entry per action');return state
 }
 async function refused(control,before){
  await quota(true);await control.click();
  await book.locator('.bookfoot.err').filter({hasText:'未能保存'}).waitFor();
  assert.deepEqual(await read(),before,'rejected order changed the slot');await quota(false)
 }
 async function layout(width,height,name){
  await p.setViewportSize({width,height});await wait(340);await next().scrollIntoViewIfNeeded();
  for(const el of [book.locator('.jScroll'),goal,supply])assert(await el.evaluate(e=>e.scrollWidth<=e.clientWidth+1),'overflow at '+width);
  const b=await next().boundingBox();
  assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,'clipped action at '+width);
  await snap(name)
 }
 // Independent route arithmetic. A warehouse yields 3/1/2 and an electronics
 // store yields 1/3/0, plus one local item and the well-fed ticket bonus.
 async function collect(before,jobs,cranks,total){
  let s=before;
  const quote=await compact(supply);
  assert(quote.includes('预计'+2*(jobs.length+cranks)+'小时'),quote);
  assert(quote.includes('回收耗电'+8*jobs.length),quote);
  assert(quote.includes('商队买齐'+total+'路票'),quote);
  if(cranks)assert(quote.includes('手摇发电×'+cranks),quote);
  const route=[...jobs];
  for(let i=0;i<jobs.length+cranks;i++){
   const bag={...s.bag},power=bag.energy<8;
   assert.equal(await next().count(),1);
   assert.equal(await next().getAttribute('data-do'),power?'power':'gather');
   if(power)bag.energy+=36;
   else{
    const job=route.shift();assert.equal(await next().getAttribute('data-ref'),String(job));
    bag.steel+=job?1:3;bag.wire+=job?3:1;bag.cloth+=job?0:2;bag[bonus[s.site]]++;
    bag.cash+=(job?5:0)+(s.hunger>=32&&s.spirit>=28?5:0);bag.energy-=8
   }
   await next().click();
   s=await check(s,bag,{hour:s.hour+2,turn:s.turn+1,haul:s.haul+Number(!power),hunger:s.hunger-5,spirit:s.spirit-(power?5:7)})
  }
  assert.deepEqual(route,[]);assert.equal(await supply.count(),0);assert.equal(await goal.locator('.goalShort').count(),0);
  assert.match(await compact(goal.locator('.goalReady')),/备齐/);return s
 }
 async function finish(s){
  for(const [id,mask,steel,wire] of [['skyloft',128,5,3],['craftbay',8320,4,2]]){
   await button('rig','craft:'+id).click();
   s=await check(s,{...s.bag,steel:s.bag.steel-steel,wire:s.bag.wire-wire,cloth:s.bag.cloth-2},{rig:{...s.rig,owned:mask,equipped:mask}})
  }
  if(!s.gear.includes('bench')){
   await button('build','bench').click();
   s=await check(s,{...s.bag,steel:s.bag.steel-3,wire:s.bag.wire-1},{gear:['bench']})
  }
  assert.equal(await button('build','bench').count(),0);assert.equal(await goal.locator('.goalKit,.goalParts,.goalSupply').count(),0);
  await button('craftBayGo','').waitFor();console.log('PASS',places[s.site],s.hour+'h',s.haul+' runs',s.bag);return s
 }
 try{
  await p.goto(pathToFileURL(game).href);await ready();await key('b');await book.waitFor();
  const base=await read();assert.equal(base.rig.owned,0);
  const ridge=await load(base,0);assert.match(await compact(goal.locator('.goalShort')),/金属5.*元件1/);
  await layout(1600,900,'forecast');await layout(320,740,'portrait');await layout(844,390,'landscape');
  await p.setViewportSize({width:1600,height:900});await wait(300);
  await refused(button('stock','steel'),ridge);await refused(next(),ridge);await snap('rollback');
  const first=await collect(ridge,[0,0],0,56);await finish(first);
  const harbor=await load(base,1,{steel:0,wire:0,cloth:0,energy:0,cash:0});
  assert.match(await compact(goal.locator('.goalShort')),/金属12.*元件6.*织物4/);
  await snap('empty');await refused(next(),harbor);await finish(await collect(harbor,[0,0,0,1],1,140));
  const dam=await load(base,2,{energy:8});const done=await finish(await collect(dam,[0,0],1,56));
  await button('craftBayGo','').click();await p.locator('#craftLayout').waitFor();await snap('installed');
  await p.reload();await ready();assert.deepEqual(await read(),done,'cold reload');
  const existing=await load(base,0,{},true);assert.match(await compact(goal.locator('.goalShort')),/金属2/);
  await snap('existing');await finish(await collect(existing,[0],0,17));
  assert.deepEqual(errors,[]);console.log('PASS no duplicate bench, no relocation, power and salvage retries, mobile widths and offline console')
 }catch(e){console.error(errors);await snap('failure').catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
