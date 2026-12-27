'use strict';
require('node:test')('雾港花房 · 枝叶、塌廊、洪水、减少动态、步道和打捞通道',()=>{
const T=require('three'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../../src/world/glass-garden.js'),'utf8');
const ctx=new Proxy({},{get:()=>()=>ctx});
const sourceText=fs.readFileSync(path.join(__dirname,'../../src/travel/roadside-stops.js'),'utf8');
const offer=Function('return '+sourceText.match(/const turnouts=(\[[^;]+?\]);/)[1])()[11];
const [X,Y,Z]=offer.aim;
const V=(...x)=>new T.Vector3(...x),F=()=>new T.Vector4();
const env={T,V,canvasMap(w,h,fn){fn(ctx,w,h);return {}},waveHit:{},layAtlas:{},layState:{},
 surfacePx:{value:new T.Vector2(1440,810)},environmentCode:'',layAge:{day:1},steady:{checked:false},gustForce:()=>.412,wet:1,
 horizon:{rime:{value:0},cinder:{value:0}},squall:{value:F()},skyNight:()=>.883};
const stop=new Function(...Object.keys(env),source+'\nreturn glassGarden')(...Object.values(env));
function build(){
 const root=new T.Group(),focus={point:V()},updates=[];
 root.position.set(X,Y,Z);root.rotation.y=Math.atan2(-X,-Z);
 let seed=47154+12*803;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const input={root,focus,r,glowMap:new T.Texture(),floor:-1.15-Y,updates,reflection:F(),porchLight:F()};
 stop(input);

 assert.equal(updates.length,1);
 root.updateMatrixWorld(true);return input
}
function verify(input){
 const {root,focus,updates:[update]}=input;
 let triangles=0;
 const data={};
 const pose=()=>root.getObjectByName('seed station').material.uniforms;
 for(const o of root.children){
  const g=o.geometry;if(!o.isPoints)triangles+=g.index.count/3;
  if(o.isSprite)continue;
  for(let attr of Object.values(g.attributes)){
   for(let v of attr.array)assert(Number.isFinite(v),o.name);
   assert.equal(attr.count,g.attributes.position.count)
  }
  for(let v of g.index?.array||[])assert(v>=0&&v<g.attributes.position.count)
 }
 for(let d=1;d<=100;d++){
  env.layAge.day=d;update(3.2*d,false,-1.31);
  assert(root.getObjectByName('pressed leaf').visible);
  data[d]=pose().season.value.toArray();
  if(d>1)assert(data[d][0]>=data[d-1][0]&&data[d][1]>=data[d-1][1]);
  assert(focus.point.distanceTo(root.position)<.051)
 }
 for(let d=100;d>=1;d--){
  env.layAge.day=d;update(155.4,false,1.07);
  assert.deepEqual(data[d],pose().season.value.toArray())
 }
 update(3,true,1.08);assert(!root.getObjectByName('pressed leaf').visible);
 assert.equal(pose().season.value.z,1);assert(input.reflection.w>0);
 env.steady.checked=true;update(100,true,1.07);
 assert.equal(pose().breeze.value.x,0);assert.equal(pose().breeze.value.y,0);
 assert(!root.getObjectByName('windfall').visible);
 env.steady.checked=false;

 assert(triangles<150000);assert(root.children.length<=22)
}
const first=build();verify(first);
const next=build();verify(next);
for(const part of first.root.children)if(part.isMesh){
 const other=next.root.getObjectByName(part.name);
 for(const [key,a] of Object.entries(part.geometry.attributes))assert.deepEqual(other.geometry.attributes[key].array,a.array)
}
const {root}=first;
const {channel,lifeline}=require('../../src/systems/layby-days.mjs');
const {track}=require('../../src/systems/roadside-crowd.mjs');
const grid=new Set(),obj={};
const point=new T.Vector3();
const add=(x,y,z)=>{
 if(z< -17||y< -1.178||y>3.1)return;
 const key=[x.toFixed(1),z.toFixed(1)].join(',');grid.add(key);const previous=items.get(key);items.set(key,[part,previous?Math.min(previous[1],y):y,previous?Math.max(previous[2],y):y])
};
let scanned=0,part='';const items=new Map();
for(const o of root.children){
 if(o.isSprite||o.isPoints||o.name==='rain court'||o.name==='windfall')continue;
 part=o.name;
 const west=o.material.defines.WEST;
 const {position:p,mark}=o.geometry.attributes;
 for(const angle of (west?[0,.047,.075,.316,.357,.403]:[0])){
  const c=Math.cos(angle),s=Math.sin(angle);
  const coords=new Float32Array(p.array.length);
  for(let j=0;j<p.count;j++){
   point.fromBufferAttribute(p,j);
   if(west){
    let {x,y,z}=point;
    if(mark.getZ(j)>10){
     const reach=(mark.getZ(j)-10)*2.437,side=Math.sign(z+8.422),pivot=-8.422+1.449*side;
     const lean=Math.max(0,Math.min(1,(5.230-reach*s)/(3.822*c))),slide=side*Math.sqrt(1-lean*lean);
     const v=y-2.518,w=z-pivot;
     y=2.518+lean*v+slide*w;z=pivot-slide*v+lean*w
    }
    point.set(-14.62+c*(x+14.62)-s*(y-2.518),2.518+s*(x+14.62)+c*(y-2.518),z)
   }
   point.applyMatrix4(root.matrixWorld).toArray(coords,3*j);
   add(point.x,point.y,point.z)
  }
  const t=o.geometry.index.array;
  for(let j=0;j<t.length;j+=3){
   const a=t[j]*3,b=t[j+1]*3,c=t[j+2]*3;
   if(Math.max(coords[a+2],coords[b+2],coords[c+2])<-17)continue;
   const distance=(i,k)=>Math.hypot(coords[i]-coords[k],coords[i+1]-coords[k+1],coords[i+2]-coords[k+2]);
   const n=Math.ceil(Math.max(distance(a,b),distance(b,c),distance(c,a))/.16);
   for(let i=0;i<n;i++)for(let k=1;k<=n-i;k++){
    const u=i/n,v=k/n;
    const mix=m=>(1-u-v)*coords[a+m]+u*coords[b+m]+v*coords[c+m];
    add(mix(0),mix(1),mix(2));scanned++
   }
  }
 }
}

const pts=Array.from(grid,s=>s.split(',').map(Number));
function nearest(x,z){
 let q=Infinity;
 for(const [a,b] of pts)q=Math.min(q,(x-a)**2+(z-b)**2);
 return Math.sqrt(q)
}
let near;
let debris=Infinity,haul=Infinity,walker=Infinity;
for(let t=0;t<112;t+=.114){
 for(let i=0;i<12;i++){
  channel(obj,i,i*5.133+1.72,t,-1);const hit=nearest(obj.x,obj.z);if(hit<debris){debris=hit;near={...obj}}
 }
 for(let k of [0,1]){
  track(obj,4+k,-1,t);walker=Math.min(walker,nearest(obj.x,obj.z))
 }
 lifeline(obj,-1,t,.5+.5*Math.cos(t),.5+.5*Math.sin(t));haul=Math.min(haul,nearest(obj.x,obj.z))
}


assert(debris>1.41&&haul>1.19&&walker>1.24)
});
