'use strict';
const assert=require('node:assert/strict'),T=require('three'),fs=require('node:fs');
const {conditions,surfaceLevel,channel,lifeline}=require('../../src/systems/layby-days.mjs');
const lane=require('../../src/systems/roadside-crowd.mjs');
const read=f=>fs.readFileSync(require('node:path').join(__dirname,'../../src',f),'utf8');
const V=(...a)=>new T.Vector3(...a),group=(parent,x=0,y=0,z=0,yaw=0)=>{
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=yaw;return g
};
require('node:test')('外海风场 · 海面网格、航标、叶尖入海和百日复位',()=>{
const [X,Y,Z]=JSON.parse(read('travel/roadside-stops.js').split("name:'外海风场'")[1].match(/aim:(\[[^\]]*\])/)[1]);
const far=new T.Group(),root=group(far,X,Y,Z,Math.atan2(-X,-Z)),focus={point:V(X,Y,Z)},hull=new T.Vector4(),reflection=hull.clone(),updates=[],prises=group(root);
const layAge={day:1},horizon={tide:{value:0}},gustForce=()=>.921;
const floatLine={height:eval('('+read('encounters/flood-rescue.js').match(/function height\(x,z,t,[\s\S]+?\n }/)[0]+')')};
const ride=eval('('+read('world/roadside-landmarks.js').match(/function ride\(body,keel\)[\s\S]+?\n  }/)[0]+')');
const Q=Math.PI/2,pi=Math.PI,tau=Math.PI*2;
const oceanGrid=eval('('+read('encounters/hazards.js').match(/function oceanGrid\(n,m\)[\s\S]+?\n }/)[0]+')');
const hi=oceanGrid(257,217),lo=oceanGrid(111,96);
const water=new T.Mesh(hi,new T.ShaderMaterial({uniforms:{layHull:{value:hull}}}));far.add(water);
const prefs={steady:{checked:false},lowFlash:{checked:false}};
const env={T,V,far,group,Q,pi,tau,clamp:T.MathUtils.clamp,lerp:T.MathUtils.lerp,horizon,gustForce,layAge,canvasMap:()=>null,$:key=>prefs[key],skyParams:'',windClock:{value:0}};
for(const n of ['climate','tm','gale','squall','downpour','dayTint','surfacePx'])env[n]={value:0};
const build=new Function(...Object.keys(env),read('world/outer-wind.js')+'\nreturn outerWind')(...Object.values(env));
let seed=47154+10*803;
const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);

build({root,focus,prises,updates,r,hull,reflection,ride});

const U=root.getObjectByName('Cross sea').material.uniforms;
const step=(day,t,tide,done)=>{
 layAge.day=day;env.windClock.value=t*1.34;
 horizon.tide.value=tide;
 const sea=surfaceLevel(conditions(10,day).rise,tide,t);
 for(const fn of updates)fn(t,done,sea);
 assert.equal(hull.w,1);assert.equal(Math.sign(reflection.w),done?1:-1);
 assert.equal(root.getObjectByName('T-04 • salvage plate').parent.visible,!done);
 assert.equal(U.sea.value,sea);
 assert.equal(U.rescue.value===0,!done);
 return sea
};
for(const grid of [hi,lo,hi]){
 water.geometry=grid;step(1,0,0,false);
 let triangles=0,draws=0,points=0;
 root.traverseVisible(o=>{
  if(!o.geometry)return;
  draws++;
  if(o.isMesh)triangles+=o.geometry.index.count/3;else points+=o.geometry.attributes.position.count;
  for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite),o.name);
 });

 assert(triangles<150000&&draws<=22)
}
const bodies=[];
root.traverse(o=>{if(o.isMesh&&o.name!=='Cross sea')bodies.push(o)});
const samples=new Map(),p=V(),q=V(),b=new T.Box3();
let excursion=0,margin=Infinity,inSea=0,nearest=-100,limit=0,closest=100,tideSeen=0;
for(let day=1;day<=100;day++){
 let t=day*.217;
 for(const tide of [0,1]){
  const sea=step(day,t,tide,day%2===1);
  const spread=Math.hypot(focus.point.x-X,focus.point.z-Z);
  excursion=Math.max(excursion,spread);
  assert(spread<1.68*.5,'target could leave E radius');
  for(const eye of [V(-.018,1.342,-.473),V(-.974,1.947,-1.278),V(-.024,1.426,-1.287)]){
   const contact=eye.clone().lerp(focus.point,(-1.79-eye.z)/(focus.point.z-eye.z));
   margin=Math.min(margin,contact.x+1.54,2.55-contact.x,contact.y-.82,2.193-contact.y);
   assert(margin>0,'ray misses the clear part of the pane')
  }
  const bottom=Math.min(...U.tips.value.map(v=>v.y));
  if(!tide){
   if(!inSea&&bottom-sea<0)inSea=day;
   if(!tideSeen&&bottom<1.03)tideSeen=day;
   if([1,10,25,26,39,50,54,56,59,67,80,100].includes(day))console.log('day',day,'normal tip clearance',+(bottom-sea).toFixed(2),'hub',U.hub.value.toArray().map(x=>+x.toFixed(2)));
   samples.set(day,bodies.map(o=>o.matrixWorld.toArray()))
  }
  for(const o of bodies){
   b.setFromObject(o,true);
   nearest=Math.max(nearest,b.max.z);
   assert(b.max.z< -8.63,o.name+' encroaches on debris and rescue zone');
   if(b.max.z>=lane.rail-.5)assert(b.max.x<lane.apron-.45,o.name+' encroaches on footpath');
   if(o.name==='T-04 • rotor'){
    const pos=o.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
     p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
     q.copy(p);q.y=Math.min(5.6,Math.max(sea,p.y));q.x=1.078;q.z=-42.89;
     closest=Math.min(closest,p.distanceTo(q))
    }
   }
   if(o.name==='Slow rotor'||o.name==='Switchyard and outer rows'){
    const pos=o.geometry.attributes.position;
    for(let i=0;i<pos.count;i++)limit=Math.max(limit,p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld).length())
   }
  }
 }
}
assert(limit<81.85&&closest>1.264&&inSea>26&&inSea<90);

for(let day of [59,8,1,25,54,100,42]){
 step(day,day*.217,0,day%2===1);
 assert.deepEqual(bodies.map(o=>o.matrixWorld.toArray()),samples.get(day))
}
prefs.steady.checked=true;step(10,11,0,true);
const pilot=U.pilot.value;
const wheels=bodies.filter(o=>/rotor/i.test(o.name)),poses=wheels.map(o=>o.matrixWorld.toArray());
step(10,157,0,true);assert.deepEqual(wheels.map(o=>o.matrixWorld.toArray()),poses);assert.equal(U.pilot.value,pilot);assert.equal(U.motion.value,0);
let z=-100;for(let j=0;j<12;j++)for(let t=0;t<62;t+=.031){
 channel(p,j,3.11,t,1);z=Math.max(z,-p.z);
 lifeline(q,1,t,j/12,.63);z=Math.max(z,-q.z)
}
assert(nearest+z< -1.48,nearest+' '+z);
});
