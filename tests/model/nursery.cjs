'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
function installed(){
 const m=model();m.fresh();
 Object.assign(m.g.s,{deck:true,expanded:true,gear:['bench','filter','garden'],quiet:true});return m
}
test('legacy mixed crop, packet validation, no free harvest or clipped basket',()=>{
 const {g,act}=installed();
 const old=structuredClone(g.s);delete old.cropKind;delete old.nextCrop;old.crop=4;
 const v=g.validateRoad(old);assert.equal(v.cropKind,0);assert.equal(v.nextCrop,0);assert.equal(v.crop,4);
 for(const k of ['cropKind','nextCrop']){
  for(const bad of [-1,3,.5,false,null,'1'])assert.throws(()=>g.validateRoad({...old,[k]:bad}));
  assert.throws(()=>g.validateRoad({...old,deck:false,[k]:2}))
 }
 for(const bad of [null,'',1,'01','3','-1','__proto__'])assert.throws(()=>act('sow',bad));
 assert.throws(()=>act('gardenPick'));
 g.s=v;g.s.bag.food=99999998;assert.throws(()=>act('gardenPick'));assert.equal(g.s.crop,4);assert.equal(g.s.bag.green,0);
 g.s.deck=false;assert.throws(()=>act('sow','1'));assert.throws(()=>act('gardenPick'))
});
test('three equal-value trays, all nine sowing sequences, full manual vs automatic receipt',()=>{
 const m=installed(),{g,act,roundtrip}=m,first=structuredClone(g.s);
 for(const auto of [true,false])for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  g.s=g.validateRoad(structuredClone(first));
  if(auto){act('ws_fit');act('ws_tend','2');g.s.bag.green=6} // hold the window line at its soft target too
  const base=structuredClone(g.s);act('sow',String(i));roundtrip();
  assert.deepEqual(g.s,{...base,cropKind:i,nextCrop:i});
  act('power');assert.equal(g.s.crop,1);g.s.expanded=false;
  act('power');assert.equal(g.s.crop,1);act('sow',String(j));roundtrip();
  assert.equal(g.s.cropKind,i);assert.equal(g.s.nextCrop,j);
  g.s.expanded=true;act('rig','terrace:1');act('power');act('power');assert.equal(g.s.crop,3);
  act('power');assert.equal(g.s.crop,4);assert.equal(g.s.works.baskets,0);
  act('sow',String((i+1)%3));act('sow',String(j));roundtrip();
  assert.equal(g.s.cropKind,i);assert.equal(g.s.nextCrop,j);g.s.bag.green=0;
  const now=structuredClone(g.s);
  if(auto){act('power');assert.equal(g.s.works.baskets,1);assert.equal(g.s.bag.energy,99)}
  else{act('gardenPick');assert.equal(g.s.turn,now.turn);assert.equal(g.s.bag.energy,now.bag.energy)}
  roundtrip();assert.equal(g.s.crop,0);assert.equal(g.s.cropKind,j);
  const green=g.s.bag.green,food=g.s.bag.food-now.bag.food;
  assert.deepEqual([green,food],[[6,3],[7,1],[4,7]][i]);assert.equal(2*green+food,15);
  assert.throws(()=>act('gardenPick'));act('rig','terrace:0');roundtrip();assert.equal(g.s.cropKind,j)
 }
});
