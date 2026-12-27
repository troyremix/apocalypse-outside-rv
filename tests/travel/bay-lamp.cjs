'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const difference=require('../helpers/view-difference.cjs');
run(async({p,key,wait,book,act,close,photo,load,read,fail,out})=>{
 const base=await read(),day=65,site=1;
 const old={...base,day,site,visit:3,prologue:true,hour:22,sunMin:1320,quiet:true,weatherWatch:true,skyHold:true,agenda:{...base.agenda,day,site}};
 delete old.rig;await load(old);
 const focus=async mode=>{await key('q');await act('ferry',mode);await wait(1180)};
 const use=p.locator('#use');
 await focus('bow');await photo('unlit');
 const first=await read();
 await key('2');await book.waitFor();
 await fail(true);await act('rig','craft:searchlight');assert.match(await book.innerText(),/未能保存/);
 assert.deepEqual(await read(),first);await fail(false);
 await act('rig','craft:searchlight');await wait(680);
 const equipped=await read();
 assert.equal(equipped.rig.equipped,1);assert.equal(equipped.rig.beam,1);
 assert.deepEqual(equipped.bag,{...first.bag,steel:first.bag.steel-2,wire:first.bag.wire-2});
 if(await book.isVisible())await close();
 await focus('bow');await fail(true);await key('3');await wait(570);
 assert.deepEqual(await read(),equipped);await fail(false);
 await key('3');await wait(620);const on=await read();assert.equal(on.rig.beam,2);
 await photo('steady');
 const hot=await difference(p,out,'unlit','steady',[.355,.324,.283,.34]);assert(hot.means[1]-hot.means[0]>9);
 await p.mouse.move(1610,801);await p.mouse.down();await p.mouse.move(1488,756,{steps:13});await p.mouse.up();
 await wait(571);await photo('track');assert.deepEqual(await read(),on);
 await focus('bow');await key('F2');await wait(760);assert.equal((await read()).rig.beam,0);
 await photo('off');assert.deepEqual((await read()).bag,equipped.bag);
 const cool=await difference(p,out,'steady','off',[.355,.324,.283,.34]);assert(cool.means[0]-cool.means[1]>9);
 await key('q');await act('rig','beam');await wait(400);assert.equal((await read()).rig.beam,1);
 if(await book.isVisible())await close();
 await focus('whole');await photo('sweep');
 await key('3');await wait(540);assert.equal((await read()).rig.beam,2);
 const back=await read();await load();
 await focus('whole');assert.match(await use.innerText(),/向海湾鸣笛/);assert.deepEqual(await read(),back);
 assert.equal(back.hour,22);assert.equal(back.day,day);assert.equal(back.turn,first.turn)
},{viewport:{width:2560,height:1440}}).catch(e=>{console.error(e);process.exitCode=1})
