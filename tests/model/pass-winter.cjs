'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {passWinter,busDrift}=require('../../src/systems/day-plan.mjs');
test('persistent mountain weathering follows the journey, bounded even in century saves',()=>{
 for(const k of ['snow','outage','road','hotel']){
  let last=0;
  for(let d=1;d<=100;d++){
   const v=passWinter(d)[k];assert(v>=last&&v<=1);last=v
  }
  assert.equal(passWinter(0)[k],0);assert.equal(passWinter(1)[k],0);
  assert.equal(last,1);assert.equal(passWinter(10000000)[k],1)
 }
 assert(passWinter(2).snow>0&&passWinter(2).outage>=.12);
 assert.equal(passWinter(3).road,0);assert(passWinter(4).road>0);
 assert(passWinter(7).outage>.76);assert.equal(passWinter(14).hotel,1)
});
test('the same journey day always reconstructs the same pass after a different visit',()=>{
 const start=passWinter(8);passWinter(100);passWinter(0);
 assert.deepEqual(start,passWinter(8));
 for(const k of ['snow','outage','road','hotel'])assert.equal(passWinter(24)[k],passWinter(100)[k]);
 assert.notEqual(passWinter(24).note,passWinter(100).note)
});
test('bus drift is supported on the bridge and leaves the door, broken edge and railing clear',()=>{
 const p=new (require('three').Vector3)();
 let last=-1;
 for(let day=24;day<=102;day++){
  let peak=-1;
  for(let i=0;i<=64;i++)for(let j=-8;j<=12;j++){
   busDrift(day,i/64,j/(j<0?8:12),p);
   const x=4.4+p.x*Math.cos(.17)+p.z*Math.sin(.17),z=-.31-p.x*Math.sin(.17)+p.z*Math.cos(.17);
   assert(p.x>=-2.65&&x>1.5&&x<10&&z<=2.301&&z>-1.92);
   if(j===12||j===-8)assert(p.y<-.012);
   peak=Math.max(peak,p.y)
  }
  assert(peak>=last&&peak<1.943);
  if(day===24)assert(peak<0);
  if(day===45)assert(peak>.93&&peak<1.18);
  if(day>=100)assert(peak>1.82);
  last=peak
 }
})
