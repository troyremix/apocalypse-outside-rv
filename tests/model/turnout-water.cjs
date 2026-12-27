'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const T=require('three'),{mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js');
const {RoundedBoxGeometry}=require('three/addons/geometries/RoundedBoxGeometry.js');
const roadside=require('../../src/systems/layby-days.mjs');
const lane=require('../../src/systems/roadside-crowd.mjs');
const read=f=>require('node:fs').readFileSync(path.join(__dirname,'../..','src',f),'utf8');

// Measure the actual merged meshes and world-space pickup anchors, including
// the parts which share the moving platform. Camera and water use metres.
test('waterline, landmark clearance, pickup height and falling tide at all roadside stops',()=>{
 const init=read('core/init.js'),hazards=read('encounters/hazards.js'),road=read('travel/roadside-stops.js');
 const V=(...a)=>new T.Vector3(...a);
 const wet=read('encounters/flood-rescue.js');
 const height=vm.runInNewContext('('+wet.slice(wet.indexOf('function height('),wet.indexOf('// A caged Fresnel')).trim()+')');
 const s={
  T,V,Q:Math.PI/2,tau:Math.PI*2,pi:Math.PI,clamp:T.MathUtils.clamp,mergeGeometries,RoundedBoxGeometry,
  far:new T.Group(),mats:new Map(),tm:{value:0},climate:{value:0},wet:1,gale:{value:.62},horizon:{tide:{value:1},rime:{value:0},cinder:{value:0}},environmentCode:'',waveHit:{},layState:{},layAtlas:{},catFriend:{porch:()=>()=>{}},gustForce:()=>.7,lerp:T.MathUtils.lerp,floatLine:{height},S:{finds:0},steady:{checked:false},skyNight:()=>1,
  outdoorShader:new T.ShaderMaterial(),canvasMap:()=>null,geomV:'',skyParams:'',dayPlanMod:{roadside},
  $:()=>({checked:false}),windClock:{value:1},squall:{value:new T.Vector4()},downpour:{},dayTint:{},surfacePx:{},
  layAge:null,stopFocus:null,light:new T.Vector4()
 };
 const step=vm.runInNewContext([
  init.slice(init.indexOf('function group('),init.indexOf('function batch(')),
  hazards.slice(hazards.indexOf('function pack('),hazards.indexOf('// Two distant loading')),
  road.slice(0,road.indexOf('const lay=')),
  'const recovered=n=>S.finds & (1<<(n-1));',
  read('world/winter-turnout.js'),read('world/rain-turnout.js'),read('world/last-turnout.js'),read('world/wheel-park.js'),read('world/outer-wind.js'),read('world/ember-forest.js'),read('world/glass-garden.js'),read('world/roadside-landmarks.js'),
  'buildScenery(pack,null,()=>({value:0}),new T.Vector4(),new T.Vector4(),light)'
 ].join('\n'),s);
 const point=V();
 // Sweep the longest log (1.05 m half-length) around the lane with
 // another 6 cm for the end caps and discretization. Conservatively take
 // the worst depths of both the straight and curved stretches.
 const limit=new Map(),smooth=T.MathUtils.smoothstep;
 for(let j=-375;j<=375;j++){
  const x=j/20,depth=smooth(x,-1.45,1.59)*(1-smooth(x,4.97,8.6));
  const point=smooth(x,-17.4,-13.62)*(1-smooth(x,-10.11,-6.62));
  const z=-4.448-depth*(6.518-4.448)+1.148*point;
  for(let k=-22;k<=22;k++){
   const d=Math.sqrt(1.11**2-(k/20)**2);
   limit.set(j+k,Math.min(limit.get(j+k)||0,z-d))
  }
 }
 const tick=(n,d,t,y)=>{s.layAge=roadside.conditions(n,d);step(t,y);s.far.updateMatrixWorld(true)};
 for(const day of [1,100]){
  for(const n of [1,2,3,4,5,6,7,8,9,10,11,12]){
   const side=[1,3,6,8,9,10].includes(n)?1:-1;
   tick(n,day,9,-1.31);const dry=s.stopFocus.point.clone(),post=s.light.clone();
   if(n===9){
    // Inspect the actual bottom car relative to the top of the platform.
    // Include the maximum downward excursion from the swing shader.
    const cars=s.far.getObjectByName('midway-cars'),body=s.far.getObjectByName('midway-truss');
    const a=cars.geometry.attributes,deck=body.geometry.attributes.position;
    assert.equal(a.axle.count,a.position.count);
    let lowest=Infinity,top=-Infinity;
    for(let j=0;j<deck.count;j++){
     const y=deck.getY(j)+body.matrixWorld.elements[13];
     if(y<-.52&&Math.abs(deck.getX(j))>6.3&&Math.abs(deck.getZ(j))<2.26)top=Math.max(top,y)
    }
    for(let j=0;j<a.position.count;j++){
     if(a.axle.getZ(j)!==0||a.axle.getW(j)!==0)continue;
     lowest=Math.min(lowest,a.axle.getY(j)+cars.matrixWorld.elements[13]-
      Math.hypot(a.position.getX(j)-a.axle.getX(j),a.position.getY(j)-a.axle.getY(j)))
    }
    assert(Number.isFinite(top)&&Number.isFinite(lowest)&&lowest-top>.14,'bottom cabin '+lowest+' swings clear of the deck '+top)
   }
   // Use triangle bounds, including the long pieces whose ends span a
   // turn. The road deck extends farther on the side opposite the mark.
   for(const t of [7,15]){
    const y=n===1||n===5||n===10?roadside.surfaceLevel(s.layAge.rise,0,t):-1.31;
    tick(n,day,t,y);
    s.far.traverseVisible(o=>{
     if(!o.isMesh||o.name==='Cross sea')return; // This mesh is the water surface itself.
     const a=o.geometry.attributes.position,index=o.geometry.index;
     const count=index?index.count:a.count;
     for(let j=0;j<count;j+=3){
      let low=99,high=-99,x0=99,x1=-99,z=-99;
      for(let k=0;k<3;k++){
       point.fromBufferAttribute(a,index?index.getX(j+k):j+k).applyMatrix4(o.matrixWorld);
       low=Math.min(low,point.y);high=Math.max(high,point.y);
       x0=Math.min(x0,point.x*side);x1=Math.max(x1,point.x*side);
       z=Math.max(z,point.z)
      }
      if(high<-.66||low>2.33||x1<lane.apron||x0>lane.extent)continue;
      const line=x1>=lane.corner?lane.rail:lane.lip;
      if(z>line-.086)assert.fail('stop '+n+' landmark meets deck: '+[x0,x1,z,low,high,line].map(x=>x.toFixed(2)))
     }
    })
   }
   for(let i=0;i<=120;i++){
    const t=i*.507,sea=1.03+.078*Math.sin(t*.66);
    tick(n,day,t,sea);
    const v=s.stopFocus.point;
    assert.equal(s.stopFocus.id,n);
    assert(v.x*side< -1.48&&v.z< -6.115);
    if(n===6){
     const h=roadside.landingRise(sea);
     assert(Math.abs(v.y-dry.y-h)<1e-6);
     assert(Math.abs(s.light.y-post.y-h)<1e-6);
     assert(v.y>sea+1.21)
    }else if([2,4,7].includes(n)){
     const water=sea+height(v.x,v.z,t,1,.7,0,0);
     assert(v.y-water>.119&&v.y-water<.19,'ring carries the pickup above the water')
    }else if(n===9){
     assert(v.y-height(v.x,v.z,t,1,.7,0,0)-sea>.131);
     assert(s.light.w>0&&s.light.y>sea+.382);
    }else if(n===10){
     assert(v.y-sea-height(v.x,v.z,t,1,.7,0,0)>.28,'relay box should ride the swell')
    }else if(n===11){
     assert(v.y-sea-height(v.x,v.z,t,1,.7,0,0)>.35,'flood rail lifts the radio above the water')
    }else if(n===12){
     assert(v.y-sea-height(v.x,v.z,t,1,.7,0,0)>.19,'seed box stays above the water')
    }else if(n===8){
     assert(s.light.y>2.56&&s.light.w>0,'the light illuminates the roof, clear of the table')
    }
   }
   s.far.traverseVisible(o=>{
    if(!o.isMesh||o.name==='Cross sea')return; // This mesh is the water surface itself.
    const a=o.geometry.attributes.position;
    for(let i=0;i<a.count;i++){
     point.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld);
     if(point.y<-.19||point.y>1.94||Math.abs(point.x)>18)continue;
     // Behind the flotsam lane even at maximum wave amplitude. Leave
     // headroom for the bend on the unobstructed side of the glass.
     const edge=limit.get(Math.round(20*point.x*side));
     if(!(point.z<edge))assert.fail('stop '+n+' front edge at '+point.x.toFixed(2)+' / '+point.z.toFixed(2))
    }
   });
   tick(n,day,9,-1.31);
   assert(s.stopFocus.point.distanceTo(dry)<1e-7)
  }
 }
 tick(0,1,0,-1.31);assert.equal(s.stopFocus,null);assert.equal(s.light.w,0);
 assert.equal(s.far.children.length,12)
});
