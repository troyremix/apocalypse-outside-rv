'use strict';
// Each interruption occurs in this isolated tab, only after a normal synthetic launch.
const assert=require('node:assert/strict');
require('../helpers/ledger.cjs')(async({p,slot,read,raw,key,wait,exported,snap})=>{
 const first=await read(),target=slot+'.slot1',next=slot+'.enter';
 const other=JSON.stringify({...first,day:18,bag:{...first.bag,cash:180}});
 const handoff=()=>p.evaluate(k=>sessionStorage.getItem(k),next);
 const choose=kind=>p.evaluate(x=>window.blockAt=x,kind);
 const confirm=()=>p.click('#tripConfirm'),status=()=>p.innerText('#tripStatus');
 const card=(i,op)=>p.locator('#tripList [data-slot="'+i+'"] [data-trip="'+op+'"]');
 await p.evaluate(([k,t,s])=>{
  const native=Storage.prototype.setItem;
  window.blockAt='reserve';
  Storage.prototype.setItem=function(name,value){
   const at=window.blockAt;
   if(at==='reserve'&&name===k+'.enter'||at==='body'&&name===t||
      at==='recent'&&(name===k+'.recent'||name===k+'.thisTab'))
    throw new DOMException('simulated storage issue','QuotaExceededError');
   const r=native.call(this,name,value);
   if(at==='occupied'&&name===k+'.enter'){
    native.call(localStorage,t,s);
    native.call(localStorage,t+'.info',JSON.stringify({name:'北港的新家',when:1}))
   }
   return r
  }
 },[slot,target,other]);
 await key('Escape');await p.click('#pauseSlots');await card(0,'fork').click();
 await p.fill('#tripName','复制时中断');const before=await raw();
 for(const [kind,re] of [['reserve',/临时空间/],['body',/未能保存/]]){
  await choose(kind);await confirm();assert.match(await status(),re);
  assert.equal(await handoff(),null);assert.equal(await raw(target),null);assert.equal(await raw(target+'.info'),null);
  assert.equal(await raw(),before);await snap(kind)
 }
 await choose('occupied');await confirm();assert.match(await status(),/其他页面/);
 assert.equal(await handoff(),null);assert.equal(await raw(target),other);
 assert.equal(JSON.parse(await raw(target+'.info')).name,'北港的新家');
 assert.equal(await raw(),before);await snap('occupied');
 await p.click('#tripBack');await choose('recent');await p.click('#pauseHome');
 await p.locator('#homeScreen:visible').waitFor({timeout:90000});
 assert(!await p.isVisible('#homeContinue'));assert.match(await p.innerText('#homeNotice'),/重新选择/);
 assert.equal(new URL(p.url()).hash,'');assert(await p.locator('#homeSlots').evaluate(el=>el===document.activeElement));
 await snap('no-marker');assert.equal(await raw(target),other);
 const bodies=[
  {...first,seen:{storm:1,futureFixture:2}},
  {...first,queue:['ash','futureFixture']},
  {...first,event:{kind:'futureFixture'}},
  {...first,places:first.places.map((v,i)=>i===2?{...v,settled:['futureFixture']}:v)}
 ].map(v=>JSON.stringify(v,null,2));
 await p.evaluate(([k,list])=>list.forEach((v,i)=>localStorage.setItem(k+'.slot'+(i+2),v)),[slot,bodies]);
 await p.click('#homeSlots');assert.match(await p.innerText('#tripCount'),/6 \/ 6/);
 for(const [i,body] of bodies.entries()){
  const j=i+2;
  assert.equal(await card(j,'load').count(),0);assert.equal(await card(j,'fork').count(),0);
  assert.equal(await exported(()=>card(j,'export').click()),body);
  assert.equal(await raw(slot+'.slot'+j),body)
 }
 await snap('all-protected');await p.setViewportSize({width:390,height:844});
 await card(4,'export').scrollIntoViewIfNeeded();await wait(160);await snap('portrait-protected');
 await p.setViewportSize({width:844,height:390});await card(5,'export').scrollIntoViewIfNeeded();await snap('landscape-protected');
 assert.equal(await raw(),before);assert.equal(await raw(target),other);assert.equal(await handoff(),null)
});
