const test=require('node:test'),assert=require('node:assert/strict');
const {rigPlan,rigRestore,rigCatalog}=require('../../src/systems/rv-mods.mjs');
const quote=s=>rigPlan(s,n=>Math.ceil(n*.8));
test('a plan counts unowned parts and rounds the two shop prices separately',()=>{
 const s={bag:{steel:3,wire:0,cloth:2},rig:rigRestore()};
 assert.equal(quote(s),null);
 for(const m of rigCatalog){
  s.rigGoal=m.id;const before=structuredClone(s);
  assert.equal(quote(s).item,m);assert.deepEqual(s,before)
 }
 const bay=quote({...s,rigGoal:'snowbay'});
 assert.equal(bay.next.id,'skyloft');assert.equal(bay.cash,201);
 assert.deepEqual(bay.parts,{steel:17,wire:10,cloth:8});
 s.rigGoal='winterseat';
 const p=quote(s);assert.equal(p.next.id,'winterroom');
 assert.deepEqual(p.parts,{steel:4,wire:2,cloth:4});
 assert.deepEqual(p.missing,{steel:1,wire:2,cloth:2});assert.equal(p.cash,65);
 s.rig=rigRestore({owned:1024,equipped:0});
 assert.equal(quote(s).cash,26);assert.equal(quote(s).next.id,'winterroom');
 s.rig.equipped=1024;assert.equal(quote(s).next.id,'winterseat');
 s.rig.owned=3072;
 for(const [mask,id] of [[2048,'winterroom'],[0,'winterroom'],[1024,'winterseat'],[3072,undefined]]){
  s.rig.equipped=mask;
  assert.equal(quote(s).next?.id,id);assert.equal(quote(s).cash,0);assert.deepEqual(quote(s).parts,{})
 }
});
