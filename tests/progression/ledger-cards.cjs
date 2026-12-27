'use strict';
// Hit the real localStorage boundary exactly between the sixth pair and its reward.
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,slot,read,load,raw,record,verify,key,wait,close,memory,snap,fail})=>{
 const base=await read();
 const cards={order:['snow','moon','rain','leaf','cup','peak'].flatMap(x=>[x,x]),solved:1023,up:0};
 await load({...base,prologue:true,table:cards});
 const enter=async()=>{
  await key('p');await p.locator('#pc[open]').waitFor();
  if(await p.isVisible('#startGame'))await p.click('#startGame');
  await p.locator('#tiles button').nth(11).waitFor();await wait(850)
 };
 const row=s=>[s.table.solved,s.table.up,s.wins,s.wonDay,s.bag.cash,s.hour,s.turn];
 const last=p.locator('#tiles button').nth(11);
 await enter();await p.locator('#tiles button').nth(10).click();
 const before=await read(),expected=[1023,11,0,0,70,8,0];
 assert.deepEqual(row(before),expected);
 const fill=await p.evaluate(k=>{
  let n=0,refused=0;
  for(let d=512*1024;d>=1;d>>=1)while(n<12*1024*1024){
   try{localStorage.setItem('qa.cards.space','x'.repeat(n+d));n+=d}
   catch(e){if(e.name!=='QuotaExceededError')throw e;refused++;break}
  }
  // Passive write log, never force a storage error here.
  const write=Storage.prototype.setItem;window.observed=[];
  Storage.prototype.setItem=function(key,value){
   if(key!==k)return write.call(this,key,value);
   const s=JSON.parse(value),a={length:value.length,solved:s.table.solved,wins:s.wins,cash:s.bag.cash};
   window.observed.push(a);
   try{return write.call(this,key,value)}catch(e){a.error=e.name;throw e}
  };
  return {n,refused,initial:localStorage.getItem(k).length}
 },slot);
 assert(fill.refused>0&&fill.n>100000);
 await last.click();await wait(200);
 const writes=await p.evaluate(()=>window.observed);
 record('last pair',{fill,writes,score:await p.innerText('#score'),matched:await p.locator('#tiles .match').count(),disk:row(await read())});
 await snap('last-pair');
 assert.equal(writes.length,1);
 assert.deepEqual([writes[0].solved,writes[0].wins,writes[0].cash,writes[0].error],[4095,1,82,'QuotaExceededError']);
 assert.equal(await p.locator('#tiles .match').count(),10);assert.equal(await p.locator('#tiles .open').count(),1);
 assert.match(await p.innerText('#score'),/未能保存/);
 assert.match(await p.innerText('#benchNote.deskShown'),/牌局未能保存/);assert(await p.isVisible('#benchNote'));
 verify('no partial write on final pair',row(await read()),expected);
 verify('no success on failure',/路票\s*\+/.test(await p.innerText('#score')),false);
 verify('table remains playable',await last.isEnabled(),true);
 await key('Escape');await wait(600);
 const exported=await memory();record('before reload',{memory:row(exported)});
 verify('in-memory victory rolled back',row(exported),expected);
 await load();const after=await memory();
 record('after reload at quota',{memory:row(after),disk:row(await read())});
 verify('reopen can finish same game',row(after),expected);
 await p.evaluate(()=>localStorage.removeItem('qa.cards.space'));await close();await enter();
 const canRetry=await last.isEnabled();record('retry available',{canRetry,score:await p.innerText('#score')});
 assert(canRetry);await last.click();const paid=[4095,0,1,1,82,8,0];
 assert.match(await p.innerText('#score'),/路票\s*\+12/);
 assert.equal(await p.locator('#tiles .match').count(),12);await snap('paid');
 verify('retry awards once',row(await read()),paid);
 await fail(true);await p.click('#shuffle');await wait(230);
 assert.match(await p.innerText('#benchNote.deskShown'),/未能保存/);
 assert.equal(await p.locator('#tiles .match').count(),12);
 verify('refused shuffle keeps full table',row(await read()),paid);
 await fail(false);await load();verify('paid after reopen',row(await memory()),paid);
 await close();await enter();await p.click('#shuffle');await wait(541);
 const shuffled=await read();
 assert.equal(shuffled.table.solved,0);assert.equal(shuffled.bag.cash,82);
 await key('z');await wait(990);
 const tile=p.locator('#tiles button').nth(3);
 await tile.focus();await fail(true);await key('Enter');await wait(220);
 assert(await tile.evaluate(n=>n===document.activeElement));
 assert.equal(await p.locator('#tiles .open').count(),0);
 assert.match(await p.innerText('#benchNote.deskShown'),/未能保存/);
 await snap('magnified');
 await fail(false);await key('Enter');await wait(368);assert.equal((await read()).table.up,4);
 assert.equal(await tile.getAttribute('class'),'open');assert(!(await p.isVisible('#benchNote.deskShown')));
 const twin=shuffled.table.order.findIndex((k,i)=>i!==3&&k===shuffled.table.order[3]);
 const b=await p.locator('#tiles button').nth(twin).boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
 assert.equal((await read()).table.solved,(1<<3)|(1<<twin));
 await snap('retry-match')
});
