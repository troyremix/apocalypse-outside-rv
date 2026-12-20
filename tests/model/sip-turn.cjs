// Compare the real cup, hand and sleeve transforms at equivalent camera bearings.
// No renderer, browser storage or model assets needed.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),T=require('three');
function section(name,start,end){
 const src=fs.readFileSync(path.join(__dirname,'../..',name),'utf8');
 const a=src.indexOf(start),b=src.indexOf(end,a);
 assert(a>=0&&b>a,name);return src.slice(a,b)
}
const V=(...a)=>new T.Vector3(...a),obj=()=>new T.Group(),noop=()=>{},pi=Math.PI;
const hand=obj(),arm=obj(),sleeve=obj(),drinkCup=obj(),cam=new T.PerspectiveCamera(65,16/9,.027,180);
hand.add(arm);drinkCup.position.set(.21,.762,-1.246);
const ctx={T,V,pi,cam,drinkCup,arm,hand,sleeve,drinkMod:require('../../src/systems/drinks.mjs'),
 paneTrial:null,thumb:obj(),fingers:Array.from({length:4},obj),
 clamp:T.MathUtils.clamp,lerp:T.MathUtils.lerp,player:'walk',top:.751,brew:obj(),
 body:{classList:{add:noop,remove:noop}},renderer:{shadowMap:{}},S:{sips:0},inMotion:false,
 dialog:{open:false},saveRoad:noop,ui:noop,cue:noop,msg:noop,setTeaSurface:noop,
 $:()=>({checked:true}),poleSequence:{impulse:()=>0}};
const rig=vm.runInNewContext([
 section('src/cabin/cup-grip.js','arm.position.set(.137','// Open glove'),
 'const cupGrip={frame,rest(){hand.visible=false}};',
 section('src/cabin/interactions.js','const home=drinkCup.position','function cupboard('),
 '({sip,animateCup})'
].join('\n'),ctx);
function run(fps,heading,checkReach=false){
 cam.position.set(.518,1.52,.57);
 ctx.S={sips:0};assert(rig.sip());
 const motion=[];
 for(let i=1;i<=Math.ceil(2.5*fps);i++){
  cam.rotation.set(-.354,heading(i/fps),0,'YXZ');rig.animateCup(1/fps);
  if(!hand.visible)continue;
  if(checkReach){
   const back=arm.localToWorld(V(0,0,sleeve.visible?.375+.4*sleeve.scale.z:.48));
   cam.updateMatrixWorld();
   const end=back.project(cam);
   assert(end.z>1||end.z< -1||Math.max(Math.abs(end.x),Math.abs(end.y))>1,'exposed sleeve end at frame '+i)
  }
  motion.push({cup:drinkCup.quaternion.clone(),wrist:arm.getWorldPosition(V()),sleeve:arm.getWorldQuaternion(new T.Quaternion())})
 }
 assert(motion.length>2*fps);assert(!hand.visible);assert.equal(ctx.S.sips,1);
 assert(drinkCup.position.distanceTo(V(.21,.762,-1.246))<1e-9);assert(drinkCup.quaternion.angleTo(new T.Quaternion())<1e-7);
 return motion
}
const angleSum=m=>m.slice(1).reduce((n,q,i)=>n+m[i].cup.angleTo(q.cup),0)*180/pi;
for(const fps of [24,60,120]){
 const normal=run(fps,()=>.16748,true);
 for(const turns of [1,-1,5,-8]){
  const spun=run(fps,()=>.16748+turns*2*pi);
  console.log(fps+'fps',turns+' turns, total mug rotation',angleSum(spun).toFixed(1)+'°');
  assert.equal(normal.length,spun.length);
  for(let i=0;i<normal.length;i++){
   const a=normal[i],b=spun[i];
   assert(a.cup.angleTo(b.cup)<1e-6,'cup replays previous turns at frame '+i);
   assert(a.wrist.distanceTo(b.wrist)<1e-7,'wrist left the equivalent path');
   assert(a.sleeve.angleTo(b.sleeve)<1e-6,'sleeve spun')
  }
 }
 // A simple wrap to [-pi,pi] per frame would flip midway through a stroke.
 for(const center of [.55,1.74]){
  const crossing=run(fps,t=>pi+.28*(t-center));
  for(let i=1;i<crossing.length;i++)assert(crossing[i-1].cup.angleTo(crossing[i].cup)<9/fps,'heading seam')
 }
 // Turning once while the cup is at the lips must not replay on set-down.
 const held=run(fps,t=>.16748+2*pi*T.MathUtils.smoothstep(t,.9,1.36));
 assert(angleSum(held.filter((_,i)=>i>1.38*fps))<90,'set-down replayed the turn')
}
console.log('PASS equivalent bearings, seam crossings, turn while drinking, return to coaster');

// Use the table's own eye point and mug coordinates. Test the handle as
// well as the cup body, particularly halfway through the lift on a phone.
const table=section('src/cabin/winter-seat.js','const root=group(scene)',' const stand=');
const view=vm.runInNewContext(table+'({cupPoint,seatView})',{group:obj,scene:{},V,T});
const [x,y,z,yaw,pitch,fov]=view.seatView;
const camera=section('src/core/game-loop.js','const narrow=player===','cam.updateMatrixWorld()');
ctx.player='winterSeat';ctx.winterSeat={dining:true,cupPoint:view.cupPoint};
for(const [w,h] of [[1440,810],[390,844],[360,800]])for(let sips=0;sips<4;sips++){
 cam.aspect=w/h;
 vm.runInNewContext(camera,{player:ctx.player,cam,innerWidth:w,innerHeight:h,normalFov:fov,
  yaw,pitch,pos:V(x,y,z),clamp:ctx.clamp,pi,Math});
 cam.updateMatrixWorld();ctx.S={sips};
 rig.animateCup(0);assert(drinkCup.position.equals(view.cupPoint));assert(rig.sip());
 let edge=0;
 for(let i=0;i<152;i++){
  rig.animateCup(1/60);
  const handle=drinkCup.localToWorld(V(.114,.097,0)).project(cam);
  edge=Math.max(edge,Math.abs(handle.x))
 }
 assert(edge<1,'handle clipped at '+w+'px: '+edge);
 assert(drinkCup.position.equals(view.cupPoint));assert.equal(ctx.S.sips,sips+1);
 if(sips===3)console.log(w+'px handle stays on screen, margin '+Math.round((1-edge)*w/2)+'px')
}
ctx.player='walk';rig.animateCup(0);
assert(drinkCup.position.distanceTo(V(.21,.762,-1.246))<1e-9);assert.equal(ctx.S.sips,4);
