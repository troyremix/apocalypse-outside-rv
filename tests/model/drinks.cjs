const test=require('node:test');
const assert=require('node:assert/strict');
const {drinks,spots,COLD,clock,restore,degrees,advance,available,change,canCool,coolShelf}=require('../../src/systems/drinks.mjs');

function fresh(){
 return {day:1,hour:23,bag:{cash:70,water:6,energy:82},spirit:89,drinks:restore(null,23)}
}
function reject(s,...args){
 const before=structuredClone(s);
 assert.equal(change(s,...args),false);
 assert.deepEqual(s,before)
}
function reload(s){
 const saved=JSON.parse(JSON.stringify(s.drinks));
 s.drinks=restore(saved,clock(s));
 assert.deepEqual(s.drinks,saved)
}
function elapse(s,h){
 const start=clock(s);
 advance(s,h);
 assert.equal(clock(s),start);
 s.day+=Math.floor((s.hour+h)/24);s.hour=(s.hour+h)%24
}
function rejectCooling(s){
 const before=structuredClone(s);
 assert.equal(canCool(s),false);
 assert.equal(coolShelf(s),false);
 assert.deepEqual(s,before)
}

test('old saves start with six full sealed drinks and no occupied desk spots',()=>{
 assert.equal(drinks.length,6);
 assert.equal(spots.length,4);
 assert.equal(COLD,3);
 assert.equal(spots[COLD],'冰箱');
 assert.deepEqual(drinks.map(d=>d.ml),[550,1500,330,500,250,300]);
 assert.deepEqual(drinks.map(d=>!!d.can),[false,false,true,false,false,false]);
 const full=drinks.map(d=>({ml:d.ml,cap:'sealed',at:72,spot:0}));
 for(const old of [undefined,null,false,'invalid',{},[],[null],{0:{ml:0}}]){
  assert.deepEqual(restore(old,72),full)
 }
 for(const ml of [-1,551,50.5,'55',null,NaN,Infinity]){
  assert.deepEqual(restore([{ml,cap:'open',at:8,spot:1}],72),full)
 }
});

test('restore repairs individual fields, keeps valid neighbours and resolves duplicated spots in order',()=>{
 const saved=[
  {ml:12,cap:'sealed',at:0,spot:1,held:true},
  {ml:100,cap:'closed',at:9,spot:1},
  {ml:0,cap:'closed',at:73,spot:2},
  {ml:499,cap:'broken',at:-1,spot:'2'},
  {ml:250,cap:'sealed',at:1.5,spot:spots.length},
  {ml:300,cap:'open',spot:-1},
  {ml:5,spot:1}
 ];
 const before=structuredClone(saved),fixed=restore(saved,72);
 assert.deepEqual(saved,before);
 assert.deepEqual(fixed,[
  {ml:12,cap:'open',at:0,spot:1},
  {ml:100,cap:'closed',at:9,spot:0},
  {ml:0,cap:'open',at:72,spot:2},
  {ml:499,cap:'open',at:72,spot:0},
  {ml:250,cap:'sealed',at:72,spot:0},
  {ml:300,cap:'open',at:72,spot:0}
 ]);
 assert.deepEqual(restore(fixed,72),fixed)
});

test('only game hours warm drinks, including across midnight and a reload',()=>{
 const s=fresh(),temperatures=()=>drinks.map((_,i)=>degrees(s,i));
 const cold=drinks.map(d=>d.cold);
 assert.equal(clock(s),23);
 assert.deepEqual(temperatures(),cold);
 const before=structuredClone(s);
 assert.deepEqual(temperatures(),cold);
 assert.deepEqual(s,before);
 s.hour=22;
 assert.deepEqual(temperatures(),cold);
 s.day=2;s.hour=1;
 assert.equal(clock(s),25);
 assert.equal(degrees(s,0),19);
 assert.equal(degrees(s,1),16);
 const warm=temperatures();
 reload(s);
 assert.deepEqual(temperatures(),warm);
 s.day=12;
 assert.deepEqual(temperatures(),drinks.map(()=>23))
});

test('desk spots are exclusive, the tray is shared and returning a bottle frees its place',()=>{
 const s=fresh();
 for(const spot of [undefined,-1,1.5,'1',spots.length]){
  assert.equal(available(s,0,spot),false);
  reject(s,0,'place',spot)
 }
 for(const i of [-1,drinks.length])reject(s,i,'open');
 reject(s,0,'unknown');
 assert.equal(change(s,0,'place',1),true);
 assert.equal(change(s,1,'place',2),true);
 reload(s);
 assert.equal(available(s,0,1),true);
 assert.equal(available(s,1,1),false);
 reject(s,1,'place',1);
 reject(s,2,'place',2);
 assert.equal(change(s,0,'place',0),true);
 assert.equal(available(s,1,1),true);
 assert.equal(change(s,1,'place',1),true);
 assert.equal(change(s,2,'place',2),true);
 assert.deepEqual(s.drinks.map(a=>a.spot),[0,1,2,0,0,0])
});

test('the shelf accepts all six drinks, preserves their contents and frees desk spots',()=>{
 const s=fresh();
 assert.ok(change(s,0,'place',1));
 for(const action of ['open','sip','close'])assert.ok(change(s,0,action));
 for(const action of ['open','sip'])assert.ok(change(s,2,action));
 const contents=()=>s.drinks.map(a=>[a.ml,a.cap]),before=contents();
 for(const i of drinks.keys()){
  assert.equal(available(s,i,COLD),true);
  assert.ok(change(s,i,'place',COLD))
 }
 reload(s);
 assert.ok(s.drinks.every(a=>a.spot===COLD));
 assert.deepEqual(contents(),before);
 assert.ok(change(s,2,'place',1));
 reject(s,0,'place',1);
 assert.equal(s.drinks[0].spot,COLD);
 assert.ok(change(s,0,'place',0));
 assert.deepEqual(contents(),before)
});

test('passive cooling crosses midnight, then warming resumes from the actual bottle temperature',()=>{
 const s=fresh();
 elapse(s,24);
 for(const i of [0,1]){
  assert.equal(degrees(s,i),23);
  assert.ok(change(s,i,'place',COLD));
  assert.equal(degrees(s,i),23)
 }
 elapse(s,2);
 assert.equal(s.hour,1);
 const small=degrees(s,0),large=degrees(s,1);
 assert.ok(small>4&&small<large&&large<23);
 assert.equal(degrees(s,2),23);
 reload(s);
 for(let n=0;n<10;n++){
  assert.ok(change(s,0,'place',0));
  assert.equal(degrees(s,0),small);
  assert.ok(change(s,0,'place',COLD))
 }
 assert.ok(change(s,0,'place',2));
 reload(s);
 assert.equal(degrees(s,0),small);
 elapse(s,2);
 assert.ok(degrees(s,0)>small&&degrees(s,0)<23);
 assert.ok(degrees(s,1)<large);
 elapse(s,24);
 assert.deepEqual([degrees(s,0),degrees(s,1)],[23,4]);
 assert.deepEqual(s.bag,fresh().bag)
});

test('quick cooling charges the whole shelf once, never the tray or an empty shelf',()=>{
 const s=fresh();
 rejectCooling(s);
 for(const i of [0,2,5])assert.ok(change(s,i,'place',COLD));
 s.bag.energy=0;
 rejectCooling(s);
 s.bag.energy=2;
 const before=structuredClone(s);
 assert.equal(canCool(s),true);
 assert.equal(coolShelf(s),true);
 assert.deepEqual(s.bag,{...before.bag,energy:1});
 assert.equal(clock(s),clock(before));
 assert.equal(s.spirit,before.spirit);
 for(const [i,a] of s.drinks.entries()){
  if(a.spot===COLD)assert.equal(degrees(s,i),4);
  else assert.deepEqual(a,before.drinks[i])
 }
 reload(s);
 rejectCooling(s)
});

test('an outage warms the shelf more slowly than the desk and cannot change past intervals',()=>{
 const s=fresh();
 s.bag.energy=1;
 for(const i of [0,3])assert.ok(change(s,i,'place',COLD));
 assert.ok(coolShelf(s));
 assert.equal(s.bag.energy,0);
 assert.ok(change(s,3,'place',1));
 assert.deepEqual([degrees(s,0),degrees(s,3)],[4,4]);
 elapse(s,2);
 const warm=degrees(s,0);
 assert.ok(warm>4&&warm<degrees(s,3));
 rejectCooling(s);
 reload(s);
 s.bag.energy=1;
 assert.equal(degrees(s,0),warm);
 elapse(s,2);
 const cooled=degrees(s,0);
 assert.ok(cooled<warm);
 assert.equal(s.bag.energy,1);
 s.bag.energy=0;
 assert.equal(degrees(s,0),cooled);
 elapse(s,48);
 assert.equal(degrees(s,0),23)
});

test('draining a chilled can returns its empty package to the tray and frees the shelf',()=>{
 const s=fresh();
 assert.ok(change(s,2,'place',COLD));
 assert.ok(change(s,2,'open'));
 for(let ml=drinks[2].ml;ml>0;ml-=drinks[2].sip)assert.ok(change(s,2,'sip'));
 reload(s);
 const a=s.drinks[2];
 assert.deepEqual([a.ml,a.cap,a.spot],[0,'open',0]);
 assert.equal(available(s,2,COLD),false);
 reject(s,2,'place',COLD);
 rejectCooling(s);
 assert.equal(s.bag.cash,70);
 assert.ok(change(s,2,'exchange'));
 assert.equal(s.drinks[2].spot,0);
 assert.equal(degrees(s,2),drinks[2].cold)
});

test('restore repairs an invalid shelf temperature or empty package in isolation',()=>{
 const s=fresh();
 assert.ok(change(s,1,'place',COLD));elapse(s,2);
 const valid=structuredClone(s.drinks[1]);
 for(const temp of [null,'4',3.9,23.1,NaN,Infinity]){
  const bad=structuredClone(s.drinks);
  bad[0]={ml:475,cap:'closed',at:clock(s),spot:COLD,temp};
  bad[2]={ml:0,cap:'open',at:clock(s),spot:COLD,temp:4};
  s.drinks=restore(bad,clock(s));
  assert.equal(degrees(s,0),drinks[0].cold);
  assert.equal(s.drinks[0].spot,COLD);
  assert.equal(s.drinks[2].spot,0);
  assert.deepEqual(s.drinks[1],valid);
  reload(s)
 }
});

for(const [i,d] of drinks.entries())test(d.label+' opens, drains once and needs an explicit paid exchange',()=>{
 const s=fresh(),act=action=>assert.equal(change(s,i,action),true);
 assert.ok(Number.isInteger(d.sip)&&d.sip>0&&d.sip<d.ml);
 assert.ok(Number.isInteger(d.cost)&&d.cost>0);
 assert.equal(change(s,i,'place',2),true);
 reject(s,i,'sip');reject(s,i,'close');reject(s,i,'exchange');
 act('open');reject(s,i,'open');
 assert.equal(s.spirit,89);
 assert.equal(s.drinks[i].ml,d.ml);
 act('sip');
 assert.equal(s.spirit,91);
 assert.equal(s.drinks[i].ml,d.ml-d.sip);
 if(d.can)reject(s,i,'close');
 else{
  act('close');
  reload(s);
  assert.equal(s.drinks[i].cap,'closed');
  reject(s,i,'sip');reject(s,i,'close');
  act('open')
 }
 reload(s);
 reject(s,i,'exchange');
 for(let left=d.ml-d.sip;left>0;left-=d.sip){
  act('sip');
  assert.equal(s.drinks[i].ml,Math.max(0,left-d.sip));
  assert.equal(s.spirit,91)
 }
 assert.deepEqual(s.bag,{cash:70,water:6,energy:82});
 s.day=2;s.hour=7;
 reload(s);
 assert.deepEqual(s.drinks[i],{ml:0,cap:'open',at:23,spot:2});
 for(const action of ['sip','open','close'])reject(s,i,action);
 s.bag.cash=d.cost-1;
 reject(s,i,'exchange');
 s.bag.cash=d.cost;
 act('exchange');
 assert.equal(s.bag.cash,0);
 assert.equal(s.spirit,91);
 assert.deepEqual(s.drinks[i],{ml:d.ml,cap:'sealed',at:31,spot:2});
 assert.equal(degrees(s,i),d.cold);
 assert.deepEqual(s.drinks.filter((_,k)=>k!==i),fresh().drinks.filter((_,k)=>k!==i));
 reload(s);
 s.bag.cash=70;
 reject(s,i,'exchange');
 s.spirit=99;
 act('open');act('sip');
 assert.equal(s.spirit,100)
});
