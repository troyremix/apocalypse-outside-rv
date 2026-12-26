'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const T=require('three'),{mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js');
const {RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js');
const roadside=require('../../src/systems/layby-days.mjs');
const read=f=>require('node:fs').readFileSync(path.join(__dirname,'../..','src',f),'utf8');

test('mall and aid station weathering follows the calendar and levels off',()=>{
 for(const [id,keys] of [[7,['damp','rust','slip','outage']],[8,['snow','rime','sag']]]){
  const days=new Set();let prior=roadside.conditions(id,1);
  for(let day=1;day<=117;day++){
   const a=roadside.conditions(id,day);days.add(a.note);
   assert.equal(a.views.length,2);assert.deepEqual(roadside.conditions(id,day),a);
   for(const k of keys){
    assert(a[k]>=prior[k]&&a[k]<=1+1e-8);
    if(day<=100&&day>1&&keys[0]===k)assert(a[k]>prior[k])
   }
   prior=a
  }
  assert.equal(days.size,5);
  for(const k of keys)assert.equal(roadside.conditions(id,1e6)[k],prior[k])
 }
 assert(roadside.conditions(7,33).slip<.03);assert(roadside.conditions(7,34).slip>.21);
 assert(roadside.conditions(8,24).sag<.18);assert(roadside.conditions(8,25).sag>.73)
});
test('tent guy stakes stay on the ground and loaded wall panels stay upright',()=>{
 const p={};
 for(const day of [1,8,24,25,26,58,100]){
  const {sag}=roadside.conditions(8,day);
  for(const x of [-3.125,-2.41,-1.15,0,1.15,2.41,3.125]){
   for(const z of [-4.16,-2.2,-.48,.44,1.171]){
    let prev=-1;
    for(let j=0;j<=120;j++){
     const y=.03*j;roadside.canvasLoad(p,x,y,z,sag);
     if(j<=1)assert.deepEqual(p,{x,y,z});
     assert(p.y>prev&&p.y<=y);prev=p.y
    }
   }
  }
 }
});

// Bake the real merged geometry, without a renderer. Textures do not affect
// the shoulder envelope, attachment points, power or pickup ray.
test('curtain and drift never obstruct either recovery, visits share no residual light',()=>{
 const init=read('core/init.js'),hazards=read('encounters/hazards.js'),road=read('travel/roadside-stops.js');
 const V=(...a)=>new T.Vector3(...a);
 const s={
  T,V,Q:Math.PI/2,tau:Math.PI*2,pi:Math.PI,clamp:T.MathUtils.clamp,mergeGeometries,RoundedBoxGeometry,
  far:new T.Group(),mats:new Map(),tm:{value:0},climate:{value:0},horizon:{},S:{finds:0},skyNight:()=>1,
  outdoorShader:new T.MeshBasicMaterial(),canvasMap:()=>null,geomV:'',skyParams:'',dayPlanMod:{roadside},
  layAge:null,stopFocus:null,light:new T.Vector4()
 };
 const step=vm.runInNewContext([
  init.slice(init.indexOf('function group('),init.indexOf('function batch(')),
  hazards.slice(hazards.indexOf('function pack('),hazards.indexOf('// Two distant loading')),
  road.slice(0,road.indexOf('const lay=')),
  'const recovered=n=>S.finds & (1<<(n-1));',
  read('world/winter-turnout.js'),read('world/last-turnout.js'),read('world/roadside-landmarks.js'),
  'buildScenery(pack,null,()=>({value:0}),{},{},light)'
 ].join('\n'),s);
 const eye=V(-.018,1.342,-.473);
 const tick=(n,d,t)=>{s.layAge=roadside.conditions(n,d);step(t,-1.31);s.far.updateMatrixWorld(true)};
 const powered=[];
 for(const n of [7,8]){
  s.S.finds=0;
  for(const day of [1,7,24,25,33,34,58,100,1000,1]){
   tick(n,day,day);
   assert.equal(s.stopFocus.id,n);
   const live=[],anchor=s.stopFocus.point;
   s.far.traverseVisible(o=>{if(o.isMesh)live.push(o)});
   for(const o of live){
    const geo=o.geometry;geo.computeBoundingBox();
    const box=geo.boundingBox.clone().applyMatrix4(o.matrixWorld);
    assert(Number.isFinite(box.min.y+box.max.y));
    // Wide merged snowbanks extend towards the rear in the rotated box.
    // Measure actual vertices against the coach side at z=-1.8, not an
    // empty corner of the box. Triangles stay inside that half-space.
    if(box.max.z> -3.76){
     const pt=V(),a=geo.attributes.position;
     for(let j=0;j<a.count;j++){
      pt.fromBufferAttribute(a,j).applyMatrix4(o.matrixWorld);
      if(pt.y>-.84)assert(pt.z< -3.76,'cab space stays clear')
     }
    }
    if(geo.attributes.color)assert(geo.attributes.normal.count===geo.attributes.color.count)
   }
   const ray=new T.Raycaster(eye,anchor.clone().sub(eye).normalize());
   const hit=ray.intersectObjects(live,false)[0];
   assert(hit&&hit.point.distanceTo(anchor)<.516,'center ray hits the actual case or beacon')
  }
  const before=s.light.w;
  s.S.finds=1<<(n-1);tick(n,100,110);tick(n,100,115);
  assert(s.light.w>before&&s.light.w>0);powered.push(s.light.clone());
  tick(0,100,116);assert.equal(s.light.w,0);assert.equal(s.stopFocus,null);
  assert(!s.far.children.some(o=>o.visible))
 }
 assert.equal(s.far.children.length,2);
 assert(powered[0].x>3&&powered[1].x<0)
})
