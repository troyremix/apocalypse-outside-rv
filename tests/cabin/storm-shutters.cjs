'use strict';
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
run(async({p,read,load,key,snap,wait,fail,audio,open,act,slot})=>{
 const raw=()=>p.evaluate(k=>localStorage.getItem(k),slot);
 const start=await read();
 assert(!start.gear.includes('shutter'));
 await key('v');await wait(160);assert.match(await p.innerText('#toast'),/建造/);
 assert.equal((await read()).blinds,false);
 // Observe only sounds that make it to the real graph. Leave the source file intact.
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(...args){
   if(window.notes&&this instanceof OscillatorNode){
    const hz=Math.round(this.frequency.value);
    if([94,117,124,176].includes(hz))window.notes.push([hz,Math.round(performance.now())])
   }
   return connect.apply(this,args)
  }
 });
 const notes=()=>p.evaluate(()=>window.notes),reset=()=>p.evaluate(()=>window.notes=[]);
 const scene={...start,gear:['shutter','frame','light','computer','books','photo','radio'],quiet:true,
  weatherWatch:true,hour:21,sunMin:1260,snowTime:940,skyHold:true,prologue:true};
 await load(scene);await key('c');await wait(1680);
 if(!await audio())await key('m');
 await wait(620);
 const before=await read(),old=await raw(),same=async closed=>{
  const now=await read();assert.equal(now.blinds,closed);
  for(const key of ['day','hour','turn','sunMin','bag','hunger','spirit','hull','agenda','gear','lights','log','rig','table','works','event','drinks'])
   assert.deepEqual(now[key],before[key],key)
 };
 await snap('window');await reset();await fail(true);await key('v');await wait(450);
 assert.equal(await raw(),old);assert.match(await p.innerText('#toast'),/未能保存/);
 assert(!(await notes()).some(([h])=>h===94));await fail(false);await snap('retry');
 const duration=async(start,end)=>{
  const report=await notes(),a=report.find(([hz])=>hz===start),b=report.find(([hz,t])=>hz===end&&t>a?.[1]);
  console.log('motor / seal',report);
  assert(a&&b);const dt=b[1]-a[1];assert(dt>=1320&&dt<=2300,'motor '+dt+'ms')
 };
 const use=p.locator('#use');
 await reset();await key('v');await wait(417);await snap('half');await wait(1170);await same(true);
 await duration(94,124);assert.match(await use.innerText(),/风暴百叶/);await snap('closed');
 await reset();await use.click();await wait(1900);await same(false);
 await duration(117,176);assert(!await use.isVisible()||!/风暴百叶/.test(await use.innerText()));
 await reset();await key('v');await wait(546);await key('v');await wait(1320);await same(false);
 const reversed=(await notes()).map(([h])=>h);
 assert(reversed.includes(94)&&reversed.includes(117)&&reversed.includes(176)&&!reversed.includes(124));
 await snap('reverse');
 await key('h');await p.locator('body.silent').waitFor();await wait(2140);
 await snap('clear');await key('v');await wait(375);await snap('halfQuiet');await wait(1240);
 await same(true);await snap('sealQuiet');assert(await p.isVisible('body.silent'));
 await key('v');await wait(1840);await same(false);assert(await p.isVisible('body.silent'));
 await key('h');await wait(412);
 await open('danger');await act('blinds');await wait(1810);await same(true);
 await load();await same(true);await key('p');await p.locator('#pc[open]').waitFor();await wait(1280);
 await key('q');await wait(1320);
 const aim=p.locator('#pcFocus');assert.match(await aim.innerText(),/升起百叶/);await snap('reload');
 await fail(true);await aim.tap();await wait(350);await same(true);
 assert.match(await p.innerText('#benchNote'),/未能保存/);await fail(false);
 await aim.tap();await wait(1980);await same(false);assert.doesNotMatch(await aim.innerText(),/百叶/);
 await snap('raised');await key('Escape');await wait(780);
 await p.setViewportSize({width:844,height:390});await key('c');await wait(1290);
 await key('v');await wait(1910);await same(true);await snap('small');
 const hint=await p.locator('#toast.live').boundingBox(),button=await use.boundingBox();
 assert(hint&&button&&hint.y+hint.height<button.y,'notice covers touch prompt');
 assert.match(await use.innerText(),/风暴百叶/);await use.tap();await wait(1920);await same(false);
 await snap('smallOpen')
},{hasTouch:true,viewport:{width:1920,height:1080}}).catch(e=>{console.error(e);process.exitCode=1})
