// Rain only. Transform-feedback stress test of the exact vertex shader and its generated seeds.
// Camera poses and clocks below are isolated synthetic boundary cases, not a playtest score.
const {chromium}=require('playwright'),T=require('three'),fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../../src/weather/exterior.js'),'utf8');
const skyParams=src.match(/const skyParams=\x60([^\x60]+)\x60;/)[1],block=src.slice(src.indexOf(' // Each rain streak'),src.indexOf(' const cubeRT='));
const far=new T.Group(),env={T,far,skyParams,animators:[],tm:{},climate:{},gale:{},windClock:{},downpour:{},deckSeal:{},baySeal:{},hazardWeight:{},horizon:{},surfacePx:{}};
let r=10791;env.rng=()=>((r=Math.imul(r,1664525)+1013904223>>>0)/4294967296);
vm.runInNewContext(block,env);
const rain=far.children[0],attrs=Object.entries(rain.geometry.attributes).map(([name,a])=>[name,a.itemSize,Array.from(a.array),!!a.isInstancedBufferAttribute]);
const source='#version 300 es\nprecision highp float;\n#define varying out\n#define attribute in\nin vec3 position;uniform vec3 cameraPosition;uniform mat4 modelViewMatrix,projectionMatrix;\n'+rain.material.vertexShader;
const poses=[];
for(const [name,x,y,z,pitch,yaw,width,height] of [
 ['wide',-.13,1.199,-.423,-.045,0,1664,936],
 ['close',-.11,1.28,-1.55,-.09,.2,1664,936],
 ['side',.17,1.44,-.15,0,-1.24,1664,936],
 ['low',-.15,1.17,-.34,-.10,.984,1386,779],
 ['deck',-.8,1.35,1.23,.032,Math.PI,1664,936],
 ['terrace',-1.43,1.31,3.14,.22,2.61,1386,779],
 ['portrait',-.13,1.199,-.423,-.1,.124,390,844],
 ['rear',4.91,1.43,-.12,-.002,-1.66,824,450],
 ['bay-window',1.35,3.757,2.986,-.129,Math.PI,1664,936],
 ['bay-side',1.314,3.757,2.95,-.129,Math.PI/2,390,844],
 ['bay-door',.06,4.08,1.83,-.427,-2.395,1664,936],
 ['front',-3.94,1.4,.741,-.22,1.42,1440,810]]){
 const cam=new T.PerspectiveCamera(name==='close'?48:width<height?80:64,width/height,.027,180);
 cam.position.set(x,y,z);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
 poses.push({name,width,height,cam:[x,y,z],projection:cam.projectionMatrix.toArray(),view:cam.matrixWorldInverse.toArray(),inv:new T.Matrix4().multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse).toArray()})
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 try{
 const p=await b.newPage({offline:true});
 const reports=await p.evaluate(({source,attrs,poses})=>{
 const gl=document.createElement('canvas').getContext('webgl2'),program=gl.createProgram();
 for(const [kind,shader] of [[gl.VERTEX_SHADER,source],[gl.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;\nout vec4 frag;void main(){frag=vec4(1.);}']]){
  const s=gl.createShader(kind);gl.shaderSource(s,shader);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)
 }
 gl.transformFeedbackVaryings(program,['gl_Position','colour'],gl.INTERLEAVED_ATTRIBS);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 for(const [name,size,a,inst] of attrs){
  const loc=gl.getAttribLocation(program,name),v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(loc,+inst)
 }
 const n=9600,out=gl.createBuffer(),data=new Float32Array(n*4*8);
 gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER,out);gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER,data.byteLength,gl.STREAM_READ);
 gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,out);gl.enable(gl.RASTERIZER_DISCARD);
 const u=name=>gl.getUniformLocation(program,name);
 const results=[];
 for(const v of poses){
  const {name,width,height,projection,view,cam,inv}=v;
  gl.uniformMatrix4fv(u('projectionMatrix'),false,projection);gl.uniformMatrix4fv(u('modelViewMatrix'),false,view);
  gl.uniform2f(u('surfacePx'),width,height);gl.uniform3fv(u('cameraPosition'),cam);
  const baySeal=+name.startsWith('bay-');
  let count=0,drawn=0,max=0,violations=0,strongest=0,bad=0;
  const angles=new Set();
  for(const [t,gale,windClock,blow,surge,deckSeal] of [[.015,.15,.05,0,0,0],[8.42,.63,10.74,27.73,1,1],[13,.91,19.83,65.67,1,1],[84.27,.97,112.6,253.2,1,.54],[9000,.71,17300,48144,1,1]]){
   for(const [k,a] of Object.entries({rain:1,time:t,gale,windClock,surge,blow,pressure:.92,deckSeal,baySeal,downpour:1}))gl.uniform1f(u(k),a);
   gl.beginTransformFeedback(gl.POINTS);gl.drawArraysInstanced(gl.POINTS,0,4,n);gl.endTransformFeedback();
   gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER,0,data);
   for(let i=0;i<data.length;i+=32){
    const alpha=data[i+7],w=data[i+3];
    if(!Number.isFinite(alpha+w))bad++;
    if(alpha<.001||w<=0)continue;
    count++;
    if(Math.abs(data[i]/w)>1.1||Math.abs(data[i+1]/w)>1.1)continue;
    drawn++;
    const dx=.5*(data[i+24]-data[i])*width/w,dy=.5*(data[i+25]-data[i+1])*height/w;
    max=Math.max(max,Math.hypot(dx,dy)/height);angles.add(Math.round(Math.atan2(dx,dy)*57.2958));
    for(let j=i;j<i+32;j+=8){
     const value=k=>inv[k]*data[j]+inv[4+k]*data[j+1]+inv[8+k]*data[j+2]+inv[12+k]*data[j+3];
     const x=value(0),y=value(1),z=value(2);
     if(!Number.isFinite(x+y+z)||Math.abs(data[j+3]-w)>.0001)bad++;
     const insideBay=baySeal&&y>2.60&&y<4.78&&x>-.55&&x<2.35&&z>1.45&&z<4.15;
     if(insideBay||(Math.abs(x)<5.81&&Math.abs(z)<1.989)||(x>-4.29&&x<-.64&&z>1.72&&z<1.72+3.19*deckSeal)){violations++;strongest=Math.max(strongest,alpha)}
    }
   }
  }
  results.push({name,count,drawn,max,violations,strongest,bad,angles:angles.size,gl:gl.getError()})
 }
 return results
 },{source,attrs,poses});
 console.table(reports);assert(reports.every(x=>x.gl===0&&x.bad===0&&x.max<.0851&&x.drawn>0&&x.violations===0));console.log('PASS')
 }finally{await b.close()}
})()