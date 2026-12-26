'use strict';
const run=require('../helpers/offline-cabin.cjs'),door=require('../helpers/fridge-door.cjs'),sheet=require('../helpers/album-sheet.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {p,key,read,load,wait,snap,photo,close}=game,b=door(game),a=sheet(game);
 const prompt=async name=>{
  const hint=await p.locator('#use').innerText();console.log(name,hint);
  return hint.replace(/\s/g,'')
 };
 await a.visit();await a.click('save');await a.exit();
 const state=b.full(await read(),3);
 state.magnets=state.magnets.filter(p=>[9,10,101,102,103,5,6].includes(p.id));
 await load(state);
 const before=await read();
 await b.aim(Math.PI/2,0);
 await p.keyboard.down('w');await wait(1310);await p.keyboard.up('w');await wait(410);
 await b.aim(Math.PI,-.32,Math.PI/2,0);
 await snap('front');assert.match(await prompt('front'),/打开冰箱/);
 await key('e');await wait(236);await snap('swing');await wait(1210);
 await snap('cold');assert.match(await prompt('open'),/关上冰箱/);
 await b.visit();await snap('was-open');await b.end('back');await close();await wait(1000);
 await snap('returned');assert.match(await prompt('return'),/关上冰箱/);
 await key('e');await wait(1370);await photo('closed');
 const mag=(x,y)=>[Math.PI+Math.atan2(-1.295-x+1.203,.964+.182),Math.atan2(1.231+y-1.52,Math.hypot(-1.295-x+1.203,1.146))];
 const [ax,ay]=mag(-.336,.174);await b.aim(ax,ay,Math.PI,-.288);
 await snap('rv');assert.match(await prompt('rv'),/布置冰箱门.*07号房车/);
 await key('e');await b.d.waitFor();assert.equal(await b.item(9).getAttribute('aria-pressed'),'true');
 await b.end('back');assert.match(await prompt('rv again'),/布置冰箱门/);
 const [cx,cy]=mag(.406,.483);
 await b.aim(cx,cy,ax,ay);await snap('nameplate');assert.match(await prompt('plate'),/布置冰箱门/);
 await key('e');await b.d.waitFor();await b.end('back');
 // A walk toward the door stops at the existing solid cabinet.
 await b.aim(Math.PI,-.22,cx,cy);await p.keyboard.down('w');await wait(1250);await p.keyboard.up('w');await wait(308);
 await snap('collision');assert.match(await prompt('after walk'),/打开冰箱|布置冰箱门/);
 const after=await read();
 for(const k of ['day','turn','hour','gear','bag','magnets','homePrints','supper','boxedDish','hunger','works','stops','finds'])assert.deepEqual(after[k],before[k],k)
},{viewport:{width:1440,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
