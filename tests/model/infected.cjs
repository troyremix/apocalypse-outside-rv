// Exercise the actual skinning atlas, not an approximation of the walkers.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),T=require('three');
const source=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const env=source('src/encounters/hazards.js'),take=(a,b)=>env.slice(env.indexOf(a),env.indexOf(b,env.indexOf(a)));
const context={T,tau:Math.PI*2,Q:Math.PI/2,V:(...a)=>new T.Vector3(...a),lerp:T.MathUtils.lerp,clamp:T.MathUtils.clamp,
 procession:new T.Group(),walkers:[],imprints:{setMatrixAt(){}},h:{swarm:{value:1}},crowdMat:new T.MeshBasicMaterial(),
 rand:()=>.4,people:44,hazardTime:20,nextImpact:23,impactTime:20,tapper:0,paneStrike:{x:-.269}};
const code=[source('src/encounters/infected.js'),take('const atlas=new T.DataTexture','const crowdMat='),take('const coatColors=','function crowd(time)'),
 'initCrowd();({rescueSweep,rescueLight,styles,atlas,bind,moveWalker})'].join('\n');
const {rescueSweep,rescueLight,styles,atlas,bind,moveWalker}=vm.runInNewContext(code,context);
for(const g of styles){
 const p=g.getAttribute('position');
 for(const key of ['position','normal','joint','color'])assert(g.getAttribute(key).array.every(Number.isFinite));
 assert(g.index.array.every(i=>i<p.count));
}
const lamp=rescueLight.value;
let min=0,max=0,worst=0;
for(let i=0;i<240;i++){
 const t=i/24;
 rescueSweep.beam(t,true,false);
 min=Math.min(min,lamp.x);max=Math.max(max,lamp.x);
 const brightness=lamp.y;
 assert(brightness>=0&&brightness<=.921);
 rescueSweep.beam(t,true,true);assert.equal(lamp.y,.32*brightness);
 rescueSweep.beam(t,false,false);assert.equal(lamp.y,0);
 for(const side of [0,1]){
  const x=context.paneStrike.x=side?.92:-.269;
  const row=context.walkers[side];row.phase=t;row.wobble=1.4+1.62*((i*.733)%1);
  moveWalker(row,side,20);
  const joint=side?5:11;
  const hand=bind[joint].clone().add(new T.Vector3(0,-.066,0));
  hand.applyMatrix4(new T.Matrix4().fromArray(atlas.image.data,(side*15+joint)*16));
  worst=Math.max(worst,Math.hypot(hand.x-x,hand.y-1.25));
  assert(hand.z< -1.80);
 }
}
assert(min< -1.55&&max>2.07);
console.log('Peak palm offset in metres',worst);
assert(worst<.018);
console.log('PASS 480 impacts, four geometry sets, normal and low-flash sweeps and exit');
