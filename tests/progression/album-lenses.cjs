'use strict';
const run=require('../helpers/offline-cabin.cjs'),sheet=require('../helpers/album-sheet.cjs'),assert=require('node:assert/strict');
// Cross-format alignment of the real 3D scene. Compare low-contrast furniture
// and static mullions, not flakes, steam or the changing face of the radio.
async function register(p,first,second){
 return p.evaluate(async ([a,b])=>{
  async function data(src){
   const c=document.createElement('canvas'),im=new Image();im.src=src;await im.decode();
   const ctx=c.getContext('2d');c.width=608;c.height=342;ctx.drawImage(im,0,0,608,342);
   return ctx.getImageData(0,0,608,342).data
  }
  const A=await data(a),B=await data(b);
  const y0=29,y1=310,x0=31,x1=578;
  function error(dx,dy){
   let d=0,n=0;
   for(let y=y0;y<=y1;y+=3)for(let x=x0;x<=x1;x+=3){
    if(y<210&&x>170&&x<542)continue;
    const offset=(608*y+x)*4+1;
    d+=Math.min(45,Math.abs(A[offset]-B[offset+(dy*608+dx)*4]));n++
   }
   return d/n
  }
  const base=error(0,0);let best=[base,0,0];
  for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){
   const score=error(i,j);if(score<best[0])best=[score,i,j]
  }
  return {zero:+base.toFixed(2),edge:+error(5,5).toFixed(2),offset:best.slice(1)}
 },[first,second])
}
run(async game=>{
 const {p,key,read,load,snap,wait,open,book,btn,close}=game;
 const {d,b,click,ready,visit,lens,refresh,exit,src}=sheet(game);
 const s={...await read(),skyHold:true,hour:21,day:14,snowTime:915,quiet:true,gear:['light','bench','radio','books']};
 await load(s);await visit();await snap('wide');const original=await src();await click('save');
 const before=await read();await exit();await p.tap('#bookOpen');await book.waitFor();
 const start=await read();assert.deepEqual(start,{...before,prologue:true});await game.tab('notes');await btn('homeAlbum').tap();await ready();
 for(const [width,height] of [[390,844],[844,390],[2220,940],[640,360],[360,740]]){
  await p.setViewportSize({width,height});await wait(540);await refresh();const next=await src();
  const check=await register(p,original,next);console.log('registration',width,check);
  assert(check.offset.every(n=>Math.abs(n)<2));assert(check.zero<check.edge);
  assert(await d.evaluate(x=>x.scrollWidth<=x.clientWidth+2));
  await snap('view-'+width);
  await b('big').tap();await d.locator('.paPicture').waitFor();
  await snap('large-'+width);await b('big').tap();
  const bar=d.locator('#printSplit'),box=await bar.boundingBox();
  assert(box.width>240);await p.touchscreen.tap(box.x+box.width*.66,box.y+box.height*.5);
  assert(Math.abs(+await bar.inputValue()-66)<5,await bar.inputValue())
 }
 await lens(2);await snap('galley-phone');await lens(1);await snap('snow-phone');await lens(0);
 await exit();await close();assert.deepEqual(await read(),start);
 // Close with texture work in progress, switch back to a new capture immediately.
 await key('Shift+k');await key('Escape');await wait(416);await visit();
 await lens(3);await exit();
 assert.deepEqual(await read(),start)
},{hasTouch:true}).catch(e=>{console.error(e);process.exitCode=1})
