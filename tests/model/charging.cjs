// Run the pure ESM USB module against an isolated coach battery and ticket balance.
const assert=require('node:assert/strict');
const charging=require('../../src/systems/charging.mjs');
const {usbRestore,usbDevices,usbCables}=charging;
const S={bag:{energy:82,cash:70}};
const check=(ok,reason)=>{if(!ok)throw Error(reason)};
const spend=cost=>{check(S.bag.cash>=cost.cash,'路票不足');S.bag.cash-=cost.cash};
const usbMeter=()=>charging.usbMeter(S);
const usbAction=(arg,fn)=>charging.usbAction(S,arg,fn,{discount:n=>n,spend});
const usbAdvance=seconds=>charging.usbAdvance(S,seconds);
const act=s=>usbAction(s,check);
const reject=s=>{const before=structuredClone(S);assert.throws(()=>act(s));assert.deepEqual(S,before)};
const reset=()=>{S.usb=usbRestore();S.bag={energy:82,cash:70}};
const reload=()=>{const clean=usbRestore(JSON.parse(JSON.stringify(S.usb)));assert.deepEqual(clean,S.usb);S.usb=clean};
const watts=()=>usbMeter().ports.map(p=>p.watts);
const stored=()=>S.bag.energy*90000+S.usb.reserve+Object.values(usbDevices).reduce(
 (sum,d)=>sum+S.usb.battery[d.id]*d.wh*36+S.usb.progress[d.id],0);
function limits(){
 const {hub,ports,total}=usbMeter();
 assert(total<=hub.watts&&total===ports.reduce((n,p)=>n+p.watts,0));
 for(const [i,p] of ports.entries()){
  assert(Number.isInteger(p.watts)&&p.watts>=0&&p.watts<=hub.ports[i]);
  if(!p.device||p.percent===100)assert.equal(p.watts,0);
  else assert(p.watts<=usbCables[p.cable].watts&&p.watts<=usbDevices[p.device].watts&&(!p.limit||p.watts<=p.limit))
 }
}
reset();
assert.deepEqual(usbMeter(),{hub:null,total:0,ports:[]});
assert.equal(usbAdvance(7200),false);reload();
for(const bad of ['buy:__proto__','buy:toString','equip:desk','use:constructor','link:0:mac:pro','auto'])reject(bad);
act('buy:desk');assert.equal(S.bag.cash,36);assert.equal(S.usb.cables.soft,1);
reject('buy:desk');reject('buy:tower');
act('link:0:mac:soft');assert.deepEqual(watts(),[30,0,0]);
reject('link:1:iphone:soft');reject('link:0:mac:pro');
act('buy:braid');act('link:0:mac:braid');assert.deepEqual(watts(),[100,0,0]);
act('buy:pro');act('link:0:mac:pro');assert.deepEqual(watts(),[140,0,0]);
for(const bad of ['link:1:mac:soft','link:4:iphone:soft','priority:ipad','limit:0:-1','limit:1:101','limit:2:1.5','limit:2:0:extra','unlink:2'])reject(bad);
act('limit:0:60');act('limit:1:20');reload();
act('link:1:ipad:braid');act('link:2:iphone:soft');assert.deepEqual(watts(),[60,20,30]);
act('auto');assert.deepEqual(watts(),[75,35,30]);
act('priority:mac');assert.deepEqual(watts(),[140,0,0]);
act('limit:0:95');assert.deepEqual(watts(),[95,23,22]);limits();
act('priority:');act('auto');assert.deepEqual(watts(),[75,35,30]);
act('pause');reload();
const paused=structuredClone(S);
assert.equal(usbAdvance(600),false);assert.deepEqual(S,paused);assert.deepEqual(watts(),[0,0,0]);
act('pause');act('priority:ipad');act('unlink:1');assert.equal(S.usb.priority,'');
act('buy:mini');act('auto');assert.deepEqual(watts(),[35,30]);
act('equip:desk');assert.deepEqual(watts(),[0,0,0]);assert.deepEqual(S.usb.cables,{soft:2,braid:1,pro:1});reload();

// The five-port build is obtainable on the original 70-ticket starting budget.
reset();
for(const part of ['tower','pro','braid','soft','soft'])act('buy:'+part);
act('auto');assert.equal(S.bag.cash,6);assert.deepEqual(watts(),[120,35,30,10,5]);
act('priority:buds');act('auto');assert.deepEqual(watts(),[120,35,30,10,5]);
act('priority:mac');assert.deepEqual(watts(),[140,23,22,10,5]);
const before=stored();const initial=structuredClone(S);
usbAdvance(3600);limits();assert.equal(stored(),before);
const long=structuredClone(S);
Object.assign(S,initial);
for(let i=0;i<60;i++){usbAdvance(60);limits();reload();assert.equal(stored(),before)}
assert.deepEqual(S,long);
usbAdvance(86400);limits();assert.equal(stored(),before);assert.equal(usbMeter().total,0);
for(const d of Object.keys(usbDevices))assert.equal(S.usb.battery[d],100);
assert.equal(usbAdvance(3600),false);
reject('use:iphone');
const original=S.usb.battery.iphone,wallpaper='data:image/jpeg;base64,/9j/abc=';
charging.usbAction(S,'use:iphone',check,{wallpaper});
assert.equal(S.usb.battery.iphone,original-20);reload();
assert.equal(S.usb.wallpaper,wallpaper);
assert.equal(usbRestore({...S.usb,wallpaper:'https://invalid.example/'}).wallpaper,'');
S.usb.battery.iphone=original;
act('use:mac');assert.equal(S.usb.battery.mac,80);assert.equal(usbMeter().total,140);
usbAdvance(300);assert.equal(usbMeter().total,49);
usbAdvance(360);assert.equal(usbMeter().total,21);
usbAdvance(1200);assert.equal(usbMeter().total,0);reload();

// Preserve paid partial energy through unplugging, save/load and total blackout.
reset();act('buy:mini');act('auto');S.bag.energy=1;
const balance=stored();
usbAdvance(.25);reload();usbAdvance(.75);assert.equal(S.bag.energy,0);assert.equal(S.usb.reserve,90000-30);
act('unlink:0');assert.equal(usbAdvance(60),false);reload();
act('auto');usbAdvance(6000);assert.equal(S.usb.reserve,0);assert.equal(S.bag.energy,0);
assert.equal(S.usb.battery.mac,41);assert.equal(stored(),balance);assert.equal(usbMeter().total,0);
S.bag.energy=1;assert.equal(usbMeter().total,30);
act('buy:pro');act('auto');usbAdvance(7200);assert.equal(stored(),balance+90000);assert.equal(S.bag.energy,0);
assert.equal(S.usb.reserve,0);assert.equal(usbMeter().total,0);reload();

// Invalid saves must not mint cables, link the same device twice, or grant charge.
for(const corrupt of [
 u=>u.links[1].device=u.links[0].device,u=>u.links[1].cable='pro',u=>u.cables.soft=0,
 u=>u.links[0].limit=66,u=>u.links.push({}),u=>u.battery.ipad=101,u=>u.progress.mac=-1,
 u=>u.reserve=90000,u=>u.paused='false',u=>u.hub='tower',u=>u.owned.push('mini'),u=>u.owned[0]='__proto__'
]){
 const dirty=structuredClone(S.usb);corrupt(dirty);assert.throws(()=>usbRestore(dirty),/充电站存档/)
}
reset();act('buy:mini');act('link:0:mac:soft');
for(let i=0;i<20;i++){usbAdvance(60);reload()}
assert.equal(S.usb.battery.mac,26);
assert.equal(S.usb.reserve,54000);assert.equal(S.bag.energy,81);
console.log('PASS charging purchases, wiring, watt sharing, taper, pause, energy conservation and save validation');
