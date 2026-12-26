'use strict';
// A temporary, independent rAF trace for an interactive scene. Run alone,
// at native DPR=1, never on the 20 Hz journal or the idle computer view.
// This measures the browser's callback pacing, not a monitor or GPU timer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=async function sample({p,wait,out},name,exercise,selector){
 const info=await p.evaluate(()=>{
  const c=document.querySelector('#stage'),gl=c.getContext('webgl2');
  return {size:[gl.drawingBufferWidth,gl.drawingBufferHeight],device:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
 });
 assert.deepEqual(info.size,[2560,1440]);
 if(selector)assert(await p.isVisible(selector),selector);
 await wait(1500);
 await p.evaluate(()=>{
  const stats=window.sceneSample={marks:[],draws:[],live:true};
  function tick(t){if(stats.live){stats.marks.push(t);requestAnimationFrame(tick)}}
  requestAnimationFrame(tick)
 });
 await exercise();await wait(950);
 const {marks:raf,draws,submitted}=await p.evaluate(()=>{
  const trace=window.sceneSample;trace.live=false;
  return {...trace,submitted:!!window.traceCanvas}
 });
 const marks=submitted?draws:raf;
 if(submitted)assert(draws.length<=raf.length+2,'more than one canvas pass per callback');
 assert(marks.length>3);
 const gaps=marks.slice(1).map((t,i)=>t-marks[i]);
 const long=gaps.flatMap((d,i)=>d>16.8?[[Math.round(marks[i]-marks[0]),+d.toFixed(1)]]:[]);
 const dt=gaps.sort((a,b)=>b-a);
 const duration=marks.at(-1)-marks[0],low=dt.slice(0,Math.ceil(.01*dt.length));
 const report={...info,seconds:+(duration/1000).toFixed(2),callbacks:raf.length-1,
  ...(submitted?{submitted:dt.length,source:'webgl2-canvas'}:{}),
  mean:+(dt.length*1000/duration).toFixed(1),slowest:+(low.length*1000/low.reduce((a,b)=>a+b,0)).toFixed(1),
  worstMs:+dt[0].toFixed(1),over16:dt.filter(t=>t>16.8).length,over33:dt.filter(t=>t>33.5).length,long:long.slice(0,15)};
 console.log(name,report);
 fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(report,null,2));
 if(selector)assert(await p.isVisible(selector),selector);
 return report
};

// Install before the next offline navigation. The cabin renders to textures
// until a final fullscreen pass to the default framebuffer. Count those
// actual submissions separately from compositor callbacks; never read pixels,
// wait for the GPU or insert render code into the shipping HTML.
module.exports.watch=p=>p.addInitScript(()=>{
 if(window.traceCanvas)return;
 window.traceCanvas=true;
 const proto=WebGL2RenderingContext.prototype,bind=proto.bindFramebuffer,draw=proto.drawArrays;
 const buffers=new WeakMap();
 proto.bindFramebuffer=function(target,value){
  const out=bind.apply(this,arguments);
  if(target!==this.READ_FRAMEBUFFER)buffers.set(this,value);
  return out
 };
 proto.drawArrays=function(mode,first,count){
  const out=draw.apply(this,arguments),trace=window.sceneSample;
  if(trace?.live&&mode===this.TRIANGLES&&count===3&&this.canvas.id==='stage'&&!buffers.get(this))trace.draws.push(performance.now());
  return out
 }
});
