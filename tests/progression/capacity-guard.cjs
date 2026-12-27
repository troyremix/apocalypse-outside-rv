'use strict';
// Deliberately near the upper limit accepted by v2/v3. No existing profile,
// slots or screenshots are used. Test the visible control and the next load.
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const W=require('../../src/systems/storm-watch.mjs'),{coveRoutes}=require('../../src/systems/side-stories.mjs');
const MAX=100000000;
run(async({p,read,load,open,act,wait,key,snap,slot,book,fail})=>{
 const base=await read();base.prologue=true;
 const raw=()=>p.evaluate(k=>localStorage.getItem(k),slot);
 const again=async before=>{
  await p.reload();await p.locator('#homeContinue:visible').waitFor({timeout:90000});
  await p.click('#homeContinue');await p.locator('#load.done').waitFor({state:'attached',timeout:100000});await wait(1200);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await key('l');await wait(160);await key('l');await wait(380);
  const actual=await read();
  for(const k of ['bag','cove','hour','day','turn','cooked','rig','log','vigil','event','dish'])assert.deepEqual(actual[k],before[k],k)
 };
 const stock=async(green,food=20)=>{
  const s=structuredClone(base);
  s.rig.owned=s.rig.equipped=1024;Object.assign(s.bag,{food,water:10,green});
  await load(s);await key('2');await act('winterGo');
  await p.locator('#use').filter({hasText:'库存'}).waitFor();await wait(760);
  await key('e');await p.click('#winterStock [data-pots="10"]');
  const initial=await raw();await p.check('#winterGreens');return initial
 };
 const buy=p.locator('#winterBuy'),status=p.locator('#winterStatus');
 const bill=await stock(MAX-1);
 assert(await buy.isDisabled());assert.match(await status.innerText(),/鲜蔬还可存 1 份.*2 份/);
 await snap('limit');await key('Enter');await wait(320);assert.equal(await raw(),bill);
 await p.click('#winterBack');await wait(490);await again(JSON.parse(bill));
 // Reject the whole basket before payment. The missing food can still be ordered separately.
 await p.setViewportSize({width:390,height:844});
 const both=await stock(MAX,16);
 assert(await buy.isDisabled());assert.match(await status.innerText(),/鲜蔬已满/);
 assert.match(await p.innerText('#winterQuote'),/食材 4.*鲜蔬 2.*24 路票/);
 await snap('mixed');assert.equal(await raw(),both);
 await p.uncheck('#winterGreens');assert(await buy.isEnabled());await fail(true);await buy.click();
 assert.match(await status.innerText(),/已恢复/);assert.equal(await raw(),both);await fail(false);
 await snap('retry');await buy.click();await wait(540);
 const receipt=await read();assert.deepEqual(receipt.bag,{...JSON.parse(both).bag,cash:58,food:20});
 await again(receipt);await p.setViewportSize({width:1440,height:810});
 const good=JSON.parse(await stock(MAX-2));
 assert(await buy.isEnabled());await snap('exact');await buy.click();await wait(850);
 const filled=await read();assert.deepEqual(filled.bag,{...good.bag,cash:58,green:MAX});
 await again(filled);console.log('PASS order, cancel extra, rejected write, retry, exact limit and reload');
 for(const site of [1,2])for(const final of [false,true]){
  const s=structuredClone(base),c=coveRoutes[site];
  s.site=site;s.visit|=1<<site;
  Object.assign(s.places[site],{marked:true,found:true,restored:true});s.cove[c.art]=true;
  if(final){s.cove[c.task]=7;s.bag.cash=MAX-17}
  else if(site===1)s.bag.steel=MAX-1;
  else s.bag.water=MAX-2;
  await load(s);await open('window');await act('coveView');
  await p.setViewportSize(final?{width:844,height:390}:{width:1440,height:810});await wait(430);
  const action=final?'#cvLaunch':'#cvConfirm',hint=final?'#cvDeck':'#cvHint';
  if(!final)await p.click('#cvAssist');await p.locator(action).waitFor();
  const initial=await raw();
  for(let n=0;n<2;n++){
   await p.click(action);await wait(410);
   assert.match(await p.innerText(hint),final?/路票会超过存档上限.*1 路票/:/会超过存档上限.*1 份/);
   assert(await p.isEnabled(action));
   assert.equal(await raw(),initial)
  }
  await snap((final?'end':'step')+site);await p.click('#cvExit');await wait(1010);
  await p.setViewportSize({width:1440,height:810});await again(JSON.parse(initial))
 }
 console.log('PASS landing, circuit and two one-time finales, repeated clicks, later saves and reload');
 for(const timed of [false,true]){
  const s=structuredClone(base);
  W.start(s,7);s.day=4;s.hour=timed?13:8;s.sunMin=s.hour*60;s.agenda.day=4;
  s.vigil.steps=MAX;s.vigil.ready=timed;
  s.event={kind:W.forecast(s.vigil).kind,arrival:s.vigil.due};s.seen[s.event.kind]=1;
  await load(s);await open(timed?'home':'danger');const initial=await raw();
  await act(timed?'cook':'respond',timed?'stew':'wait');await wait(660);
  assert.match(await book.innerText(),/险情轮次已达存档上限/);
  assert.equal(await raw(),initial);await snap(timed?'deadline':'manual');
  await key('Escape');await wait(580);await key('l');await wait(170);await key('l');await wait(280);
  const saved=await read(),before=JSON.parse(initial);
  for(const k of ['vigil','event','hour','day','turn','bag','dish','cooked','log','places'])assert.deepEqual(saved[k],before[k],k);
  await again(saved)
 }
 console.log('PASS manual & deadline retreat, no time or meal spent on refusal')
}).catch(e=>{console.error(e);process.exitCode=1})
