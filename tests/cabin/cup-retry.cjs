'use strict';
// A refused action must stay on the same object. Retry it in place after
// releasing the fault. Never open a real profile or create an installed save.
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,read,slot,load,wait,key,fail,snap,audio})=>{
 const fresh=await read(),tap=s=>p.locator(s).first().tap();
 const raw=()=>p.evaluate(k=>localStorage.getItem(k),slot);
 const seed={...fresh,prologue:true,quiet:true,spirit:57,hunger:64,gear:['computer','frame','light','photo'],
  warmSeat:{style:2,until:0},hour:19,sunMin:1140,skyHold:true,weatherWatch:true};
 seed.drinks[0].cap='open';
 await p.addInitScript(k=>{
  const old=Storage.prototype.setItem;
  window.writes=[];
  Storage.prototype.setItem=function(id,v){
   const row={ok:false};
   if(this===localStorage&&id===k)window.writes.push(row);
   const r=old.call(this,id,v);row.ok=true;return r
  }
 },slot);
 const trace=()=>p.evaluate(()=>window.writes.map(a=>a.ok)),reset=()=>p.evaluate(()=>window.writes=[]);
 const panel=async(k,id)=>{await key(k);await p.locator(id+'[open]').waitFor();await wait(710)};
 const exit=async id=>{await key('Escape');await p.locator(id+'[open]').waitFor({state:'hidden'});await wait(840)};
 let verified=0;
 async function once(name,target,status,delay=430){
  const before=await raw(),tag=p.locator(target).first();
  const label=await tag.innerText();
  await reset();await fail(true);await tap(target);await wait(170);
  assert.equal(await raw(),before,name);
  assert.deepEqual(await trace(),[false],name);
  const reply=p.locator(status);assert(await reply.isVisible());assert.match(await reply.innerText(),/未能保存|保存失败/);
  assert(await tag.isVisible()&&await tag.isEnabled());assert.equal(await tag.innerText(),label);
  await snap(name+'-refused');
  await fail(false);await tap(target);await wait(delay);
  assert.deepEqual(await trace(),[false,true],name);
  const result=await read();
  for(const k of ['turn','day','hour','sunMin','hull','log','gear','event'])assert.deepEqual(result[k],JSON.parse(before)[k],k);
  verified++;
  return result
 }
 await load(seed);if(!await audio())await key('m');await wait(520);
 await panel('8','#bottles');await tap('#bottles [data-id="0"]');
 assert.equal((await once('cap','#bottleSeal','#bottleNotes',705)).drinks[0].cap,'closed');
 await tap('#bottleMove');
 const moved=await once('move','#bottles [data-spot="1"]','#bottleNotes',890);
 assert.equal(moved.drinks[0].spot,1);assert(!await p.isVisible('#bottles'));
 await panel('8','#bottles');
 assert.equal((await once('cold','#bottleChill','#bottleNotes',915)).drinks[0].spot,3);
 await panel('9','#chiller');const item='#chiller [data-cool="0"]';
 assert.equal((await once('return',item,'#coolStatus')).drinks[0].spot,0);
 assert.equal((await once('store',item,'#coolStatus')).drinks[0].spot,3);await exit('#chiller');
 await panel('Shift+t','#cafe');await tap('[data-base="3"]');await tap('[data-milk="150"]');
 const old=await read(),made=await once('tea','#cafeMake','#cafeHint',1140);
 assert.deepEqual(made.blend,{base:3,milk:150,sips:0,served:true});
 assert.equal(made.drinks[4].ml,old.drinks[4].ml-150);assert.equal(made.drinks[3].ml,old.drinks[3].ml-50);
 assert.equal(made.bag.energy,old.bag.energy-1);await p.locator('#cafeSwap:enabled').waitFor();
 await snap('green');assert.equal((await once('swap','#cafeSwap','#cafeHint')).blend.served,false);
 const brought=await once('front','#cafePassenger','#cafeHint',1560);
 assert(brought.blend.served);assert(!await p.isVisible('#cafe'));await snap('front');
 await panel('Shift+t','#cafe');const plain=await once('plain','#cafePlain','#cafeHint',2710);
 assert.equal(plain.drink,'咖啡');assert.equal(plain.sips,0);assert(!plain.blend.served);
 await panel('Shift+t','#cafe');await tap('#cafeSwap');await tap('#cafeDesk');await wait(1560);
 await panel('p','#pc');await wait(700);
 const before=await read();assert(before.blend.served);
 const first=await once('terminal','#deskSip','#benchNote',3420);
 assert.equal(first.blend.sips,1);assert(first.hunger>before.hunger&&first.spirit>before.spirit);
 assert.deepEqual(first.bag,made.bag);assert.deepEqual(first.drinks,made.drinks);
 await exit('#pc');await load();assert.deepEqual(await read(),first);
 await load({...first,blend:{...first.blend,sips:4},sips:4});
 await panel('p','#pc');
 const changed=await once('emptyBlend','#deskSip','#benchNote');
 assert(!changed.blend);assert.equal(changed.sips,4);
 const refilled=await once('refill','#deskSip','#benchNote',2240);
 assert.equal(refilled.sips,0);assert.equal(refilled.spirit,first.spirit);
 await exit('#pc');await p.setViewportSize({width:390,height:844});
 await panel('Shift+t','#cafe');await snap('narrow');
 const [other]=await Promise.all([p.waitForEvent('popup'),p.evaluate(()=>{window.open(location.href,'_blank')})]);
 await other.waitForLoadState('domcontentloaded',{timeout:90000});
 assert.equal(other.url(),p.url());
 const newer={...refilled,lights:false,day:refilled.day+1};
 await other.evaluate(([k,v])=>localStorage.setItem(k,v),[slot,JSON.stringify(newer)]);
 await p.bringToFront();await wait(300);await reset();await tap('#cafeMake');await wait(540);
 assert.match(await p.innerText('#cafeHint'),/另一页/);
 assert.deepEqual(await read(),newer);assert.deepEqual(await trace(),[]);
 await snap('otherTab');await other.close();
 await exit('#cafe');await key('l');await wait(485);assert.deepEqual(await read(),newer);
 console.log('verified retries and other tab',verified)
},{hasTouch:true,viewport:{width:1440,height:810}}).catch(e=>{console.error(e);process.exitCode=1})
