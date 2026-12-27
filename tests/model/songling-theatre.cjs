// CPU-only mesh survey and state isolation. Text is exercised by the real browser.
'use strict';
const test=require('node:test');
const T=require('three'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../../src/world/snow-district.js'),'utf8');
test('松岭剧场 · 几何边界、百日风雪、旧歌和光束都不写入旅程',async()=>{
const ctx=new Proxy({},{get:()=>()=>ctx});
let track=false,blocked=false,mix=true;
const env={
 awakeTime:0,muted:false,windowBlinds:()=>blocked,inMotion:false,msg:()=>{},
 cue:id=>(track=id==='recital'&&mix),recitalOn:()=>track,canListen:()=>mix,
 T,pi:Math.PI,Q:Math.PI/2,tau:Math.PI*2,V:(...v)=>new T.Vector3(...v),
 group(parent,x=0,y=0,z=0,ry=0){const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=ry;return g},
 basic:color=>new T.MeshBasicMaterial({color}),canvasMap(w,h,draw){draw(ctx,w,h);return {}},
 far:new T.Group(),animators:[],S:{site:0,day:1},passWear:{value:new T.Vector4()},squall:{value:new T.Vector4()},
 journey:{active:false},tour:{active:false},flight:{active:false},storedTrip:null,citySky:null,
 surfacePx:{value:new T.Vector2(1440,810)},horizon:{cinder:{value:0}},steady:{checked:false},waveHit:{},environmentCode:'',gustForce:()=>.5,wet:0,lerp:T.MathUtils.lerp
};
const q=new Function(...Object.keys(env),src+'\nreturn {view:snowDistrict,tick:x=>awakeTime=x,setCity:v=>citySky=v,setGuest:v=>storedTrip=v}')( ...Object.values(env));
const root=env.far.children[0],animate=env.animators[0];
assert.equal(root.visible,false);animate(0);assert.equal(root.visible,true);
for(const [obj,k,v] of [[env.S,'site',2],[env.S,'site',1],[env.S,'detour',2],[env.S,'travel',true],[env.tour,'active',true],[env.journey,'active',true],[env.flight,'active',true]]){
 const old=obj[k];obj[k]=v;animate(1);assert.equal(root.visible,false);obj[k]=old;animate(1);assert.equal(root.visible,true)
}
for(let f of [q.setCity,q.setGuest]){f({});animate(2);assert.equal(root.visible,false);f(null);animate(2);assert.equal(root.visible,true)}
root.updateMatrixWorld(true);
const p=new T.Vector3(),a=new T.Vector3(-.124,1.188,-.343);
const bound={};
for(let day of [1,7,15,100]){
 let triangles=0;env.S.day=day;env.passWear.value.x=day===1?0:day===7?.71:day===15?.892:1;
 const before=JSON.stringify(env.S);animate(3);root.updateMatrixWorld(true);
 assert.equal(JSON.stringify(env.S),before);
 for(const o of root.children){if(!o.isMesh)continue;
  const g=o.geometry,type=g.attributes.stamp;
  triangles+=g.index.count/3;
  for(let j=0;j<g.attributes.position.count;j++){
   p.fromBufferAttribute(g.attributes.position,j);
   const k=type.getX(j),v=type.getY(j),uni=o.material.uniforms;
   if(k===4||k===5){
    const tilt=uni.tilt.value,{z,w}=uni.state.value;
    let depth=k===4?z:w;
    if(!tilt)depth+=uni.buried.value*(k===4?.293:.482);
    let h=(p.y-v)*depth;
    if(k===5&&tilt)h*=1-.641*T.MathUtils.smoothstep(-tilt,.27,.83);
    p.y=v+h;
    if(k===4&&tilt){
     p.x+=Math.sin(tilt)*h;
     p.y+=(Math.cos(tilt)-1)*h;
    }
   }
   p.applyMatrix4(o.matrixWorld);
   assert.ok(Number.isFinite(p.x+p.y+p.z));
   if(o.name!=="lamp haze"&&(p.z< -15.94&&p.x<17.1||p.y<.32&&p.x<12.681))bound[p.toArray().map(q=>q.toFixed(1)).join(' ')]=j;
  }
 }
 assert(triangles>18000&&triangles<1e5)
}
assert.deepEqual(bound,{});
for(const o of root.children){
 for(const [k,attr] of Object.entries(o.geometry.attributes))for(let x of attr.array)assert(Number.isFinite(x),o.name+' '+k);
 if(o.geometry.index)for(let i of o.geometry.index.array)assert(i<o.geometry.attributes.position.count);
}
 const {passWinter}=await import('../../src/systems/day-plan.mjs');
 const data=new Map();
 const uniforms=root.getObjectByName('stage').material.uniforms;
 const update=(day,t)=>{
  const {snow,outage,road,hotel}=passWinter(day);
  env.passWear.value.set(snow,outage,road,hotel); env.S.day=day;
  const before=JSON.stringify(env.S);
  animate(t);assert.equal(JSON.stringify(env.S),before);
  return [root.getObjectByName('marquee').rotation.z,uniforms.state.value.z,uniforms.state.value.w,uniforms.buried.value,root.getObjectByName('lamp haze').visible]
 };
 let old=null;
 for(let day=1;day<=120;day++){
  let s=update(day,day*57.3);
  assert.equal(s[4],day<15);
  if(old){
   assert(s[0]<=old[0]&&s[1]>=old[1]&&s[2]>=old[2]&&s[3]>=old[3]);
   if(day>86)assert.deepEqual(s,old)
  }
  old=s;data.set(day,s)
 }
 for(let day=120;day>=1;day--)assert.deepEqual(update(day,760+day*43.2),data.get(day));
 env.steady.checked=true;animate(92);
 assert.equal(root.getObjectByName('fly loft').visible,false);
 assert.equal(uniforms.state.value.y,0);
 const v=q.view,ray=(...coords)=>new T.Ray(a,new T.Vector3(...coords).sub(a).normalize());
 assert(!v.hit(ray(0,1,-12)));assert(!v.hit(ray(-1,-1,2)));
 const before=JSON.stringify(env.S),aim=ray(...v.aim);
 const light=t=>{q.tick(t);animate(t);return uniforms.spot.value.toArray()};
 assert.equal(v.hit(aim).kind,'playhouse');
 blocked=true;v.play();assert(!v.hit(aim));assert(!track);blocked=false;
 assert.equal(light(0)[2],0);v.play();assert(track);assert(v.stopping());
 assert.equal(v.hit(aim).name,'收起唱片');
 assert.deepEqual(light(2),light(8));
 v.play();assert.equal(light(9)[2],0);assert(!track);
 env.steady.checked=false;mix=false;v.play();
 assert(!track);assert.equal(v.hit(aim).name,'收起车灯');
 mix=true;assert.equal(v.hit(aim).name,'听《散场》');
 v.play();assert(track);
 assert(light(10)[0]>.4);assert(light(16)[0]<-1.61);
 assert(Math.abs(light(24.6)[1]-5.695)<.05);assert(Math.abs(light(24.6)[0]+1.74)<.05);
 assert(light(24.6)[2]<1);
 assert.equal(light(26.5)[2],0);assert(!v.performing());
 v.play();env.S.travel=true;light(26.7);
 assert(!v.performing());assert(!v.hit(aim));delete env.S.travel;
 light(27);assert(!v.performing());
 assert.equal(JSON.stringify(env.S),before)
})
