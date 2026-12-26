// node tests/progression/rig-goal.cjs [game] [output directory]
// Normal controls in a disposable offline browser. The quota check rejects one write.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
assert(fs.existsSync(game),'Missing offline HTML');
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/rig-goal'));fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({offline:true,viewport:{width:1440,height:810}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(22000);p.setDefaultNavigationTimeout(100000);
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),goal=book.locator('.rigGoal'),plan=book.locator('.dayPlan');
 const btn=(root,a,x='')=>root.locator('button[data-do="'+a+'"][data-ref="'+x+'"]').first();
 const act=(a,x)=>btn(book,a,x).click(),doGoal=(a,x)=>btn(goal,a,x).click();
 const tab=x=>book.locator('.jNav [data-do=tab][data-ref="'+x+'"]').click();
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 const snap=async n=>{await wait(300);await p.screenshot({path:path.join(out,n+'.jpg'),quality:94});console.log('Frame',n)};
 const close=async()=>{await key('Escape');await book.waitFor({state:'hidden'})};
 const today=async()=>{await key('b');await plan.waitFor();assert.equal(await plan.locator('.dayStep').count(),5)};
 const workshop=async()=>{await key('2');await book.locator('[data-do=rigGoal]').first().waitFor()};
 const pos=async(up,sit)=>{await p.locator('#loftBtn[aria-pressed="'+up+'"]').waitFor({state:'attached'});await p.locator('#seat').filter({hasText:sit?'起身':'坐下'}).waitFor({state:'attached'});await wait(500)};
 async function check(before,fields={},delta={}){
  const s=await read(),bag={...before.bag};
  for(const [k,v] of Object.entries(delta))bag[k]+=v;
  assert.deepEqual(s.bag,bag,'Inventory mismatch');
  for(const k of ['rigGoal','day','hour','turn','gear','rig','claimed','haul','dish','cooked','site','legs','jobs','mail'])
   assert.deepEqual(s[k],Object.hasOwn(fields,k)?fields[k]:before[k],k);
  return s
 }
 async function resize(width,height){
  await p.setViewportSize({width,height});await wait(250);
  assert(await book.locator('.jScroll').evaluate(x=>x.scrollWidth<=x.clientWidth+1),'horizontal overflow '+width);
  assert(await goal.evaluate(x=>x.scrollWidth<=x.clientWidth+1),'goal overflow '+width)
 }
 const room=1024,seat=2048,both=room|seat;
 const craft=(s,owned,equipped=owned)=>({...s.rig,owned,equipped});
 try{
  await p.goto(pathToFileURL(game).href);await enterGame(p);await ready();await today();
  const fresh=await read();assert.equal(fresh.rig.owned,0);assert.equal(fresh.rigGoal,'');
  assert.equal(await goal.count(),0);const ordinary=await plan.locator('.dayCover h3').innerText();
  if(!fresh.quiet){await tab('danger');await act('quiet')}
  await close();await workshop();
  const ids=await book.locator('[data-do=rigGoal]').evaluateAll(els=>els.map(e=>e.dataset.ref).sort());
  assert.deepEqual(ids,'searchlight visor rack bullbar fairy ivy dashglow skyloft rearveranda bedskylight winterroom winterseat snowbay craftbay'.split(' ').sort());
  await snap('workshop');await act('rigGoal','winterseat');await goal.waitFor();
  const first=await check(fresh,{rigGoal:'winterseat'});assert.deepEqual(first.agenda,fresh.agenda);
  assert(await goal.evaluate(el=>el.nextElementSibling?.matches('.dayPlan')),'goal precedes existing daily plan');
  assert.match(await goal.innerText(),/窗边餐座/);assert.match(await goal.innerText(),/冬储舱/);
  assert.match(await goal.locator('.goalParts').innerText(),/金属\s*4.*元件\s*2.*织物\s*4.*80\s*路票/);
  assert.match(await btn(goal,'rig','buy:winterroom').innerText(),/48/);
  assert.equal(await btn(goal,'rig','craft:winterseat').count(),0);await snap('goal');
  await doGoal('tab','rig');await act('rigGoal','fairy');await goal.waitFor();
  const other=await check(first,{rigGoal:'fairy'});assert.match(await goal.locator('h3').innerText(),/串灯/);
  await doGoal('rigGoal');await goal.waitFor({state:'detached'});await check(other,{rigGoal:''});
  assert.equal(await plan.locator('.dayCover h3').innerText(),ordinary);
  console.log('PASS 14 workshop choices, initial combined quote, free selection, replacement and cancellation');
  await tab('rig');await act('rigGoal','winterseat');await goal.waitFor();
  await p.evaluate(()=>{
   const orig=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='weather.rover07.snowlight.v3'){Storage.prototype.setItem=orig;throw new DOMException('quota','QuotaExceededError')}
    return orig.call(this,k,v)
   }
  });
  await doGoal('rigGoal');await book.locator('.bookfoot.err').waitFor();
  assert.match(await book.innerText(),/目标未能保存/);await check(first);await goal.waitFor();
  await tab('trade');await act('sell','steel');await act('sell','steel');await act('sell','cloth');
  const low=await check(first,{}, {steel:-6,cloth:-3,cash:31});
  await close();await today();await goal.waitFor();await check(low);
  const missing=goal.locator('.goalShort');
  assert.match(await missing.innerText(),/还差.*金属\s*3.*织物\s*2/);
  assert.match(await goal.innerText(),/路边仓库/);assert(await btn(goal,'rig','craft:winterroom').isDisabled());
  await snap('shortage');
  await resize(390,844);await snap('portrait');await resize(844,390);await snap('landscape');await resize(1440,810);
  await doGoal('stock','steel');const stocked=await check(low,{}, {cash:-17,steel:3});
  assert.match(await missing.innerText(),/还差.*织物\s*2/);assert.doesNotMatch(await missing.innerText(),/金属/);
  await doGoal('gather',0);
  const full=await check(stocked,{hour:10,turn:1,haul:1},{steel:3,cloth:3,wire:1,cash:5,energy:-8});
  assert.equal(await missing.count(),0);assert(await btn(goal,'rig','craft:winterroom').isEnabled());
  console.log('PASS quota rollback and live shortage updates via shop and salvage');
  await plan.locator('.dayStep').nth(4).click();await btn(plan,'linger','day').click();await book.waitFor({state:'hidden'});await wait(1650);
  await today();await goal.waitFor();const tomorrow=await check(full,{day:2,hour:8,turn:2});
  await snap('tomorrow');await p.reload();await enterGame(p);await ready();await today();await goal.waitFor();await check(tomorrow);
  await doGoal('rig','craft:winterroom');
  const cabin=await check(tomorrow,{rig:craft(tomorrow,room)},{steel:-3,wire:-1,cloth:-2});
  assert.match(await goal.locator('.goalParts').innerText(),/金属\s*1.*元件\s*1.*织物\s*2.*32\s*路票/);
  const make=btn(goal,'rig','craft:winterseat');
  await make.dispatchEvent('click',{detail:2});await check(cabin);
  await snap('next');await make.click();const built=await check(cabin,{rig:craft(cabin,both)},{steel:-1,wire:-1,cloth:-2});
  assert.equal(await goal.locator('.goalParts').count(),0);await snap('complete');
  await doGoal('winterSeatGo');await book.waitFor({state:'hidden'});await pos(true,true);await check(built);await snap('seat');
  await key('c');await pos(true,false);await key('5');await pos(false,false);
  await key('j');await act('cook','stew');await book.waitFor({state:'hidden'});await pos(false,true);
  const meal=await check(built,{hour:9,turn:3,cooked:1,dish:'stew'},{food:-2,water:-1});
  await today();await doGoal('winterSeatGo');await book.waitFor({state:'hidden'});await pos(true,true);await check(meal);
  await key('h');await snap('dinner');await key('h');await key('j');
  const eaten=await check(meal,{dish:''});assert.equal(eaten.agenda.ate,true);
  console.log('PASS next day, reload, one craft per step, seat, stand and shared meal');
  await workshop();await act('rig','toggle:winterroom');await pos(false,false);
  const stowed=await check(eaten,{rig:craft(eaten,both,seat)});
  await p.reload();await enterGame(p);await ready();await today();await goal.waitFor();await check(stowed);
  assert.match(await goal.innerText(),/免费/);assert.equal(await goal.locator('.goalParts').count(),0);
  assert.equal(await btn(goal,'winterSeatGo').count(),0);await snap('stowed');
  await doGoal('rig','toggle:winterroom');await btn(goal,'winterSeatGo').waitFor();
  await check(eaten);await doGoal('rigGoal');await goal.waitFor({state:'detached'});await check(eaten,{rigGoal:''});
  await tab('rig');await act('rigGoal','fairy');await doGoal('rig','buy:fairy');
  const bought=await check(eaten,{rigGoal:'fairy',rig:craft(eaten,both|16)},{cash:-28});
  await doGoal('rigGoal');await p.reload();await enterGame(p);await ready();await today();await check(bought,{rigGoal:''});
  assert.equal(await goal.count(),0);
  assert.equal(await plan.locator('.dayCover h3').innerText(),'早安，松岭');
  assert.equal(await plan.locator('.dayStep.selected').innerText(),'留一份早餐');
  assert.deepEqual(errors,[]);console.log('PASS free reinstall, paid alternative, cancellation persisted and offline console clean')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors.slice(0,4));throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
