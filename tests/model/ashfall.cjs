// Check the same clock and render objects the game uses, without WebGL.
const assert=require('node:assert/strict'),T=require('three'),vm=require('node:vm');
const read=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../..',name),'utf8');
const init=read('src/core/init.js'),shared=init.slice(init.indexOf('function group('),init.indexOf('function batch('));
const scene={
 T,far:new T.Group(),mats:new Map(),waveHit:{},geomV:'',environmentCode:'',skyParams:'',
 S:{site:0,event:null},flight:{active:false},tour:{lowFlash:false},document:{hidden:false},inMotion:false,
 animators:[],gustForce:()=>.86,canvasMap:()=>new T.Texture()
};
const {value,weather,hit,look,prepare}=vm.runInNewContext(shared+'\n'+read('src/encounters/ashfall.js')+'\n({value:ashFront.value,weather:ashWeather,hit:ashPaperHit,look:ashLook,prepare:prepareAsh})',scene);
const tick=dt=>scene.animators[0](0,dt);
const inactive=()=>{tick(.2);assert(!scene.far.children[0].visible);assert.deepEqual(value.toArray(),[0,0,0,0])};
const prep=new T.Group(),textures=[];
prepare(prep,{initTexture:map=>textures.push(map)});
assert.equal(prep.children.length,4);assert(prep.children.every(o=>o.isMesh&&o.parent===scene.far.children[0]));
assert.equal(textures.length,2);assert(textures.every(t=>t.isTexture));
assert(!scene.far.children[0].visible);
inactive();scene.S.event={kind:'ash'};scene.inMotion=true;tick(4.2);
assert.equal(value.x,0);assert.equal(value.y,0);assert.equal(value.w,0);
const at=(x,y)=>{
 const start=new T.Vector3(.035,1.325,-1.182);
 return new T.Ray(start,new T.Vector3(x*Math.cos(.126)-y*Math.sin(.126),x*Math.sin(.126)+y*Math.cos(.126),-.716).normalize())
};
const middle=at(0,0);
assert.equal(hit(middle),undefined);
scene.inMotion=false;tick(4.16);
assert.equal(hit(middle).kind,'readAsh');assert(Math.abs(hit(middle).t-.716)<1e-5);
assert.equal(hit(at(.135,-.095)),undefined,'The lower corner has burned away');
assert.equal(hit(at(-.111,-.078)).kind,'readAsh');
assert.equal(hit(at(.201,.02)),undefined);assert.equal(hit(at(0,.127)),undefined);
const reverse=at(0,0);reverse.direction.negate();assert.equal(hit(reverse),undefined);
for(const [obj,key] of [[scene.tour,'active'],[scene.flight,'active'],[scene.S,'travel'],[scene.S,'blinds']]){
 obj[key]=true;assert.equal(hit(middle),undefined);obj[key]=false
}
for(const target of [[-4.8,.26,-10.23],[3.01,.62,-8.26],[-13.29,12.57,-48.2],[16.51,4.65,-31.6]]){
 const v=new T.Vector3(...target),eye=look(v,new T.Vector3()),ray=new T.Ray(eye,v.sub(eye).normalize());
 const p=z=>ray.at((z-eye.z)/ray.direction.z,new T.Vector3());
 assert(p(-1.898).y>1.5);assert(Math.abs(p(-1.68).x)<.03);assert.equal(hit(ray),undefined)
}
assert.equal(value.y,1);assert(Math.abs(value.z-.13)<.00001);assert(value.w>0);
const parts=[];
scene.far.traverseVisible(o=>{if(o.isMesh)parts.push(o)});
assert.equal(parts.filter(o=>o.geometry.isInstancedBufferGeometry).length,2);
assert(parts.every(o=>o.material.uniforms.ashFront.value===value));
const v=new T.Vector4();
for(const hz of [15,30,60,144]){
 let prev=0,priorX=0,hits=0;
 for(let i=0;i<54*hz;i++){
  const d=i/hz,{x,y,z,w}=weather(v,d,.86,false);
  assert(x>=0&&x<=1&&y>=0&&y<=1&&w>=0&&w<=1);
  if(y>=.5&&prev<.5){hits++;assert(z>0&&z<1.4)}
  if(y>0&&prev>0)assert(z<priorX);
  prev=y;priorX=z;
  assert(Math.abs(weather(v,d,.86,true).x-.28*x)<1e-7)
 }
 assert.equal(hits,5)
}
scene.S.site=2;tick(3600);assert(value.w>.9);
const hold=parts[0].material.uniforms.paperHold;
assert.equal(hold.value,1,'A notice stays readable until inspected');
scene.S.event.notice=true;assert.equal(hit(middle),undefined);
assert.equal(look(new T.Vector3(),new T.Vector3()).length(),0);
tick(1);assert.equal(hold.value,0);
scene.S.event={kind:'ash',notice:true};tick(.1);
assert.equal(parts[0].material.uniforms.paperDrift.value,4,'Do not replay a sheet after reload');
tick(5);assert.equal(hold.value,0);
scene.flight.active=true;inactive();scene.flight.active=false;
scene.S.travel=true;inactive();scene.S.travel=false;
scene.S.event={kind:'ice'};inactive();scene.S.event=null;inactive();
console.log('PASS ashfall pulses, travel, one-hour trace, 15–144 Hz sweeps and low flash');
