'use strict';
// Both fillers live in the synthetic context only. No persistent profile is accepted.
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,slot,read,raw,open,act,wait,foot,ready,verify,record,exported,memory,snap})=>{
 const fresh=await read(),legacy=slot.slice(0,-1)+'2',keys=[legacy,slot,...[1,2,3,4,5].map(i=>slot+'.slot'+i)];
 const all=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),keys);
 const put=obj=>p.setInputFiles('#tripFile',{name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 const status=()=>p.innerText('#tripStatus');
 const overflow=async store=>{
  const stats=await p.evaluate(store=>{
   const area=window[store],k='qa.ledger.fill';
   let used=0,errors=0;
   for(let step=1024*512;step>=1;step>>=1){
    while(used<12*1024*1024){
     try{area.setItem(k,'x'.repeat(used+step));used+=step}
     catch(e){if(e.name!=='QuotaExceededError')throw e;errors++;break}
    }
   }
   return {store,used,errors}
  },store);
  assert(stats.errors>0&&stats.used>100000);record('browser quota',stats)
 };
 const release=store=>p.evaluate(store=>window[store].removeItem('qa.ledger.fill'),store);
 const bad=JSON.stringify({...fresh,v:2,unknownFixture:42});
 const good=JSON.stringify({...fresh,day:6,hour:12});
 const incoming={...fresh,v:2,day:4,hour:9,prologue:true};
 await p.reload();await p.locator('#homeScreen:visible').waitFor();
 await p.evaluate(([k,old,bad,good])=>{
  localStorage.removeItem(k);localStorage.setItem(old,bad);localStorage.setItem(k+'.slot1',good)
 },[slot,legacy,bad,good]);
 await p.reload();await p.click('#homeSlots');
 const initial=await all(),protectedCard=p.locator('#tripList [data-slot="0"]');
 record('old protected',{text:await protectedCard.innerText()});
 verify('protected cannot load',await protectedCard.locator('[data-trip="load"]').count(),0);
 verify('protected export byte equality',await exported(()=>protectedCard.locator('[data-trip="export"]').click())===bad,true);
 await put({...fresh,unknownFixture:1});await p.waitForFunction(()=>document.querySelector('#tripStatus').textContent.length);
 record('unknown refused',{status:await status()});verify('unknown not written',JSON.stringify(await all())===JSON.stringify(initial),true);
 await put(incoming);await p.click('#tripCancel');
 verify('cancel not written',JSON.stringify(await all())===JSON.stringify(initial),true);
 await put(incoming);await p.locator('#tripConfirm').waitFor();await overflow('localStorage');await p.click('#tripConfirm');
 const msg=await status();record('title quota failure',{msg});
 verify('title reports failure',/未能保存|空间不足/.test(msg),true);
 verify('title failure retains all bodies',JSON.stringify(await all())===JSON.stringify(initial),true);
 await release('localStorage');await p.click('#tripConfirm');await ready();
 const active=()=>p.evaluate(k=>sessionStorage.getItem(k+'.active'),slot);
 const imported=await all();
 verify('legacy imported to free slot', [await active(),JSON.parse(imported[3]).day,JSON.parse(imported[3]).v],['2',4,3]);
 verify('no cross-slot overwrite after retry',[imported[0]===bad,imported[1]===null,imported[2]===good,...imported.slice(4).map(x=>x===null)],Array(6).fill(true));
 await open('trade');await overflow('localStorage');await act('sell','steel');
 const sale=await foot(),m=await memory();
 record('sell at real quota in slot 03',{sale,mem:[m.bag.steel,m.bag.cash],rawBeforeAfterEqual:await raw(keys[3])===imported[3]});
 verify('slot 03 quota keeps in-memory funds',[m.bag.steel,m.bag.cash],[7,70]);
 verify('real quota preserves all bodies',JSON.stringify(await all())===JSON.stringify(imported),true);
 await p.reload();await ready();
 verify('reload while quota is full',[(await memory()).bag.cash,await active()],[70,'2']);
 await release('localStorage');

 // A separate quota controls the one-shot sessionStorage pointer used by an in-game switch.
 await open('notes');await act('slots');await put({...fresh,day:14,prologue:true});
 await p.locator('#tripConfirm').waitFor();await overflow('sessionStorage');await p.click('#tripConfirm');
 await wait(450);
 const snapshot=async()=>{
  const bodies=await all();return {active:await active(),days:bodies.map(v=>v&&JSON.parse(v).day),oldIntact:bodies[0]===bad&&bodies[1]===null&&bodies[2]===good,
   status:await p.isVisible('#tripStatus')?await status():'',canConfirm:await p.isVisible('#tripConfirm')}
 };
 const first=await snapshot();record('in-game import, full session',first);
 verify('session quota does not start a trip',first.canConfirm&&/空间不足/.test(first.status)&&first.active==='2',true);
 verify('no orphan on failure',first.canConfirm?first.days.filter(n=>n===14).length:0,0);
 if(first.canConfirm){
  await snap('session-full');await release('sessionStorage');
  await p.click('#tripConfirm');await wait(650);
  if(!await p.isVisible('#tripConfirm'))await ready()
 }else await release('sessionStorage');
 const retry=await snapshot();record('in-game retry after freeing session',retry);
 verify('session retry imports once',retry.days.filter(n=>n===14).length,1);
 verify('retry loads exactly the new trip',retry.active,'3');
 verify('handoff consumed',await p.evaluate(k=>sessionStorage.getItem(k+'.enter'),slot),null);
 await snap('retry');
 verify('old slots intact after both imports',retry.oldIntact,true)
});
