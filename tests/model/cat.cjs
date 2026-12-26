'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {warmSpot}=require('../../src/systems/settlements.mjs');
function route(){
 const text=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const source=text.slice(text.indexOf('const dir='),text.indexOf('const report='));
 return new Function('require','__dirname','fs','path','assert',
  source.replace('return { cabinRest','return { dusk,cabinRest')+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert)
}
test('Cat preferences survive migration, the service stop and two independent trips',()=>{
 const {g,act,fresh,saved,roundtrip}=route();
 fresh();assert.equal(g.s.catRoam,false);g.s.quiet=true;
 act('layby',6);act('layKit',6);assert.equal(g.s.catHome,false);
 act('layFind',6);roundtrip();assert(g.s.catHome&&g.s.catRoam);
 assert.equal(g.s.catSpot,0);
 const original=saved();
 assert.throws(()=>act('layFind',6));assert.deepEqual(saved(),original);
 for(const v of [2,3])for(let catSpot=0;catSpot<=3;catSpot++){
  const prior={...original,v,catSpot};delete prior.catRoam;
  const trip=g.validateRoad(prior);
  assert.equal(trip.catRoam,false);assert.equal(trip.catSpot,catSpot);
  assert.deepEqual(trip.bag,original.bag);
  if(catSpot>=2)assert.equal(g.validateRoad({...prior,catRoam:true}).catRoam,false)
 }
 for(const catRoam of [null,'false',1,0,[],{}])assert.throws(()=>g.validateRoad({...original,catRoam}));
 for(const catSpot of [4,-1,1.5,null,'1'])assert.throws(()=>g.validateRoad({...original,catSpot}));
 assert.equal(g.validateRoad({...original,kits:0}).catRoam,false);
 g.viewGuest();g.s.catRoam=false;g.s.catSpot=3;g.saveRoad();g.viewGuest();
 assert.deepEqual(g.s,original);assert.deepEqual(saved(),original);
 // If a prior recovery lost the adoption flag, respect a retained manual
 // front seat or hidden preference when the passenger is brought back.
 for(const catSpot of [2,3]){
  g.s=g.validateRoad({...original,finds:0,catSpot});
  act('layFind',6);roundtrip();assert.equal(g.s.catSpot,catSpot);assert.equal(g.s.catRoam,false)
 }
});
test('Cat uses sky time, cover and bedding without spending resources or overriding placement',()=>{
 const {g,fresh}=route();fresh();
 const s={...g.s,catHome:true,catRoam:true};
 const check=(expected,patch)=>{
  const trip={...s,...patch},before=structuredClone(trip);
  assert.equal(warmSpot(trip,g.dusk),expected,JSON.stringify(patch));
  assert.deepEqual(trip,before)
 };
 for(const hour of [0,4,5,20,21,23])check(1,{hour});
 for(const hour of [6,8,12,17,19])check(0,{hour});
 check(1,{hour:19,gear:['quilt']});check(1,{blinds:true});
 check(1,{wet:true,drape:74});check(0,{wet:true,drape:0});check(0,{wet:false,drape:100});
 check(0,{hour:23,sunRun:true,sunMin:660});
 check(1,{hour:8,sunRun:true,sunMin:1380});
 for(let catSpot=0;catSpot<4;catSpot++)for(const hour of [2,14,20]){
  check(catSpot,{hour,catSpot,catRoam:false});
  check(catSpot,{hour,catSpot,catHome:false});
  if(catSpot>1)check(catSpot,{hour,catSpot})
 }
});

// Keep the actual Three.js rig, animations and dimensions. Skip the browser's
// paint, GPU batching and audio, so local joints remain available to measure.
test('Both eyes and the muzzle clear the bib and collar through a full head turn, nap and stroke',()=>{
 const T=require('three'),V=(...a)=>new T.Vector3(...a),cam={position:V()},rings=[];
 const S={catHome:true,catSpot:0,catRoam:false,furniture:0};
 const noop=()=>{},group=(parent,x=0,y=0,z=0,angle=0)=>{
  const child=new T.Group();child.position.set(x,y,z);child.rotation.y=angle;parent.add(child);return child
 };
 const mesh=(parent,geo,mat,x,y,z)=>Object.assign(group(parent,x,y,z),{geometry:geo});
 const ball=(parent,x,y,z,w,h,d)=>{
  const node=mesh(parent,new T.SphereGeometry(1,8,6),null,x,y,z);
  node.scale.set(w,h,d);node.sphere=true;return node
 };
 function ring(parent,x,y,z,r,t,m,rx){
  const node=group(parent,x,y,z);node.rotation.x=rx||0;rings.push({node,r,t})
 }
 const params={T,V,S,cam,group,mesh,ball,ring,pi:Math.PI,tau:Math.PI*2,Q:Math.PI/2,
  clamp:T.MathUtils.clamp,lerp:T.MathUtils.lerp,decor:new T.Group(),renderer:{shadowMap:{},getRenderTarget:noop,setRenderTarget:noop,compile:noop},target:null,scene:null,
  player:'walk',document:{addEventListener:noop},animators:[],interiors:{},dayLook:()=>1,
  has:()=>false,canvasMap:()=>new T.Texture(),tube:g=>group(g),mat:noop,basic:noop,batch:noop,
  tex:noop,grainBox:noop,roundSeam:noop,box:noop,inkMap:noop,nameplate:noop,rod:noop,
  brass:null,leather:null,lin:null};
 const source=fs.readFileSync(path.join(__dirname,'../../src/cabin/cat.js'),'utf8')
  .replace('return {hit,use,panel,place,visit,porch}','return {tick,porch,get model(){return model},pet(t){stroke=t}}');
 const cat=Function(...Object.keys(params),source+'\nreturn catFriend')(...Object.values(params));
 cat.tick(0,.02);
 const {root,head,eyes,body}=cat.model,torso=body.children.filter(b=>b.sphere);
 const {node,r,t}=rings[0],inverse=new T.Matrix4(),point=V(),local=V();
 const probes=[[head,0,-.018,.095],[head,0,-.032,.09],[head,-.019,-.038,.087],[head,.019,-.038,.087]];
 for(const eye of eyes)for(const x of [-.01,0,.01])probes.push([eye.parent,x,0,.005]);
 assert(torso.length>=5&&eyes.length===2&&r>.06);
 let closest=Infinity,margin=Infinity;
 const bounds=torso.map(()=>new T.Matrix4());
 for(const spot of [0,1]){
  S.catSpot=spot;cat.tick(0,.025);root.updateMatrixWorld(true);
  for(let i=0;i<1200;i++){
   const time=i/40;
   if(i===313||i===915)cat.pet(time);
   cam.position.set(1.4*Math.sin(time*1.46),.52,.61).applyMatrix4(root.matrixWorld);
   cat.tick(time,.025);root.updateMatrixWorld(true);
   for(const [j,b] of torso.entries())bounds[j].copy(b.matrixWorld).invert();
   inverse.copy(node.matrixWorld).invert();
   for(const [part,x,y,z] of probes){
    point.set(x,y,z).applyMatrix4(part.matrixWorld);
    for(const bound of bounds)closest=Math.min(closest,local.copy(point).applyMatrix4(bound).length());
    local.copy(point).applyMatrix4(inverse);
    margin=Math.min(margin,Math.hypot(Math.hypot(local.x,local.y)-r,local.z)-t)
   }
  }
 }
 // Follow the same joints into the lean-to. Mesh and texture references
 // are shared, but the two head rotations must remain independent.
 const porch=new T.Group(),animate=cat.porch(porch,new T.Vector4());
 const twin=node=>node===root?porch.children[0]:twin(node.parent).children[node.parent.children.indexOf(node)];
 const inside=head.rotation.toArray(),outside=twin(head);
 const outdoorTorso=torso.map(twin),abroad=probes.map(([p,...rest])=>[twin(p),...rest]);
 for(let i=0;i<1200;i++){
  animate(i*.025);porch.updateMatrixWorld(true);
  for(const [j,b] of outdoorTorso.entries())bounds[j].copy(b.matrixWorld).invert();
  inverse.copy(twin(node).matrixWorld).invert();
  for(const [part,x,y,z] of abroad){
   point.set(x,y,z).applyMatrix4(part.matrixWorld);
   for(const bound of bounds)closest=Math.min(closest,local.copy(point).applyMatrix4(bound).length());
   local.copy(point).applyMatrix4(inverse);
   margin=Math.min(margin,Math.hypot(Math.hypot(local.x,local.y)-r,local.z)-t)
  }
  for(const ear of cat.model.ears){
   const p=point.set(0,.073,0).applyMatrix4(twin(ear).matrixWorld);
   assert(p.y<.193&&p.z<.297&&Math.abs(p.x)<.361,'ear touches wooden alcove')
  }
 }
 assert.notEqual(outside,head);assert.deepEqual(head.rotation.toArray(),inside);
 assert(closest>1,'inside chest at normalized radius '+closest);
 assert(margin>0,'collar crosses mouth by '+(-margin*1000)+' mm')
});
