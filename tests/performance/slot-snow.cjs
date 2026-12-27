'use strict';
// A full photo roll, a second real slot and two complete renderer startups.
// Measure navigation and actual gameplay separately. Never average away loading.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const run=require('../helpers/offline-cabin.cjs'),sample=require('../helpers/scene-sample.cjs'),sheet=require('../helpers/album-sheet.cjs');
run(async game=>{
 const {p,slot,key,read,load,wait,snap,ready,out,audio}=game,second=slot+'.slot1';
 const raw=k=>p.evaluate(k=>localStorage.getItem(k),k);
 const card=(i,a)=>'#tripList [data-slot="'+i+'"] [data-trip="'+a+'"]';
 const detail=()=>p.innerText('#pauseDetail');
 const open=async()=>{await key('Escape');await p.click('#pauseSlots');await p.locator('#journeys[open]').waitFor()};
 await sample.watch(p);
 await p.addInitScript(([one,two])=>{
  const original=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){
   const result=original.call(this,k,v);
   if(window.sampleWrites&&this===localStorage&&(k===one||k===two))window.sampleWrites.push([k,v]);
   return result
  }
 },[slot,second]);
 const init=await read();
 Object.assign(init,{day:100,hour:21,sunMin:1260,skyHold:true,deck:true,expanded:true,snowTime:940,weatherWatch:true,
  prologue:true,quiet:true,gear:['bench','photo','computer','light','radio','frame','shutter','books','quilt','pillow']});
 init.agenda.day=100;
 await load(init);await key('k');await wait(1080);
 const {visit,click,exit}=sheet(game);await visit();await click('save');await wait(620);await exit();
 const s=await read();assert.equal(s.photos.length,1);assert.equal(s.homePrints.length,1);
 s.photos=Array.from({length:6},(_,i)=>({...s.photos[0],caption:'第 '+(i+1)+' 张窗景'}));
 s.homePrints=Array.from({length:8},(_,i)=>({...s.homePrints[0],anchor:i===0,note:'冬天的第 '+(i+1)+' 张'}));
 await load(s);await wait(1200);await snap('home');
 const original=await raw(slot),travel=[];
 const handoff=async(trigger,id)=>{
  const start=performance.now();
  await Promise.all([p.waitForEvent('domcontentloaded',{timeout:110000}),p.click(trigger)]);
  const parsed=performance.now();
  await p.locator('#load.done').waitFor({state:'attached',timeout:110000});
  const active=await p.evaluate(k=>[sessionStorage.getItem(k+'.active'),sessionStorage.getItem(k+'.enter'),localStorage.getItem(k+'.recent')],slot);
  assert.deepEqual(active,[id,null,id]);assert(!await p.isVisible('#homeScreen'));
  travel.push({id,parsedMs:Math.round(parsed-start),clickToReadyMs:Math.round(performance.now()-start)});
  await ready();await wait(650)
 };
 await open();await p.click(card(0,'fork'));await p.fill('#tripName','风雪里的另一晚');
 await snap('copy');await handoff('#tripConfirm','1');
 assert.equal(await raw(slot),original);
 const hard=JSON.parse(await raw(second));
 for(const k of ['photos','homePrints','day','hour','bag','gear','usb','expanded','rig'])assert.deepEqual(hard[k],s[k],k);
 assert.equal(hard.vigil.due,99*24+21+72);assert(!hard.event);
 await snap('hard');
 async function live(name){
  await key('c');await wait(1550);await snap(name+'Desk');
  await p.evaluate(()=>{window.sampleWrites=[]});
  const report=await sample(game,name,async()=>{
   for(const k of ['l','l','v','v']){await key(k);await wait(2400)}
  });
  assert(report.submitted>0);
  const rows=await p.evaluate(()=>{
   const writes=window.sampleWrites;window.sampleWrites=null;
   return writes.map(([k,v])=>{const t=JSON.parse(v);return [k,t.lights,t.blinds]})
  });
  const which=name==='copySnow'?second:slot;
  assert.deepEqual(rows,[[which,false,false],[which,true,false],[which,true,true],[which,true,false]]);
  await snap(name+'Again');
  const sound=await audio();console.log(name,'sound',sound?.state,sound?.peak);
  await open();assert.match(await detail(),new RegExp((name==='copySnow'?'硬核':'舒适')+'.*第 100 天.*21:00'))
 }
 await live('copySnow');await snap('both');assert.equal(await raw(slot),original);
 const kept=await raw(second);await handoff(card(0,'load'),'0');
 await snap('return');await live('homeSnow');assert.equal(await raw(second),kept);
 for(const state of [await read(),JSON.parse(kept)]){
  for(const k of ['photos','homePrints','day','hour','bag','hunger','lights','blinds','gear','rig','turn'])assert.deepEqual(state[k],s[k],k)
 }
 assert(!(await read()).vigil);assert(JSON.parse(kept).vigil);
 console.log('arrival',travel);
 fs.writeFileSync(path.join(out,'arrival.json'),JSON.stringify({characters:[original.length,kept.length],travel},null,2))
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
