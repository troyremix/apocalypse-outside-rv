'use strict';
// Real track dimensions and production meshes, no browser profile or renderer.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),T=require('three');
const source=file=>fs.readFileSync(path.resolve(__dirname,'../../src',file+'.js'),'utf8');
const init=source('core/init'),furnish=source('cabin/furniture');
const parts=init.slice(init.indexOf(' function group('),init.indexOf(' function canvasMap('));
const dims=furnish.match(/const tracks=(\[[\s\S]*?\]);/)[1];
(async()=>{
 const {RoundedBoxGeometry}=await import('three/addons/geometries/RoundedBoxGeometry.js');
 const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
 const scene=new T.Scene(),sounds=[],cam={position:{x:.52,z:-1}};
 const kit=Function('T','scene','cam','RoundedBoxGeometry','mergeGeometries','cue',
  'const pi=Math.PI,Q=pi/2,mats=new Map(),clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),canvasMap=()=>new T.Texture();'+
  'let S={blinds:false,gear:true};const has=()=>S.gear,windowBlinds=()=>S.blinds;'+parts+
  'const iron=0x222222,ebony=0x222221,brass=0xab894e,bronze=0x887055,rubber=0x331111;'+
  source('cabin/storm-shutters')+'\nconst dims='+dims+';for(const row of dims)stormShutters.add(...row);'+
  'return {dims,m:stormShutters,get s(){return S},board(b){S={blinds:b,gear:true}}}')(T,scene,cam,RoundedBoxGeometry,mergeGeometries,id=>sounds.push(id));
 const {dims:d,m}=kit;
 assert.equal(d.length,7);assert.equal(scene.children.length,7);
 const near=(x,y)=>assert(Math.abs(x-y)<.00001,x+' vs '+y);
 function check(){
  for(let j=0;j<d.length;j++){
   const [x,z,b,t,w,yaw]=d[j],pack=scene.children[j],[rows,rail]=pack.children;
   near(pack.position.x,x);near(pack.position.z,z);near(pack.rotation.y,yaw);
   near(pack.scale.y,1);near(rail.scale.y,1);
   const h=t-b-.128,n=Math.ceil(h/.094),pitch=h/n,fall=h*m.coverage;
   near(pack.position.y,t-.074-fall);assert.equal(pack.visible,fall>.0001);
   assert(pack.position.y-.027>b);
   const expected=Math.max(0,Math.ceil((fall-.022)/pitch));
   assert.equal(rows.children.length,2);
   for(const {geometry:g} of rows.children){
    const stride=g.attributes.position.count/n;
    assert(Number.isInteger(stride/3));
    assert.deepEqual(g.drawRange,{start:0,count:expected*stride});
    if(g.drawRange.count){
     const a=g.attributes.position,last=g.drawRange.count-1;
     assert(a.getY(last)+pack.position.y<t,'top is inside the motor');
     near(a.getX(last),a.getX(stride-1));near(a.getY(last)-a.getY(stride-1),(expected-1)*pitch);
     assert(a.getY(0)+pack.position.y>b+.054)
    }
   }
  }
 }
 check();assert.equal(m.arm(),null);
 for(const hz of [30,60,90,120,144,240]){
  for(const to of [true,false]){
   kit.s.blinds=to;sounds.length=0;const motor=m.arm();
   near(motor.duration,1/.687);
   assert.equal(motor.x,.52);assert.equal(motor.z,-1.8);
   for(let j=0;j<hz*2;j++){
    const old=m.coverage;m.step(1/hz);check();
    assert(to?m.coverage>=old:m.coverage<=old);
    near(m.coverage,m.extent**2*(3-2*m.extent));
   }
   assert.equal(m.extent,+to);assert.equal(sounds.at(-1),'shutterStop');
   assert.equal(sounds.filter(x=>x==='shutterRow').length,motor.count);
   assert.equal(sounds.length,motor.count+1)
  }
 }
 let cancelled=0;kit.s.blinds=true;sounds.length=0;
 m.arm().fade=()=>cancelled++;m.step(.431);check();
 const halfway=m.extent;kit.s.blinds=false;near(m.arm().duration,.431);
 assert.equal(cancelled,1);assert.equal(halfway,m.extent);
 m.step(.44);check();assert.equal(m.extent,0);assert.equal(sounds.filter(x=>x==='shutterStop').length,1);
 kit.s.blinds=true;m.arm().fade=()=>cancelled++;m.step(.22);
 sounds.length=0;kit.board(true);m.step(.001);check();assert.equal(m.extent,1);
 assert.equal(cancelled,2);kit.s.gear=false;m.step(.001);check();assert.equal(m.extent,0);
 assert.deepEqual(sounds,[]);
 console.log('PASS 7 independent tracks, rigid rows, 30–240 Hz, reversal and a different saved RV')
})().catch(e=>{console.error(e);process.exitCode=1})
