'use strict';
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,slot,open,btn,act,read,fail,load,verify,raw,view,diff,record,foot,memory,report,snap})=>{
 await open('trade');
 const original=await memory();
 assert.equal(original.bag.cash,70);assert.equal(original.bag.steel,7);
 const same=async(label,before,disk)=>{
  const after=await report(label,before,await foot());
  verify(label+' / disk unchanged',(await raw())===disk,true);
  verify(label+' / rollback',diff(view(before),view(after)),{});
  return after
 };
 const disk=await raw();
 await fail(true);
 for(const [verb,arg] of [['stock','steel'],['job',''],['sell','steel']]){
  await open('trade');await act(verb,arg);assert.match(await foot(),/未能保存/);
  if(verb==='sell')await snap('refused');await same(verb,original,disk)
 }
 await fail(false);
 await open('trade');await act('sell','steel');
 await snap('sold');const twice=await report('sell retry',original,await foot());
 const result=s=>[s.bag.steel,s.bag.cash,s.turn,s.hour,s.log.filter(x=>x.includes('物资转交商队')).length];
 verify('retry exactly once in memory',result(twice),[4,81,0,8,1]);
 verify('retry exactly once on disk',result(await read()),[4,81,0,8,1]);
 await load();verify('retry after reopen',result(await memory()),[4,81,0,8,1]);

 const fixture=structuredClone(original);
 fixture.gear=['bench','phone'];fixture.dish='stew';fixture.hour=23;fixture.sunMin=1380;
 await load(fixture);
 const one=await memory(),oneRaw=await raw();
 assert.equal(one.hour,23);assert.equal(one.dish,'stew');
 await fail(true);
 for(const [tab,verb,arg] of [['home','eat',''],['home','sleep',''],['phone','buy','charger'],
 ['story','claim','0'],['phone','phone',''],['home','snack','']]){
  const start=await memory();
  await open(tab);if(verb==='buy')await act('cat','数码');
  if(verb==='buy'&&!await btn('buy','charger').isVisible())await act('install','charger');
  await act(verb,arg);
  await same(verb,start,oneRaw);
  if(verb==='claim'||verb==='phone'){
   await open(tab);verify(verb+' retry availability',await btn(verb,arg).isVisible(),true)
  }
 }
 // failSave is page-scoped, so pagehide still fails before reload resets the flag.
 await load();
 const reopened=await memory();
 record('reopen without recovery',{changes:diff(view(one),view(reopened))});
 verify('failed-only operations disappear on reopen',diff(view(one),view(reopened)),{});
 await open('story');await act('claim','0');await open('phone');await act('phone');
 const earned=await read();
 verify('reclaim after reopen is exactly one reward per source',[earned.claimed,earned.mail,earned.battery,earned.bag.cash,earned.bag.wire,earned.bag.fuel,earned.bag.food],[[0],1,65,82,7,7,9]);
 // A valid upper-bound count must remain usable after a rejected trade.
 const high=structuredClone(earned);high.bag.steel=99999999;
 await load(high);await open('trade');const was=await raw();
 await act('stock','steel');assert.match(await foot(),/上限/);
 assert.equal(await raw(),was);assert.equal((await memory()).bag.steel,99999999);
 assert.equal((await read()).bag.cash,earned.bag.cash);
 await load();assert.equal((await read()).bag.steel,99999999);
 const rich=structuredClone(earned);rich.bag.cash=99999998;
 await load(rich);await open('trade');await act('sell','steel');
 assert.match(await foot(),/上限/);assert.deepEqual((await memory()).bag,rich.bag);
 await load(earned);
 // Synthetic stale revision in this same page. No second browser or storage event.
 await open('trade');
 const newer=structuredClone(earned);newer.bag.cash=117;
 const winner=JSON.stringify(newer);
 await p.evaluate(([k,raw])=>localStorage.setItem(k,raw),[slot,winner]);
 await act('sell','steel');
 const msg=await foot(),stale=await memory();
 record('stale revision seller',{msg,diskCash:(await read()).bag.cash,staleCash:stale.bag.cash});
 verify('newer revision retained',await raw()===winner,true);
 verify('conflicted sale not applied',[stale.bag.steel,stale.bag.cash],[7,82]);
 await load();verify('newer revision opens',[(await memory()).bag.cash,(await read()).bag.steel],[117,7])
});
