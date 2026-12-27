// Exercise the actual skinning atlas, not an approximation of the walkers.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),T=require('three');
const source=f=>fs.readFileSync(path.join(__dirname,'../..',f),'utf8');
const env=source('src/encounters/hazards.js'),take=(a,b)=>env.slice(env.indexOf(a),env.indexOf(b,env.indexOf(a)));
const contacts=Array.from({length:3*44},()=>new T.Matrix4());
const context={T,tau:Math.PI*2,Q:Math.PI/2,V:(...a)=>new T.Vector3(...a),lerp:T.MathUtils.lerp,clamp:T.MathUtils.clamp,
 dayPlanMod:{crowd:require('../../src/systems/roadside-crowd.mjs')},wakes:{setMatrixAt(){}},
 procession:new T.Group(),walkers:[],imprints:{setMatrixAt(i,m){contacts[i].copy(m)}},h:{swarm:{value:1}},crowdMat:new T.MeshBasicMaterial(),
 rand:()=>.4,people:44,hazardTime:20,nextImpact:23,impactTime:20,tapper:0,paneStrike:{x:-.269}};
const code=[source('src/encounters/infected.js'),take('const atlas=new T.DataTexture','const crowdMat='),take('const coatColors=','function crowd(time,side)'),
 'initCrowd();({rescueSweep,rescueLight,styles,atlas,bind,moveWalker})'].join('\n');
const {rescueSweep,rescueLight,styles,atlas,bind,moveWalker}=vm.runInNewContext(code,context);
for(const g of styles){
 const p=g.getAttribute('position');
 for(const key of ['position','normal','joint','color'])assert(g.getAttribute(key).array.every(Number.isFinite));
 assert(g.index.array.every(i=>i<p.count));
}
const lamp=rescueLight.value;
let min=0,max=0,worst=0;
for(let i=0;i<240;i++){
 const t=i/24;
 rescueSweep.beam(t,true,false);
 min=Math.min(min,lamp.x);max=Math.max(max,lamp.x);
 const brightness=lamp.y;
 assert(brightness>=0&&brightness<=.921);
 rescueSweep.beam(t,true,true);assert.equal(lamp.y,.32*brightness);
 rescueSweep.beam(t,false,false);assert.equal(lamp.y,0);
 for(const side of [0,1]){
  const x=context.paneStrike.x=side?.92:-.269;
  const row=context.walkers[side];row.phase=t;row.wobble=1.4+1.62*((i*.733)%1);
  moveWalker(row,side,20);
  const joint=side?5:11;
  const hand=bind[joint].clone().add(new T.Vector3(0,-.066,0));
  hand.applyMatrix4(new T.Matrix4().fromArray(atlas.image.data,(side*15+joint)*16));
  worst=Math.max(worst,Math.hypot(hand.x-x,hand.y-1.25));
  assert(hand.z< -1.80);
 }
}
assert(min< -1.55&&max>2.07);
console.log('Peak palm offset in metres',worst);
assert(worst<.018);

// Emulate the weighted matrices from the vertex shader, including both
// hands and the tips of the shoes. The outer glass is at z=-1.895.
const frac=x=>x-Math.floor(x);
function skin(i,visit){
 const g=styles.find(g=>g.attributes.rowId.array.includes(i)),p=g.attributes.position.array,j=g.attributes.joint.array;
 const m=atlas.image.data,r=i*240,f=frac(Math.sin(i*19.3)*710.64);
 const meshX=.81+.22*f,meshZ=.84+frac(f*9.52)*.26;
 for(let k=0;k<j.length;k+=3){
  const b=j[k];
  const a=r+16*b,c=r+16*j[k+1],w=j[k+2];
  const x=p[k]*(i>1?meshX:b===3||b===9?.952:1),y=p[k+1],z=p[k+2]*(i>1?meshZ:1);
  let X=m[a]*x+m[a+4]*y+m[a+8]*z+m[a+12],Y=m[a+1]*x+m[a+5]*y+m[a+9]*z+m[a+13],Z=m[a+2]*x+m[a+6]*y+m[a+10]*z+m[a+14];
  if(w>0){
   X+=(m[c]*x+m[c+4]*y+m[c+8]*z+m[c+12]-X)*w;
   Y+=(m[c+1]*x+m[c+5]*y+m[c+9]*z+m[c+13]-Y)*w;
   Z+=(m[c+2]*x+m[c+6]*y+m[c+10]*z+m[c+14]-Z)*w
  }
  visit(X,Y,Z,b)
 }
}
const ids=g=>Array.from(g.attributes.rowId.array);
for(const n of [26,44]){
 const visible=Array.from(styles).flatMap(g=>ids(g).slice(0,n===26?g.userData.lite:ids(g).length));
 assert.deepEqual(visible.sort((a,b)=>a-b),Array.from({length:n},(_,i)=>i))
}
let highest=-9,lowest=9,gap=-1,contact=-9,miss=9,rail=9,stand=9,hull=9;
// Include high water in the two flooded streets, both road directions,
// the main camps and the wider berth cut-out at North Port.
const {wharfEdge,wharfBack,wharfShift,farRail}=context.dayPlanMod.crowd;
const left=wharfShift(-1)-wharfEdge,right=wharfShift(1)+wharfEdge;
let measured=0,soles=0,offset=0,minShade=1;
for(const area of ['stop','camp','berth'])for(let frame=0;frame<128;frame++){
 const t=frame*1.37577,side=area==='stop'?(frame%2?1:-1):0;
 const wet=!!side&&frame%5===4,port=area==='berth';
 const occupied=new Map();
 context.hazardTime=t;context.h.swarm.value=(frame%7===0?frac(frame*.2461):1);
 for(let i=0;i<44;i++){
  const row=context.walkers[i],a=i+frame*44;
  Object.assign(row,{phase:frac(a*.375846)*Math.PI*2,wobble:1.4+1.62*frac(a*.23462),size:.89+.158*frac(a*.4315),lean:.116+.49*frac(a*.76762)});
  context.tapper=i%2;context.paneStrike.x=i?.92:-.269;
  context.impactTime=t-[0,.214,.312,1,2,3][frame%6];
  context.nextImpact=t+(frame%6===4?.115:3);
  moveWalker(row,i,t,side,wet,port);measured++;
  let lead=-9,low=9;
  skin(i,(x,y,z,b)=>{
   const s=x*side;
   // A conservative proximity alarm under a shared 3.33 cm cell.
   const cell=Math.floor((20+x)*30)*1e6+Math.floor((2+y)*30)*1e3+Math.floor((13+z)*30);
   const occupant=occupied.get(cell);
   if(occupant!==undefined&&occupant!==i)assert.fail(area+' frame '+frame+' rows '+occupant+' / '+i);
   occupied.set(cell,i);
   const step=Math.abs(x)<1.457&&z< -2.138?.166*T.MathUtils.clamp((z+4.11)/.46,0,1):0;
   low=Math.min(low,y+.378-step);
   if((b===8||b===14)&&y+.378-step<.003){
    // Measure actual skin vertices against the foot shadow in the shared
    // instance buffer, including the sloped joint and turning ankles.
    const a=contacts[3*i+(b===8?1:2)].elements;
    minShade=Math.min(minShade,a[3]);
    offset=Math.max(offset,Math.hypot(x-a[12],z-a[14]));
    soles++
   }
   if(b===(i===0?11:5))lead=Math.max(lead,z);
   highest=Math.max(highest,z);
   const lamp=Math.hypot(x-(side?side*1.437:.582),z+4.767);
   stand=Math.min(stand,lamp-(y<.38?.412*(.38-y)/.75+.023:y>1.28?.25:.049));
   const recess=port&&x>left&&x<right;
   if(port)hull=Math.min(hull,Math.max(-2.15-x,x-4.05,z+5.82));
   if(y<.36){
    const back=side?(s>2.063?-9.58:-5.173):recess?wharfBack:farRail;
    rail=Math.min(rail,z-back-.138);
    if(port&&z<wharfBack+.1)rail=Math.min(rail,Math.max(x-right,left-x)-.15)
   }
  });
  if(i<2&&frame%6===0){contact=Math.max(contact,lead);miss=Math.min(miss,lead)}
  lowest=Math.min(lowest,low);gap=Math.max(gap,low)
 }
}
console.log({measured,highest,contact,miss,lowest,gap,stand,rail,hull,soles,offset,minShade});
assert(soles>measured&&offset<.19&&minShade>.74);
assert(highest<=-1.895);
assert(miss> -1.904);
assert(lowest>-.002&&gap<.022);
assert(stand>.14&&rail>.001&&hull>.52);
console.log('PASS 480 impacts,',measured,'full poses, both detail levels, normal and low-flash sweeps and exit');
