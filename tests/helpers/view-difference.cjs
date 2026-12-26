'use strict';
// Compare two same-camera JPEGs saved by offline-cabin. The crop is expressed
// in normalized image coordinates. Decode in the same isolated browser, using
// only those two local test captures. This guards against a stationary occluder;
// it does not replace looking at the frames.
const fs=require('node:fs'),path=require('node:path');
module.exports=async function difference(p,out,first,last,[x,y,w,h]){
 const files=[first,last].map(f=>fs.readFileSync(path.join(out,f+'.jpg')).toString('base64'));
 const values=await p.evaluate(async({files,x,y,w,h})=>{
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=160;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const shots=await Promise.all(files.map(async jpg=>{
   const img=new Image();img.src='data:image/jpeg;base64,'+jpg;await img.decode();
   ctx.drawImage(img,x*img.width,y*img.height,w*img.width,h*img.height,0,0,256,160);
   const d=ctx.getImageData(0,0,256,160).data;
   return Array.from({length:256*160},(_,i)=>d[4*i]*.2126+d[4*i+1]*.7152+d[4*i+2]*.0722)
  }));
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const abs=shots[0].map((v,i)=>Math.abs(v-shots[1][i]));
  return {means:shots.map(mean),diff:mean(abs),changed:abs.filter(x=>x>14).length/abs.length}
 },{files,x,y,w,h});
 console.log(first,last,JSON.stringify(values));return values
}
