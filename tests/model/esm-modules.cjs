// Verify standalone pure ES Modules work without browser/DOM or shared awake() globals.
'use strict';
const assert=require('node:assert/strict');
const memoryGame=require('../../src/systems/memory-game.mjs');
const charging=require('../../src/systems/charging.mjs');
const dayPlan=require('../../src/systems/day-plan.mjs');

// 1. memory-game.mjs
assert.equal(Object.keys(memoryGame.cardNames).length,6);
assert.deepEqual(memoryGame.resumeCards(null),{order:[],solved:0,up:0});

// 2. charging.mjs: fictional device names (no third-party trademarks) & intact save keys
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

// 3. day-plan.mjs: pure scheduling helpers without closure state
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

console.log('PASS standalone ES Modules (memory-game, charging, day-plan)');
