'use strict';
// Share the offline context, its synthetic trip and the user-facing export path.
// Every business check runs before the browser helper reports success.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {isDeepStrictEqual:eq}=require('node:util');
const cabin=require('./offline-cabin.cjs');
module.exports=test=>cabin(async ctx=>{
 const {p,open,act,book,slot,out,read}=ctx;
 assert.equal(new URL(p.url()).protocol,'file:');
 const events=[];
 function record(name,data){
  events.push({name,...data});console.log(name,JSON.stringify(data).slice(0,450));
  fs.writeFileSync(path.join(out,'events.json'),JSON.stringify(events,null,2))
 }
 const verify=(name,actual,expected)=>assert.deepEqual(actual,expected,name);
 async function exported(click){
  const [dl]=await Promise.all([p.waitForEvent('download'),click()]);
  const stream=await dl.createReadStream();const chunks=[];
  for await(const data of stream)chunks.push(data);
  await dl.delete();
  return Buffer.concat(chunks).toString('utf8')
 }
 async function memory(){
  await open('notes');
  return JSON.parse(await exported(()=>act('export')))
 }
 async function foot(){return (await book.locator('.bookfoot').innerText()).replaceAll('\n',' / ')}
 const view=s=>({cash:s.bag.cash,steel:s.bag.steel,wire:s.bag.wire,food:s.bag.food,fuel:s.bag.fuel,
  cloth:s.bag.cloth,water:s.bag.water,energy:s.bag.energy,rep:s.bag.rep,day:s.day,hour:s.hour,turn:s.turn,jobs:s.jobs,
  claimed:s.claimed,mail:s.mail,battery:s.battery,hunger:s.hunger,spirit:s.spirit,gear:s.gear,
  restored:s.places[0].restored,dish:s.dish,ate:s.agenda.ate,charging:s.charging,comfortMask:s.comfortMask,
  drape:Object.hasOwn(s,'drape')?s.drape:'absent',cupHeat:Object.hasOwn(s,'cupHeat')?s.cupHeat:'absent',
  reserve:s.reserve,decorOwned:s.decorOwned,interior:s.interior,log:s.log,agenda:s.agenda,works:s.works,
  usb:s.usb,event:s.event,boxedDish:s.boxedDish,boxedDay:s.boxedDay,rig:s.rig});
 const diff=(a,b)=>Object.fromEntries([...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>!eq(a[k],b[k])).map(k=>[k,[a[k],b[k]]]));
 const raw=(key=slot)=>p.evaluate(k=>localStorage.getItem(k),key);
 const report=async(label,before,feedback='')=>{
  const after=await memory(),disk=await read();
  record(label,{feedback,memory:diff(view(before),view(after)),diskVsStartMemory:diff(view(before),view(disk))});
  return after
 };
 await test({...ctx,view,diff,raw,record,verify,exported,memory,foot,report});
},{serviceWorkers:'block'}).catch(e=>{console.error(e);process.exitCode=1});
