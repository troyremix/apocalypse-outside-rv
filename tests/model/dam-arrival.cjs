'use strict';
const fs=require('node:fs'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict');
const source=name=>fs.readFileSync(path.join(__dirname,'../../src/world/dam-'+name+'.js'),'utf8');
const [valley,station]=new Function(source('station')+'\n'+source('valley')+'\nreturn [buildDamValley,buildDamStation]')();

// Check the actual primitive extents in road coordinates, including the
// center of each overhead sign (corners alone would miss a low crossbar).
function collect(){
 const shapes=[];
 const quad=(...points)=>shapes.push(points.slice(0,4));
 const box=(x,h,s,w,H,d)=>shapes.push([[x-w/2,h-H/2,s-d/2],[x+w/2,h+H/2,s+d/2]]);
 const bar=(a,b,r)=>shapes.push([a.map((n,i)=>Math.min(b[i],n)-r),a.map((n,i)=>Math.max(b[i],n)+r)]);
 const sign=(k,x,y,s,w,h)=>box(x,y,s,w+.055,h+.055,.105);
 const tools={box,bar,sign,quad,lamp(){},bend:x=>7.6*Math.sin(.023*x+.55)+2.38*Math.sin(.041*x+.11)};
 valley(tools);
 const rotor=station(tools),scene=shapes.splice(0);rotor.draw();
 return {scene,rotor,blades:shapes.flat()}
}
test('the valley and the dam gate leave the driving lane and 4.8 m overhead clear',()=>{
 const {scene}=collect();
 for(const p of scene){
  assert(p.flat().every(Number.isFinite));
  const outside=(axis,min,max)=>p.every(q=>q[axis]<min)||p.every(q=>q[axis]>max);
  assert(outside(2,272,427)||outside(0,-2.35,2.35)||outside(1,.04,4.8),JSON.stringify(p))
 }
});
test('rotor clears the supports and reaches water through a full turn',()=>{
 const {scene,rotor:{x,y,s},blades}=collect();
 const race=scene.find(p=>p.length===4&&p.every(v=>v[1]<0&&v[1]===p[0][1])&&
   p.some(v=>v[2]<=s)&&p.some(v=>v[2]>=s)&&p[0][1]>-2);
 assert(race);
 const width=Math.min(...race.map(p=>Math.abs(p[0]-x)));
 assert(blades.length>0);
 for(const p of blades){
  const radius=Math.hypot(p[0]-x,p[1]-y);
  // The axle itself extends into the bearing. Only the rotating buckets
  // and spokes have to clear the struts at 1.72 - .27 m.
  assert(radius<width&&(radius<1||Math.abs(p[2]-s)<1.45))
 }
 for(let i=0;i<60;i++){
  const a=Math.PI*i/30;
  assert(blades.some(p=>y+(p[1]-y)*Math.cos(a)+(p[0]-x)*Math.sin(a)<race[0][1]))
 }
});
