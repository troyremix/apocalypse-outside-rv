'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {alpine:{valley,pins,support,lineShape,lengthOfSpan}}=require('../../src/systems/day-plan.mjs');
test('four slopes of glaze, six outages and day revisits are deterministic and bounded',()=>{
 let previous=valley(1);
 const old=valley(11);assert.deepEqual(previous.gates,[0,0,0,0]);
 for(let d=2;d<=101;d++){
  const stage=valley(d);
  assert(stage.ridge>=previous.ridge&&stage.ridge<=1.000001);
  stage.gates.forEach((g,j)=>assert(g<.96&&g>=previous.gates[j]));
  stage.towers.forEach((v,j)=>{
   const before=previous.towers[j];assert(!v.lit||before.lit);assert(v.base<=before.base);
   assert(Math.abs(v.roll)>=Math.abs(before.roll));
   const ends=pins(v);assert(ends.every(pos=>pos[1]>0));
   const lug=support(v,2.59,v.h-5.52,3.48);
   assert.equal(ends[1][0],lug[0]);assert.equal(ends[1][2],lug[2]);assert(Math.abs(lug[1]-ends[1][1]-1.035)<1e-6)
  });
  previous=stage
 }
 assert(!valley(65).towers.some(v=>v.lit));
 assert.deepEqual(valley(1).towers,valley(0).towers);
 assert.deepEqual(valley(100).gates,valley(999999).gates);assert.deepEqual(valley(100).towers,valley(999999).towers);
 assert.deepEqual(valley(11),old)
});
test('conductor sag preserves arc length up to clamp failure and no severed line rejoins',()=>{
 const broken=new Set();
 for(let day=1;day<=100;day++){
  const state=valley(day);
  for(let i=0;i<5;i++)for(let k=0;k<5;k++){
   const id=i*5+k;
   const {a,b,sag,length,broken:failed}=lineShape(state,i,k);
   const x=Math.hypot(b[0]-a[0],b[2]-a[2]),y=b[1]-a[1];
   if(failed){
    if(!broken.has(id))assert(Math.hypot(x,y)>length+.12);
    broken.add(id);continue
   }
   assert(!broken.has(id));
   assert(sag>0&&sag<length/2);
   assert(Math.abs(length-lengthOfSpan(x,y,sag))<.00002);
   assert((a[1]+b[1])*.5-sag>0)
  }
  assert.equal(broken.size,day>=12?5:0)
 }
})
