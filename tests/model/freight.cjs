'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model,pairs}=require('../helpers/freight-routes.cjs');
test('each district sample improves exactly one route and the landmark cannot be duplicated',()=>{
 const {g,act,fresh,roundtrip,workshopMod}=model();
 for(const [i,item] of workshopMod.freight.entries()){
  fresh(i);g.s.gear=['bench'];g.s.quiet=true;
  const legacy=structuredClone(g.s);delete legacy.freight;delete legacy.lastFlight;
  assert.equal(g.validateRoad(legacy).freight,0);
  act('cargo',{expedition:true,localBox:true});
  const got=structuredClone(g.s);assert.equal(got.freight,1<<i);assert(got.lastFlight.first&&got.lastFlight.landmark);
  assert.throws(()=>act('cargo',{expedition:true}));assert.deepEqual(g.s,got);
  act('cargo',{expedition:true,localBox:true});
  assert.equal(g.s.lastFlight.first,false);assert.equal(g.s.lastFlight.landmark,false);
  assert.deepEqual(g.s.lastFlight.load,item.goods);roundtrip();
  for(const [j,order] of workshopMod.worksOrders(g.s).route.entries()){
   assert.equal(order.yield[workshopMod.freight[j].key],i===j?3:2)
  }
  assert.throws(()=>g.validateRoad({...g.s,freight:8}));
  assert.throws(()=>g.validateRoad({...g.s,lastFlight:{...got.lastFlight,net:{steel:1.75}}}));
  assert.throws(()=>g.validateRoad({...g.s,lastFlight:{...got.lastFlight,load:{invented:50}}}));
  g.s.bag[item.key]=1e8;const full=structuredClone(g.s);
  assert.throws(()=>act('cargo',{localBox:true}));assert.deepEqual(g.s,full)
 }
});
test('net manifest reflects automatic work, charging and a crossing at midnight',()=>{
 const {g,act,fresh,roundtrip}=model();fresh();
 Object.assign(g.s,{hour:23,gear:['bench','charger','filter'],charging:true,battery:71,quiet:true});
 act('ws_route','1');act('ws_mill','1');
 g.s.works.airTime[0]=2;g.s.works.shopTime[0]=1;
 act('cargo',{localBox:true,goods:{fuel:2}});
 assert.deepEqual(g.s.lastFlight.net,{cloth:9,food:2,fuel:2,water:1,steel:-2,wire:1,energy:-14});
 assert.equal(g.s.lastFlight.runs,1);assert.equal(g.s.lastFlight.batches,1);
 assert.equal(g.s.lastFlight.day,2);assert.equal(g.s.lastFlight.hour,1);roundtrip()
});
test('144 identical-start comparisons include fuel, charging, prior claims and automatic deliveries',()=>{
 const results=pairs();assert.equal(results.length,144);
 for(const {need,stock,quick,local,away} of results){
  for(const r of [quick,local,away]){
   assert(r.received>=need);assert(r.bag.energy>=0&&r.bag.fuel>=0);
   assert.equal(r.legs,r===away?2:0);assert.equal(r.hours,2*r.steps.length+2*r.legs);
   if(stock!=='full')assert(r.power>0)
  }
 }
 const base=results.filter(r=>r.from===0&&r.to===2&&!r.auto&&!r.known);
 const short=base.find(r=>r.need===8&&r.stock==='full'),long=base.find(r=>r.need===24&&r.stock==='cold');
 assert.deepEqual([short.local.hours,short.away.hours,short.away.fuel],[4,10,4]);
 assert.deepEqual([long.local.hours,long.away.hours,long.local.power,long.away.power],[20,16,2,1])
});
