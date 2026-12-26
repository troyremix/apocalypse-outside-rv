'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {passWinter}=require('../../src/systems/day-plan.mjs');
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
 assert.deepEqual(start,passWinter(8));assert.deepEqual(passWinter(24),passWinter(100))
})
