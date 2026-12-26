'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
test('guard clears ten collars, trellis strings, pedestrian path and new shoots on its return',()=>{
 const T=require('three'),{RoundedBoxGeometry}=require('three/examples/jsm/geometries/RoundedBoxGeometry.js');
 const {mergeGeometries}=require('three/examples/jsm/utils/BufferGeometryUtils.js');
 const read=file=>fs.readFileSync(path.join(__dirname,'../../src',file),'utf8');
 const base=read('core/init.js'),helpers=base.slice(base.indexOf(' function group('),base.indexOf(' function canvasMap('));
 const src=read('cabin/nursery.js').replace('return {frame,cut,','return {root,knife,tool,stations,frame,cut,');
 const S={deck:true,expanded:true,crop:4,nextCrop:2,cropKind:2},clips=[];
 const deps={T,RoundedBoxGeometry,mergeGeometries,S,mats:new Map(),emit:[],pi:Math.PI,tau:2*Math.PI,Q:Math.PI/2,
  V:(...p)=>new T.Vector3(...p),canvasMap:()=>new T.Texture(),metal:()=>new T.MeshStandardMaterial(),
  brass:0,bronze:0,oak:0,player:'gardener',terminal:false,inMotion:false,renderer:{shadowMap:{}},
  workshopMod:require('../../src/systems/workshop.mjs'),cue:(key,v)=>clips.push(v.z),
  document:{createElement:()=>({dataset:{},firstChild:{},querySelectorAll:()=>Array.from({length:3},()=>({setAttribute(){}}))})},
  $:()=>({append(){}})};
 const api=Function(...Object.keys(deps),helpers+src+'\nreturn makeNursery')( ...Object.values(deps))(
  new T.Group(),(a,b,t)=>T.MathUtils.smoothstep(t,a,b));
 const {root,knife,tool,stations}=api;
 const {terraceEdge}=require('../../src/systems/rv-mods.mjs'),box=g=>new T.Box3().setFromObject(g,true);
 api.frame(true,0);root.updateMatrixWorld(true);
 const ripe=stations.filter(r=>r.cherry.visible);assert.equal(ripe.length,7);assert(ripe.every(r=>r.big.visible));
 for(const r of ripe)assert(box(r.cherry).max.y<1.8785);
 assert(terraceEdge(0,1.49)-box(tool).max.x>.222);
 S.crop=0;api.cut();
 const shoots=stations.map(r=>box(r.sprout));let returning=false;
 for(let i=0;i<340;i++){
  api.frame(true,1/120);root.updateMatrixWorld(true);
  const head=box(knife);
  assert(head.min.y>.763&&head.min.x>root.position.x-.175+.0031);
  if(i>=218&&i<=301){
   returning=true;assert(knife.rotation.z<-.42);
   // The rotated face rises at -tan(angle) mm per mm from the pivot.
   const pivot=knife.getWorldPosition(new T.Vector3());
   for(const shoot of shoots)if(head.max.z>=shoot.min.z&&head.min.z<=shoot.max.z)
    assert(shoot.max.y<pivot.y+(shoot.max.x-pivot.x)*Math.tan(knife.rotation.z)-.009)
  }
 }
 assert(returning&&!api.busy);assert.equal(clips.length,5);assert(stations.every(r=>r.sprout.visible&&!r.cherry.visible));
 for(let i=0;i<5;i++)assert(Math.abs(clips[i]-(2-i)*.464)<.02);
 assert.equal(knife.rotation.z,0)
});
