'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({read,load,open,act,tab,close,book,fail,snap,photo,wait})=>{
 const s=await read();
 await load({...s,gear:['bench','garden','filter'],deck:true,expanded:true,crop:3,cropKind:2,nextCrop:1,hour:21,quiet:true,skyHold:true,
  bag:{...s.bag,green:6}});
 await open('works');await act('ws_fit');await act('ws_tend','2');await tab('camp');await act('power');
 const b=await read();assert.equal(b.crop,4);assert.equal(b.works.baskets,0);
 await tab('works');await act('ws_focus','green');await snap('held');await act('ws_target','green/12');
 await tab('home');assert.match(await book.innerText(),/樱桃番茄/);assert.match(await book.innerText(),/奶油生菜/);
 await tab('camp');await fail(true);await act('power');const r=await read();assert.equal(r.crop,4);assert.equal(r.works.baskets,0);
 assert.deepEqual(r.bag,b.bag);await fail(false);await act('power');await tab('home');
 const c=await read();assert.equal(c.crop,0);assert.equal(c.cropKind,1);assert.equal(c.works.baskets,1);
 assert.equal(c.bag.green,10);assert.equal(c.bag.food,s.bag.food+7);assert.equal(c.bag.energy,99);
 await act('gardenView');await wait(1350);await photo('morning');
 await open('works');await act('ws_stop');await tab('camp');for(let i=0;i<4;i++)await act('power');
 await close();await photo('lettuce');await open('home');await act('gardenPick');const after=await read();
 assert.equal(after.bag.green,17);assert.equal(after.bag.food,s.bag.food+8);assert.equal(after.works.baskets,1);assert.equal(after.crop,0)
}).catch(e=>{console.error(e);process.exitCode=1})
