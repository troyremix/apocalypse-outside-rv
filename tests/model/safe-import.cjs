'use strict';
// Exercise the shipping reader through the standard route model.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
const load=()=>{const m=model();m.fresh();return m.g};
const hazards=['horde','storm','flood','ice','ash','infection','virus','radiation'];
function packed(g){
 const s=g.newRoad(),src='data:image/jpeg;base64,/9j/AAAA';
 s.lastFlight={site:0,day:1,hour:10,load:{wire:3},net:{wire:3,energy:-6},
  landmark:false,salvage:false,sample:false,first:false,runs:0,batches:0};
 s.hour=10;s.haul=1;s.bag.wire+=3;s.bag.energy-=6;
 s.cupHeat=2;s.drape=72;
 s.blend={base:5,milk:100,sips:0,served:true};s.warmSeat={style:1,until:11};
 s.event={kind:'flood',haul:2};s.seen={storm:2,flood:1};
 s.places[0].settled=['storm','flood'];s.places[0].guide=s.places[0].floatLamp=true;
 s.drinks[0].temp=12;
 Object.assign(s.usb,{owned:['mini'],hub:'mini',links:[{device:'iphone',cable:'soft',limit:0},{device:'',cable:'',limit:0}]});
 s.usb.cables.soft=1;s.photos=[{caption:'A',src}];s.magnets=[{id:9,x:-336,y:174,r:3}];
 s.homePrints=[{frame:0,day:1,hour:8,place:'A',weather:'B',gear:0,food:7,water:6,note:'',anchor:true,src}];
 return s
}
test('unknown fields do not silently disappear in any nested record',()=>{
 const g=load(),s=packed(g),tested=new Set();
 assert.deepEqual(g.validateRoad(structuredClone(s)),s);
 function inspect(v,path=[]){
  if(!v||typeof v!=='object')return;
  if(!Array.isArray(v)&&path.length){
   const name=path.join('.');tested.add(name);
   for(const value of [name==='bins'?'mix':1,{next:true}]){
    const copy=structuredClone(s);
    path.reduce((record,k)=>record[k],copy).futureFixture=value;
    assert.throws(()=>g.validateRoad(copy),Error,name)
   }
  }
  for(const [key,item] of Object.entries(v))inspect(item,path.concat(key))
 }
 inspect(s);assert(tested.size>=36);assert(tested.has('lastFlight'));assert(tested.has('seen'))
});
test('keep real earlier hazard records, optional fields and missing legacy defaults',()=>{
 const g=load();
 for(const v of [2,3]){
  const old=g.newRoad();old.v=v;
  for(const k of ['lastFlight','freight','seen','vigil','homePrints','magnets'])delete old[k];
  for(const k of ['wallpaper','floor','carry','progress'])delete old.usb[k];
  old.agenda.action='job';assert.deepEqual(g.validateRoad(old),g.newRoad())
 }
 for(const event of [{kind:'ice',called:true},{kind:'ash',notice:true},{kind:'virus',answered:true},
                     {kind:'flood',haul:1},{kind:'storm',renewed:true}]){
  const s=g.newRoad();s.event=event;s.seen=Object.fromEntries(hazards.map((k,i)=>[k,i+1]));
  if(event.renewed){s.places[0].settled=hazards;s.places[0].duty=['storm']}
  assert.deepEqual(g.validateRoad(structuredClone(s)),s)
 }
});
test('future hazard names cannot vanish in an event, a queue or a local history',()=>{
 const g=load();
 for(const kind of ['futureFixture','constructor','__proto__']){
  for(const field of ['event','queue','seen','aftermath','trace','salvage','settled','backlog','duty']){
   const s=g.newRoad();
   if(field==='event')s.event={kind};
   else if(field==='seen')s.seen={[kind]:2};
   else if(field==='queue')s.queue=['ice',kind];
   else if(field==='aftermath')s.aftermath=kind;
   else s.places[2][field]=['trace','salvage'].includes(field)?kind:[kind];
   assert.throws(()=>g.validateRoad(s),Error,field)
  }
 }
});
