// Exercise the actual resize path. This checks dimensions, not GPU performance.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../../src/core/lighting.js'),'utf8');
const start=source.indexOf('function size()'),end=source.indexOf("addEventListener('resize',size)",start);
assert(start>=0&&end>start,'resize function missing');
const target=()=>({
 setSize(w,h){this.width=w;this.height=h},
 dispose(){}
});
const uniform=()=>({value:{set(){}}});
let draws=0;
const scene={
 pauseActive:false,draw(){draws++},
 gl:{},$:()=>({}),
 cam:{updateProjectionMatrix(){}},renderer:{...target(),capabilities:{maxSamples:4}},
 target:target(),worldRT:target(),ao:target(),scatterX:target(),scatterY:target(),
 realGlass:{},surfacePx:uniform(),post:{material:{uniforms:{res:uniform(),aoOn:{}}}}
};
vm.runInNewContext(source.slice(start,end),scene);
for(const [w,h,dpr,touch,high,width,height] of [
 [1920,1080,1,false,true,1920,1080],
 [2560,1440,1,false,true,2560,1440],
 [2560,1440,1,false,false,1386,779],
 [2560,1440,2,false,true,2560,1440],
 [3840,2160,1,false,true,2560,1440],
 [3440,1440,1,false,true,2968,1242],
 [1280,720,2,false,true,2112,1188],
 [800,600,2,false,false,840,630],
 [2560,1440,1,true,true,1713,963],
 [2560,1440,1,true,false,1207,679],
 [400,800,3,true,true,540,1080],
 [400,800,3,true,false,400,800]
]){
 Object.assign(scene,{innerWidth:w,innerHeight:h,devicePixelRatio:dpr,touch,high});
 scene.size();
 const label=JSON.stringify({w,h,dpr,touch,high});
 assert.equal(scene.cam.aspect,w/h,label);
 for(const name of ['renderer','target','worldRT']){
  const t=scene[name];
  assert.deepEqual([t.width,t.height],[width,height],name+' '+label)
 }
 assert.equal(scene.realGlass.value,Number(high),label);
 assert.equal(scene.post.material.uniforms.aoOn.value,Number(high),label);
}
assert.equal(draws,0);scene.pauseActive=true;scene.size();assert.equal(draws,1);
console.log('PASS – render size, 1440p cap, DPR, touch, low quality and target alignment');
