'use strict';
const run=require('../helpers/offline-cabin.cjs'),sheet=require('../helpers/album-sheet.cjs'),assert=require('node:assert/strict'),path=require('node:path');
run(async game=>{
 const {p,out,key,read,load,wait,open,act,book,close,fail,snap,audio}=game;
 const {d,b,click,ready,visit,lens,refresh,exit,src,split}=sheet(game);
 const note='山窗 · 第一晚 <img src=x> & "光"';
 const label=d.locator('#printNote'),status=d.locator('.paStatus');
 const rollback=async(k)=>{
  const v=await read();await fail(true);await click(k);assert.match(await status.innerText(),/未能保存/);assert.deepEqual(await read(),v);
  await fail(false)
 };
 await key('m');await open('start');await act('homeAlbum','first');await ready();await snap('arrive');
 const first=await read(),part=await src();assert(!first.gear.includes('photo'));
 await label.fill(note);await rollback('save');await snap('quota');
 assert.equal(await label.inputValue(),note);await click('save');
 const saved=await read();assert.equal(saved.homePrints.length,1);assert.equal(saved.homePrints[0].src,part);assert.equal(saved.homePrints[0].note,note);
 assert.equal(await d.locator('img[src="x"]').count(),0);assert.match(await d.innerText(),/第一晚/);
 assert.deepEqual({...saved,homePrints:[]},first);
 await exit();await book.waitFor();await act('build','light');await book.waitFor({state:'hidden'});await wait(1590);
 const light=await read();assert(light.gear.includes('light'));await visit();await split(10);await snap('light');await split(84);
 await click('big');await snap('first');await key('Escape');assert(await d.isVisible());
 await label.fill('自己点亮了第一盏灯');await click('save');await snap('together');
 const two=await read();assert.deepEqual({...two,homePrints:[]},{...light,homePrints:[]});assert.equal(two.homePrints.length,2);
 const download=async(k,name,h)=>{
  const [dl]=await Promise.all([p.waitForEvent('download'),click(k)]);assert.match(dl.suggestedFilename(),/\.png$/);
  const f=path.resolve(out,name+'.png');await dl.saveAs(f);const buf=require('node:fs').readFileSync(f);
  assert.equal(buf.readUInt32BE(16),1320);assert.equal(buf.readUInt32BE(20),h);assert(buf.length>50000)
 };
 await download('export','pair',1788);await download('single','one',976);
 await rollback('pin');await click('pin');assert((await read()).homePrints[0].anchor);
 await click('pick',1);await click('edit');await label.fill('看雪也不着急');
 await rollback('write');await click('write');assert.equal((await read()).homePrints[1].note,'看雪也不着急');
 await click('pin');await click('pick',0);await click('ask');await rollback('remove');await click('cancel');
 await lens(1);await snap('window');await lens(2);await snap('kitchen');await lens(3);await snap('aisle');
 const steady=await read();await exit();await load();await open('notes');await act('homeAlbum');await ready();assert.deepEqual((await read()).homePrints,steady.homePrints);
 await click('pick',0);await split(17);await snap('after-reload');await click('ask');await click('remove');assert.equal((await read()).homePrints.length,1);
 await exit();await close();
 const audioBefore=await read();await key('m');if(!(await audio()))await key('m');
 await visit();await refresh();await click('save');await wait(520);
 assert.equal((await read()).homePrints.length,2);
 const mix=await audio();assert(mix.filters.includes(2310));assert(mix.peak>0);
 await exit();const end=await read();for(const k of ['day','hour','turn','gear','bag','hunger','spirit','photos','agenda','vigil'])assert.deepEqual(end[k],audioBefore[k]);
 // K remains the independent rolling camera, including with a full old roll.
 const photo=await p.evaluate(()=>{const c=document.createElement('canvas');return c.toDataURL('image/jpeg')});
 const old=Array.from({length:6},(_,i)=>({caption:'松岭旧照 '+i,src:photo}));
 await load({...end,gear:['photo','phone','light'],photos:old});
 await key('k');await wait(778);const last=await read();assert.equal(last.photos.length,6);
 assert.deepEqual(last.photos.slice(1),old.slice(0,5));assert.deepEqual(last.homePrints,end.homePrints);
 await open('notes');await act('tab','album');await snap('legacy');await act('homeAlbum');await ready();await exit();await close();assert.deepEqual((await read()).photos,last.photos)
}).catch(e=>{console.error(e);process.exitCode=1})
