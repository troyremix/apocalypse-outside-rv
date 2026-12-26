'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs'),W=require('../../src/systems/storm-watch.mjs');
run(async({p,key,read,load,open,btn,snap,wait,book})=>{
 const s=W.start({...await read(),gear:['bench','radio'],lights:false,skyHold:true},2235);
 Object.assign(s,{day:4,hour:10,turn:9});Object.assign(s.vigil,{due:178,fault:'storm',steps:1,failures:1});
 await load(s);await open('danger');await btn('busVisit').tap();await book.waitFor({state:'hidden'});await wait(1320);
 const access=async(width,height)=>{
  await p.setViewportSize({width,height});await wait(630);
  await snap(String(width));
  if(await p.isVisible('#location')){
   const a=await p.locator('#location').boundingBox(),b=await p.locator('#warning').boundingBox();
   assert(a.y+a.height<=b.y,'location above warning at '+width)
  }
  for(const sel of ['#use','#breakerHand','#seat']){
   const box=await p.locator(sel).boundingBox();assert(box,sel);
   assert(box.x>=0&&box.x+box.width<=width&&box.y>=0&&box.y+box.height<=height,sel);
   const visible=await p.locator(sel).evaluate(x=>{
    const r=x.getBoundingClientRect();
    return [7,r.width/2,r.width-7].every(a=>[7,r.height/2,r.height-7].every(b=>x.contains(document.elementFromPoint(r.x+a,r.y+b))))
   });
   assert(visible,sel+' unobstructed at '+width)
  }
 };
 await access(390,844);await access(844,390);await access(667,375);await access(360,740);
 await p.tap('#breakerHand');await wait(530);
 const v=await read();assert(!v.vigil.fault);assert.equal(v.hour,16);assert.deepEqual(v.bag,s.bag);
 await p.tap('#seat');await wait(960);assert(!await p.isVisible('body.atBreaker'));await snap('walk')
},{viewport:{width:390,height:844},hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
