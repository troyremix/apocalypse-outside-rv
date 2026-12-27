'use strict';
// Same unmodified opening as a new player. Only the order of incidents is set.
const assert=require('node:assert/strict'),run=require('../helpers/offline-cabin.cjs');
run(async({p,load,read,open,act,wait,key,audio,fail,snap,book,btn})=>{
 const fresh=await read(),use=p.locator('#use'),warn=p.locator('#warning');
 const stand=async()=>{await book.waitFor({state:'hidden'});await wait(962)};
 const cook=async()=>{await open('home');await act('cook','stew');await stand()};
 const checkHit=async locator=>assert(await locator.evaluate(el=>{
  const r=el.getBoundingClientRect();
  return r.width>40&&r.height>=36&&r.top>=0&&r.bottom<=innerHeight&&
   el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 }));
 // Wind and rain can use the same filter centre as a bite. Match the
 // complete scheduled frequency sweep, independently of the ambient bed.
 await p.addInitScript(()=>{
  const hz=new WeakMap(),connect=AudioNode.prototype.connect;
  const ramp=AudioParam.prototype.exponentialRampToValueAtTime;
  window.sweeps=[];
  AudioNode.prototype.connect=function(...a){
   if(this instanceof BiquadFilterNode&&this.type==='bandpass')hz.set(this.frequency,this.frequency.value);
   return connect.apply(this,a)
  };
  AudioParam.prototype.exponentialRampToValueAtTime=function(end,t){
   if(hz.has(this))window.sweeps.push(hz.get(this)+'>'+end);
   return ramp.call(this,end,t)
  }
 });
 const cases=['storm','horde','ice','flood','virus','radiation','ash','infection'];
 for(const [i,kind] of cases.entries()){
  const [width,height]=[[390,844],[1440,810],[844,390],[1280,720]][i%4];
  await p.setViewportSize({width,height});
  await load({...fresh,queue:[kind]});
  if(!await audio())await key('m');
  await open();await act('dayStep',1);await act('linger','night');await stand();
  await open();await act('dayStep',0);await act('build','light');await stand();
  await cook();
  const first=await read();
  assert.deepEqual([first.quiet,first.event,first.turn,first.hour,first.dish],[false,null,2,22,'stew']);
  assert.equal(await warn.isVisible(),false);assert(!await p.isVisible('#toast.live'));
  await checkHit(use);assert.match(await use.innerText(),/享用山野炖汤/);
  if(!i)await snap('supper');
  await key('Shift+j');await wait(236);
  const boxed=await read();assert.equal(boxed.boxedDish,'stew');
  await p.evaluate(()=>window.sweeps.length=0);
  await cook();
  const before=await read();
  assert.deepEqual([before.day,before.hour,before.turn,before.cooked,before.event?.kind,before.dish,before.boxedDish],
   [1,23,3,2,kind,'stew','stew']);
  assert.deepEqual(before.bag,{...boxed.bag,food:boxed.bag.food-2,water:boxed.bag.water-1});
  assert.deepEqual([before.hunger,before.spirit],[76,98]);
  assert((await p.evaluate(()=>window.sweeps)).includes('1517>742'),'alert');
  await checkHit(use);assert.match(await use.innerText(),/享用山野炖汤/);
  assert(await warn.isVisible());assert.match(await warn.innerText(),/车内安全.*X/);
  assert(!await p.isVisible('#toast.live'));await snap(kind);
  if(i===0){
   await fail(true);await key('h');await key('j');await wait(232);
   assert(!await p.locator('body.silent').count());assert(await p.isVisible('#toast.live'));
   assert.match(await p.innerText('#toast'),/未能保存/);
   assert.deepEqual(await read(),before);await checkHit(use);await fail(false)
  }
  await p.evaluate(()=>window.sweeps.length=0);
  if(i===0||i===4)await use.tap();
  if(i===1)await p.mouse.dblclick(width/2,height/2,{delay:61});
  if(i===2||i===6)await p.touchscreen.tap(width/2,height/2);
  if(i===3)await key('e');
  if(i===5){await key('h');await key('j')}
  if(i===7)await key('j');
  await wait(95);assert(await p.locator('body.tasting').count());
  await key('j');await wait(122);
  assert(!await book.isVisible());assert(!await p.evaluate(()=>!!document.pointerLockElement));
  if(i===5){assert(await p.locator('body.silent').count());await key('h')}
  assert.match(await p.innerText('#toast'),/饱腹 \+24，精力 \+2/);
  await p.locator('body.tasting').waitFor({state:'detached'});
  const eaten=await read(),a=await audio();
  assert.deepEqual([eaten.dish,eaten.boxedDish,eaten.boxedDay,eaten.hunger,eaten.spirit,eaten.agenda.ate],
   ['','stew',1,100,100,true]);
  for(const k of ['turn','hour','day','event','bag','hull','gear','cooked'])assert.deepEqual(eaten[k],before[k],k);
  assert(a?.state==='running'&&a.peak>0&&a.peak<1);
  const sweeps=await p.evaluate(()=>window.sweeps);
  for(const pair of ['1740>680','619>1414','1360>533'])assert.equal(sweeps.filter(v=>v===pair).length,1,'sound '+pair);
  if(i%2)await key('x');else await warn.tap();
  await btn('respond','wait').waitFor();assert.deepEqual(await read(),eaten);
  if(i===0){await load();assert.deepEqual(await read(),eaten)}
  console.log('served and retained alert',kind,width,height)
 }
},{hasTouch:true,deviceScaleFactor:1}).catch(e=>{console.error(e);process.exitCode=1})
