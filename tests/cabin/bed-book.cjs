'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,close,tab,read,load,fail,audio,snap,photo})=>{
 const panel=p.locator('#bedBook[open]'),leaf=()=>read().then(s=>s.bookLeaf);
 const safe=async before=>{
  const v=await read();
  for(const k of ['day','hour','turn','hull','hunger','bag','battery','event','grow','works','lights','bedPreset','agenda','gear','warmSeat','rig','log'])
   assert.deepEqual(v[k],before[k],k)
 };
 await key('Shift+b');await wait(1100);assert(!await p.isVisible('#nightTuck'));assert(!await p.isVisible('#nightRead'));
 await key('c');await wait(890);await open('map');await act('gather','0');
 const before=await read();await tab('shop');await act('cat','卧室');await act('build','quilt');await act('cat','起居');await act('buy','books');
 const ready=await read();
 assert.equal(ready.bag.cash,before.bag.cash-33);assert.equal(ready.bag.cloth,before.bag.cloth-6);assert.equal(ready.turn,before.turn);
 const old={...ready,read:4,spirit:62,hour:23,style:1,quiet:true,weatherWatch:true,skyHold:true,gear:[...ready.gear,'pillow','light']};delete old.bookLeaf;
 await load(old);await key('m');await wait(780);
 await open('home');await act('tab','reading');assert.match(await book.innerText(),/轮班/);
 await act('read','back');await act('bedBook');await panel.waitFor();await wait(900);
 assert.equal(await leaf(),0);await key('Escape');await wait(530);
 await p.click('#nightTuck');await wait(1220);await photo('covered');
 await key('Shift+v');await wait(1100);await photo('uncovered');
 await key('Shift+v');await wait(1100);const first=await read();
 await key('Shift+r');await panel.waitFor();await wait(720);await snap('line');
 await fail(true);await p.click('#bkNext');await wait(420);
 assert.match(await panel.innerText(),/保存失败/);assert.deepEqual(await read(),first);
 await fail(false);const start=(await audio()).filters.length;
 await p.locator('#bkNext').dblclick();await snap('turn');await wait(1400);
 assert.equal(await leaf(),1);assert.equal((await read()).spirit,73);assert((await audio()).filters.length>start);
 await key('l');await snap('dim');await key('l');
 await key('h');await wait(320);assert.equal(await p.isVisible('#bkExit'),false);await snap('lighthouse');
 await key('ArrowRight');await wait(1020);assert.equal(await leaf(),2);await key('h');await wait(210);assert(await p.isVisible('#bkExit'));
 await p.mouse.move(928,408);await p.mouse.down();await p.mouse.move(303,425,{steps:9});await p.mouse.up();await wait(1150);
 assert.equal(await leaf(),3);await snap('branch');
 await key('ArrowRight');await wait(1140);await snap('linen');
 await key('Space');await wait(1140);await snap('lights');assert.equal(await leaf(),5);
 for(const [width,height] of [[375,812],[320,640],[844,390],[1440,810]]){
  await p.setViewportSize({width,height});await wait(460);await snap('fit-'+width);
  assert.equal(await p.getAttribute('#bkZoom','aria-pressed'),String(width<height));
  assert(await p.locator('.bkTools').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 }
 await key('r');await snap('focus');await key('r');await key('ArrowRight');await wait(1080);assert.equal(await leaf(),0);
 await key('ArrowLeft');await wait(1150);assert.equal(await leaf(),5);assert.equal((await read()).spirit,73);await safe(first);
 await key('c');await wait(1100);assert(!await p.isVisible('#nightBar'));await snap('aisle');
 await key('Shift+b');await wait(1150);assert.equal(await p.getAttribute('#nightTuck','aria-pressed'),'false');
 await p.click('#nightRead');await wait(810);await snap('returned');await key('Escape');await wait(400);
 await load();await open('home');await act('tab','reading');assert.match(await book.innerText(),/试灯/);
 await safe(first);await act('bedBook');await panel.waitFor();await wait(700);assert.match(await panel.innerText(),/试灯/);
 await key('c');await wait(1090);await open('home');await fail(true);await act('style','2');assert.match(await book.innerText(),/未能保存/);
 assert.equal((await read()).style,1);await fail(false);await act('style','2');await close();
 await key('Shift+b');await wait(1050);await key('Shift+v');await wait(1050);await photo('pine');assert.equal((await read()).style,2);
 await safe({...first,log:['第 1 天　换上冷杉绿色织物。',...first.log]})
}).catch(e=>{console.error(e);process.exitCode=1})
