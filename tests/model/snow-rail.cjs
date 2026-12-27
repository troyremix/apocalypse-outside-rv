'use strict';
const fs=require('node:fs'),T=require('three'),assert=require('node:assert/strict');
const {test}=require('node:test');
test('枞林断轨 · 百日倾角、灯火、冰瀑、雪檐与驻地切换',()=>{
const src=fs.readFileSync(require('node:path').join(__dirname,'../../src/world/snow-rail.js'),'utf8');
const far=new T.Group(),S={site:0,day:1},tour={},journey={},flight={},steady={checked:false},animators=[];
const V=(...a)=>new T.Vector3(...a);
const group=(parent,x=0,y=0,z=0,r=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=r;return g};

const factory=new Function('T','S','tour','journey','flight','V','group','far','animators','$','environmentCode','waveHit','pi','tau','lerp',
 'let citySky=null;'+src+';return [snowRail,flag=>citySky=flag]');
const [lens,setCity]=factory(T,S,tour,journey,flight,V,group,far,animators,()=>steady,'',{},Math.PI,2*Math.PI,T.MathUtils.lerp);
const step=()=>{for(let f of animators)f()};
step();assert.equal(far.children.length,0);
S.site=2;step();const a=far.children[0];assert(a.visible);
assert.equal(lens.aim.length,3);assert(lens.fov>0);
for(const [obj,key] of [[tour,'active'],[flight,'active'],[journey,'active'],[S,'travel'],[S,'detour']]){
 obj[key]=true;step();assert(!a.visible);obj[key]=false;step();assert(a.visible)
}
for(const area of [0,1]){S.site=area;step();assert(!a.visible)}
S.site=2;setCity({});step();assert(!a.visible);setCity(null);step();
const day=day=>{S.day=day;const val=JSON.stringify(S);step();assert.equal(JSON.stringify(S),val);a.updateWorldMatrix(true,true);const angle=a.children[0].rotation.z;const phase=a.children[0].children[0].material.uniforms.age.value.toArray();return [angle,...phase].map(f=>Math.round(f*1000)/1000)};
let last=day(1);
assert.deepEqual(last.slice(1),[0,0,0,1]);
for(let d=2;d<=100;d++){
 const now=day(d);assert(now[0]<=last[0]&&now[4]<=last[4]);
 assert(now[1]>=last[1]&&now[2]>=last[2]&&now[3]>=last[3]);last=now
}
assert.deepEqual(last.slice(1),[1,1,1,0]);
assert.deepEqual(day(340),last);
const back=day(37);day(100);assert.deepEqual(back,day(37));
day(1);steady.checked=true;step();assert(!a.getObjectByName('Spindrift').visible);steady.checked=false;step();
let tri=0,calls=0,bytes=0;
a.traverseVisible(m=>{
 if(!m.geometry)return;
 const g=m.geometry,attr=g.attributes,n=g.index.count/3;
 calls++;tri+=n;bytes+=g.index.array.byteLength;const v=V();
 for(const arr of Object.values(attr)){
  assert(arr.array.every(Number.isFinite));bytes+=arr.array.byteLength
 }
 let cut=0,zero=0,r=0;const box=new T.Box3();
 for(let j=0;j<attr.position.count;j++){
  if(attr.normal&&v.fromBufferAttribute(attr.normal,j).length()<.9)zero++;
  v.fromBufferAttribute(attr.position,j).applyMatrix4(m.matrixWorld);
  box.expandByPoint(v);
  r=Math.max(r,v.length());if(v.length()>81.9)cut++
 }
 assert.equal(cut,0);assert.equal(zero,0)
});
assert(tri>10000&&tri<=100000);assert(calls<=8);
assert(bytes<13*1048576);
});
