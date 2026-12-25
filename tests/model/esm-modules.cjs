// Verify all 8 standalone pure ES Modules work without browser/DOM or shared awake() globals.
'use strict';
const assert=require('node:assert/strict');
const sideStories=require('../../src/systems/side-stories.mjs');
const memoryGame=require('../../src/systems/memory-game.mjs');
const settlements=require('../../src/systems/settlements.mjs');
const charging=require('../../src/systems/charging.mjs');
const dayPlan=require('../../src/systems/day-plan.mjs');
const workshop=require('../../src/systems/workshop.mjs');
const narrative=require('../../src/systems/narrative.mjs');
const rvMods=require('../../src/systems/rv-mods.mjs');

// 1. memory-game.mjs
assert.equal(Object.keys(memoryGame.cardNames).length,6);
assert.deepEqual(memoryGame.resumeCards(null),{order:[],solved:0,up:0});

// 2. charging.mjs: fictional device names & intact save keys
assert.deepEqual(Object.keys(charging.usbDevices),['mac','ipad','iphone','buds','max']);
for(const d of Object.values(charging.usbDevices)){
 assert(!/iPhone|iPad|MacBook|AirPods/i.test(d.name),'unexpected trademark in device name: '+d.name);
}
const state={bag:{energy:50,cash:70},usb:charging.usbRestore()};
const check=(ok,m)=>{if(!ok)throw Error(m)};
const spend=c=>{check(state.bag.cash>=c.cash,'路票不足');state.bag.cash-=c.cash};
charging.usbAction(state,'buy:mini',check,{discount:n=>n,spend});
charging.usbAction(state,'auto',check,{discount:n=>n,spend});
assert.equal(charging.usbMeter(state).total,30);

// 3. day-plan.mjs: pure scheduling helpers
assert.equal(dayPlan.dayHours(8),'08:00');
assert.equal(dayPlan.dayPeriod(23),'深夜');
assert.equal(dayPlan.dayPeriod(9),'早晨');
const sample={
 day:2,site:0,detour:0,gear:['bench','filter','phone','shutter'],linked:1,jobs:1,mail:1,haul:2,
 places:[{restored:true,settled:['storm']},{restored:false,settled:[]},{restored:false,settled:[]}]
};
assert.equal(dayPlan.dayTopic(sample),'travel');
assert.equal(dayPlan.nextStation(sample),1);
assert.deepEqual(dayPlan.dayRecord(sample),{day:2,site:0,detour:0,topic:'travel',jobs:1,mail:1,haul:2,ate:false});

// 4. side-stories.mjs: pure cove state & progression
assert.equal(sideStories.coveRoutes.length,3);
assert.deepEqual(sideStories.coveBase({dock:true,nets:7,home:true}),{dock:true,nets:7,home:true,unit:false,circuits:0,town:false,lantern:true});
assert.equal(sideStories.coveCount(5),2);

// 5. settlements.mjs: pure landmarks, snow stages, rain index & dayLook without Three.js
assert.equal(settlements.landmarks.length,3);
assert.equal(settlements.snowStage(0),0);
assert.equal(settlements.snowStage(900),2);
assert.equal(settlements.rainIndex(1000),2);
assert.equal(settlements.dayLook({sunRun:true,travel:false,sunMin:720},()=>1),0);
assert.equal(settlements.dayLook({sunRun:true,travel:false,sunMin:120},()=>0),1);
assert.deepEqual(settlements.salvageGoods('storm'),{wire:3,cash:16});

// 6. workshop.mjs: pure freight automation & work-hour accounting
const wsState={
 visit:3,gear:['bench'],places:[{restored:true},{restored:false},{restored:false}],
 bag:{energy:40,steel:6,wire:4,cloth:4,food:4,water:4,green:4},
 works:workshop.readWorks({route:1,mill:0,reserve:12,floor:2})
};
const orders=workshop.worksOrders(wsState);
assert.equal(orders.route[0].open,true);
assert.equal(orders.route[0].yield.food,1);
assert.equal(orders.route[2].open,false);
const logs=[];
workshop.worksAdvance(wsState,4,4,{
 has:k=>wsState.gear.includes(k),
 stores:{energy:'电量',steel:'金属',wire:'元件',cloth:'织物',food:'食材',water:'净水',green:'鲜蔬'},
 spend:c=>{for(const [k,n] of Object.entries(c))wsState.bag[k]-=n},
 gain:c=>{for(const [k,n] of Object.entries(c))wsState.bag[k]+=n},
 joinGoods:c=>Object.entries(c).map(([k,n])=>k+n).join(' '),
 logLine:l=>logs.push(l)
});
assert.equal(wsState.works.trips,1);
assert.equal(wsState.bag.energy,37);
assert.equal(wsState.bag.cloth,6);
assert.equal(wsState.bag.food,5);
assert.equal(logs.length,1);

// 7. narrative.mjs: 3-act neighbor relay chain & Whitebird Bay arrival
assert.equal(narrative.relayStories.length,3);
assert.equal(narrative.whitebirdUnlocked({linked:3}),false);
assert.equal(narrative.whitebirdUnlocked({linked:7}),true);
const narState={
 site:1,detour:0,linked:3,errands:0,whitebird:false,
 places:[{restored:false},{restored:true},{restored:true}],
 bag:{cloth:3,wire:3,cash:0,rep:0}
};
let timePasses=0;
const narCheck=(ok,m)=>{if(!ok)throw Error(m)};
const narDeps={
 spend:c=>{for(const [k,n] of Object.entries(c)){if((narState.bag[k]||0)<n)throw Error('缺'+k);narState.bag[k]-=n}},
 gain:c=>{for(const [k,n] of Object.entries(c))narState.bag[k]=(narState.bag[k]||0)+n},
 passTime:()=>{timePasses++},
 joinGoods:c=>Object.entries(c).map(([k,n])=>k+n).join(' ')
};
assert.equal(narrative.relayStatus(narState,0).ready,false);
assert.throws(()=>narrative.relayAct(narState,'errand','0',narCheck,narDeps));
narState.places[0].restored=true;
assert.equal(narrative.relayStatus(narState,0).ready,true);
narrative.relayAct(narState,'errand','0',narCheck,narDeps);
assert.equal(narState.errands,1);
assert.equal(narState.bag.cloth,2);
assert.equal(narState.bag.cash,24);
assert.throws(()=>narrative.relayAct(narState,'errand','0',narCheck,narDeps));
narState.site=2;
narrative.relayAct(narState,'errand','1',narCheck,narDeps);
assert.equal(narState.errands,3);
assert.equal(narState.bag.wire,2);
assert.equal(narState.bag.cash,52);
narrative.relayAct(narState,'errand','2',narCheck,narDeps);
assert.equal(narState.errands,7);
assert.equal(narrative.relayCompleteCount(narState),3);
assert.equal(timePasses,3);
assert.throws(()=>narrative.relayAct(narState,'whitebird','',narCheck,narDeps));
narState.linked=7;
const firstMsg=narrative.relayAct(narState,'whitebird','',narCheck,narDeps)[0];
assert.equal(narState.whitebird,true);
assert.match(firstMsg,/第一次停在了放晴的白鸟湾/);
const repeatMsg=narrative.relayAct(narState,'whitebird','',narCheck,narDeps)[0];
assert.match(repeatMsg,/再次开往白鸟湾/);

// 8. rv-mods.mjs: modular exterior/interior RV mods, spatial expansions, lighting mood & fabric decoupling
assert.equal(rvMods.rigCatalog.length,14);
assert.equal(rvMods.RIG_ALL_MASK,16383);
assert.equal(rvMods.rigRestore({owned:8191,equipped:8191}).equipped,8191);
assert.throws(()=>rvMods.rigRestore({owned:16384}));
assert.throws(()=>rvMods.rigRestore({owned:128,equipped:8192}));
assert.equal(rvMods.terraceThemes.length,3);
for(const old of [0,128,1023,1024,1152,2047,3072,4095]){
 const rig=rvMods.rigRestore({owned:old,equipped:old});
 assert.equal(rig.owned,old);
 assert.equal(rvMods.rigHas(rig,'winterroom'),!!(old&1024));
 assert.equal(rvMods.rigHas(rig,'skyloft'),!!(old&128))
}
assert.deepEqual(rvMods.rigStats({equipped:1024}),{armor:0,cozy:2});
assert.deepEqual(rvMods.rigStats({equipped:2048}),{armor:0,cozy:0});
assert.deepEqual(rvMods.rigStats({equipped:3072}),{armor:0,cozy:4});
assert.deepEqual(rvMods.rigRestore(null),{owned:0,equipped:0,beam:0,mood:0,dim:0,fabric:-1,terraceTheme:0});
assert.deepEqual(rvMods.rigRestore({owned:1,equipped:1023,beam:2,mood:99,dim:-1,fabric:2,terraceTheme:2}),{owned:1,equipped:1,beam:2,mood:0,dim:0,fabric:2,terraceTheme:2});
const rigState={deck:false,bag:{cash:360,steel:20,wire:14,cloth:10,green:2},rig:rvMods.rigRestore()};
const rigCheck=(ok,m)=>{if(!ok)throw Error(m)};
const rigDeps={
 discount:n=>n,
 spend:c=>{for(const [k,n] of Object.entries(c)){if((rigState.bag[k]||0)<n)throw Error('缺'+k);rigState.bag[k]-=n}}
};
assert.throws(()=>rvMods.rigAct(rigState,'beam',rigCheck,rigDeps));
assert.throws(()=>rvMods.rigAct(rigState,'terrace:1',rigCheck,rigDeps));
rigState.deck=true;
rvMods.rigAct(rigState,'terrace:2',rigCheck,rigDeps);
assert.equal(rigState.rig.terraceTheme,2);
rvMods.rigAct(rigState,'craft:searchlight',rigCheck,rigDeps);
assert.equal(rvMods.rigHas(rigState.rig,'searchlight'),true);
assert.equal(rigState.rig.beam,1);
assert.equal(rigState.bag.steel,18);
rvMods.rigAct(rigState,'beam',rigCheck,rigDeps);
assert.equal(rigState.rig.beam,2);
rvMods.rigAct(rigState,'buy:skyloft',rigCheck,rigDeps);
assert.equal(rvMods.rigHas(rigState.rig,'skyloft'),true);
rvMods.rigAct(rigState,'craft:rearveranda',rigCheck,rigDeps);
assert.equal(rvMods.rigHas(rigState.rig,'rearveranda'),true);
rvMods.rigAct(rigState,'buy:bedskylight',rigCheck,rigDeps);
assert.equal(rvMods.rigHas(rigState.rig,'bedskylight'),true);
rvMods.rigAct(rigState,'buy:fairy',rigCheck,rigDeps);
assert.deepEqual(rvMods.rigStats(rigState.rig),{armor:3,cozy:13});
rvMods.rigAct(rigState,'toggle:fairy',rigCheck,rigDeps);
assert.equal(rvMods.rigHas(rigState.rig,'fairy'),false);
assert.deepEqual(rvMods.rigStats(rigState.rig),{armor:3,cozy:11});
rvMods.rigAct(rigState,'mood:2',rigCheck,rigDeps);
rvMods.rigAct(rigState,'dim:1',rigCheck,rigDeps);
rvMods.rigAct(rigState,'fabric:2',rigCheck,rigDeps);
assert.equal(rigState.rig.mood,2);
assert.equal(rigState.rig.dim,1);
assert.equal(rigState.rig.fabric,2);

console.log('PASS all 8 standalone ES Modules (side-stories, memory-game, settlements, charging, day-plan, workshop, narrative, rv-mods)');
