'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const difference=require('../helpers/view-difference.cjs');
run(async({p,key,wait,book,btn,act,photo,snap,load,read,out})=>{
 const s={...await read(),quiet:true,hour:21,skyHold:true,weatherWatch:true};
 const look=async(which,a='playhouse')=>{
  await key('q');await book.waitFor();await act(a,which);
  await book.waitFor({state:'hidden'});await wait(900)
 };
 for(const day of [1,7,15,100]){
  await load({...s,day,sunMin:1260,prologue:true,agenda:{...s.agenda,day}});
  const before=await read();
  await look('house');
  assert.match(await p.innerText('#use'),/听《散场》/);
  if(day===1)await snap('prompt');
  await photo('theatre'+day);
  if(day===1||day===100){await look('stage');await photo('music'+day)}
  assert.deepEqual(await read(),before)
 }
 const d=await difference(p,out,'theatre1','theatre100',[.37,.14,.29,.62]);
 assert(d.means[0]-d.means[1]>9&&d.changed>.25);
 for(const day of [24,100]){
  await load({...s,day,hour:12});
  await look('road','passView');await photo('buried'+day)
 }
 const pile=await difference(p,out,'buried24','buried100',[.68,.42,.12,.09]);
 assert(pile.changed>.14&&pile.diff>6);
 await load({...s,gear:['shutter'],blinds:true});
 await key('q');await act('playhouse','record');
 assert.match(await book.innerText(),/升起百叶/);assert((await read()).blinds);
 await load({...s,site:1});await key('q');assert.equal(await btn('playhouse','stage').count(),0)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
