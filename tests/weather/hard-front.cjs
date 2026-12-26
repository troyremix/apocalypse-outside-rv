'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const watch=require('../../src/systems/storm-watch.mjs');
run(async({p,key,wait,book,open,close,act,btn,read,fail,load,snap,photo,audio,tab})=>{
 const s=await read();
 const initial=watch.start({...s,gear:['bench','books','radio','garden'],deck:true,expanded:true,music:true,snowTime:835,skyHold:true,crop:2},21689);
 const rejection=async (a,b)=>{
  const v=await read();await fail(true);await act(a,b);await wait(380);assert.match(await book.innerText(),/未能保存/);
  assert.deepEqual(await read(),v);await fail(false)
 };
 const skip=async()=>{await open('home');await act('linger','day');await book.waitFor({state:'hidden'});await wait(1430)};
 const keys=['gear','rig','layout','style','deck','expanded','bins','places','photos','bookLeaf','music','crop','cropKind','nextCrop','teaTray'];
 const same=(a,b)=>{for(const k of keys)assert.deepEqual(a[k],b[k],k)};
 const tick=x=>(x.day-1)*24+x.hour;
 await load(initial);await key('m');await wait(450);await open('danger');await snap('calm');
 assert(!await btn('quiet').count());assert.equal(await book.locator('[data-do=warn]').count(),0);
 await skip();await skip();await skip();const alert=await read();
 assert.equal(watch.remaining(alert),12);assert.equal(alert.day,3);assert.equal(alert.hour,20);assert(!alert.event);
 await snap('hud');assert.match(await p.innerText('#warning'),/超级风暴.*12/);
 if(process.argv.includes('--idle')){
  for(let i=0;i<6;i++){await wait(28000);const v=await read();
   for(const k of ['day','hour','turn','hunger','spirit','event','bag','works','vigil'])assert.deepEqual(v[k],alert[k],k);
   console.log('warning unchanged',28*(i+1))}
 }
 await p.click('#warning');await snap('watch');assert.match(await book.innerText(),/临时固定/);
 await rejection('tieDown');await act('tieDown');assert.equal((await read()).bag.steel,initial.bag.steel-1);
 assert(!await btn('tieDown').count());await snap('secured');await close();await photo('ready');
 await load();await skip();const storm=await read();assert.equal(storm.event.kind,'storm');assert(storm.vigil.ready);
 assert.equal(tick(storm),80);await photo('front');await open('danger');await snap('safe');
 await rejection('respond','wait');await act('respond','wait');const clear=await read();
 assert.equal(clear.vigil.steps,1);assert.equal(clear.hour,10);assert.equal(clear.bag.rep,1);assert(!clear.vigil.fault);assert.equal(clear.places[0].salvage,'storm');
 assert(clear.vigil.due-80>=72&&clear.vigil.due-80<=120);
 await load(alert);await key('m');await skip();await open('danger');await snap('risk');
 await act('respond','wait');const broken=await read();assert.equal(broken.vigil.fault,'storm');assert.equal(broken.vigil.failures,1);
 assert.equal(broken.hour,10);assert.equal(broken.hull,100);assert.equal(broken.bag.rep,0);assert(!broken.places[0].salvage);
 const expected=structuredClone(alert);expected.places[0].trace='storm';expected.crop++;
 same(broken,expected);assert.deepEqual(broken.bag,alert.bag);await snap('fault');
 await close();await key('g');await wait(610);assert.match(await p.innerText('#toast'),/抢修/);
 await open('map');assert(await btn('go','1').isDisabled());await tab('danger');await rejection('busFix','patch');
 await act('busFix','patch');const patched=await read();assert(!patched.vigil.fault);assert.equal(patched.hour,12);
 assert.equal(patched.bag.wire,broken.bag.wire-1);assert.equal(patched.bag.steel,broken.bag.steel-1);assert(!await btn('busFix','hand').count());
 await snap('restored');await tab('map');assert(!await btn('go','1').isDisabled());
 const speaker=await audio();assert.equal(speaker.state,'running');assert(speaker.peak>0);assert(speaker.filters.includes(1370));
 const empty={...broken,bag:Object.fromEntries(Object.keys(broken.bag).map(k=>[k,0])),hull:35};
 await load(empty);await open('danger');assert(await btn('busFix','patch').isDisabled());
 for(const [width,height] of [[390,844],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(360);await btn('busFix','hand').scrollIntoViewIfNeeded();await snap('dry-'+width);
  assert(await book.locator('.jScroll').evaluate(x=>x.scrollWidth<=x.clientWidth+1))
 }
 await rejection('busFix','hand');await act('busFix','hand');const dry=await read();assert.equal(dry.hour,16);assert(!dry.vigil.fault);
 assert.deepEqual(dry.bag,empty.bag);same(dry,empty);await close();await photo('warm');
 await load(alert);await skip();await open('camp');await act('power');await act('power');
 const two=await read();assert.equal(watch.windowLeft(two),2);await snap('two');
 await rejection('power');await act('power');const auto=await read();
 assert.equal(auto.vigil.fault,'storm');assert.equal(tick(auto),86);assert.equal(auto.vigil.steps,1);assert(!auto.event);
 assert.equal(auto.turn,two.turn+1);await snap('auto');
 console.log('first forecast, mitigation, missed, two repairs, timeouts and quota passed')
}).catch(e=>{console.error(e);process.exitCode=1})
