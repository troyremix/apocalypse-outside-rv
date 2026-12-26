// Use the same road transactions and validation boundary as the journal.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const copy='))
 .replace('tripCost,updateRoad,','tripCost,updateRoad,comfort,seatHours,');
const {g,act,saved}=new Function('require','__dirname','fs','path','assert',setup+'\nreturn {g,act,saved}')(require,__dirname,fs,path,assert);
const refuse=verb=>{
 const before=structuredClone(g.s);
 assert.throws(()=>act(verb));
 assert.deepEqual(g.s,before)
};
g.s=g.newRoad();g.s.quiet=true;g.s.hour=23;
const legacy=structuredClone(g.s);delete legacy.warmSeat;
assert.equal(g.validateRoad(legacy).warmSeat,null);
refuse('seatHeat');refuse('seatStyle');
for(const key of ['cloth','steel','wire']){
 const stock=g.s.bag[key];g.s.bag[key]=0;refuse('seatFit');g.s.bag[key]=stock
}
const cozy=g.comfort(),b={...g.s.bag};
act('seatFit');
assert.equal(g.comfort(),cozy+2);
assert.deepEqual(g.s.bag,{...b,cloth:b.cloth-2,steel:b.steel-1,wire:b.wire-1});
refuse('seatFit');
for(const id of [1,2,0]){
 act('seatStyle');assert.equal(g.s.warmSeat.style,id)
}
g.s.bag.energy=0;refuse('seatHeat');
g.s.bag.energy=1;g.s.spirit=97;
act('seatHeat');assert.equal(g.s.bag.energy,0);assert.equal(g.s.spirit,100);
assert.equal(g.s.warmSeat.until,25);
g.s=g.validateRoad(saved());assert.equal(g.seatHours(),2);
g.s.bag.energy=4;refuse('seatHeat');
g.s.gear.push('books');act('read');assert.equal(g.seatHours(),2);assert.equal(g.s.hour,23);
act('cook','stew');act('eat');assert.equal(g.s.day,2);assert.equal(g.s.hour,0);
g.s=g.validateRoad(saved());assert.equal(g.seatHours(),1);
refuse('seatHeat');act('cook','stew');
assert.equal(g.seatHours(),0);assert.equal(g.s.warmSeat.until,0);assert.equal(g.s.bag.energy,4);
g.s.spirit=58;act('seatHeat');assert.equal(g.s.spirit,64);assert.equal(g.s.bag.energy,3);
for(const invalid of [false,'off',{},-1,{style:3},{style:1.5},{style:'2'}])
 assert.equal(g.validateRoad({...saved(),warmSeat:invalid}).warmSeat,null);
for(const until of [-2,0,24,28,1e20,Infinity,'27',null])
 assert.deepEqual(g.validateRoad({...saved(),warmSeat:{style:2,until}}).warmSeat,{style:2,until:0});
console.log('PASS passenger seat costs, colour cycle, comfort, midnight timer, save checks and no automatic renewal.');
