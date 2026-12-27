'use strict';
// Static desk hardware only. Project contact footprints on the oak top in
// millimetres. A circular base and a tilted rectangle have different gaps.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source=['desk','furniture'].map(f=>fs.readFileSync(path.join(__dirname,'../../src/cabin/'+f+'.js'),'utf8')).join('\n');
const {cos,sin,hypot,abs}=Math;
function placed(id){
 const decl=source.split('const '+id+'=group(')[1];
 assert(decl,id);
 const values=decl.split(';')[0].match(/,(-?[\d.]+),top,(-?[\d.]+)(?:,(-?[\d.]+))?\)/);
 assert(values,id);
 return [+values[1]*1000,+values[2]*1000,+(values[3]||0)]
}
function part(id,[x,z,t],dx,dz,w,d){
 return [id,x+dx*cos(t)+dz*sin(t),z+dz*cos(t)-dx*sin(t),t,w,d]
}
function gap(a,b){
 const [,x,z,t,h,k]=a,[,y,u,v,w,j]=b;
 if(j&&!k)return gap(b,a);
 const dx=(y-x)*cos(t)-(u-z)*sin(t),dz=(u-z)*cos(t)+(y-x)*sin(t);
 if(!j&&!k)return hypot(dx,dz)-h-w;
 if(!j)return hypot(Math.max(0,abs(dx)-h/2),Math.max(0,abs(dz)-k/2))-w;
 const angle=t-v,r=abs(cos(angle)),s=abs(sin(angle));
 // The maximum separating gap on four edge normals is a lower bound.
 return Math.max(abs(dx)-.5*(h+r*w+s*j),abs(dz)-.5*(k+s*w+r*j),
  abs(dx*cos(angle)+dz*sin(angle))-.5*(w+h*r+k*s),
  abs(dz*cos(angle)-dx*sin(angle))-.5*(j+k*r+h*s))
}
const [,ax,az]=source.match(/const ax=(-?[\d.]+),az=(-?[\d.]+),small=/);
const [,cupX,cupZ]=source.match(/const cupX=(-?[\d.]+),cupZ=(-?[\d.]+);/);
const scale=+source.match(/laptop\.scale\.setScalar\(([\d.]+)\)/)[1];
const common=[
 part('journal',placed('spread'),0,0,397,255),part('phone',placed('phone'),0,-33,83,104),
 part('photo',placed('photo'),0,0,202,49),part('charger',placed('pad'),0,0,125,86),
 part('pot',placed('herb'),0,0,79),part('reading lamp',placed('task'),0,0,124),
 ['amber',ax*1000,az*1000,0,71],['coaster',cupX*1000,cupZ*1000,0,103]
];
const system=placed('system'),computer=[
 part('mouse',system,231,101,68,102),part('keyboard',system,-18,140,363,131),
 part('stand',system,0,-41,218,132)
];
const laptop=part('laptop',placed('laptop'),0,0,398*scale,260*scale);
const old=[...laptop];old[1]=-721;
assert(gap(common[0],old)<0,'overlapping footprints in prior edition');
for(const hardware of [[laptop],computer]){
 const list=[...common,...hardware],pairs=[];
 for(let j=1;j<list.length;j++)for(let i=0;i<j;i++){
  const a=list[i],b=list[j],distance=gap(a,b);
  const pair=a[0]+' / '+b[0];
  assert(distance>6,pair+' '+distance);
  pairs.push([pair,+distance.toFixed(2)])
 }
 console.log(pairs.length,'pairs, smallest conservative gap (mm)',pairs.sort((a,b)=>a[1]-b[1])[0])
}
