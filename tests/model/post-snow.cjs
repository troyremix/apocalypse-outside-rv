const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const vm=require('node:vm'),T=require('three');
const src=fs.readFileSync(path.join(__dirname,'../../src/weather/post-snow.js'),'utf8');
const roofs=new T.Group(),cap=new T.Float32BufferAttribute([-2,.12,0,1,.12,0],3);
let checkpoints=0,sounds=0;
const ctx={T,pi:Math.PI,lerp:T.MathUtils.lerp,RoundedBoxGeometry:T.BoxGeometry,
 group(parent,x,y,z,yaw){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=yaw;parent.add(g);return g},
 horizon:{night:{value:0}},surfacePx:{},skyNight:()=>0,snowStation:()=>ctx.S.site===0,
 citySky:null,tour:{active:false},S:{site:0,snowTime:1},snowFrac:0,
 saveRoad:()=>checkpoints++,ambientSound:()=>sounds++};
const ledge=vm.runInNewContext(src+';postSnow',ctx)(roofs,cap,{value:{w:.94}});
const [slabs,powder]=roofs.children[0].children;
function tick(n){ctx.S.snowTime=n;ledge();return Array.from(slabs.instanceMatrix.array)}
tick(1);ctx.S.skyHold=true;
const old=tick(1318);
for(let n=0;n<90;n++)assert.deepEqual(tick(1318),old);
ctx.S.skyHold=false;
for(let n=1319;n<=1346;n++)tick(n);
const held=tick(1347);
assert.notDeepEqual(old,held);
ctx.S.skyHold=true;
for(let n=0;n<90;n++)assert.deepEqual(tick(1347),held);
assert.equal(sounds,0);ctx.S.skyHold=false;
tick(1351);assert(powder.visible);
const after=tick(1400);
assert(!powder.visible&&cap.getY(1)===0&&cap.getY(0)>0);
for(let i=0;i<slabs.count;i++)assert(Math.abs(after[16*i+13]+2)<.09);
ctx.S={site:0};assert.deepEqual(tick(1336),after);
for(let n=1337;n<1801;n++)tick(n);
assert.equal(checkpoints,1);assert.equal(sounds,1);
ctx.S.site=1;tick(1335);tick(1336);
assert.equal(checkpoints,1);assert(!roofs.children[0].visible);
ctx.S.site=0;assert.deepEqual(tick(1),old);assert(cap.getY(1)>0);
console.log('Snow ledge holds, settles on the catwalk, and stays bare on reload.');
