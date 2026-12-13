// Check the real incident controller and cloth vertices without a GPU.
'use strict';
const T=require('three'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const init=read('src/core/init.js'),helpers=init.slice(init.indexOf('function group('),init.indexOf('function batch('));
const scene={
 T,pi:Math.PI,tau:Math.PI*2,Q:Math.PI/2,V:(...a)=>new T.Vector3(...a),far:new T.Group(),mats:new Map(),
 S:{site:0,event:null},tour:{active:false,lowFlash:false},flight:{active:false},inMotion:false,here:()=>({trace:'radiation'}),
 animators:[],gustForce:()=>.78,skyNight:()=>0,horizon:{},skyParams:'',geomV:'',tm:{value:1},
 // Only animation transforms are under test. Skip textures and edge bevels.
 canvasMap:()=>null,RoundedBoxGeometry:T.BoxGeometry
};
const {phase,light}=vm.runInNewContext(helpers+'\n'+read('src/encounters/quarantine.js')+
 '\nbuildWatch(()=>{},null,()=>{});({phase:cordonPhase,light:cordonLight.value})',scene);
const vec=new T.Vector4(),checkDark=()=>assert.deepEqual(light.toArray(),[0,0,0,0]);
for(let i=0;i<3400;i++){
 const t=i/100;
 const {x,z}=phase(vec,'infection',t,false);
 assert(x>=0&&x<=1&&z>=0&&z<=1);
 assert.equal(z===1,t>=4.69);
 assert(Math.abs(phase(vec,'infection',t,true).x-x*.26)<1e-10);
 const {y,w}=phase(vec,'radiation',t,false);
 assert(y>=0&&y<=1&&Math.abs(w)<=1);
 assert(Math.abs(phase(vec,'radiation',t+16.7,false).y-y)<1e-9)
}
const tick=dt=>scene.animators[0](1,dt);
scene.S.event={kind:'infection'};scene.inMotion=true;tick(10);checkDark();
scene.inMotion=false;tick(.6);
let motor;
scene.far.traverseVisible(o=>{if(o.isGroup&&o.position.y===1.111)motor=o});
assert(motor.rotation.z>1);
tick(5.3);assert(Math.abs(motor.rotation.z)<.001);
scene.S.event={kind:'radiation'};tick(7.6);
assert.equal(light.y,1);assert.equal(light.z,0);
let sock;
scene.far.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.position.count===37*22)sock=o});
const cloth=()=>sock.geometry.attributes.position.array.slice(),raised=cloth();
tick(8.1);const resting=cloth();
assert.deepEqual(raised.slice(0,66),resting.slice(0,66));
assert(raised.at(-2)>resting.at(-2)+.15);
tick(3600);const old=cloth();tick(1/60);
assert(cloth().every((value,i)=>Number.isFinite(value)&&Math.abs(value-old[i])<.062));
for(const obj of [scene.tour,scene.flight]){
 obj.active=true;tick(.1);checkDark();obj.active=false
}
scene.S.event=null;tick(.1);checkDark();
scene.S.event={kind:'virus'};tick(.1);checkDark();
console.log('PASS gate motion, low flash, two dust cycles, cloth anchors, one-hour phase and exit');
