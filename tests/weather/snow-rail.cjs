'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const difference=require('../helpers/view-difference.cjs');
run(async({p,key,wait,btn,photo,load,read,out})=>{
 const base=await read(),site=2;
 const seed=day=>({...base,day,site,visit:7,prologue:true,hour:10,sunMin:600,quiet:true,weatherWatch:true,skyHold:true,agenda:{...base.agenda,day,site}});
 const view=async(which,name,touch=false)=>{
  await key('q');const button=btn('alpineView',which);
  if(touch)await button.tap();else await button.click();
  await wait(1350);assert(!await p.isVisible('#book'));await photo(name)
 };
 for(const day of [1,15,39,100]){
  await load(seed(day));const before=await read();await view('rail','train'+day);
  if(day===100){await view('gate','gate');await view('ridge','ridge')}
  assert.deepEqual(await read(),before)
 }
 const delta=await difference(p,out,'train1','train100',[.14,.18,.71,.63]);
 console.log(delta);assert(delta.changed>.1&&delta.diff>5);
 await load({...seed(32),gear:['shutter'],blinds:true});
 await key('q');await btn('alpineView','rail').click();assert.match(await p.innerText('#book'),/升起百叶/);
 await p.setViewportSize({width:412,height:915});
 for(const kind of ['ash','horde']){
  await load({...seed(61),event:{kind}});const before=await read();
  assert.equal(before.event.kind,kind);await view('rail',kind,true);assert.deepEqual(await read(),before)
 }
 await load({...base,site:1});await key('q');assert.equal(await btn('alpineView','rail').count(),0)
},{viewport:{width:2560,height:1440},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
