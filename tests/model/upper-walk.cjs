// Exercise the actual upstairs movement code without constructing a WebGL scene.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function walkCode(file,end){
 const text=fs.readFileSync(path.join(__dirname,'../../src/cabin/'+file+'.js'),'utf8');
 const start=text.indexOf('function walk(x,z'),stop=text.indexOf(end,start);
 assert(start>0&&stop>start);return text.slice(start,stop)
}
function rooms(x,z,seat=true,extension=false,cabinet=null){
 const pos={x,z,y:4.08},clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const winterRoom={enabled:true,walk:Function('pos','clamp','winterSeat',
  'const join=-1.35,floor=2.60;'+walkCode('winter-room','return {entry')+';return walk'
 )(pos,clamp,{enabled:seat})};
 const plan=require('../../src/systems/snow-bay.mjs');
 pos.set=(x,y,z)=>Object.assign(pos,{x,y,z});
 const snowBay={enabled:extension,walk:Function('pos','plan','enabled','layout','storage',
  'const base=2.60;'+walkCode('snow-bay','function arrange')+';return walk'
 )(pos,plan,()=>extension,()=>plan.windowSeat,()=>cabinet)};
 const move=Function('pos','clamp','winterRoom','snowBay','place','upWalk','ui',
  'const upstairs=true,enabled=()=>true,CX=.50,CZ=0,Y0=2.60,W=3.70,D=2.90;'+
  walkCode('sky-loft','function leaveSeat')+';return walk'
 )(pos,clamp,winterRoom,snowBay,ar=>pos.set(...ar),[-.12,4.08,.46],()=>{});
 return {pos,remove(){
  snowBay.enabled=false;move(pos.x,pos.z)
 },go(dx,dz,n=1){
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
test('real loft walk reaches the bay only through the door and returns to both other rooms',()=>{
 const bare=rooms(-.12,.46);bare.go(0,.04,80);assert(bare.pos.z<=1.13);
 const full=rooms(-.12,.46,true,true);full.go(0,.04,96);assert.equal(full.pos.z,3.87);
 full.go(0,-.04,83);assert(full.pos.z<.6);
 full.go(-.04,0,73);assert(full.pos.x<-2.6);
 for(const x of [-.27,.06,1.35,2.07])for(const z of [1.73,2.81,3.87]){
  const visitor=rooms(x,z,true,true);visitor.remove();
  assert.deepEqual([visitor.pos.x,visitor.pos.y,visitor.pos.z],[-.12,4.08,.46])
 }
 const wall=rooms(-.62,.46,true,true);wall.go(0,.04,66);assert(wall.pos.z<=1.13)
});
test('installed cabinet stops the camera but leaves the way back through the loft clear',()=>{
 const room=rooms(.06,1.90,true,true,[125,190,3]);
 room.go(.04,0,40);assert.equal(room.pos.x,.85);
 room.go(-.04,0,20);room.go(0,.04,66);assert.equal(room.pos.z,3.87);
 room.go(0,-.04,82);assert(room.pos.z<.6);
 const bare=rooms(.06,1.90,true,true,[]);
 bare.go(.04,0,36);assert(bare.pos.x>1.4)
});
