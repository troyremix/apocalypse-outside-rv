'use strict';
const run=require('../helpers/offline-cabin.cjs'),door=require('../helpers/fridge-door.cjs'),assert=require('node:assert/strict');
const m=require('../../src/systems/fridge-magnets.mjs');
run(async game=>{
 const {p,read,snap,load,wait}=game,b=door(game);
 const s=await read();await load({...s,kits:255,stops:255,finds:255,catHome:true,cooked:1,gear:['light']});
 await b.visit('home');const before=await read();
 const cdp=await p.context().newCDPSession(p);
 const finger=(type,pair=[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pair.length?[{x:pair[0],y:pair[1],radiusX:6,radiusY:6,id:1}]:[]});
 const move=async(a,z,cancel=false)=>{
  const x=await b.point(...a),y=await b.point(...z);
  await finger('touchStart',x);
  for(let i=1;i<=7;i++)await finger('touchMove',x.map((v,k)=>v+(y[k]-v)*i/7));
  await finger(cancel?'touchCancel':'touchEnd');await wait(360)
 };
 const layout=async(width,height)=>{
  await p.setViewportSize({width,height});await wait(410);
  const result=await b.d.evaluate(d=>{
   const frame=d.querySelector('section');
   const at=b=>{
    const r=b.getBoundingClientRect();
    if(!r.width||!r.height||b.disabled)return [];
    const hidden=[];
    for(const x of [.19,.5,.81])for(const y of [.21,.5,.79]){
     if(!b.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y)))hidden.push(b.textContent)
    }
    return hidden
   };
   const off=[...d.querySelectorAll('button:not([data-id]),#magTray button[aria-pressed=true]')].flatMap(at);
   return {off,x:frame.scrollWidth-frame.clientWidth,y:frame.scrollHeight-frame.clientHeight}
  });
  console.log(width,result);assert(result.x<=1);assert(result.y<=1);assert.deepEqual(result.off,[])
 };
 await layout(390,844);
 await b.item(9).tap();const start=m.suggest([],9);
 await move([start.x,start.y],[157,-100],true);
 await move([start.x,start.y],[-86,-260]);await snap('move');
 await b.cmd('right').tap();
 await b.d.locator('#magDetail strong').filter({hasText:/　0°$/}).waitFor({timeout:2400});
 await b.cmd('look').tap();await wait(400);await snap('inspect');
 await b.board.tap();await wait(452);await b.d.locator('[data-page=road]').tap();
 await b.item(8).tap();await wait(315);
 for(const [width,height] of [[390,844],[844,390],[640,360],[360,740],[820,1180]]){
  await layout(width,height);await snap('touch-'+width);
  await b.cmd('look').tap();await wait(460);assert.equal(await b.cmd('look').innerText(),'看全门');
  await b.board.tap();await wait(450)
 }
 await b.cmd('keep').tap();await b.d.waitFor({state:'hidden'});const after=await read();
 const x=after.magnets[0];
 assert.equal(x.r,0);assert(Math.abs(x.x+86)<=6&&Math.abs(x.y+260)<=6);
 assert.deepEqual(after.magnets.map(a=>a.id),[9,8]);assert.deepEqual({...after,magnets:[]},before)
},{viewport:{width:1100,height:800},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
