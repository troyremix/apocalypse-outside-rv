'use strict';
const assert=require('node:assert/strict');
const run=require('../helpers/offline-cabin.cjs');
run(async({p,slot,read,snap,wait})=>{
 const s=await read();
 await p.reload();await p.locator('#homeScreen:visible').waitFor();
 const worst={...s,day:106,hour:21,site:1,visit:3};worst.agenda.day=106;
 await p.evaluate(([k,data])=>{
  localStorage.setItem(k+'.slot1',data);
  localStorage.setItem(k+'.slot1.info',JSON.stringify({name:'老房车的第二条旅行线路 · 北港和枞林水电站的家'}));
  localStorage.setItem(k+'.recent','0');sessionStorage.setItem(k+'.thisTab','1')
 },[slot,JSON.stringify(worst)]);
 const misses=[];
 for(const state of ['only','replaced','protected']){
  await p.evaluate(([k,state])=>{
    if(state!=='only')sessionStorage.removeItem(k+'.thisTab');
    // Older builds only stored the slot number. It cannot identify the intended trip.
    if(state==='replaced')sessionStorage.setItem(k+'.enter','1');
    if(state==='protected'){localStorage.removeItem(k+'.slot1');localStorage.setItem(k,'{"v":99}')}
  },[slot,state]);
  await p.reload();await p.locator('#homeScreen:visible').waitFor();await wait(120);
  assert.equal(await p.isVisible('#homeContinue'),state==='only');
  for(const [width,height] of [[2560,1440],[2560,1600],[1536,864],[1024,600],[412,915],[1280,720],[844,390],[640,360],[568,320],[768,1024],[390,844],[360,640],[320,568]]){
   await p.setViewportSize({width,height});await wait(110);
   const info=await p.evaluate(()=>{
    const nodes=[...document.querySelectorAll('#homeTitle,#homeActions button,#homeNotice,#homeEdge span,#homeSound')].filter(n=>n.offsetWidth&&n.offsetHeight);
    const hits=[];
    for(const [i,n] of nodes.entries()){
     const a=n.getBoundingClientRect();
     if(a.left<0||a.top<0||a.right>innerWidth+1||a.bottom>innerHeight+1)hits.push(n.id+' clipped');
     for(const m of nodes.slice(i+1)){
      const b=m.getBoundingClientRect();
      if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1)
       hits.push(n.id+' overlaps '+(m.id||m.parentElement.id))
     }
    }
    return {hits,warn:document.querySelector('#homeNotice').textContent}
   });
   assert(info.warn.length>0);if(info.hits.length)misses.push([state,width,info.hits]);
   if([320,390,568,640,1280,844].includes(width))await snap(state+'-'+width)
  }
 }
 console.log(misses);assert.deepEqual(misses,[])
}).catch(err=>{console.error(err);process.exitCode=1})
