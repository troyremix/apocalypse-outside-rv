'use strict';
const T=require('three'),fs=require('node:fs'),assert=require('node:assert/strict');
const {test}=require('node:test');
test('北港春望号 · 吊臂、拖船、船身与船头鸥群的净空和百日回读',()=>{
const port=require('../../src/systems/harbour-days.mjs');
const V=(...p)=>new T.Vector3(...p),M=(x=0,y=0,z=0,ry=0,rz=0,scale=1)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz)),V(scale,scale,scale));
const pos=V(-1.104,1.917,-1.336),target=V(-.596,3.607,-36),cam=new T.PerspectiveCamera();
cam.position.copy(pos);cam.lookAt(target);cam.updateMatrixWorld();
const steady={checked:false};
const scope={player:'desk',cam,normalFov:23.8,pos,stopShot:[pos,23.8,0,1.52],awakeTime:0,inMotion:false,windowBlinds:()=>false,cue:()=>{},msg:()=>{},muted:false,T,V,pi:Math.PI,tau:2*Math.PI,Q:Math.PI/2,clamp:T.MathUtils.clamp,lerp:T.MathUtils.lerp,far:new T.Group(),animators:[],group:p=>{let a=new T.Group();p.add(a);return a},canvasMap:()=>new T.Texture(),skyParams:'',horizon:{rime:{value:0}},tm:{value:1},climate:{value:0},dayTint:{},squall:{value:{w:0}},gale:{},quaySalt:{},surfacePx:{},northPier:{},$:()=>steady,skyNight:()=>0,tour:{},flight:{},journey:{},citySky:null,storedTrip:null,fieldTrial:null,S:{site:1,day:1}};
const src=fs.readFileSync(require('node:path').join(__dirname,'../../src/world/stranded-liner.js'),'utf8');
const api=new Function(...Object.keys(scope),src+'\nreturn {...strandedLiner,clock:t=>awakeTime=t}')(...Object.values(scope));
function waveGrid(n,m){
 const g=new T.PlaneGeometry(76,68,n,m).rotateX(-Math.PI/2),p=g.attributes.position;
 const power=(u,d)=>u*(.163+.837*Math.pow(Math.abs(u/d),1.39));
 for(let j=0;j<p.count;j++)p.setXYZ(j,power(p.getX(j),38),0,power(p.getZ(j),34));
 return g
}
const hi=waveGrid(257,217),lo=waveGrid(111,96);
const env=new T.Mesh(hi,new T.ShaderMaterial({uniforms:{layHull:{value:null},berth:scope.northPier.wake,seaLevel:{value:-1.31}}}));scope.far.add(env);
let root;
const step=(t=1)=>{api.clock(t);scope.animators.forEach(f=>f(t));root=scope.far.getObjectByName('Stranded liner');scope.far.updateMatrixWorld(true)};
step();
const body=root.children[0],objects=[...body.children,root.getObjectByName('Anchor cable')];
const sea=root.getObjectByName('Breakers');
for(const grid of [hi,lo,hi]){
 env.geometry=grid;step();let draws=0,tris=0;
 root.traverseVisible(o=>{
  if(o.isMesh||o.isSprite||o.isPoints)draws++;
  if(o.isMesh)tris+=o.geometry.index.count/3*(o.count||1);
  if(o.isSprite)tris+=2;
  if(o.geometry)for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
 });
 assert(sea.material.uniforms.sea===env.material.uniforms.seaLevel);
 assert(tris<=100000&&draws<=9);console.log('quality',grid===hi?'high':'low',{draws,tris});
}
for(const n of ['citySky','storedTrip','fieldTrial']){
 let test={...scope,far:new T.Group(),animators:[],[n]:true};
 new Function(...Object.keys(test),src)(...Object.values(test));
 test.animators[0](1);assert.equal(test.far.children.length,0,n)
}
const S=scope.S;

for(const key of ['travel','detour','site']){
 let prev=scope.S[key];scope.S[key]=key==='site'?2:true;step();assert(!root.visible);scope.S[key]=prev;step();assert(root.visible)
}
for(const p of [scope.tour,scope.flight,scope.journey]){p.active=true;step();assert(!root.visible);p.active=false;step();assert(root.visible)}
const P=V(),worst={};let tests=0;
function obstacle(name,m,c,r,parts=objects){
 const inv=m.clone().invert();
 for(const o of parts){
  const mt=inv.clone().multiply(o.matrixWorld),pos=o.geometry.attributes.position;
  const pBox=new T.Box3(V(...c).sub(V(...r)),V(...c).add(V(...r))).expandByScalar(.1);
  let proximity=Infinity;
  for(let i=0;i<pos.count;i++){
   P.fromBufferAttribute(pos,i).applyMatrix4(mt);
   let d=Math.max(Math.abs(P.x-c[0])-r[0],Math.abs(P.y-c[1])-r[1],Math.abs(P.z-c[2])-r[2]);
   proximity=Math.min(d,proximity);
   if(!worst[name]||d<worst[name].d)worst[name]={d:+d.toFixed(4),day:scope.S.day,point:P.toArray().map(x=>+x.toFixed(3)),part:o.name};
  }
  if(proximity<3.5){
   const points=pos.clone().applyMatrix4(mt),ix=o.geometry.index.array,tri=new T.Triangle();
   for(let i=0;i<ix.length;i+=3){
    tri.a.fromBufferAttribute(points,ix[i]);tri.b.fromBufferAttribute(points,ix[i+1]);tri.c.fromBufferAttribute(points,ix[i+2]);
    assert(!pBox.intersectsTriangle(tri),name+' hit '+scope.S.day+' '+i);
    tests++
   }
  }
 }
}
for(let day=1;day<=100;day++){
 scope.S.day=day;step();
 const age=port.harbour(day).cranes[1];
 const eastern=M(13,-5-age.drop,-33,-.32,age.roll,.84);
 const arm=eastern.clone().multiply(M(1.36*-1,12.06,0,Math.PI,age.angle+age.roll));
 const hook=arm.clone().multiply(M(7.68,1.18,0,0,-age.angle));
 obstacle('eastTrestle',eastern,[0,6.5,0],[3.23,6.5,2.46]);
 obstacle('arm',arm,[2.33,2.1,0],[7.85,2.996,1.21]);
 obstacle('block',hook,[0,-2.4,0],[.538,2.91,.53]);
 obstacle('container',M(),[33.25,.9,-28],[16.86,3.9,13.93]);
 obstacle('outerMast',M(),[24,3,-47],[3.2,9,2.72]);
 obstacle('N09',M(),[.15,1.15,-25],[1.56,4.11,7.52]);
 obstacle('mast/funnel',objects[1].matrixWorld,[.32,1.7,0],[1.637,2.11,1.15],[objects[2]])
}
console.log(tests+' triangle-box tests');assert.deepEqual(Object.keys(S).filter(k=>S[k]!==undefined),['site','day']);
const sample=day=>{scope.S.day=day;step();return objects.map(o=>o.matrixWorld.toArray())};
for(let d of [1,6,12,26,45,100]){
 const a=sample(d);sample(d===1?100:1);assert.deepEqual(a,sample(d));
 assert.notDeepEqual(a,sample(d===1?100:1))
}
assert.equal(root.children.length,6);
for(const [key,val] of Object.entries(worst))assert(val.d>=0,key+JSON.stringify(val));
const head=new T.Object3D(),cone=new T.Object3D(),look=new T.Object3D(),spot=new T.SpotLight();
const lamp=sea.material.uniforms.bowAim.value;
const axis=V(),onAxis=V(.52,2.235,-2),off=V();
assert(!api.direct(head,look,cone,spot,0,0));
for(const t of [0,1.5,3.44,8.1,11,27]){
 assert(api.direct(head,look,cone,spot,t,1));
 head.getWorldDirection(axis);axis.negate();
 assert(lamp.w>0&&axis.distanceTo(V(lamp.x,lamp.y,lamp.z))<1e-6);
 assert(axis.z<-.88)
}
assert(api.direct(head,look,cone,spot,8,2));
head.getWorldDirection(axis);axis.negate();
assert(new T.Ray(onAxis,axis).distanceToPoint(target)<.0001);
const flock=root.getObjectByName('Breakwater gulls');
const read=i=>{
 const m=new T.Matrix4();flock.getMatrixAt(i,m);
 return new T.Vector3().setFromMatrixPosition(m)
};
let near=100,dock=100,where;
const berth=new T.Box3(V(-1.41,-2.96,-32.52),V(1.71,5.26,-17.48));
const posing=()=>Array.from({length:flock.count},(_,i)=>read(i));
for(const day of [1,12,24,45,70,100]){
 const start=day*17;S.day=day;step(start);
 const rail=posing();api.hail();
 for(let f=0;f<=390;f++){
  step(start+f/30);
  const birds=posing();
  for(const [i,p] of birds.entries()){
   const d=berth.distanceToPoint(p);
   if(d<dock){dock=d;where=[day,f,i,p.toArray()]}
   for(let j=0;j<i;j++)near=Math.min(near,p.distanceTo(birds[j]));
   if(f===0||f===390)assert(p.distanceTo(rail[i])<.0001)
  }
  if(f===37)assert(read(0).distanceTo(rail[0])>1)
 }
}
console.log({near,dock,where});
assert(near>1.446);assert(dock>1.1);
S.event={kind:'flood'};step(1902);assert.equal(flock.count,2);
const tide=env.material.uniforms.seaLevel;
delete S.event;tide.value=1.13;step(1904);assert.equal(flock.count,2);
for(const perch of posing())assert(perch.y-tide.value>.82);
tide.value=-1.31;step(1910);assert.equal(flock.count,4);
steady.checked=true;
step(2300);const perch=posing();api.hail();step(2301);assert.deepEqual(posing(),perch)
})
