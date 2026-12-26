'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async game=>{
 const {p,wait,load,read,book,open,act,btn,snap,photo}=game;
 await p.addInitScript(()=>{
  window.skyLinks=0;
  const gl=WebGL2RenderingContext.prototype,link=gl.linkProgram;
  gl.linkProgram=function(...args){
   if(this.canvas.id==='stage')window.skyLinks++;
   return link.apply(this,args)
  }
 });
 const first=await read();
 for(const n of [1,5,2]){
  const coast=n!==2;
  const s=parked(first,n,100);
  Object.assign(s,{hour:21,blinds:true,gear:[...s.gear,'frame','shutter'],finds:s.stops,kits:s.stops});
  await load(s);await open('window');
  assert.equal(await btn('sighting','convoy').count(),+!coast);
  await act('sighting','searchlight');assert.match(await book.innerText(),/百叶挡住了窗外/);assert.equal((await read()).blinds,true);
  await act('blinds');await wait(970);const before=await read();
  const links=await p.evaluate(()=>window.skyLinks);
  assert(links>0);
  if(n===5)for(const kind of ['flare','aurora']){
   await open('window');await act('sighting',kind);await wait(1270);await photo(kind)
  }
  await open('window');await act('sighting','searchlight');await wait(1220);await photo('sky'+n);
  if(coast){
   await open('window');await act('stopView','0');await wait(1285);await photo('low'+n)
  }
  const second=coast?'crows':'convoy';
  await open('window');await act('sighting',second);await wait(coast?3980:5620);
  await snap('replace'+n);await open('window');
  assert.match(await book.innerText(),coast?/末日动向\s*·\s*掠过风雪的寒鸦/:/末日动向\s*·\s*远方幸存者车队/);
  const now=await read();
  for(const key of ['day','hour','hunger','spirit','hull','event','bag','finds','gear','turn','blinds'])assert.deepEqual(now[key],before[key]);
  assert.equal(await p.locator('#book[open]').count(),1);
  const after=await p.evaluate(()=>window.skyLinks);
  console.log('programs linked in the first exterior views',n,links,after);
  assert.equal(after,links,'the first sighting should use an existing outdoor shader')
 }
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
