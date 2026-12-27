'use strict';
const fs=require('node:fs'),T=require('three'),assert=require('node:assert/strict');
const road=require('../../src/systems/layby-days.mjs');
const lane=require('../../src/systems/roadside-crowd.mjs');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'../../src',file),'utf8');
require('node:test')('余烬林场 · 百日积雪、坠台与缆绳、洪水净空及回读',()=>{
const landmarks=read('world/roadside-landmarks.js'),stops=read('travel/roadside-stops.js'),js=read('world/ember-forest.js');
const V=(...p)=>new T.Vector3(...p);
const group=(g,x=0,y=0,z=0,a=0)=>{const q=new T.Group();g.add(q);q.position.set(x,y,z);q.rotation.y=a;return q};
const hz=read('encounters/flood-rescue.js');
const water=new Function('return ('+hz.slice(hz.indexOf('function height('),hz.indexOf('// A caged Fresnel')).trim()+')')();
const far=new T.Group(),steady={checked:false},S={site:2,finds:0,detour:11},pl=new T.Vector4();
const factory=new Function('T','V','group','far','steady','S','pl','canvasMap','water','js',
 `const tau=Math.PI*2,pi=Math.PI,Q=pi/2,ss=T.MathUtils.smoothstep,lerp=T.MathUtils.lerp;
 const skyParams='',horizon={},climate={value:0},squall={value:new T.Vector4()},$=()=>steady,skyNight=()=>0,gustForce=()=>.6;
 let layAge={day:1,id:11},stopFocus=null;
 `+stops.slice(0,stops.indexOf('const lay='))+`
 const recovered=n=>!!(S.finds & (1<<(n-1)));
 `+js+landmarks+`
 const step=buildScenery(null,null,null,new T.Vector4(),new T.Vector4(),pl);
 return (day,sea=-1.31,id=11)=>{layAge={day,id};step(3.2,sea);far.updateMatrixWorld(true);return stopFocus};
 `);
const step=factory(T,V,group,far,steady,S,pl,()=>null,water,js);
step(1);
const car=far.children[0];let tris=0,calls=0,bytes=0;
car.traverseVisible(m=>{
 if(!m.geometry)return;
 calls++;
 const g=m.geometry,n=(g.index||g.attributes.position).count/3;
 tris+=n;bytes+=g.index?.array.byteLength||0;
 for(const a of Object.values(g.attributes)){
  assert(a.array.every(Number.isFinite));bytes+=a.array.byteLength
 }
 let zero=0;
 if(g.attributes.normal)for(let j=0;j<g.attributes.normal.count;j++)if(V().fromBufferAttribute(g.attributes.normal,j).length()<.99)zero++;
 assert.equal(zero,0,m.name)
});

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
let high=0,mindist=99,minClearance=99;
const v=V(),q=V(),xyz=V();
function check(d,sea){
 const saved=JSON.stringify(S),f=step(d,sea);
 assert.equal(JSON.stringify(S),saved);
 assert.equal(f.id,11);
 let total=0,probes=0;
 const warnings=[];
 far.traverseVisible(m=>{
  if(!m.geometry||m.isSprite)return;
  const a=m.geometry.attributes,g=m.geometry,index=g.index.array;
  const tmp=new Float32Array(a.position.count*3);
  const phase=m.material.uniforms.frost.value;
  for(let i=0;i<a.position.count;i++){
   v.fromBufferAttribute(a.position,i);
   const k=a.coat?.getW(i);
   if(k===7||k===8){
    const size=smooth(k===8?phase.y:phase.x,a.shift.getW(i),1);
    v.addScaledVector(q.fromBufferAttribute(a.shift,i),size)
   }
   if(a.lay)v.y+=a.uv.getY(i)*phase.x;
   v.applyMatrix4(m.matrixWorld);v.toArray(tmp,i*3);
   high=Math.max(high,v.length());
   if(v.y<-.19||v.y>1.94||Math.abs(v.x)>18)continue;
   const edge=limit.get(Math.round(-20*v.x));
   if(v.z>=edge){total++;if(warnings.length<2)warnings.push(['flotsam',m.name,v.toArray(),edge])}
   mindist=Math.min(mindist,edge-v.z);
  }
  for(let i=0;i<index.length;i+=3){
   let low=99,high=-99,x0=99,x1=-99,z=-99;
   for(let j=i;j<i+3;j++){
    const x=tmp[3*index[j]],y=tmp[3*index[j]+1],u=tmp[3*index[j]+2];
    low=Math.min(y,low);high=Math.max(y,high);
    x0=Math.min(-x,x0);x1=Math.max(-x,x1);z=Math.max(z,u);
   }
   if(high<-.66||low>2.33||x1<lane.apron||x0>lane.extent)continue;
   const line=x1>=lane.corner?lane.rail:lane.lip;
   if(z>line-.086){
    probes++;
    if(warnings.length<5)warnings.push(['walkway',m.name,x0,x1,z,low,high,line])
   }
  }
 });
 assert(total===0&&probes===0&&high<=81.95,JSON.stringify({d,total,probes,warnings,high}));
}
for(const day of [1,13,27,28,29,49,65,83,100]){
 const normal=step(day).point.clone();
 check(day,-1.31);check(day,1.105);
 for(let j=0;j<123;j++){
  const t=j*.507,sea=1.03+.078*Math.sin(t*.66),f=step(day,sea),p=f.point;
  minClearance=Math.min(minClearance,p.y-sea-water(p.x,p.z,t,1,.7,0,0));
 }
 assert(step(day).point.distanceTo(normal)<1e-7);

}
S.finds=1024;steady.checked=true;step(1);calls=0;tris=0;
car.traverseVisible(m=>{if(m.geometry){calls++;tris+=(m.geometry.index||m.geometry.attributes.position).count/3}});
assert(!car.getObjectByName('Copper fire badge').parent.visible);
assert.equal(step(1,0,0),null);assert(!car.visible);assert.equal(pl.w,0);step(1);assert.equal(far.children.length,1);

assert(tris<=150000&&minClearance>=.135&&calls<=22);

// Radio slide clearance. The service case, mic and the badge move
// independently of the truck, above the stationary pump and its roof rack.
const tri=new T.Triangle();
for(const [day,sea] of [[1,-1.1],[100,-1.1],[1,1.11],[100,1.11],[100,.86]]){
 step(day,sea);const object=car.getObjectByName('03 / tender and pump'),m=object.geometry;
 const radio=car.getObjectByName('Shortwave / flood lift').parent;
 const inv=new T.Matrix4().copy(radio.matrixWorld).invert().multiply(object.matrixWorld);
 const cases=[
  new T.Box3(V(-.53,-.297,-.183),V(.53,.297,.128)),
  new T.Box3(V(-.777,-.143,.122),V(-.627,.115,.219)),
  new T.Box3(V(.571,-.217,.266),V(.791,.008,.291))
 ];
 const phase=object.material.uniforms.frost.value;
 for(const [key,box] of cases.entries()){
  let hits=0;const names=new Set(),a=m.attributes;
  for(let j=0;j<m.index.count;j+=3){
   let k=0;
   for(const [s,v] of [tri.a,tri.b,tri.c].entries()){
    const n=m.index.array[j+s];v.fromBufferAttribute(a.position,n);k=a.coat.getW(n);
    if(k===7||k===8)v.addScaledVector(q.fromBufferAttribute(a.shift,n),smooth(k===8?phase.y:phase.x,a.shift.getW(n),1));
    v.applyMatrix4(inv)
   }
   if(!box.intersectsTriangle(tri))continue;
   hits++;if(hits<5)names.add([k,...tri.a.toArray().map(u=>u.toFixed(3))].join(' '))
  }
  assert.equal(hits,0,JSON.stringify({day,sea,key,hits,parts:[...names]}));
 }
}
// A saved late encounter and a direct first arrival on that day must give
// the same geometry, labels, lens, stay directions, visibility and badge.
const snap=()=>{
 const m=[];
 car.traverseVisible(o=>{
  if(!o.geometry||o.isSprite)return;
  const g=o.geometry,u=o.material.uniforms;
  m.push([o.name,o.matrixWorld.toArray(),g.attributes.position.count,
    u.frost.value.toArray(),u.weather.value.toArray(),u.dial.value.toArray(),u.mast.value.toArray()])
 });
 return m
};
const body=car.getObjectByName('03 / tender and pump');
const deck=car.getObjectByName('North ridge / fallen walk').parent;
const tower=car.getObjectByName('North ridge / lookout').parent;
const stay=car.getObjectByName('North ridge / stays').geometry.attributes.position;
const fast=step(100).point.clone(),state=snap(),wire=Array.from(stay.array);
assert.equal(body.material.uniforms.weather.value.x,0);
let angle=0,depth=1.62;
for(let day=1;day<=100;day++){
 const point=step(day).point;
 const u=body.material.uniforms;
 assert(point.y<=depth+1e-7);depth=point.y;
 assert(tower.rotation.z<=angle+1e-7);angle=tower.rotation.z;
 assert.equal(u.weather.value.x,0);assert.equal(u.weather.value.y,0);
 assert(road.conditions(11,day).note);
 assert(road.conditions(11,day).views.length===2);
 if(day<29){assert(deck.position.y>8)}
 else{
  assert(deck.position.y<3);
  const hook=V(.035,-.095,-2.36).applyEuler(deck.rotation).add(deck.position);
  const t=11/18,p=V(7.443,.49,-3.01),q=V(1.86,5.283,-2).applyEuler(tower.rotation).add(tower.position);
  p.lerp(q,t);p.y-=4*1.18*t*(1-t);
  assert(hook.distanceTo(p)<1e-5)
 }

}
assert.deepEqual(snap(),state);assert.deepEqual(Array.from(stay.array),wire);assert(step(100).point.distanceTo(fast)<1e-7);
S.finds=0;steady.checked=false;step(1);
assert(body.material.uniforms.weather.value.x>0);
assert(car.getObjectByName('Copper fire badge').parent.visible);
assert(!js.includes('Math.random('));
});
