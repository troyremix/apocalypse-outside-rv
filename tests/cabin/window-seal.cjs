'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,book,btn,act,open,close,photo,read,load,fail,audio,snap})=>{
 // Identify the three exterior lowpasses by the initial frequency when
 // connected. Observe the rendered graph without exposing game internals.
 await p.addInitScript(()=>{
  window.paths={};const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(...args){
   if(this instanceof BiquadFilterNode&&this.type==='lowpass'){
    const f=Math.round(this.frequency.value);
    if([2520,3860,1380].includes(f))window.paths[f]??=this
   }
   return connect.apply(this,args)
  }
 });
 const listen=async label=>{
  await wait(1150);
  const a=await audio();assert(a?.state==='running'&&a.peak>0);
  const values=await p.evaluate(()=>[2520,3860,1380].map(f=>Math.round(window.paths[f].frequency.value)));
  console.log(label,values,'peak',a.peak);return values
 };
 const fresh=await read();delete fresh.paneEcho;
 await load({...fresh,hour:21,snowTime:931,skyHold:true,quiet:true,gear:['light']});
 const closeUp=async()=>{await open('window');await act('paneSeat');await book.waitFor({state:'hidden'});await wait(900)};
 const desk=async()=>{await open('window');await act('deskHome');await book.waitFor({state:'hidden'});await wait(900)};
 if(!(await audio()))await key('m');
 await closeUp();
 const old=await read();assert.equal(old.paneEcho,false);
 const plain=await listen('original');await photo('plain');
 await open('window');await act('tryFrame','frame');await key('2');await wait(860);await snap('preview');
 await key('Escape');await close();assert.deepEqual(await read(),old);
 await photo('restored');
 await open('window');await act('tryFrame','frame');await key('2');await fail(true);
 await p.click('#glassBuild');assert.match(await book.innerText(),/未能保存/);
 assert.deepEqual(await read(),old);await fail(false);await act('tryFrame','frame');await key('2');await p.click('#glassBuild');
 await close();const fitted=await listen('lined');await photo('lined');
 const sealed=await read();
 assert.deepEqual(sealed.gear,['light','frame']);
 assert.deepEqual(sealed.bag,{...old.bag,steel:old.bag.steel-3,cloth:old.bag.cloth-1});
 for(let i=0;i<3;i++)assert(fitted[i]<plain[i]*.72);
 await desk();await photo('desk');const filters=(await audio()).filters.length;
 await p.mouse.click(570,504);await wait(360);
 assert.equal((await read()).paneEcho,true,'physical cam');
 assert((await audio()).filters.slice(filters).includes(1920));
 await closeUp();const openSound=await listen('listen');await photo('listen');
 for(let i=0;i<3;i++)assert(openSound[i]>fitted[i]*1.33);
 await open('window');await fail(true);await act('paneEcho');assert.match(await book.innerText(),/未能保存/);await fail(false);await close();
 await load();assert.equal((await read()).paneEcho,true);
 await closeUp();await open('window');await act('paneEcho');await act('amber');await close();
 await photo('unlit');await key('r');await wait(2900);await photo('rain');
 const end=await read();assert.deepEqual(end.bag,sealed.bag);
 assert.equal(end.paneEcho,false);assert.deepEqual([end.day,end.hour,end.turn],[old.day,old.hour,old.turn]);
 const deck={...end,gear:['frame','light','power','phone','charger','computer','photo','shutter'],amberOff:false,wet:false,snowTime:930,skyHold:true};
 await load(deck);await desk();await photo('full');
 await p.mouse.click(570,504);await wait(340);assert.equal((await read()).paneEcho,true,'control beside the photo');
 await closeUp();await photo('fullNear');await key('v');await wait(1940);await photo('shut');assert((await read()).blinds);
 const noFrame={...old,prologue:false,paneEcho:true};await load(noFrame);await open('window');
 assert.equal(await btn('paneEcho').count(),0);assert(!(await read()).paneEcho)
}).catch(e=>{console.error(e);process.exitCode=1})
