'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
run(async({p,key,wait,snap,photo,read,load,open,act,fail,audio,close,btn})=>{
 const s=await read(),old={...s,gear:['bench','garden','filter'],deck:true,expanded:true,spirit:54,quiet:true,hour:21,skyHold:true,crop:4};
 delete old.cropKind;delete old.nextCrop;
 await load(old);await key('m');await wait(560);await open('home');await act('gardenView');await wait(1390);
 const label=()=>p.innerText('#use');
 const check=async(kind,next,step,harvested=false)=>{
  const v=await read();assert.equal(v.cropKind??0,kind);assert.equal(v.nextCrop??0,next);assert.equal(v.crop,step);
  for(const k of ['turn','day','hour','hull','spirit','hunger','gear','event','works','battery','grow','reserve'])assert.deepEqual(v[k],old[k],k);
  assert.deepEqual(v.bag,harvested?{...old.bag,green:6,food:old.bag.food+3}:old.bag)
 };
 await check(0,0,4);await photo('ripe');assert.match(await label(),/推过采收柄/);
 await fail(true);await key('Shift+g');await wait(365);await check(0,0,4);
 assert.equal(await p.getAttribute('#seedRow [aria-pressed="true"]','data-seed'),'0');
 await key('e');await wait(560);await check(0,0,4);assert.match(await label(),/推过采收柄/);await fail(false);
 await key('Shift+g');await wait(400);await check(0,1,4);await snap('offer');
 await key('h');await wait(2070);await key('e');await wait(206);await key('e');await wait(214);
 await snap('blade');await wait(2210);await snap('sprout');await key('h');await wait(375);await check(1,1,0,true);
 await p.click('#seedRow [data-seed="2"]');await wait(490);await check(2,2,0,true);
 const a=await audio();assert.equal(a.state,'running');assert(a.peak>0);assert(a.filters.includes(2074));assert.equal(a.filters.filter(x=>x===3489).length,5);
 for(let i=1;i<=4;i++){
  await open('camp');await act('power');await close();await wait(480);
  const r=await read();assert.equal(r.crop,i);assert.equal(r.cropKind,2);
  if(i===1){await key('e');await wait(450);assert.equal((await read()).nextCrop,0)}
  if(i>1)await photo(['','','flowers','green','tomato'][i])
 }
 await key('u');await wait(3010);assert(!await p.isVisible('#seedRow'));
 await open('home');assert(!await btn('gardenPick').count());await act('sow','1');await act('slideOut');await wait(2920);
 await load();await open('home');await act('walkin');await wait(960);
 await p.keyboard.down('w');await wait(2040);await p.keyboard.up('w');await wait(465);
 await p.mouse.move(630,350);await p.mouse.down();await p.mouse.move(1145,429,{steps:12});await p.mouse.up();await wait(507);await snap('walk');
 assert.match(await label(),/采收鲜蔬/);await key('e');await wait(2980);
 const r=await read();assert.equal(r.crop,0);assert.equal(r.cropKind,1);assert.equal(r.bag.green,10);assert.equal(r.bag.food,s.bag.food+10);
 await key('e');await wait(1420);assert(await p.isVisible('#seedRow'));await open('rig');await act('rig','terrace:1');await close();await wait(1150);
 assert(!await p.isVisible('#seedRow'));assert.equal((await read()).cropKind,1)
}).catch(e=>{console.error(e);process.exitCode=1})
