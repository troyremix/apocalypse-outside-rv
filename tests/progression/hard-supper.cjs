'use strict';
// Walk one hard-mode timeline in the real simulation. Let Chrome fork it for
// supper on the warning, arrival and automatic settlement turns.
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
const {model}=require('../helpers/freight-routes.cjs'),watch=require('../../src/systems/storm-watch.mjs');
const m=model();m.fresh();watch.start(m.g.s,87);m.g.updateRoad();m.roundtrip();
function steps(...items){
 for(const item of items){const [action,arg='']=item.split('/');m.act(action,arg);m.roundtrip()}
 return structuredClone(m.g.s)
}
const warning=steps('linger/day','linger/night','sleep','sleep','nap','nap','nap');
const storm=steps('linger/night','linger/night','sleep','nap');
const safe=steps('tieDown','linger/day','nap','nap','job');
run(async({p,key,load,read,book,act,wait,fail,snap})=>{
 const message=()=>p.innerText('#toast');
 for(const [name,seed,screen] of [['warning',warning,[844,390]],['storm',storm,[390,844]],['safe',safe,[1440,810]]]){
  const [width,height]=screen;
  await p.setViewportSize({width,height});await load(seed);
  const before=await read();assert.deepEqual(before.vigil,seed.vigil);
  await key('1');await book.waitFor();
  if(name==='safe'){
   // The first journal visit acknowledges the prologue independently of cooking.
   const opened=await read();assert.deepEqual(opened,{...before,prologue:true});
   await fail(true);await act('cook','stew');await wait(196);
   assert.deepEqual(await read(),opened);assert.match(await book.innerText(),/未能保存/);await fail(false)
  }
  await act('cook','stew');await book.waitFor({state:'hidden'});await wait(1100);
  const served=await read();
  assert.equal(served.dish,'stew');assert.equal(served.hour,before.hour+1);
  assert.equal(served.turn,before.turn+1);assert.equal(served.cooked,1);
  assert.equal(served.bag.water,before.bag.water-1);assert.equal(served.bag.food,before.bag.food-2);
  assert.match(await p.innerText('#use'),/享用山野炖汤/);
  assert(await p.locator('#use').evaluate(el=>{
   const r=el.getBoundingClientRect(),toast=document.getElementById('toast');
   if(!toast.classList.contains('live'))return true;
   const t=toast.getBoundingClientRect();
   return r.top>=t.bottom||r.bottom<=t.top
  }),'meal action and notice overlap');
  assert.equal(await p.isVisible('#warning'),name!=='safe');
  if(name==='warning'){
   assert.match(await p.innerText('#warning'),/超级风暴.*12 小时后/);
   assert.match(await message(),/按 X 查看防护/);assert(!served.event)
  }else if(name==='storm'){
   assert.match(await p.innerText('#warning'),/还可行动 6 小时/);
   assert.equal(served.event.kind,'storm');assert.equal(served.event.arrival,80)
  }else{
   assert.match(await message(),/已自动安全度过险情/);assert(!served.event);
   assert.equal(served.vigil.steps,before.vigil.steps+1);assert.equal(served.rescues,before.rescues+1);
   assert.equal(served.bag.cash,before.bag.cash+6);assert.equal(served.bag.rep,before.bag.rep+1)
  }
  await snap(name);await key('j');await wait(370);
  const eaten=await read();assert.equal(eaten.dish,'');
  assert.equal(eaten.spirit,100);assert.equal(eaten.hunger,served.hunger+42);
  assert.match(await message(),new RegExp('饱腹 \\+42，精力 \\+'+(100-served.spirit)));
  for(const k of ['bag','vigil','hour','event','turn','day'])assert.deepEqual(eaten[k],served[k],k);
  await key('x');await book.waitFor();assert.deepEqual(await read(),eaten);
  await load();assert.deepEqual(await read(),eaten)
 }
},{hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
