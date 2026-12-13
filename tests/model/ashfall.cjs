// Check the same clock and render objects the game uses, without WebGL.
const assert=require('node:assert/strict'),T=require('three'),vm=require('node:vm');
const read=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../..',name),'utf8');
const init=read('src/core/init.js'),shared=init.slice(init.indexOf('function group('),init.indexOf('function batch('));
const scene={
 T,far:new T.Group(),mats:new Map(),waveHit:{},geomV:'',environmentCode:'',skyParams:'',
 S:{site:0,event:null},flight:{active:false},tour:{lowFlash:false},document:{hidden:false},inMotion:false,
 animators:[],gustForce:()=>.86,canvasMap:()=>new T.Texture()
};
const {value,weather}=vm.runInNewContext(shared+'\n'+read('src/encounters/ashfall.js')+'\n({value:ashFront.value,weather:ashWeather})',scene);
const tick=dt=>scene.animators[0](0,dt);
const inactive=()=>{tick(.2);assert(!scene.far.children[0].visible);assert.deepEqual(value.toArray(),[0,0,0,0])};
inactive();scene.S.event={kind:'ash'};scene.inMotion=true;tick(4.2);
assert.equal(value.x,0);assert.equal(value.y,0);assert.equal(value.w,0);
scene.inMotion=false;tick(4.16);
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
scene.S.event.notice=true;tick(1);assert.equal(hold.value,0);
scene.flight.active=true;inactive();scene.flight.active=false;
scene.S.travel=true;inactive();scene.S.travel=false;
scene.S.event={kind:'ice'};inactive();scene.S.event=null;inactive();
console.log('PASS ashfall pulses, travel, one-hour trace, 15–144 Hz sweeps and low flash');
