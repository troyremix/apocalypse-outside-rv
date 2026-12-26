'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict'),diff=require('../helpers/view-difference.cjs');
const {parked}=require('../helpers/seasonal-stops.cjs');
run(async({p,key,wait,read,open,act,book,load,photo,fail,out,btn,close,snap})=>{
 const first=await read(),s=parked(first,4,31);
 await load(s);
 const view=async(name,which=0)=>{
  await open('window');await act('stopView',which);await wait(889);await photo(name)
 };
 await view('joined');
 await open('home');const before=await read();await fail(true);await act('linger','day');
 assert.match(await book.innerText(),/未能保存/);assert.deepEqual(await read(),before);
 await fail(false);await view('retained');
 await open('home');await act('linger','day');await wait(1118);assert.equal((await read()).day,32);
 await view('parted');await open('window');assert.match(await book.innerText(),/从中间断开/);
 assert.equal(await btn('sighting','convoy').count(),0);await snap('day32');
 await act('layKit',4);await act('layFind',4);await wait(1770);const paid=await read();
 assert.equal(paid.finds,8);await view('lamps');await load();await view('again');
 assert.deepEqual((await read()).bag,paid.bag);
 const area=[.264,.287,.411,.378];
 const changed=await diff(p,out,'joined','parted',area),safe=await diff(p,out,'joined','retained',area);
 assert(changed.diff>safe.diff+1,'the deck should separate at midnight');
 await key('r');await wait(3700);await view('rain');
 await load({...s,day:100});await view('long');
 await load({...s,day:1});await view('back');
 await open('window');assert(await btn('layKit',4).isVisible());assert.equal((await read()).finds,0);await close();
 const cold=parked(first,2,100);
 cold.bag.steel=0;cold.bag.cloth=0;
 await load(cold);await open('window');await act('layKit',2);assert.equal((await read()).kits,0);await snap('empty');
 await load({...parked(first,2,100),kits:2});await open('window');await act('focusLay');await wait(1120);
 await snap('down');await key('e');await wait(149);await snap('swing');await wait(886);await snap('up');
 assert.equal((await read()).finds,2)
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
