'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {track,foot,corner,inspectionX,rail,extent,farRail,face,width}=require('../../src/systems/roadside-crowd.mjs');
const tau=Math.PI*2,frac=v=>v-Math.floor(v);
test('two continuous files clear the bay, the lamp and each other in both directions',()=>{
 const rows=Array.from({length:44},()=>({})),old={},heel={},planted=[];
 let nearest=Infinity,slip=0,checks=0,maxSpeed=0;
 for(const side of [-1,0,1])for(let frame=0;frame<180*30;frame++){
  const t=frame/30;
  for(let i=4;i<(side?44:36);i++){
   const p=track(rows[i],i,side,t),s=Math.abs(p.x);
   if(side){
    assert(s>corner+.619&&s<extent-1.1&&p.z>rail+.79&&p.z<face-.446);
    assert((s-inspectionX)**2+(p.z+4.767)**2>1.44**2)
   }else{
    assert(s>1.74&&s<width-.882&&p.z>farRail+.934&&p.z<face-1.17);
    assert((p.x-.582)**2+(p.z+4.767)**2>1.43**2);
    assert((p.x-2.815)**2+(p.z+5.38)**2>.80**2)
   }
   track(old,i,side,t-1/30);
   maxSpeed=Math.max(maxSpeed,30*Math.hypot(p.x-old.x,p.z-old.z));
   assert(Math.cos(p.yaw-old.yaw)>.999);
   for(let k=4;k<i;k++)nearest=Math.min(nearest,(rows[k].x-p.x)**2+(rows[k].z-p.z)**2);
   for(const sign of [-1,1]){
    const index=2*i+(sign===1?1:0),phase=frac(i*.60145)*tau,hz=2.433+.479*frac(.4123*i);
    const size=.89+.158*frac(i*.6512);
    foot(heel,p,i,side,t,hz,phase,sign,size);
    assert(heel.y>=.068&&heel.y<=.1841&&Math.abs(heel.yaw)<.65);
    if(heel.lift>0){planted[index]=null;continue}
    const x=p.x+size*(Math.cos(p.yaw)*heel.x+Math.sin(p.yaw)*heel.z);
    const z=p.z+size*(-Math.sin(p.yaw)*heel.x+Math.cos(p.yaw)*heel.z);
    const last=frame&&planted[index];
    if(last){
     slip=Math.max(slip,Math.hypot(x-last.x,z-last.z));checks++
    }else planted[index]={x,z}
   }
  }
 }
 console.log('body centres (m)',Math.sqrt(nearest),'peak speed',maxSpeed,'planted samples',checks,'drift (m)',slip);
 assert(nearest>1.22**2);assert(maxSpeed<.511);assert(checks>570000);assert(slip<1e-6)
});
