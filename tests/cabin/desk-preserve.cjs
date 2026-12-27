'use strict';
// Fresh offline Chrome. Failed moves must not change the next save, the
// undo stack, the selected item, a live card game or a lit reading lamp.
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,read,load,fail,snap,slot})=>{
 const stock=await read(),seed={...stock,prologue:true,quiet:true,lights:true,gear:['light','frame','computer','photo']};
 await p.addInitScript(k=>{
  window.records=[];
  const write=Storage.prototype.setItem;
  Storage.prototype.setItem=function(id,value){
   if(this!==localStorage||id!==k)return write.call(this,id,value);
   const row={ok:false};window.records.push(row);
   const done=write.call(this,id,value);row.ok=true;return done
  }
 },slot);
 await load(seed);
 const home=await read(),panel=p.locator('#arrange[open]'),hint=panel.locator('.viewHint');
 const btn=(a,v)=>panel.locator('[data-'+a+'="'+v+'"]').first();
 const op=v=>btn('op',v).click(),undo=btn('op','undo'),choose=n=>btn('prop',n).click();
 const swap=()=>btn('slot',1).click(),warn=/保存失败|未能保存/;
 const reset=()=>p.evaluate(()=>window.records.length=0);
 const trace=()=>p.evaluate(()=>window.records.map(x=>x.ok));
 const equal=(a,b)=>{for(const k of ['layout','deskPose','gear','bag','log','day','hour','turn','event','readLow','amberOff','lights','table','photos'])assert.deepEqual(a[k],b[k],k)};
 const enter=async()=>{await key('z');await panel.waitFor();await choose(0)};
 const exit=async()=>{await op('done');await panel.waitFor({state:'hidden'});await wait(360)};
 const lamp=async()=>{await key('l');await wait(150);await key('l');await wait(240)};
 const check=async(name,act,label=hint)=>{
  const before=await read();
  const ui=label===hint?[await undo.isEnabled(),await panel.locator('[data-prop][aria-pressed=true]').getAttribute('data-prop')]:null;
  await reset();await fail(true);await act();await wait(215);
  assert.deepEqual(await trace(),[false],name);
  assert.equal(await label.isVisible(),true,name);assert.match(await label.innerText(),warn,name);
  assert.deepEqual(await read(),before,name);
  if(ui){
   assert.equal(await undo.isEnabled(),ui[0],name);
   assert.equal(await panel.locator('[data-prop][aria-pressed=true]').getAttribute('data-prop'),ui[1])
  }
  await snap(name+'-blocked');await fail(false);
 };
 await enter();assert(await undo.isDisabled());
 await check('swap',swap);
 await check('store',()=>op('store'));
 await op('fine');await check('turn',()=>op('cw'));await check('step',()=>key('ArrowDown'));
 const drag=async()=>{
  const {width,height}=await panel.locator('.focusView').boundingBox();
  const x=width*.34,y=height*.47;
  await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+27,{steps:6});
  assert.deepEqual(await trace(),[]);
  await snap('ghost');await p.mouse.up()
 };
 await check('drag',drag);await exit();await lamp();equal(await read(),home);
 await enter();assert(await undo.isDisabled());await op('fine');
 await reset();await drag();assert.deepEqual(await trace(),[true]);const slid=await read();
 assert(slid.deskPose[0][1]>0);
 await op('cw');const turned=await read();assert.equal(turned.deskPose[0][2],1);
 await op('fine');await swap();const exchanged=await read();
 assert.deepEqual(exchanged.layout,[2,1,4,5,7,8]);assert.deepEqual(exchanged.deskPose,home.deskPose);
 await check('undo',()=>op('undo'));await exit();await lamp();equal(await read(),exchanged);
 await enter();await op('undo');equal(await read(),turned);await snap('restored');
 await op('undo');equal(await read(),slid);await op('undo');equal(await read(),home);
 assert(await undo.isDisabled());
 await op('store');const stored=await read();assert.equal(stored.layout[0],0);
 await p.setViewportSize({width:390,height:844});await wait(485);await check('narrowUndo',()=>op('undo'));
 await op('undo');equal(await read(),home);assert(await undo.isDisabled());
 await choose(3);await check('mainLight',()=>op('use'));await exit();
 await p.setViewportSize({width:1440,height:810});await wait(545);
 await check('reading',()=>key('Shift+l'),p.locator('#toast.live'));await lamp();equal(await read(),home);
 await key('Shift+l');assert.equal((await read()).readLow,true);
 await key('p');await p.locator('#pc[open]').waitFor();
 if(await p.isVisible('#startGame'))await p.click('#startGame');
 await wait(1310);
 const card=p.locator('#tiles button').first();await card.click();await wait(540);
 const playing=await read();assert.equal(playing.table.up,1);
 await check('board',()=>key('Shift+l'),p.locator('#benchNote'));
 assert(await card.evaluate(c=>c.classList.contains('open')&&!c.disabled));
 await key('Shift+l');await wait(410);const fixed=await read();equal(fixed,{...playing,readLow:false});
 await snap('game');await load();equal(await read(),fixed);
 await enter();assert(await undo.isDisabled());
 console.log('PASS desk records, preview, drag, failed undo, history, lamp, phone viewport and open card')
}).catch(e=>{console.error(e);process.exitCode=1})
