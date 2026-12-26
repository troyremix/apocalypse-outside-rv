'use strict';
// A genuine Day 1 trip using only the starter kit and earned supplies.
const run=require('../helpers/offline-cabin.cjs'),door=require('../helpers/fridge-door.cjs'),sheet=require('../helpers/album-sheet.cjs'),assert=require('node:assert/strict');
run(async game=>{
 const {p,read,key,open,act,btn,snap,wait,book,close,load}=game,a=sheet(game),b=door(game);
 const travel=async n=>{
  if(!await book.isVisible()){await key('o');await book.waitFor()}
  await act('layby',String(n));await wait(3080);assert.equal((await read()).detour,n)
 };
 const addPrint=async(i,note)=>{
  await a.visit();if(i)await a.lens(i);await a.d.locator('#printNote').fill(note);await a.click('save');
  await a.click('mount');await b.d.waitFor();await b.end('keep');await a.ready();await a.exit()
 };
 await b.visit();await snap('start');await b.choose(9);await b.end('keep');await close();
 await open('start');await act('build','light');await wait(1430);
 await open('home');await act('cook','stew');await wait(1270);if(await book.isVisible())await close();
 const early=await read();
 assert.equal(early.cooked,1);assert(early.gear.includes('light'));
 await b.visit();await b.choose(10);await b.choose(11);await snap('living');await b.end('keep');await close();
 assert.deepEqual({...await read(),magnets:early.magnets},early);
 await addPrint(0,'山野炖汤，刚出锅。');
 for(const n of [1,6]){
  await travel(n);await key('q');await book.waitFor();await act('layKit',String(n));await act('focusLay');await wait(1420);
  await key('e');await wait(620);const found=await read();
  assert(found.finds&(1<<(n-1)),'find '+n);
  await key('o');await btn('magnets',String(n)).waitFor();await snap('found-'+n);
  await act('magnets',String(n));await b.d.waitFor();await wait(650);assert.equal(await b.item(n).getAttribute('aria-pressed'),'true');
  await b.press('look');await wait(470);await snap('detail-'+n);await b.end('keep');
  await book.waitFor();assert.match(await btn('magnets',String(n)).innerText(),/看冰箱/);
  await act('magnets',String(n));await b.end('keep');
  // Rain animation can continue between saves. Game hours and every cost must stay fixed.
  const next=await read();assert.deepEqual({...next,shower:found.shower,magnets:found.magnets},found);
  assert.equal(next.magnets.filter(p=>p.id===n).length,1);
  await close();await addPrint(n===1?1:2,n===1?'路牌下面全是水。':'雨还没停，车里多了小满。')
 }
 await travel(0);
 const home=await read();
 assert.equal(home.magnets.length,8);assert.equal(home.homePrints.length,3);
 assert.deepEqual([home.day,home.hour,home.bag.fuel,home.catHome,home.finds],[1,15,2,true,33]);
 await load();await b.visit();await snap('home');await b.tab('road');await b.choose(6);await snap('returned');
 assert.deepEqual((await read()).magnets,home.magnets);await b.end('back');await close();
 console.log('earned',home.magnets.map(m=>m.id),'without replenishing',home.bag)
},{viewport:{width:1600,height:920}}).catch(e=>{console.error(e);process.exitCode=1})
