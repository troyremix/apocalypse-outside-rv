'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
function installed(){
 const m=model();m.fresh();
 Object.assign(m.g.s,{gear:['bench','filter','garden'],grow:2,quiet:true});return m
}
test('older progress is free to resume, no controller or quota fabricated',()=>{
 const {g,act,roundtrip}=installed();
 const w={route:1,mill:1,airTime:[2,0,0],shopTime:[1,0,0,0],reserve:24,floor:2,trips:4,batches:3};
 const old=structuredClone(g.s);old.works=w;
 g.s=g.validateRoad(old);
 assert.deepEqual(g.s.works,{...w,tender:false,tend:0,baskets:0,top:{cloth:0,wire:0,steel:0,food:0,water:0,green:6},guard:true});
 assert.throws(()=>g.validateRoad({...old,works:{...w,top:{future:2}}}));
 assert.throws(()=>act('ws_tend','1'));
 for(const param of ['steel/06','wire/12/2','green/2','fuel/6','__proto__/0','energy/12'])assert.throws(()=>act('ws_target',param));
 act('power');roundtrip();assert.equal(g.s.works.trips,5);assert.equal(g.s.works.batches,4);
 assert.equal(g.s.grow,3);assert.equal(g.s.bag.green,0)
});
test('a frame reservation cannot be converted, even during a multi-hour job; manual override, resume, and quotas',()=>{
 const {g,act,roundtrip}=installed();
 g.s.rigGoal='skyloft';g.s.bag.steel=15;
 act('ws_mill','1');g.s.works.shopTime[0]=2;
 act('power');roundtrip();
 assert.equal(g.s.works.shopTime[0],2);assert.equal(g.s.bag.steel,15);
 act('ws_buy','steel');act('ws_target','wire/6');act('power');roundtrip();
 assert.equal(g.s.works.batches,1);assert.equal(g.s.bag.steel,16);assert.equal(g.s.bag.wire,6);
 assert.equal(g.s.works.shopTime[0],0);
 act('power');assert.equal(g.s.works.shopTime[0],0);
 act('ws_sell','wire');act('power');act('power');roundtrip();
 assert.equal(g.s.bag.steel,14);assert.equal(g.s.works.batches,2);assert.equal(g.s.works.shopTime[0],0);
 act('ws_guard','0');act('power');act('power');roundtrip();
 assert.equal(g.s.bag.steel,12);assert.equal(g.s.works.batches,3);
 act('ws_guard','1');g.s.rigGoal='';act('power');roundtrip();assert.equal(g.s.works.batches,4)
});
test('simultaneous jobs reevaluate stock after every delivery; no double-spending; a ripe plant survives a pause',()=>{
 const {g,act,roundtrip}=installed();
 act('ws_fit');assert.throws(()=>act('ws_fit'));assert.throws(()=>act('ws_tend','2'));
 act('ws_tend','1');act('ws_route','1');act('ws_mill','4');
 g.s.works.airTime[0]=3;g.s.works.shopTime[3]=1;g.s.bag.cloth=2;
 g.s.bag.energy=15;g.s.bag.water=4;
 act('cook','stew');roundtrip();
 assert.equal(g.s.bag.cloth,4);assert.equal(g.s.works.trips,1);assert.equal(g.s.bag.energy,12);
 assert.equal(g.s.works.batches,0);assert.equal(g.s.works.shopTime[3],1);
 assert.equal(g.s.grow,3);assert.equal(g.s.works.baskets,0);
 act('until',18);assert.equal(g.s.works.baskets,0);assert.equal(g.s.works.shopTime[3],1);
 act('power');roundtrip();assert.equal(g.s.works.baskets,1);assert.equal(g.s.works.batches,1);
 assert.equal(g.s.grow,0);assert.equal(g.s.bag.green,5);assert.equal(g.s.bag.energy,45);
 act('ws_stop');const idle=structuredClone(g.s.works);
 act('power');act('power');act('power');roundtrip();assert.deepEqual(g.s.works,idle);
 act('plant');assert.equal(g.s.bag.green,10);act('ws_tend','1');act('power');act('power');act('power');
 assert.equal(g.s.works.baskets,1);assert.equal(g.s.grow,3);assert.equal(g.s.bag.green,10)
});
test('water floor, greenhouse priority, collision-free one harvest and folded fallback',()=>{
 const {g,act,roundtrip}=installed();act('ws_fit');act('ws_floor','4');act('ws_tend','1');
 g.s.bag.water=2;act('power');act('power');roundtrip();assert.equal(g.s.grow,3);assert.equal(g.s.bag.water,4);
 act('power');assert.equal(g.s.bag.water,4);assert.equal(g.s.works.baskets,1);
 Object.assign(g.s,{grow:3,deck:true,expanded:true,crop:3});act('ws_tend','2');
 act('power');roundtrip();assert.equal(g.s.grow,3);assert.equal(g.s.crop,0);assert.equal(g.s.bag.green,11);
 assert.equal(g.s.bag.water,5);assert.throws(()=>act('gardenPick'));
 act('ws_target','green/12');g.s.expanded=false;g.s.crop=4;act('power');roundtrip();
 assert.equal(g.s.bag.water,5);assert.equal(g.s.grow,0);assert.equal(g.s.crop,4);assert.equal(g.s.bag.green,16)
});
test('one hundred stationary days, two meals daily with no shopping, hand cranking, harvest clicks, or excursions',()=>{
 const {g,act,roundtrip}=installed();
 g.s.gear.push('solar','power');act('ws_fit');act('ws_mill','2');assert.throws(()=>act('ws_meals'));assert.equal(g.s.works.mill,2);
 act('ws_stop');act('ws_meals');assert.equal(g.s.turn,0);
 for(let i=0;i<100;i++){
  act('cook','stew');act('eat');act('until',18);act('cook','salad');act('eat');act('linger','dawn');
  roundtrip();assert.equal(g.s.day,i+2);assert(g.s.bag.food>=2&&g.s.bag.water>=2&&g.s.bag.water<=12&&g.s.bag.energy>=12)
 }
 assert.equal(g.s.works.baskets,51);assert.equal(g.s.works.batches,49);
 assert.deepEqual(g.s.bag,{steel:5,wire:4,cloth:5,green:6,water:12,fuel:5,cash:70,rep:0,food:7,energy:160});
 assert.equal(g.s.relief+g.s.haul+g.s.legs,0);assert.equal(g.s.cooked,200)
});
