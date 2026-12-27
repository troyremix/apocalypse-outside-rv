'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,btn,load,read,snap,photo,audio})=>{
 const base=await read(),site=1,day=95;
 for(const [width,height,kind] of [[390,844,'ash'],[844,390,'horde'],[406,828,'storm']]){
  await p.setViewportSize({width,height});
  const s={...base,site,day,prologue:true,visit:3,hour:14,sunMin:840,
   rig:{...base.rig,owned:1,equipped:1,beam:2},event:{kind},agenda:{...base.agenda,day,site}};
  await load(s);
  if(!await audio())await key('m');
  const before=await read();
  await key('q');await btn('ferry','whole').tap();await wait(1260);await snap(kind+'-view');
  const use=p.locator('#use');assert.match(await use.innerText(),/向海湾鸣笛/);
  await use.tap();await wait(430);assert.match(await use.innerText(),/回声未散/);
  assert((await audio()).filters.includes(1277));await photo(kind+'-gulls');
  await key('q');await btn('ferry','bow').tap();await wait(1270);await photo(kind+'-bow');
  assert.deepEqual(await read(),before)
 }
},{hasTouch:true,viewport:{width:390,height:844}}).catch(e=>{console.error(e);process.exitCode=1})
