'use strict';
const assert=require('node:assert/strict');
module.exports=game=>{
 const {p,key,wait}=game,d=p.locator('#homeAlbum[open]');
 const b=(key,i)=>d.locator('[data-print="'+key+'"]'+(i===undefined?'':'[data-index="'+i+'"]'));
 const click=async(k,i)=>{await b(k,i).click();await wait(110)};
 const ready=async()=>{await d.waitFor();await d.locator('.paStill').first().waitFor();
  await d.locator('.paStill').evaluateAll(nodes=>Promise.all(nodes.map(x=>x.decode())));
  assert(await d.locator('.paStill').first().evaluate(x=>x.naturalWidth===1216&&x.naturalHeight===684))
 };
 const visit=async()=>{await key('Shift+k');await ready()};
 const lens=async i=>{await click('lens',i);await ready()};
 const refresh=async()=>{await click('again');await ready()};
 const exit=async()=>{await key('Escape');await d.waitFor({state:'hidden'});await wait(300)};
 const src=()=>d.locator('.paStill').first().getAttribute('src');
 const split=async n=>{
  const r=d.locator('#printSplit'),box=await r.boundingBox();
  await p.mouse.move(box.x+box.width/2,box.y+box.height/2);await p.mouse.down();
  await p.mouse.move(box.x+box.width*n/100,box.y+box.height/2,{steps:8});await p.mouse.up();
  assert(Math.abs(+await r.inputValue()-n)<4,await r.inputValue())
 };
 return {d,b,click,ready,visit,lens,refresh,exit,src,split}
};
