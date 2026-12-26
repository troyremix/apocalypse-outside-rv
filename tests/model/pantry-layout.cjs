'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {foods,slots,choices,arrange}=require('../../src/systems/pantry-layout.mjs');

test('the pantry never duplicates a portion, even while serving across the dining bay',()=>{
 for(const n of [0,1,2,3,8,12,13,20,31,45,999999,Number.MAX_SAFE_INTEGER]){
  for(const winter of [false,true])for(const pull of [false,true]){
   for(const place of ['mix',...Object.keys(slots)]){
    const bag=Object.freeze({food:n,water:n,green:n});
    const bins=Object.freeze(choices(Object.fromEntries(foods.filter(k=>place==='mix'||slots[place][k]).map(k=>[k,place]))));
    const m=arrange(bag,bins,winter,pull);
    for(const k of foods){
     assert.equal(Object.values(m).reduce((s,entry)=>s+entry[k],0),n);
     for(const [id,counts] of Object.entries(m)){
      assert(Number.isSafeInteger(counts[k])&&counts[k]>=0);
      assert(counts[k]<=(id==='drawer'?2:slots[id][k]))
     }
     assert.equal(m.drawer[k],pull?Math.min(2,n):0);
     assert(m.cold[k]>=Math.min(n-m.drawer[k],k==='food'?2:k==='water'?1:0));
     if(!winter)assert.equal(m.winter[k],0)
    }
   }
  }
 }
});
test('the cabinet holds dry food only, the winter shelf packs up without forgetting preferences',()=>{
 assert.deepEqual(choices(),{food:'mix',water:'mix',green:'mix'});
 for(const old of [[],null,{green:'dry'},{food:'floor'},{ore:'dry'},{water:'toString'},{food:9}])
  assert.throws(()=>choices(old));
 const bag={food:19,water:17,green:4},b=choices({food:'dry',water:'winter',green:'winter'});
 const m=arrange(bag,b,true);
 assert.equal(m.dry.food,10);assert.equal(m.winter.water,16);assert.equal(m.winter.green,4);
 const folded=arrange(bag,b);
 assert.equal(folded.cold.water,12);assert.equal(folded.bulk.water,5);assert.equal(folded.cold.green,4);
 assert.deepEqual(arrange(bag,b,true),m)
});
