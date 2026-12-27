'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const difference=require('../helpers/view-difference.cjs');
run(async({p,key,wait,act,photo,snap,load,read,out})=>{
 const base=await read();
 const view=async(which,name)=>{
  await key('q');await act('ferry',which);await wait(1280);
  assert.match(await p.innerText('#use'),/向海湾鸣笛/);
  if(name==='spring1')await snap('signal');
  await photo(name)
 };
 for(const day of [1,26,58,100]){
  const s={...base,day,site:1,visit:3,prologue:true,hour:12,sunMin:720,quiet:true,weatherWatch:true,skyHold:true,agenda:{...base.agenda,day,site:1}};
  await load(s);const before=await read();await view('whole','spring'+day);
  if(day===1||day===100)await view('bow','name'+day);
  assert.deepEqual(await read(),before)
 }
 const changes=await difference(p,out,'spring1','spring100',[.148,.174,.631,.632]);
 assert(changes.diff>12&&changes.changed>.22);
 const fresh=await read();await load({...fresh,wet:true,shower:673});
 assert((await read()).wet);await view('whole','deluge');
 await load({...fresh,event:{kind:'flood'}});
 assert.equal((await read()).event.kind,'flood');await view('bow','tide');
 await load({...fresh,gear:['shutter'],blinds:true});
 await key('q');await act('ferry','horn');assert.match(await p.innerText('#book'),/升起百叶/);
 await load({...base,site:0});await key('q');
 assert.equal(await p.locator('#book button[data-do=ferry]').count(),0)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
