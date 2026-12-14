// Verify all 6 standalone pure ES Modules work without browser/DOM or shared awake() globals.
'use strict';
const assert=require('node:assert/strict');
const sideStories=require('../../src/systems/side-stories.mjs');
const memoryGame=require('../../src/systems/memory-game.mjs');
const settlements=require('../../src/systems/settlements.mjs');
const charging=require('../../src/systems/charging.mjs');
const dayPlan=require('../../src/systems/day-plan.mjs');
const workshop=require('../../src/systems/workshop.mjs');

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

console.log('PASS all 6 standalone ES Modules (side-stories, memory-game, settlements, charging, day-plan, workshop)');
