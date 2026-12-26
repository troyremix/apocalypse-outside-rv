'use strict';
// Separate the time under the crossing card from time with control in
// the cabin. This fresh-context trace is independent of the parked test.
const run=require('../helpers/offline-cabin.cjs'),fs=require('node:fs');
const assert=require('node:assert/strict'),path=require('node:path');
run(async({p,read,load,wait,act,out,open,photo,key,book})=>{
 await p.addInitScript(()=>{
  const now=()=>Math.round(performance.now()),gl=WebGL2RenderingContext.prototype;
  const link=gl.linkProgram,get=gl.getProgramInfoLog,log=window.journeyTrace={
   times:[],links:[],waits:[],markers:[],long:[]
  };
  gl.linkProgram=function(...args){
   if(this.canvas.id==='stage')log.links.push(now());
   return link.apply(this,args)
  };
  gl.getProgramInfoLog=function(...args){
   const start=now(),v=get.apply(this,args),cost=now()-start;
   if(cost>4&&this.canvas.id==='stage')log.waits.push([start,cost]);return v
  };
  const observer=new PerformanceObserver(events=>{
   for(const task of events.getEntries())log.long.push([Math.round(task.startTime),Math.round(task.duration)])
  });
  observer.observe({entryTypes:['longtask']});
  let prev=0;
  function tick(t){
   if(prev&&t-prev>25)log.times.push([Math.round(prev),Math.round(t-prev)]);
   prev=t;requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick);
  addEventListener('DOMContentLoaded',()=>{
   const c=document.getElementById('crossing');
   new MutationObserver(()=>log.markers.push([now(),c.hidden?'uncovered':'card'])).observe(c,{attributes:true,attributeFilter:['hidden']})
  })
 });
 const first=await read();
 await load({...first,day:100,hour:20,quiet:true,visit:7,kits:36,stops:36,gear:['bench'],bag:{...first.bag,fuel:70}});
 const mark=s=>p.evaluate(s=>journeyTrace.markers.push([Math.round(performance.now()),s]),s);
 const doorway=async n=>{
  await mark('to'+n);await key('o');await book.waitFor();await act('layby',n);
  await p.locator('#crossing').waitFor({state:'hidden'});await wait(905);
  assert.equal((await read()).detour,n)
 };
 const take=async n=>{
  await open('window');await act('stopView',0);await wait(934);await photo('before'+n);
  await open('window');await act('focusLay');await wait(1018);await mark('pick'+n);
  await key('e');await wait(1840);await open('window');await act('stopView',0);await wait(947);
  await photo('after'+n);assert((await read()).finds&(1<<(n-1)))
 };
 await doorway(6);await take(6);await open('home');await mark('visit');
 await act('catVisit');await wait(948);
 assert.match(await p.innerText('#use'),/摸摸小满/);await key('e');await wait(918);await key('c');await wait(748);
 await doorway(3);await take(3);await mark('complete');
 const trace=await p.evaluate(()=>journeyTrace);
 fs.writeFileSync(path.join(out,'crossing.json'),JSON.stringify(trace,null,2));
 assert(trace.links.length>0);
 const arrivals=trace.markers.filter(([,id])=>id==='uncovered');
 assert.equal(arrivals.length,2);
 for(const [i,[at]] of arrivals.entries()){
  const end=trace.markers.find(([,id])=>id===(i?'complete':'to3'))[0];
  const playing=x=>x>=at&&x<end,frames=trace.times.filter(([t])=>playing(t));
  const links=trace.links.filter(playing),latency=trace.waits.filter(([t])=>playing(t));
  console.log(i?'runway':'shelter',{frames,links,latency,longTasks:trace.long.filter(([t])=>playing(t))});
  assert.equal(links.length,0,'a program linked after the crossing card closed')
 }
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
