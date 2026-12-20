// Run with node --test tests/model/usb-floor.cjs. No browser or game save involved.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {usbRestore,usbMeter,usbAction,usbAdvance,usbDevices,usbUnit}=require('../../src/systems/charging.mjs');
const YEAR=365*86400;
const check=(ok,message)=>{if(!ok)throw Error(message)};
function act(S,arg){
 return usbAction(S,arg,check,{discount:n=>n,spend:({cash})=>{
  check(S.bag.cash>=cash,'路票不足');S.bag.cash-=cash
 }})
}
function station(energy,tower=false){
 const S={bag:{energy,cash:70},usb:usbRestore()};
 for(const id of tower?['tower','pro','braid','soft','soft']:['mini'])act(S,'buy:'+id);
 act(S,'auto');
 return S
}
function reload(S){
 const restored=usbRestore(JSON.parse(JSON.stringify(S.usb)));
 assert.deepEqual(restored,S.usb);
 S.usb=restored
}
function setFloor(S,floor){
 const expected=structuredClone(S);
 expected.usb.floor=floor;
 act(S,'floor:'+floor);
 assert.deepEqual(S,expected,'Changing the floor must only change the setting')
}
const deviceEnergy=(u,id)=>u.battery[id]*usbDevices[id].wh*36+u.progress[id];
const stored=S=>S.bag.energy*usbUnit+S.usb.reserve+
 Object.keys(usbDevices).reduce((n,id)=>n+deviceEnergy(S.usb,id),0);
function advance(S,seconds){
 const before=stored(S),min=Math.min(S.bag.energy,S.usb.floor);
 assert.equal(usbAdvance(S,seconds),true);
 assert(S.bag.energy>=min);
 assert(S.usb.reserve>=0&&S.usb.reserve<usbUnit);
 assert.equal(stored(S),before,'Every paid watt-second must be accounted for')
}
function stopped(S){
 const before=structuredClone(S),meter=usbMeter(S);
 assert.equal(meter.total,0);
 assert(meter.ports.every(p=>p.watts===0));
 assert.equal(usbAdvance(S,YEAR),false);
 assert.deepEqual(S,before,'No charge or catch-up time while stopped')
}

test('USB 下限仅接受四档，拒绝损坏数据，旧档保留余额与小数秒',()=>{
 assert.equal(usbRestore().floor,0);
 const S=station(25,true);
 act(S,'priority:mac');advance(S,1.25);
 assert.equal(S.usb.carry,.25);
 assert.equal(S.usb.reserve,usbUnit-200);
 const old=structuredClone(S.usb);
 delete old.floor;
 assert.deepEqual(usbRestore(old),S.usb);
 for(const n of [12,24,36,0]){setFloor(S,n);reload(S)}
 setFloor(S,24);
 const before=structuredClone(S);
 for(const arg of ['floor','floor:','floor:00','floor:012','floor: 12','floor:+12','floor:-12',
  'floor:12.0','floor:20','floor:48','floor:24:0','floor:NaN','floor:__proto__']){
  assert.throws(()=>act(S,arg),arg);
  assert.deepEqual(S,before)
 }
 for(const floor of [-1,1,12.5,20,37,48,NaN,Infinity,'24',null,true,[],{}]){
  assert.throws(()=>usbRestore({...structuredClone(S.usb),floor}),/充电站存档/)
 }
});

test('车电达到下限后用完已付余额，补电与降低下限均可恢复',()=>{
 const S=station(25);
 setFloor(S,24);
 advance(S,.25);reload(S);advance(S,.75);
 assert.equal(S.bag.energy,24);
 assert.equal(S.usb.reserve,89970);
 assert.equal(usbMeter(S).total,30);
 advance(S,2998);reload(S);
 assert.equal(S.usb.reserve,30);
 advance(S,YEAR);
 assert.equal(S.usb.battery.mac,41);
 assert.equal(S.usb.progress.mac,0);
 assert.equal(S.bag.energy,24);
 assert.equal(S.usb.reserve,0);
 stopped(S);reload(S);stopped(S);
 S.bag.energy=23;stopped(S);
 S.bag.energy=24;stopped(S);
 S.bag.energy=25;
 assert.equal(usbMeter(S).total,30);
 advance(S,1);
 assert.equal(S.bag.energy,24);
 assert.equal(S.usb.reserve,89970);
 advance(S,YEAR);stopped(S);
 setFloor(S,12);
 assert.equal(usbMeter(S).total,30);
 advance(S,1);
 assert.equal(S.bag.energy,23)
});

test('五口共享最后不足一秒的余额，车电低于下限时不补扣',()=>{
 for(const energy of [0,11,12]){
  const S=station(energy,true);
  act(S,'priority:mac');setFloor(S,12);
  S.usb.reserve=37;reload(S);
  const ports=usbMeter(S).ports;
  assert.deepEqual(ports.map(p=>p.watts),[140,23,22,10,5]);
  const before=structuredClone(S.usb);
  advance(S,YEAR);
  assert.deepEqual(ports.map(p=>deviceEnergy(S.usb,p.device)-deviceEnergy(before,p.device)),[25,5,4,2,1]);
  assert.equal(S.usb.reserve,0);
  assert.equal(S.bag.energy,energy);
  stopped(S);reload(S)
 }
});

test('手动暂停优先，调档、补电、换机与重新接线均保留相应设置',()=>{
 const S=station(24);
 setFloor(S,24);act(S,'pause');reload(S);
 assert.match(usbMeter(S).ports[0].reason,/暂停/);stopped(S);
 setFloor(S,12);S.bag.energy=40;stopped(S);
 act(S,'pause');advance(S,1);
 setFloor(S,36);act(S,'pause');
 const credit=S.usb.reserve;
 for(const cmd of ['buy:desk','equip:mini']){
  act(S,cmd);act(S,'auto');reload(S);
  assert.equal(S.usb.floor,36);
  assert.equal(S.usb.reserve,credit);
  assert.equal(S.usb.paused,true);stopped(S)
 }
 // Both purchases included a short cable, so automatic wiring uses both ports.
 act(S,'pause');assert.deepEqual(usbMeter(S).ports.map(p=>p.watts),[30,30]);advance(S,1);
 assert.equal(S.usb.reserve,credit-60);
 assert.equal(S.bag.energy,39)
});

test('超长结算等价于分段读档和无保护的相同可用电量，充满后不多扣',()=>{
 const S=station(40,true);
 act(S,'priority:mac');setFloor(S,36);
 S.usb.reserve=37;reload(S);
 const short=structuredClone(S),free=structuredClone(S);
 setFloor(free,0);free.bag.energy-=36;
 advance(S,YEAR);stopped(S);
 assert.equal(S.bag.energy,36);
 assert.equal(S.usb.reserve,0);
 assert(Object.values(S.usb.battery).some(n=>n<100));
 for(let i=0;i<120&&usbMeter(short).total;i++){
  advance(short,60);reload(short)
 }
 assert.deepEqual(short,S);
 advance(free,YEAR);stopped(free);
 setFloor(S,0);free.bag.energy+=36;
 assert.deepEqual(free,S);
 setFloor(S,24);advance(S,YEAR);
 assert(Object.values(S.usb.battery).every(n=>n===100));
 assert.equal(S.bag.energy,35);
 assert(S.usb.reserve>0);
 stopped(S);reload(S)
});
