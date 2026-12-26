'use strict';
// Use only the temporary offline origin created by offline-cabin. Exercise the
// browser's quota, including keeping a failed print available for export.
const assert=require('node:assert/strict'),fs=require('node:fs'),run=require('../helpers/offline-cabin.cjs'),sheet=require('../helpers/album-sheet.cjs');
run(async game=>{
 const {p,slot,read,load,snap}=game;
 const {visit,click,lens,src,exit,d}=sheet(game);
 await visit();await lens(2);await click('save');await exit();
 const start=await read(),base=start.homePrints[0];
 assert(base.src.length<100000);
 const prints=Array.from({length:8},(_,i)=>({...base,day:8-i,anchor:i===7,note:'一起过冬 · '+(8-i)}));
 await load({...start,homePrints:prints.slice(1)});
 const before=await read();
 const makeSlot=i=>JSON.stringify({...before,homePrints:prints.map(x=>({...x,note:x.note+' · '+i}))});
 const others=Array.from({length:5},(_,i)=>makeSlot(i+1));
 const spare=await p.evaluate(([k,slots])=>{
  for(const [i,json] of slots.entries())localStorage.setItem(k+'.slot'+(i+1),json);
  let used=0;
  for(let step=512*1024;step>=1024;step>>=1){
   while(used<10*1024*1024){
    try{localStorage.setItem('qa.albumSpace','x'.repeat(used+step));used+=step}
    catch(e){if(e.name!=='QuotaExceededError')throw e;break}
   }
  }
  return used
 },[slot,others]);
 console.log('photo chars',base.src.length,'test filler chars',spare);
 assert(spare>120000);
 const check=async()=>assert.deepEqual(await p.evaluate(k=>Array.from({length:5},(_,i)=>localStorage.getItem(k+'.slot'+(i+1))),slot),others);
 await visit();const img=await src(),note='下雪的厨房';
 await d.locator('#printNote').fill(note);await click('save');
 assert.match(await d.innerText(),/未能保存/);assert.equal(await src(),img);await snap('quota');
 assert.deepEqual(await read(),before);await check();
 const [file]=await Promise.all([p.waitForEvent('download'),click('single')]);
 const buf=fs.readFileSync(await file.path());assert.equal(buf.readUInt32BE(20),976);
 await p.evaluate(()=>localStorage.removeItem('qa.albumSpace'));
 await click('save');const saved=await read();
 assert.equal(saved.homePrints.length,8);assert.equal(saved.homePrints[0].src,img);
 assert.equal(saved.homePrints[0].note,note);assert.deepEqual(saved.homePrints.slice(1),before.homePrints);
 await check();await snap('six');
 // Another tab writes a different title before this one confirms an edit.
 const newer=structuredClone(saved);newer.homePrints[0].note='另一页保留的原片';
 await p.evaluate(([k,x])=>localStorage.setItem(k,JSON.stringify(x)),[slot,newer]);
 await click('edit');await d.locator('#printNote').fill('不覆盖另一页');await click('write');
 assert.match(await d.innerText(),/另一页/);assert.deepEqual(await read(),newer);await check();
 await click('cancel');await exit();await load();await visit();await click('pick',0);
 assert.match(await d.innerText(),/另一页保留的原片/);await check()
}).catch(e=>{console.error(e);process.exitCode=1})
