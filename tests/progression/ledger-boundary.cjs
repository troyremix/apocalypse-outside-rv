'use strict';
// Two round-trip boundaries. Only synthetic raw bodies in a fresh temporary context.
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,slot,read,load,raw,record,verify,open,act,foot,ready,memory,exported,snap})=>{
 const original=await read(),high=structuredClone(original);
 high.prologue=true;high.bag.steel=99999999;
 await load(high);
 const before=await memory();
 assert.equal(before.bag.steel,99999999);
 await open('trade');await act('stock','steel');
 const sale=await foot(),disk=await read(),onPage=await memory();
 record('large accepted save + normal stock',{sale,initial:[before.bag.steel,before.bag.cash],
  disk:[disk.bag.steel,disk.bag.cash],memory:[onPage.bag.steel,onPage.bag.cash]});
 verify('no overflow or payment',[disk.bag.steel,disk.bag.cash],[99999999,70]);
 verify('no overflow in memory',[onPage.bag.steel,onPage.bag.cash],[99999999,70]);
 const title=async()=>{await p.reload();await p.locator('#homeScreen:visible').waitFor()};
 await title();const resume=await p.isVisible('#homeContinue');
 record('reopen',{resume,note:await p.innerText('#homeNotice')});
 verify('stock must leave a readable save',resume,true);
 await p.click('#homeSlots');const row=p.locator('#tripList [data-slot="0"]');
 const stored=await raw();
 record('large save card',{label:await row.innerText()});
 verify('raw export still available',await exported(()=>row.locator('[data-trip="export"]').click())===stored,true);
 if(!resume)await snap('overflow');

 // Simulate a later version adding one field inside a valid flight receipt.
 const future={...original,prologue:true,lastFlight:{site:0,day:1,hour:8,runs:0,batches:0,landmark:false,
  salvage:false,sample:false,first:false,load:{wire:3},net:{wire:3,energy:-6},futureFixture:91}};
 const source=JSON.stringify(future);
 await p.evaluate(([k,s])=>localStorage.setItem(k,s),[slot,source]);await title();
 const accepted=await p.isVisible('#homeContinue');
 record('future field',{accepted,rawIntactBeforeEntry:await raw()===source});
 if(accepted){
  await ready();await open('trade');await act('stock','steel');
  const view=await memory();
  record('extra receipt key after ordinary save',{memory:view.lastFlight,disk:(await read()).lastFlight});
  verify('accepted extension retained in memory',view.lastFlight?.futureFixture??null,91);
  verify('accepted extension retained on disk',(await read()).lastFlight?.futureFixture??null,91)
 }else{
  verify('protected extension intact',await raw()===source,true);
  await p.click('#homeSlots');await snap('flight-protected');verify('protected receipt export byte equality',
   await exported(()=>row.locator('[data-trip="export"]').click())===source,true)
 }
});
