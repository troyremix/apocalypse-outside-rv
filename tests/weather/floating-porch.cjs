'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs'),diff=require('../helpers/view-difference.cjs');
run(async({p,key,open,book,read,load,wait,photo,snap,btn,act,fail,close,audio,out})=>{
 const first=await read();
 async function lens(j,shot,tip){
  await open('window');if(tip)assert.match(await book.innerText(),tip);
  await act('stopView',j);await wait(883);await photo(shot)
 }
 const feel=s=>[s.day,s.hour,s.turn,s.bag,s.hunger,s.spirit,s.hull,s.finds,s.kits,s.rescues];
 for(const n of [6,8,7]){
  const s=parked(first,n,100);s.kits=s.stops;s.hour=n===6?9:21;
  await load(s);if(!(await audio()))await key('m');await wait(739);
  const lensId=n===6?2:1,before=await read();
  await lens(lensId,'dry'+n,n===6?/防汛浮台/:n===8?/搪瓷碗/:/售票窗/);
  await open('danger');await act('warn','flood');await wait(1111);
  const onset=await read();assert.equal(onset.event.kind,'flood');assert.deepEqual(feel(onset),feel(before));
  await lens(lensId,'high'+n,n===6?/小满的毯子/:n===8?/东帐信号灯/:/浮环/);
  if(n===6)await lens(0,'porch');
  const sample=await audio();assert.equal(sample.state,'running');assert(sample.peak>0);
  const score=await diff(p,out,'dry'+n,'high'+n,[.15,.17,.71,.73]);assert(score.changed>.121);
  assert.deepEqual(feel(await read()),feel(before));
  await open('window');await fail(true);await act('layFind',n);await wait(315);
  assert.match(await book.innerText(),/回收未能保存/);
  assert.deepEqual(feel(await read()),feel(before));await fail(false);await close();
  await open('window');await act('focusLay');await wait(1330);await photo('ready'+n);
  await key('e');await wait(1281);
  const onBoard=await read();assert.equal(onBoard.finds,s.stops);
  assert.equal(onBoard.turn,before.turn);assert.equal(onBoard.hour,before.hour);
  if(n===6)assert(onBoard.catHome);
  await lens(n===6?0:1,'rescued'+n,n===6?/小满已经上车/:n===8?/应急灯已经亮/:/广告牌/);
  await open('danger');await act('respond','wait');await wait(3410);
  const end=await read();assert.equal(end.hour,before.hour+2);assert(!end.event);
  await lens(lensId,'back'+n,n===8?/搪瓷碗/:null);
  assert.deepEqual(feel(await read()),feel(end));
  if(n===6){
   await open('danger');await act('warn','flood');await wait(1721);
   await lens(2,'again');await open('danger');await act('respond','wait');await wait(1907);
   assert.deepEqual(await read(),end)
  }
 }
},{viewport:{width:1920,height:1080}}).catch(e=>{console.error(e);process.exitCode=1})
