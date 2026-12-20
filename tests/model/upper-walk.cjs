// Exercise the actual upstairs movement code without constructing a WebGL scene.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function walkCode(file,end){
 const text=fs.readFileSync(path.join(__dirname,'../../src/cabin/'+file+'.js'),'utf8');
 const start=text.indexOf('function walk(x,z'),stop=text.indexOf(end,start);
 assert(start>0&&stop>start);return text.slice(start,stop)
}
function rooms(x,z,seat=true){
 const pos={x,z,y:4.08},clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const winterRoom={enabled:true,walk:Function('pos','clamp','winterSeat',
  'const join=-1.35,floor=2.60;'+walkCode('winter-room','return {entry')+';return walk'
 )(pos,clamp,{enabled:seat})};
 const move=Function('pos','clamp','winterRoom',
  'const upstairs=true,enabled=()=>true,CX=.50,CZ=0,Y0=2.60,W=3.70,D=2.90;'+
  walkCode('sky-loft','function leaveSeat')+';return walk'
 )(pos,clamp,winterRoom);
 return {pos,go(dx,dz,n=1){
  for(let i=0;i<n;i++){
   const {x,z}=pos;move(x+dx,z+dz);
   assert(Math.hypot(pos.x-x,pos.z-z)<Math.hypot(dx,dz)+1e-7,
    'camera jump '+[x,z]+' -> '+[pos.x,pos.z])
  }
 }}
}
test('winter booth and counter stop sideways motion at the near edge',()=>{
 const r=rooms(-1.864,-1.115);r.go(-.03,0,30);assert(r.pos.x>=-2.126);
 r.go(0,.03,48);r.go(-.03,0,44);assert(r.pos.x<-3.3);
 const left=rooms(-3.90,-1.115);left.go(.04,0,12);assert(left.pos.x<=-3.846);
 const counter=rooms(-2.2,1.115);counter.go(-.04,0,12);assert(counter.pos.x>=-2.463);
 const open=rooms(-1.864,-1.115,false);open.go(-.04,0,30);assert(open.pos.x<-3);
});
test('sky loft keeps the tripod and tea table clear and the connecting passage usable',()=>{
 const scope=rooms(-.54,.46);scope.go(0,-.04,42);assert(scope.pos.z>=-.43);
 const table=rooms(-.12,.18);table.go(.04,0,32);assert(table.pos.x<=-.06);
 const pass=rooms(-1.864,.54);pass.go(.04,0,42);assert(pass.pos.x>-.35);
 pass.go(-.04,0,64);assert(pass.pos.x<-2.45);
});
