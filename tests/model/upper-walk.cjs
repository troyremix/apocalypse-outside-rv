// Exercise the actual upstairs movement code without constructing a WebGL scene.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
function walkCode(file,end){
 const text=fs.readFileSync(path.join(__dirname,'../../src/cabin/'+file+'.js'),'utf8');
 const start=text.indexOf('function walk(x,z'),stop=text.indexOf(end,start);
 assert(start>0&&stop>start);return text.slice(start,stop)
}
const plan=require('../../src/systems/snow-bay.mjs');
function rooms(x,z,seat=true,extension=false,cabinet=null,loft=true,craftSide=null){
 const pos={x,z,y:4.08},clamp=(n,a,b)=>Math.max(a,Math.min(n,b));
 const winter=plan.inWinter(cabinet);
 pos.set=(x,y,z)=>Object.assign(pos,{x,y,z});
 const snowBay={enabled:extension,winterPlace:()=>winter?cabinet:null,walk:Function('pos','plan','enabled','layout','storage',
  'const base=2.60;'+walkCode('snow-bay','function arrange')+';return walk'
 )(pos,plan,()=>extension,()=>plan.windowSeat,()=>winter?[]:cabinet)};
 const winterRoom={enabled:true,walk:Function('pos','clamp','winterSeat','snowBay','rvModsMod',
  'const join=-1.35,floor=2.60;'+walkCode('winter-room','return {entry')+';return walk'
 )(pos,clamp,{enabled:seat},snowBay,{bay:plan})};
 const craft=require('../../src/systems/craft-bay.mjs');
 const craftBay={enabled:craftSide!==null,walk(x,z){
  if(!this.enabled)return false;
  const next=craft.walk(craftSide,pos.x,pos.z,x,z);if(!next)return false;
  pos.set(next[0],4.08,next[1]);return true
 }};
 const move=Function('pos','clamp','winterRoom','snowBay','place','upWalk','ui','enabled','craftBay',
  'const upstairs=true,CX=.50,CZ=0,Y0=2.60,W=3.70,D=2.90;'+
  walkCode('sky-loft','function leaveSeat')+';return walk'
 )(pos,clamp,winterRoom,snowBay,ar=>pos.set(...ar),[-.12,4.08,.46],()=>{},()=>loft,craftBay);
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
test('walk from the ladder past the tripod and through the workshop door in both layouts',()=>{
 for(const side of [0,1])for(const snow of [false,true]){
  const r=rooms(-.12,.46,true,snow,null,true,side);
  r.go(0,-.025,35);r.go(.025,0,27);r.go(0,-.025,102);assert(r.pos.z< -2.94);
  r.go(0,.025,102);r.go(-.025,0,27);r.go(0,.025,35);
  assert(Math.abs(r.pos.x+.12)<.001&&Math.abs(r.pos.z-.46)<.001)
 }
});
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
test('winter cabinet leaves the hatch and corridor usable with either room configuration',()=>{
 for(const seat of [true,false])for(const loft of [true,false]){
  const r=rooms(-1.864,.54,seat,loft,plan.winterCabinet,loft);
  r.go(0,-.04,46);assert.equal(r.pos.z,-.65);
  r.go(-.04,-.03,20);
  if(seat)assert.equal(r.pos.x,-2.126);
  else assert(r.pos.x<-2.5&&r.pos.z<-.65);
  r.go(0,.04,Math.round((.54-r.pos.z)/.04));
  r.go(.04,0,60);
  if(loft)assert(r.pos.x>-.35);
  else assert(Math.abs(r.pos.x+1.63)<1e-7);
  r.go(-.04,0,75);assert(r.pos.x<-2.65)
 }
 const bay=rooms(.06,1.90,true,true,plan.winterCabinet);
 bay.go(.04,0,36);assert(bay.pos.x>1.4);
 for(const p of [null,[],[125,190,3]]){
  const r=rooms(-1.864,.54,true,true,p);
  r.go(0,-.04,50);assert.equal(r.pos.z,-1.115)
 }
});
test('winter cabinet and dining booth resolve diagonal approaches without a sideways jump',()=>{
 const side=rooms(-2.68,-1.06,false,true,plan.winterCabinet);
 side.go(.04,0,32);assert.equal(side.pos.x,-2.34);
 side.go(.04,.035,23);assert(side.pos.x>-2&&side.pos.z>-.65);
 for(const seat of [true,false]){
  const r=rooms(-1.864,.54,seat,true,plan.winterCabinet);
  for(const x of [-2.4,-2.34,-2.28,-2.126,-2,-1.8,-1.63]){
   for(const z of [-1.115,-.71,-.65,-.59,.234,.30,.54]){
    if(seat&&x<-2.126&&z<.234||plan.cabinetBlocked(plan.winterCabinet,x,z))continue;
    for(const dx of [-.061,0,.061])for(const dz of [-.061,0,.061]){
     Object.assign(r.pos,{x,z});r.go(dx,dz);
     assert(!plan.cabinetBlocked(plan.winterCabinet,r.pos.x,r.pos.z));
     assert(!seat||r.pos.x>=-2.126||r.pos.z>=.234)
    }
   }
  }
 }
});
