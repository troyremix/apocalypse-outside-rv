'use strict';
// A pass through the same O / Q / E route as the player, then a separate
// flood and a portrait horde encounter. All save fixtures live in this context.
const run=require('./offline-cabin.cjs'),door=require('./fridge-door.cjs'),assert=require('node:assert/strict');
const {parked}=require('./seasonal-stops.cjs'),sample=require('./scene-sample.cjs');
const diff=require('./view-difference.cjs'),m=require('../../src/systems/fridge-magnets.mjs');
module.exports=async({n,name,item,kit,goods,filter,change})=>{
 const bit=1<<(n-1),id=m.road[n-1];
 await run(async game=>{
  const {read,load,p,act,btn,fail,wait,key,snap,photo,book,close,audio,out}=game,b=door(game);
  const root=await read(),seed=day=>({...parked(root,n,day),hour:12,sunMin:720,wet:false,prologue:true});
  const q=async()=>{await key('q');await book.waitFor()};
  const view=async(i,label)=>{
   await q();await act('stopView',i);await wait(1310);await photo(label)
  };
  const aim=async()=>{await q();await act('focusLay');await wait(1320);assert((await p.innerText('#use')).includes(item))};
  const old=seed(1);old.stops=old.kits=old.finds=255;old.catHome=true;old.detour=0;
  old.magnets=[m.suggest([],9)];await load(old);if(!await audio())await key('m');
  const home=await read();assert.equal(home.detour,0);
  await key('o');await book.waitFor();
  assert((await book.innerText()).includes(name));await btn('layby',n).scrollIntoViewIfNeeded();await snap('map');
  await act('layby',n);await wait(3390);
  const arrived=await read();assert.equal(arrived.detour,n);assert.equal(arrived.hour,13);
  assert.equal(arrived.bag.fuel,home.bag.fuel-1);assert.equal(arrived.finds,255);
  await q();await fail(true);await act('layKit',n);assert.match(await book.innerText(),/未能保存/);
  assert.deepEqual(await read(),arrived);await fail(false);await act('layKit',n);
  const made=await read(),bag=structuredClone(arrived.bag);
  for(const [k,v] of Object.entries(kit))bag[k]-=v;
  assert.deepEqual(made.bag,bag);assert.equal(made.kits,255|bit);
  await act('focusLay');await wait(1470);assert((await p.innerText('#use')).includes(item));await snap('pick');
  await fail(true);await key('e');await wait(508);
  assert.match(await p.innerText('#toast'),/未能保存/);assert.deepEqual(await read(),made);
  await fail(false);await key('e');await wait(1280);const lit=await read();
  for(const [k,v] of Object.entries(goods))bag[k]+=v;
  assert.equal(lit.finds,255|bit);assert.deepEqual(lit.bag,bag);assert(lit.catHome);
  await snap('found');await view(1,'reward');
  await q();await act('magnets',id);await b.d.waitFor();await wait(615);
  assert.equal(await b.item(id).getAttribute('aria-pressed'),'true');
  await b.press('look');await wait(613);await snap('token');await b.end();await book.waitFor();await close();
  const pins=(await read()).magnets;
  assert.deepEqual(pins.map(x=>x.id),[9,id]);assert.deepEqual(pins[0],old.magnets[0]);
  for(const dest of [0,n]){
   await key('o');await book.waitFor();await act('layby',dest);await wait(3250);assert.equal((await read()).detour,dest)
  }
  await load();const returned=await read();
  assert.deepEqual(returned.magnets,pins);assert.equal(returned.finds,lit.finds);assert.equal(returned.bag.fuel,bag.fuel-1);
  await q();assert.equal(await btn('layKit',n).count(),0);assert.equal(await btn('layFind',n).count(),0);
  await act('focusLay');await wait(1320);await key('e');await book.waitFor();
  assert.deepEqual(await read(),returned);
  for(const day of [1,change,100]){
   await load(seed(day));const before=await read();await view(0,'day'+day);
   if(day!==change)await view(1,'close'+day);
   assert.deepEqual(await read(),before)
  }
  const delta=await diff(p,out,'day1','day100',[.12,.13,.75,.68]);assert(delta.changed>.05&&delta.diff>4);
  await sample.watch(p);
  await load({...seed(83),kits:bit,event:{kind:'storm'}});if(!await audio())await key('m');
  const before=await read();assert.equal(before.event.kind,'storm');
  await q();await act('stopView',0);await wait(1550);
  const a=await audio();assert(a?.state==='running'&&a.peak>0&&a.peak<1);assert(a.filters.includes(filter));
  const report=await sample(game,'storm',()=>wait(11200));assert(report.submitted);assert.deepEqual(await read(),before);
  await photo('gale')
 },{viewport:{width:2560,height:1440}});
 await run(async game=>{
  const {read,load,p,btn,wait,key,photo,snap}=game,base=await read();
  for(const [kind,w,h] of [['flood',412,915],['horde',915,412]]){
   await p.setViewportSize({width:w,height:h});await load({...parked(base,n,100),kits:bit,wet:false,prologue:true,event:{kind}});
   const before=await read();assert.equal(before.event.kind,kind);
   for(const i of [0,1]){
    await key('q');await btn('stopView',i).tap();await wait(1330);await photo(kind+i)
   }
   assert.deepEqual(await read(),before);
   await key('q');await btn('focusLay').tap();await wait(1500);
   assert((await p.innerText('#use')).includes(item));await snap(kind+'Pick');await p.locator('#use').tap();await wait(1040);
   const result=await read();assert.equal(result.finds,bit);assert.equal(result.event.kind,kind)
  }
 },{hasTouch:true,viewport:{width:412,height:915}})
};
