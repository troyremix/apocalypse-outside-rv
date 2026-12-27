'use strict';
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,open,act,close,key,wait,book,read,fail,load,verify,raw,view,diff,record,foot,memory,report,snap})=>{
 const original=await memory();const fixture=structuredClone(original);
 Object.assign(fixture.places[0],{marked:true,found:true});
 await load(fixture);
 const before=await memory(),disk=await raw();
 await fail(true);await open('window');await act('restore');
 const journal=await report('journal restore',before,await foot());
 verify('journal restore rolled back',diff(view(before),view(journal)),{});
 await close();
 await key('p');await p.locator('#pc[open]').waitFor();await key('q');
 await p.locator('#pcPower').waitFor();await wait(1100);
 await p.click('#pcPower');assert.equal(await p.innerText('#pcPower'),'确认送出');
 await p.click('#pcPower');
 const note=await p.innerText('#benchNote');
 record('desk response',{note,button:await p.isVisible('#pcPower')});
 verify('no delivery confirmation on failed restore',note.includes('收到 20'),false);
 verify('desk action remains available',await p.isVisible('#pcPower'),true);
 await snap('desk');
 await key('Escape');await p.locator('#pc[open]').waitFor({state:'hidden'});await wait(550);
 const desk=await report('desk restore',before,note);
 verify('desk restore rolled back',diff(view(before),view(desk)),{});
 verify('desk storage unchanged',await raw()===disk,true);
 await fail(false);await open('trade');await act('stock','steel');
 const left=await report('unrelated stock',before,await foot());
 const fields=s=>[s.places[0].restored,s.bag.cash,s.bag.energy,s.bag.wire,s.bag.rep,s.bag.steel,s.hour,s.turn];
 const expected=[false,53,82,5,0,10,8,0];
 verify('only stock committed',fields(left),expected);
 await load();verify('only stock after reopen',fields(await memory()),expected);

 await close();await key('p');await p.locator('#pc[open]').waitFor();await key('q');await wait(1120);
 await p.click('#pcPower');assert.equal(await p.innerText('#pcPower'),'确认送出');
 await p.click('#pcPower');assert.match(await p.innerText('#benchNote'),/收到 20/);
 assert(!await p.isVisible('#pcPower'));await wait(1660);await snap('delivered');
 await load();verify('exactly one connection',fields(await memory()),[true,73,76,3,2,10,8,0]);

 await load(original);const fresh=await memory(),raw0=await raw();await close();
 await fail(true);await key('0');await p.locator('#reserve[open]').waitFor();await p.click('#stockCase');
 const order=await p.innerText('#stockAlert');assert.match(order,/未能保存/);
 await p.click('#stockExpand');const expanded=await p.innerText('#stockAlert');assert.match(expanded,/未能保存/);await snap('drawer');
 await p.click('#stockExit');await wait(500);
 const after=await report('reserve order and expansion',fresh,[order,expanded]);
 verify('drawer rolled back',diff(view(fresh),view(after)),{});
 await open('home');await act('suite');
 await p.click('#outfitter [data-finish="1"]');await p.click('#outfitter [data-op="apply"]');
 const apply={open:await p.isVisible('#outfitter[open]'),toast:await p.textContent('#toast')};
 assert(apply.open);assert.match(await p.innerText('#outfitter .pay'),/未能保存/);await snap('outfit');await p.click('#outfitter [data-op="close"]');
 await wait(450);
 const outfitted=await report('outfit',after,apply);
 verify('no outfit success toast on failed write',apply.toast.includes('换装完成'),false);
 verify('outfit rolled back',diff(view(after),view(outfitted)),{});
 for(const verb of ['hangDrape','warmBuild']){
  const m=await memory();assert(!Object.hasOwn(m,verb==='hangDrape'?'drape':'cupHeat'));
  await open('home');await act(verb);await wait(1700);
  const feedback={book:await book.isVisible(),toast:await p.textContent('#toast')};
  const done=await report(verb,m,feedback);
  verify(verb+' no installation toast',/挂好听雨帘|装好黄铜暖杯座/.test(feedback.toast),false);
  verify(verb+' no new optional key or payment',diff(view(m),view(done)),{});
  verify(verb+' editor still open',feedback.book,true)
 }
 verify('drawer outfit drape warmer storage unchanged',await raw()===raw0,true);
 await load();verify('widgets after failed reload',diff(view(fresh),view(await memory())),{});
 await open('home');await act('suite');await p.click('#outfitter [data-finish="1"]');
 await fail(true);await p.click('#outfitter [data-op="apply"]');assert(await p.isVisible('#outfitter[open]'));
 await fail(false);await p.click('#outfitter [data-op="apply"]');await wait(800);await snap('birch');
 await load();const birch=await read();
 assert.deepEqual([birch.interior,birch.decorOwned,birch.bag.cash],[1,3,38]);
 const empty=structuredClone(birch);empty.drinks[4]={...empty.drinks[4],cap:'open',ml:0};
 empty.reserve.counts[4]=1;await load(empty);await key('0');await p.click('[data-stock="4"]');
 await fail(true);
 for(const [width,height,label] of [[390,844,'portrait'],[844,390,'landscape'],[1440,810,'wide']]){
  await p.setViewportSize({width,height});await wait(830);
  const take=p.locator('#stockTake'),box=await take.boundingBox();
  await take.click();assert.match(await p.innerText('#stockAlert'),/未能保存/);
  assert.deepEqual(await take.boundingBox(),box,label);
  const alert=await p.locator('#stockAlert').boundingBox();
  assert(alert.x>=0&&alert.y>=0&&alert.x+alert.width<=width+1&&alert.y+alert.height<box.y);
  await snap(label);const kept=await read();
  assert.deepEqual(kept.reserve,empty.reserve);assert.equal(kept.drinks[4].ml,0)
 }
 await fail(false);await p.click('#stockTake');assert(await p.isHidden('#stockTake'));assert(await p.isHidden('#stockAlert'));
 await p.click('#stockExpand');await p.click('#stockCase');await wait(940);await snap('loaded');
 const bought=await read();
 assert.deepEqual([bought.reserve.rows,bought.reserve.counts[4],bought.drinks[4].ml,bought.bag.steel,bought.bag.cloth],[2,6,250,5,4]);
 assert.equal(bought.bag.cash,38-5*Number.parseInt(await p.innerText('#stockOne small'),10));
 await load();const reopen=await memory();
 for(const k of ['reserve','drinks','bag','interior','turn','hour'])assert.deepEqual(reopen[k],bought[k],k)
});
