'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,snap,photo,load,read,audio})=>{
 const old=await read();
 const prefs=(steady,volume=62)=>p.evaluate(([steady,music])=>{
  localStorage.setItem('weather.rover07.atmos.v1',JSON.stringify({steady,levels:[86,80,music]}))
 },[steady,volume]);
 const tap=async(which)=>{
  await key('q');await book.waitFor();
  await btn('playhouse',which).tap();await book.waitFor({state:'hidden'});await wait(1220)
 };
 for(const [w,h,kind,vol] of [[390,844,'ash',62],[844,390,'horde',62],[412,812,'flood',0]]){
  await p.setViewportSize({width:w,height:h});
  await prefs(kind!=='ash',vol);
  await load({...old,day:72,hour:21,sunMin:1260,prologue:true,agenda:{...old.agenda,day:72},event:{kind}});
  const before=await read();assert.equal(before.event.kind,kind);
  if(!await audio())await key('m');
  const use=p.locator('#use');
  await tap('house');await snap(kind+'-view');
  assert.match(await use.innerText(),/听《散场》/);
  const b=await use.boundingBox();
  assert(b&&b.x>=0&&b.x+b.width<=w&&b.y>=0&&b.y+b.height<=h);
  await use.tap();await wait(950);await snap(kind+'-playing');
  assert.match(await use.innerText(),vol?/收起唱片/:/收起车灯/);
  await photo(kind+'-light');
  const heard=(await audio()).filters.includes(1166);assert.equal(heard,!!vol);
  await use.tap();await wait(420);assert.match(await use.innerText(),/听《散场》/);
  await tap('stage');await photo(kind+'-stage');
  assert.deepEqual(await read(),before)
 }
},{hasTouch:true,viewport:{width:390,height:844}}).catch(e=>{console.error(e);process.exitCode=1})
