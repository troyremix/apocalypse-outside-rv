'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,snap,photo,read,load,open,btn,act,tab,fail,audio,close})=>{
 const s=await read(),old={...s,gear:['bench'],deck:true,expanded:true,spirit:54,quiet:true,hour:21,skyHold:true,crop:3};
 delete old.bathFlow;await load(old);
 await open('rig');await act('rig','terrace:2');await tab('home');
 const gear=await read();assert.equal(gear.bathFlow,0);
 // Old setup remains usable before paying, including a full walking approach.
 await act('walkin');await wait(1050);
 const drag=async(x,y)=>{await p.mouse.move(650,348);await p.mouse.down();await p.mouse.move(650+x,348+y,{steps:11});await p.mouse.up();await wait(315)};
 const walk=async(k,m)=>{await p.keyboard.down(k);await wait(m);await p.keyboard.up(k);await wait(392)};
 await walk('w',1710);await drag(423,130);await snap('tub');
 const label=()=>p.locator('#use').innerText();
 assert.match(await label(),/泡进/);await key('e');await wait(934);
 assert.match(await label(),/舀一勺热水.*8/);assert(!await p.isVisible('#bathTap'));
 await fail(true);await key('e');await wait(340);assert.match(await p.innerText('#toast'),/未能保存/);
 assert.equal((await read()).spirit,54);await fail(false);await photo('still');
 await open('home');await fail(true);await act('springFit');await wait(440);assert(await btn('springFit').isVisible());
 assert.deepEqual((await read()).bag,gear.bag);await fail(false);await act('springFit');await wait(570);await snap('valve-card');
 const fit=await read();assert.equal(fit.bathFlow,2);assert.deepEqual(fit.bag,{...gear.bag,steel:5,wire:3,cloth:4});
 await close();await key('m');await wait(850);
 assert.match(await label(),/精力 \+12/);await photo('pool');
 // Aim at the actual dial. Dragging rotates the camera by 2.4 rad/viewport height.
 await drag(128,-18);await snap('dial');assert.match(await label(),/转动铜阀/);
 await key('e');await wait(660);assert.equal((await read()).bathFlow,3);
 await fail(true);await key('Shift+e');await wait(325);assert.equal((await read()).bathFlow,3);
 await fail(false);await key('Shift+e');await wait(825);assert.equal((await read()).bathFlow,1);
 await p.click('#bathTap');await wait(770);assert.equal((await read()).bathFlow,2);
 await drag(-128,124);
 await key('h');await wait(1880);await key('e');await wait(245);await key('e');
 await wait(298);await snap('dip');await wait(404);await snap('lift');await wait(62);await snap('pour');await wait(1620);
 await key('h');await wait(650);const a=await audio();assert.equal(a.state,'running');assert(a.peak>0);
 for(const f of [3270,328,739])assert(a.filters.includes(f),'sound '+f);
 const used=await read();assert.equal(used.spirit,66);assert.equal(used.comfortMask&8,8);
 const unchanged=async()=>{
  const idle=await read();
  for(const k of ['hunger','hull','hour','turn','day','crop','grow','gear','rig','bag','works','event','log','spirit','comfortMask','bathFlow','deck','expanded'])
   assert.deepEqual(idle[k],used[k],k)
 };
 await key('e');await wait(772);await key('Escape');await wait(392);await snap('pause');await key('Escape');await wait(493);
 await key('c');await wait(948);await walk('w',770);await drag(0,297);await snap('step');await unchanged();
 await load();await open('home');await act('bathEnter');await wait(973);
 assert.equal(await label().then(s=>s.includes('精力')),false);await key('e');await wait(3378);await unchanged();
 await key('u');await wait(2866);assert(!await p.isVisible('#bathTap'));assert.equal((await read()).expanded,false);
 await open('home');assert(!await btn('bathEnter').count());await act('slideOut');await wait(2850);await act('bathEnter');await wait(1040);
 assert(await p.isVisible('#bathTap'));await unchanged();
 await open('rig');await act('rig','terrace:0');await close();await wait(850);assert(!await p.isVisible('#bathTap'));assert.equal((await read()).bathFlow,2)
}).catch(e=>{console.error(e);process.exitCode=1})
