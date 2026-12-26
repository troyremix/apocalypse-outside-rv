'use strict';
const run=require('../helpers/offline-cabin.cjs'),sheet=require('../helpers/album-sheet.cjs'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
run(async game=>{
 const {p,read,load,snap,open,act,key,slot,wait,out}=game;
 const {d,b,click,ready,visit,lens,exit,refresh,split}=sheet(game);
 const text=d.locator('#printNote');
 const keep=async (caption,i)=>{
  await text.fill(caption);await click('save');assert.equal((await read()).homePrints.length,i)
 };
 const download=async(k,name)=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),click(k)]);
  await dl.saveAs(path.resolve(out,name+'.png'))
 };
 // The synthetic late-day save must carry a matching agenda and weather clock.
 const make=async()=>{await visit();await keep('屋里还没有吊灯。',1);
  await lens(1);await keep('高架的灯亮着。',2);
  await lens(2);await keep('从车上带来的几罐食物。',3);await lens(3);await keep('第一天。',4);await exit()};
 await make();
 const first=await read();
 const expected=digest(first.homePrints);
 const next={...first,day:24,hour:8,turn:88,gear:['computer','light','radio','photo','phone','bench','garden','books','filter','quilt'],
  deck:true,expanded:true,snowTime:1280,weatherWatch:true,agenda:{...first.agenda,day:24},skyHold:true,quiet:true,bag:{...first.bag,food:28,water:41,green:16}};
 await load(next);await visit();const restored=await read();assert.equal(digest(restored.homePrints),expected);
 await keep('过道一直通到后舱。',5);
 for(const [i,caption,count,label] of [[2,'备足了罐头和净水。',6,'kitchen'],[1,'桥上的灯一盏盏灭了。',7,'ruins'],[0,'我的家，第二十四天。',8,'home']]){
  await lens(i);await split(48);await keep(caption,count);await snap(label);await download('export',label)
 }
 const complete=await read(),copies=digest(complete.homePrints);
 for(const [label,i] of [['start',7],['now',0],['outside',6],['late',1]]){
  const [type,data]=complete.homePrints[i].src.split(',');
  fs.writeFileSync(path.join(out,label+(type.includes('webp')?'.webp':'.jpg')),Buffer.from(data,'base64'))
 }
 assert.equal(complete.homePrints.filter(x=>x.anchor).length,4);
 assert.equal(digest(complete.homePrints.slice(-4)),expected);
 assert.deepEqual({...restored,homePrints:[]},{...complete,homePrints:[]});
 await click('pick',-1);await refresh();await click('save');assert.match(await d.innerText(),/八张/);await snap('full');
 assert.equal(digest((await read()).homePrints),copies);
 await exit();await open('notes');
 const [file]=await Promise.all([p.waitForEvent('download'),act('export')]);
 const buffer=fs.readFileSync(await file.path());console.log('portable bytes',buffer.length);
 assert(buffer.length<3000000);assert.equal(digest(JSON.parse(buffer).homePrints),copies);
 await act('slots');await p.locator('#tripFile').setInputFiles({name:'album.json',mimeType:'application/json',buffer});
 await p.locator('#tripConfirm').waitFor();
 const change=async()=>{
  await Promise.all([p.waitForEvent('domcontentloaded'),p.click('#tripConfirm')]);
  await p.locator('#load.done').waitFor({state:'attached',timeout:110000});await wait(1270);
  if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 await change();
 const entry=i=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),slot+(i?'.slot'+i:''));
 assert.equal(digest((await entry(1)).homePrints),copies);
 await visit();await click('pick',0);await snap('reimport');await exit();await open('notes');await act('slots');
 await p.click('[data-slot="0"] [data-trip="fork"]');await change();const fork=await entry(2);assert(fork.vigil);
 assert.equal(digest(fork.homePrints),copies);
 await visit();await click('pick',0);await click('edit');await text.fill('硬核旅程的第一页');await click('write');
 assert.equal((await entry(2)).homePrints[0].note,'硬核旅程的第一页');
 for(let i=0;i<2;i++)assert.equal(digest((await entry(i)).homePrints),copies);
 await click('pick',7);await snap('hard-copy');await exit();
 await key('y');await p.locator('#toast').filter({hasText:'满配参观'}).waitFor({state:'attached',timeout:30000});
 await visit();await snap('guest');await click('save');
 assert.match(await d.innerText(),/正式旅程/);await exit();await key('y');await p.locator('#toast').filter({hasText:'回到了自己的房车'}).waitFor({state:'attached',timeout:30000});
 assert.equal((await entry(2)).homePrints[0].note,'硬核旅程的第一页');
 console.log('full sheet, export, import, independent fork and guest passed')
}).catch(e=>{console.error(e);process.exitCode=1})
