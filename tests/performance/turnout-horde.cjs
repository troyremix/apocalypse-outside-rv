'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async game=>{
 const {p,open,act,key,snap,load,read,wait}=game;
 await sample.watch(p);
 const first=await read(),extended=process.argv.includes('--minute');
 const scenes=[[1,9,'metro'],[5,21,'hotel'],[7,21,'cinema'],[6,9,'trees'],[0,21,'ridge',0],[0,9,'port',1],[0,21,'fir',2]];
 if(extended)scenes.push([5,12,'ebb',1,1],[1,9,'surf',0,4]);
 for(const [n,hour,label,site,day=100] of scenes){
  const s=n?parked(first,n,day):{...structuredClone(first),day:100,quiet:true,site,visit:7};
  if(!n&&site===1){
   Object.assign(s.places[1],{found:true,marked:true,restored:true});
   Object.assign(s.cove,{dock:true,nets:7,home:true})
  }
  s.kits=s.stops;s.hour=hour;s.event={kind:'horde'};s.music=false;
  await load(s);await key('m');
  const before=await read();
  await open('danger');
  if(n)await act('watchShoulder');
  else if(site)await act('watchShoulder',site===1?'right':'left');
  else await act('watch');
  await wait(2740);await snap(label);
  const long=extended&&['port','metro','cinema','ebb','surf'].includes(label);
  const shot=await sample(game,label,()=>wait(long?59350:8310));assert(shot.submitted>0);
  if(long){assert(shot.seconds>=60);await snap(label+'End')}
  if(day===100&&(n===6||n===5)){
   await open('danger');await act('watch');await wait(1430);await snap(label+'Pane');
   const panes=await sample(game,label+'Pane',()=>wait(8170));assert(panes.submitted>0)
  }
  const after=await read();assert.equal(after.day,s.day);assert.equal(after.hour,s.hour);
  assert.equal(after.hull,before.hull);assert.deepEqual(after.bag,before.bag);
  if(day===100&&(n===1||n===6)){
   const toggle=async()=>{
    await p.click('#guide');await p.click('#quality');await key('Escape');await wait(877)
   };
   await toggle();await snap(label+'Fast');await toggle();await snap(label+'Fine');
   assert.equal((await read()).event.kind,'horde')
  }
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
