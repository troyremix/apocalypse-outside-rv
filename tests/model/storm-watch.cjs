'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{model}=require('../helpers/freight-routes.cjs');
const W=require('../../src/systems/storm-watch.mjs'),{clock}=require('../../src/systems/drinks.mjs');
test('eight distinct fronts per cycle with no boundary duplicate, even after 100 days',()=>{
 const locations=new Set(),hours=new Set(),levels=new Set(),distances=new Set();
 for(const seed of [0,1,34543,567891,99999999]){
  const m=hard(0,seed),{g,act,roundtrip}=m;
  g.s.bag.steel=100;g.s.bag.fuel=120;let previous='';
  for(let block=0;block<4;block++){
   const kinds=[];
   for(let i=0;i<8;i++){
    const initial=g.s.vigil.due;
    skipTo(m,W.warned);assert.equal(W.remaining(g.s),12);
    const before=structuredClone(g.s.vigil),estimate=W.forecast(before);
    act('tieDown');roundtrip();assert.equal(g.s.vigil.due,initial);assert(g.s.vigil.ready);
    if(i%2===0){act('go',(g.s.site+1)%3);roundtrip()}
    skipTo(m,s=>s.event);assert.equal(g.s.event.kind,estimate.kind);
    assert.notEqual(previous,estimate.kind);previous=estimate.kind;kinds.push(previous);
    assert.equal(g.s.event.arrival,initial);assert.equal(clock(g.s),initial);
    locations.add(g.s.site);hours.add(g.s.hour);levels.add(estimate.level);
    const p=g.s.places[g.s.site],rep=g.s.bag.rep,first=!p.settled.includes(previous);
    const prior=structuredClone([p.salvage,...p.backlog]);
    act('respond','wait');roundtrip();
    assert.equal(g.s.bag.rep,rep+(first?1:0));
    const at=g.s.places[g.s.site];assert.deepEqual([at.salvage,...at.backlog].filter(Boolean),first?[...prior.filter(Boolean),previous]:prior);
    const h=g.s.vigil.due-initial;distances.add(h);assert(h>=72&&h<=120);assert(!g.s.vigil.fault);
   }
   assert.equal(new Set(kinds).size,8)
  }
  assert(g.s.day>100);assert.equal(g.s.vigil.steps,32);assert.equal(g.s.rescues,32)
 }
 assert.deepEqual(locations,new Set([0,1,2]));assert.equal(hours.size,4);assert.equal(levels.size,3);assert.equal(distances.size,9)
});
test('no invisible response before first seeing the hazard, even for a long sleep',()=>{
 const m=hard(),{g,act,roundtrip}=m;
 Object.assign(g.s,{day:4,hour:7});act('sleep');roundtrip();
 assert.equal(g.s.event.arrival,87);assert.equal(W.windowLeft(g.s),6);
 act('sleep');roundtrip();assert.equal(clock(g.s),95);assert.equal(g.s.vigil.failures,1);
 assert(g.s.vigil.fault);assert(!g.s.event)
});
function hard(site=0,seed=16408){
 const m=model();m.fresh(site);W.start(m.g.s,seed);m.g.updateRoad();m.roundtrip();return m
}
function skipTo(m,predicate){
 for(let n=0;n<7&&!predicate(m.g.s);n++){m.act('linger','day');m.roundtrip()}
 assert(predicate(m.g.s))
}
test('first night remains safe, action-only forecast, blocked skip and driving through the front',()=>{
 const m=hard(),{g,act,roundtrip}=m;
 assert.equal(g.s.vigil.due,80);assert.equal(W.remaining(g.s),72);
 Object.assign(g.s,{skyHold:true,gear:['radio','books','quilt']});
 const begin=structuredClone(g.s);
 for(let i=0;i<8;i++){act('music');act('read');act('style',String(i%3));roundtrip()}
 assert.equal(clock(g.s),clock(begin));assert.deepEqual(g.s.vigil,begin.vigil);assert.deepEqual(g.s.bag,begin.bag);
 for(const [a,b] of [['warn','storm'],['nextRound'],['quiet'],['tieDown'],['busFix','hand']])assert.throws(()=>act(a,b));
 skipTo(m,W.warned);assert.equal(W.remaining(g.s),12);assert.equal(g.s.hour,20);
 assert.equal(W.forecast(g.s.vigil).kind,'storm');act('sleep');roundtrip();assert.equal(W.remaining(g.s),4);
 act('go',1);roundtrip();assert.equal(g.s.site,1);assert.equal(g.s.event.kind,'storm');
 assert.equal(g.s.event.arrival,80);assert.equal(W.windowLeft(g.s),6);assert.equal(g.s.bag.fuel,3);
 act('read');act('music');assert.equal(W.windowLeft(g.s),6);
 const during=structuredClone(g.s);assert.throws(()=>act('respond','aid'));assert.throws(()=>act('respond','device'));
 assert.throws(()=>act('tieDown'));assert.throws(()=>act('go',2));assert.deepEqual(g.s,during);
 act('power');act('nap');roundtrip();assert.equal(W.windowLeft(g.s),2);
 act('power');roundtrip();assert(!g.s.event);assert.equal(g.s.vigil.fault,'storm');assert.equal(clock(g.s),86);
 for(const [a,b] of [['go',2],['layby',1],['whitebird'],['drone'],['pierFlight','ebb'],['gather',0],['cargo',{goods:{steel:4}}],['kitRuns','skyloft']]){
  const before=structuredClone(g.s);assert.throws(()=>act(a,b),/抢修/);assert.deepEqual(g.s,before)
 }
 const before=structuredClone(g.s);act('busFix','patch');roundtrip();assert.equal(clock(g.s),88);
 assert.deepEqual(g.s.bag,{...before.bag,wire:before.bag.wire-1,steel:before.bag.steel-1});
 assert.throws(()=>act('busFix','patch'));act('go',0);roundtrip()
});
test('full equipment, passive shield, manual brace, dedicated device, empty self-rescue and power floor',()=>{
 for(const route of ['strap','auto','device','shield','empty']){
  const m=hard(),{g,act,roundtrip}=m;
  Object.assign(g.s,{deck:true,expanded:true,crop:2,gear:['bench'],hull:35});
  if(route==='shield')g.s.gear.push('frame','brace','seal');
  if(route==='auto'||route==='device')g.s.gear.push('frame','shutter');
  if(route==='empty')for(const k of Object.keys(g.s.bag))g.s.bag[k]=0;
  skipTo(m,W.warned);if(route==='empty')assert.throws(()=>act('tieDown'));
  if(route==='strap'){
   const pre=g.s.bag.steel;act('tieDown');roundtrip();assert.equal(g.s.bag.steel,pre-1);
   assert.throws(()=>act('tieDown'));assert.equal(W.remaining(g.s),12)
  }
  assert.equal(g.watchRating().safe,route!=='empty');
  skipTo(m,s=>s.event);assert.equal(W.windowLeft(g.s),6);const before=structuredClone(g.s);
  if(route==='auto')act('sleep');else act('respond',route==='device'?'device':'wait');
  roundtrip();assert.equal(g.s.vigil.steps,1);assert(!g.s.vigil.ready);assert(!g.s.event);
  assert.equal(g.s.hull,35);assert.deepEqual(g.s.gear,before.gear);assert.deepEqual(g.s.rig,before.rig);
  assert.equal(g.s.deck,true);assert.equal(g.s.expanded,true);assert.equal(g.s.style,before.style);
  if(route==='empty'){
   assert.equal(g.s.vigil.failures,1);assert.deepEqual(g.s.bag,before.bag);assert.equal(g.s.rescues,0);
   assert.throws(()=>act('busFix','patch'));assert.throws(()=>act('busFix','other'));
   act('busFix','hand');roundtrip();assert.deepEqual(g.s.bag,before.bag);assert(!g.s.vigil.fault);assert.equal(clock(g.s),88)
  }else{
   assert(!g.s.vigil.fault);assert.equal(g.s.rescues,1);assert.equal(g.s.places[0].salvage,'storm');
   if(route==='device'){assert(g.s.blinds);assert(g.s.places[0].guide);assert.equal(g.s.bag.energy,before.bag.energy-8)}
   if(route==='auto')assert.equal(clock(g.s),88)
  }
 }
});
test('automatic cargo pauses on a fault without losing flight hours, then resumes',()=>{
 const m=hard(),{g,act,roundtrip}=m;g.s.gear=['bench'];act('ws_route','1');act('power');
 assert.equal(g.s.works.airTime[0],2);skipTo(m,s=>s.event);act('respond','wait');roundtrip();
 assert.equal(g.s.works.airTime[0],2);assert.equal(g.s.works.trips,0);
 act('power');assert.equal(g.s.works.airTime[0],2);assert.equal(g.s.works.trips,0);
 act('busFix','hand');act('power');roundtrip();assert.equal(g.s.works.airTime[0],0);assert.equal(g.s.works.trips,1)
});
test('reject forged incident state instead of dropping it or disabling a challenge',()=>{
 const m=hard(),{g}=m;const old=structuredClone(g.s);delete old.vigil;assert.equal(g.validateRoad(old).vigil,null);
 for(const patch of [{future:true},{due:129},{due:-5},{seed:2.7},{steps:0,failures:1},{ready:true},{fault:'horde'}])
  assert.throws(()=>g.validateRoad({...g.s,vigil:{...g.s.vigil,...patch}}));
 assert.throws(()=>g.validateRoad({...g.s,quiet:true}));
 skipTo(m,s=>s.event);for(const patch of [{event:null},{vigil:null},{event:{...g.s.event,kind:'ice'}},{event:{...g.s.event,arrival:65}}])
  assert.throws(()=>g.validateRoad({...g.s,...patch}))
});
