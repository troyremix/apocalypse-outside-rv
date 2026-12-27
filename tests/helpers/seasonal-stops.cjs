'use strict';
const assert=require('node:assert/strict');
const {conditions}=require('../../src/systems/layby-days.mjs');
const diff=require('./view-difference.cjs'),run=require('./offline-cabin.cjs');
function parked(s,n,day){
 const site=[0,2,1,2,1,2,0,0,0,1,2,1][n-1],bit=1<<(n-1);
 const save={...structuredClone(s),day,site,visit:7,hour:8,wet:[1,3,5,6,7,10,12].includes(n),skyHold:true,weatherWatch:true,
  shower:531,snowTime:0,quiet:true,stops:bit,detour:n,kits:0,finds:0};
 Object.assign(save.bag,{cloth:22,wire:21,steel:20,food:31,fuel:15});
 return save
}
function checkStops(entries){
 return run(async({p,key,wait,out,book,btn,act,open,close,photo,snap,load,read,fail,audio})=>{
  const first=await read(),same=s=>[s.site,s.detour,s.bag,s.day,s.hour,s.turn,s.hunger,s.hull,s.event,s.spirit,s.kits,s.finds];
  const q=async()=>{await key('q');await book.waitFor()};
  async function look(action,x,shot){
   await q();
   for(const id of ['alpineView','harbourView','passView'])assert.equal(await book.locator('[data-do="'+id+'"]').count(),0);
   await act(action,x);await book.waitFor({state:'hidden'});await wait(869);
   if(shot)await photo(shot)
  }
  async function denied(action){
   const before=await read();await fail(true);await action();await wait(350);
   assert.match(await book.innerText(),/未能保存/);assert.deepEqual(await read(),before);
   await fail(false);await close();await q()
  }
  for(const [n,id,object,kit,prize,panels] of entries){
   const mask=1<<(n-1);
   const view=(j,day)=>look('stopView',String(j),id+day+j);
   await load(parked(first,n,1));await key('m');await wait(610);
   const day1=await read();await view(0,1);await view(1,1);
   assert.deepEqual(same(await read()),same(day1));
   const sound=await audio();assert.equal(sound?.state,'running');assert(sound.peak>0);
   await load(parked(first,n,24));await view(0,24);await view(1,24);
   const late=parked(first,n,100);await load(late);
   const start=await read();await view(0,100);await view(1,100);
   await q();assert.match(await book.innerText(),new RegExp(conditions(n,100).views[0]));await snap(id+'Ledger');
   assert.deepEqual(same(await read()),same(start));
   for(const [j,crop,threshold] of panels){
    const score=await diff(p,out,id+'1'+j,id+'100'+j,crop);
    assert(score.changed>threshold,id+' view '+j+' must show wear')
   }
   await denied(()=>act('layKit',n));assert(await btn('layKit',n).isVisible());
   await act('layKit',n);await wait(341);
   const spent=structuredClone(start.bag);
   for(const [k,v] of Object.entries(kit))spent[k]-=v;
   const equipped=await read();assert.equal(equipped.kits,mask);assert.deepEqual(equipped.bag,spent);
   await denied(()=>act('layFind',n));assert(await btn('layFind',n).isVisible());await close();
   await look('focusLay','',id+'Pick');assert((await p.innerText('#use')).includes(object));
   await key('e');await wait(n===9?1395:981);
   const done=await read();assert.equal(done.finds,mask);assert.equal(done.day,100);assert.equal(done.hour,8);
   for(const [k,v] of Object.entries(prize))spent[k]+=v;
   assert.deepEqual(done.bag,spent);await q();assert.equal(await btn('layFind',n).count(),0);await close();
   await open('home');await act('linger','night');await wait(1190);
   await look('focusLay','',id+'Night');await look('stopView','0',id+'Repair');
   await q();await act('layby',0);await wait(3260);await q();assert.equal(await btn('stopView','0').count(),0);
   await close();await key('o');await book.waitFor();await act('layby',n);await wait(3300);
   const returned=await read();assert.equal(returned.bag.fuel,spent.fuel-1);assert.equal(returned.finds,mask);assert.equal(returned.detour,n);
   await load();await q();assert.equal(await btn('layFind',n).count(),0);assert.deepEqual(same(await read()),same(returned));
   await load({...late,blinds:true,gear:[...first.gear,'frame','shutter']});await q();
   for(const [a,x] of [['stopView','0'],['focusLay','']]){
    await act(a,x);assert.match(await book.innerText(),/百叶挡住了窗外/);assert((await read()).blinds)
   }
   await act('blinds');await wait(1050);assert.equal((await read()).blinds,false);
   if(n===1||n===5||n===9){
    await load({...late,kits:mask,event:{kind:'flood'}});await wait(2330);
    await look('focusLay','',id+'Surge');assert((await p.innerText('#use')).includes(object));
    await key('e');await wait(811);const flood=await read();
    assert.equal(flood.event.kind,'flood');assert.equal(flood.finds,mask)
   }
   console.log(n,'calendar, both lenses, costs, forced save errors, sight and pickup, night, departure, return, reload, blinds')
  }
 },{viewport:{width:1600,height:900}})
}
module.exports={parked,checkStops}
