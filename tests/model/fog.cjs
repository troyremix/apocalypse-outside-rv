// Check the actual incident, light timing and world-space pick with no GPU.
'use strict';
const T=require('three'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.resolve(__dirname,'../..',f),'utf8');
const init=read('src/core/init.js'),V=(...a)=>new T.Vector3(...a);
const S={site:0,event:null},scene={
 T,V,S,pi:Math.PI,tau:2*Math.PI,Q:Math.PI/2,far:new T.Group(),mats:new Map(),animators:[],
 tour:{active:false,lowFlash:false},flight:{active:false},inMotion:false,here:()=>({trace:'virus'}),
 gustForce:()=>0,skyNight:()=>0,horizon:{},skyParams:'',geomV:'',tm:{value:1},
 canvasMap:()=>null,RoundedBoxGeometry:T.BoxGeometry
};
const {bus,pick}=vm.runInNewContext(init.slice(init.indexOf('function group('),init.indexOf('function batch('))+
 read('src/encounters/quarantine.js')+'\nbuildWatch(()=>{},null,()=>{});({bus:fogBus.value,pick:fogCoachHit})',scene);
const tick=dt=>scene.animators[0](1,dt);
const desk=V(-.124,1.188,-.343);
const point=(x,y,z)=>new T.Ray(desk,V(x,y,z).sub(desk).normalize());
const center=point(-.94,1.44,-8.93);
const hidden=()=>{assert.equal(pick(center),null);assert.equal(bus.x,0);assert.equal(bus.y,0)};
tick(.1);hidden();
S.event={kind:'virus'};tick(8);
const hit=pick(center);
assert.equal(hit.kind,'coachRadio');assert(hit.t>6&&hit.t<8);
assert.equal(pick(point(4,1,-6)),null);
assert.equal(pick(point(-.5,5,-6)),null);
assert.equal(pick(new T.Ray(V(4,1,0),V(-.53,0,-1).normalize())),null);
assert(bus.x>0&&bus.x<.05&&bus.y===0);
assert(bus.z>.7&&bus.z<1.3&&bus.w< -5&&bus.w> -7);
S.event.answered=true;tick(.8);
assert(bus.x>.23&&bus.x<.6&&bus.y===0);
S.blinds=true;tick(10);
assert.equal(pick(center),null);assert.equal(bus.y,0);
S.blinds=false;tick(2.5);
assert(Math.abs(bus.y-.5)<1e-6&&bus.x>.9&&bus.x<=1);
for(const mode of [scene.tour,scene.flight]){
 mode.active=true;tick(2);hidden();
 mode.active=false;tick(0);assert(Math.abs(bus.y-.5)<1e-6)
}
tick(3600);assert.equal(bus.y,1);
S.event={kind:'virus'};assert.equal(pick(center),null);tick(6);
assert.equal(bus.y,0);assert(bus.x<.05);
S.travel=true;tick(1);hidden();
S.travel=false;S.event={kind:'storm'};tick(1);hidden();
S.event=null;tick(1);hidden();
console.log('PASS coach pick, event lifetime, lamp sequence, source position and occlusion');
