const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const copy='));
const g=new Function('require','__dirname','fs','path','assert',setup+'\nreturn g')(require,__dirname,fs,path,assert);
const hazards=['horde','storm','flood','ice','ash','infection','virus','radiation'];
const act=(a,r)=>{g.transact(a,r);g.updateRoad()};
const clone=()=>structuredClone(g.s);
let tests=0,replays=0;
for(const site of [0,1,2])for(const choice of ['wait','aid','device']){
 g.s=g.newRoad();Object.assign(g.s,{site,visit:7,gear:['bench','power','brace','shutter','seal','heater','air'],beacons:7,quiet:true});
 Object.assign(g.s.bag,{energy:160,food:64,water:60});g.updateRoad();
 for(const [i,k] of hazards.entries()){
  const prev=clone();
  act('warn',k);act('respond',choice);
  assert.equal(g.s.rescues,prev.rescues+1);
  assert.equal(g.s.turn,prev.turn+1);
  assert.equal(g.s.bag.cash,prev.bag.cash+({wait:6,aid:26,device:12})[choice]);
  assert.equal(g.s.bag.rep,prev.bag.rep+(choice==='wait'?1:2));
  assert.equal(g.s.bag.food,prev.bag.food-(choice==='aid'?2:0));
  assert.equal(g.s.bag.water,prev.bag.water-(choice==='aid'?1:0));
  assert.equal(g.s.bag.energy,prev.bag.energy-(choice==='device'?8:0)-(g.s.hull<55?6:0));
  const here=g.s.places[site];
  assert.deepEqual(here.settled,hazards.slice(0,i+1));assert.deepEqual([here.salvage,...here.backlog],here.settled);
  assert.deepEqual(g.validateRoad(clone()),g.s);tests++;
  const settled=clone();
  assert.throws(()=>act('respond',choice));assert.deepEqual(g.s,settled);
  for(const replayChoice of ['wait','aid','device']){act('warn',k);act('respond',replayChoice);assert.deepEqual(g.s,settled);replays++}
 }
 for(const [i,k] of hazards.entries()){
  const prev=clone();act('cargo',{goods:{},salvage:true});
  const here=g.s.places[site];
  assert.equal(g.s.bag.energy,prev.bag.energy-6);assert.equal(prev.places[site].salvage,k);
  assert.deepEqual([here.salvage,...here.backlog].filter(Boolean),hazards.slice(i+1));
  assert.deepEqual(g.validateRoad(clone()),g.s)
 }
 assert.equal(g.hasFloatLamp(g.s.places[site]),true);
 const empty=clone();assert.throws(()=>act('cargo',{goods:{},salvage:true}));assert.deepEqual(g.s,empty);
 console.log('site',site,choice,g.s.bag.energy,g.s.bag.cash,g.s.hull)
}
console.log('PASS',{tests,replays});
