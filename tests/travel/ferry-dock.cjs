'use strict';
// Offline synthetic trip and production build. No QA helpers injected in-game.
const run=require('../helpers/offline-cabin.cjs');
const assert=require('node:assert/strict');
run(async({p,read,load,wait,snap,key,book,btn,act})=>{
 const first=await read();
 const day=62,save={...structuredClone(first),day,site:1,visit:3,hour:21,wet:true,weatherWatch:true,skyHold:true,shower:531,snowTime:0,quiet:true};
 Object.assign(save.places[1],{marked:true,restored:true,found:true});
 Object.assign(save.cove,{dock:true,nets:3});
 await load(save);const original=await read();
 assert.equal(original.day,day);assert.equal(original.site,1);
 await key('q');await book.waitFor();
 assert(await btn('harbourView','east').isVisible());
 await act('coveView');await p.locator('#cvRange').waitFor();await p.click('#cvAssist');await p.click('#cvConfirm');
 await wait(1300);await snap('hoist');await p.locator('#cvLaunch').waitFor({timeout:21000});
 const progress=await read();assert.equal(progress.cove.nets,7);assert.equal(progress.cove.home,false);
 await p.click('#cvLaunch');await wait(1970);await snap('channel');
 await wait(6540);await snap('inbound');
 await p.locator('#cvReturn').waitFor({timeout:35000});await snap('moored');await p.click('#cvReturn');await wait(1600);
 const result=await read();
 assert(result.cove.home&&result.places[1].restored);
 assert.equal(result.day,day);assert.equal(result.bag.cash,progress.bag.cash+18);
 await key('q');await book.waitFor();assert.match(await book.innerText(),/N09 就泊在近处/);
 await act('ferry','whole');await wait(1480);await snap('home');
 await key('q');await act('ferry','bow');await wait(1190);await snap('bow');
 await key('e');await wait(1080);await snap('signal');
 await load();const reloaded=await read();
 for(let field of ['day','hour','site','cove','places','bag','turn'])assert.deepEqual(result[field],reloaded[field],field);
 console.log('PASS N09 final lift, open channel, recovery, reward and reload')
},{viewport:{width:1600,height:900}}).catch(err=>{console.error(err);process.exitCode=1})
