'use strict';
// Observe the WebGL uniforms, instanced spray and output of the real audio
// graph. No exposed state, random save data or test API in the game build.
const run=require('../helpers/offline-cabin.cjs'),{parked}=require('../helpers/seasonal-stops.cjs');
const assert=require('node:assert/strict');
run(async({p,key,act,open,book,read,load,wait,snap,audio})=>{
 await p.addInitScript(()=>{
  const trace=window.surf={wet:0,all:0,low:10,high:-10,side:0,surface:0,crests:0,live:0,largest:0,started:false,cold:0};
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(out,...args){
   if(this instanceof BiquadFilterNode&&this.type==='bandpass'&&out instanceof GainNode){
    const f=this.frequency.value,q=Math.round(this.Q.value*100);
    if(f===216&&q===193)trace.all++;
    if(f===134&&q===126)trace.wet++
   }
   return connect.call(this,out,...args)
  };
  const gl=WebGL2RenderingContext.prototype,keys=new WeakMap(),drops=new WeakSet(),programs=new WeakSet();
  const {getUniformLocation,uniform1f,shaderSource,attachShader,useProgram,drawElementsInstanced}=gl;
  const targets=new WeakSet(),inspection=new WeakSet(),link=gl.linkProgram;
  gl.linkProgram=function(program){
   if(trace.started&&this.canvas.id==='stage'&&inspection.has(program))trace.cold++;
   return link.call(this,program)
  };
  let splash=false;
  gl.shaderSource=function(shader,src){
   if(['float hollows=','float glide=','float bow=exp','float prior(vec2','uniform sampler2D stamp','uniform highp sampler2D poses'].some(k=>src.includes(k)))targets.add(shader);
   if(src.includes('float hollows=')&&src.includes('float bubbles='))drops.add(shader);
   return shaderSource.call(this,shader,src)
  };
  gl.attachShader=function(program,shader){
   if(targets.has(shader))inspection.add(program);
   if(drops.has(shader))programs.add(program);
   return attachShader.call(this,program,shader)
  };
  gl.useProgram=function(program){splash=programs.has(program);return useProgram.call(this,program)};
  gl.getUniformLocation=function(program,key){
   const a=getUniformLocation.call(this,program,key);if(a)keys.set(a,key);return a
  };
  gl.uniform1f=function(loc,v){
   const key=keys.get(loc);
   if(key==='tidalSide')trace.side=v;
   if(key==='seaLevel'){
    trace.surface=v;
    if(trace.live){trace.low=Math.min(trace.low,v);trace.high=Math.max(trace.high,v)}
   }
   return uniform1f.call(this,loc,v)
  };
  gl.drawElementsInstanced=function(...args){
   if(splash&&args[4]>0){trace.crests++;trace.largest=Math.max(trace.largest,args[4])}
   return drawElementsInstanced.apply(this,args)
  }
 });
 const first=await read(),status=()=>p.evaluate(()=>window.surf);
 const track=s=>[s.detour,s.hull,s.turn,s.day,s.hour,s.bag,s.event,s.gear,s.hunger,s.spirit,s.kits,s.finds];
 for(const n of [5,1]){
  const s=parked(first,n,1);s.hour=9;s.kits=s.stops;s.music=false;
  await load(s);if(!await audio())await key('m');
  await open('danger');
  await p.evaluate(()=>{window.surf.started=true});
  await act('warn','horde');await book.waitFor({state:'hidden'});await wait(1680);
  const before=await read();assert.equal(before.event.kind,'horde');
  assert.equal((await status()).cold,0,'inspection programs should be prepared before the first footfall');
  await p.evaluate(()=>{window.surf.started=false});
  await open('danger');await act('watchShoulder');await wait(1390);await key('h');
  await p.locator('body.silent').waitFor();
  await p.evaluate(()=>{Object.assign(window.surf,{live:1,all:0,wet:0,crests:0,largest:0})});
  for(const wet of [false,true]){
   await p.waitForFunction(w=>w?window.surf.surface>-.337:window.surf.surface<-.458,wet,{timeout:30000});
   await snap((wet?'crest':'steel')+n)
  }
  if(n===1){
   await key('h');await wait(370);
   const toggle=async()=>{await p.click('#guide');await p.click('#quality');await key('Escape');await wait(973)};
   await toggle();await snap('economy');await toggle();await snap('native')
  }else await key('h');
  await p.waitForFunction(()=>window.surf.all>=22&&window.surf.wet>0&&window.surf.all>window.surf.wet,null,{timeout:48000});
  const heard=await status();console.log('stop',n,heard);
  assert.equal(heard.side,n===5?-1:1);assert(heard.crests>10&&heard.largest<=24);
  assert(heard.low<-.458&&heard.high>-.337);assert((await audio()).peak>0);
  assert.deepEqual(track(await read()),track(before));
  await open('danger');await act('respond','wait');await wait(1400);
  const finish=await status();assert.equal(finish.side,0);
  assert.equal((await read()).turn,before.turn+1);assert(!(await read()).event);
  await wait(740);assert.equal((await status()).crests,finish.crests);assert.equal((await status()).all,finish.all);
  await key('Escape');await book.waitFor({state:'hidden'});await wait(971);await snap('gone'+n)
 }
},{viewport:{width:1920,height:1080}}).catch(e=>{console.error(e);process.exitCode=1})
