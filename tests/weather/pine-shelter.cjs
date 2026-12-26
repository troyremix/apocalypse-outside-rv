'use strict';
const run=require('../helpers/offline-cabin.cjs'),assert=require('node:assert/strict');
const {parked}=require('../helpers/seasonal-stops.cjs');
const diff=require('../helpers/view-difference.cjs');
run(async({p,wait,read,key,book,btn,act,load,open,close,snap,photo,fail,out})=>{
 const first=await read();
 const camera=async(action,id,name)=>{
  await open('window');await act(action,id);await book.waitFor({state:'hidden'});await wait(941);
  if(name)await photo(name)
 };
 const view=(name,id=0)=>camera('stopView',id,name);
 const sign=name=>camera('focusLay','',name);
 const s=parked(first,6,28);s.kits=32;
 await load(s);await view('standing',1);
 await open('home');await act('linger','day');await wait(1190);assert.equal((await read()).day,29);
 await view('fallen',1);await open('window');assert.match(await book.innerText(),/杉树倒/);await close();
 await view('before');await sign();
 const use=()=>p.innerText('#use');
 assert.match(await use(),/屋檐下的猫窝/);
 const saved=await read();
 await fail(true);await key('e');await wait(565);await snap('failed');await fail(false);
 assert.deepEqual(await read(),saved);
 await open('home');assert.equal(await btn('catVisit').count(),0);await close();
 await view('stayed');await sign();
 assert.match(await use(),/屋檐下的猫窝/);
 await key('e');await wait(1070);await snap('after');
 const done=await read();
 assert.equal(done.finds,32);assert(done.catHome&&done.catRoam);assert.equal(done.bag.food,saved.bag.food+2);
 assert.equal(done.bag.rep,saved.bag.rep+2);assert.match(await use(),/回看杉林服务区/);
 await key('e');await book.waitFor();assert.match(await book.innerText(),/新乘客叫/);
 assert.equal(await btn('layFind',6).count(),0);await close();await view('empty');
 const area=[.389,.389,.184,.251];
 const left=await diff(p,out,'before','empty',area),stayed=await diff(p,out,'before','stayed',area);
 assert(left.diff>stayed.diff+3,'only a saved adoption should leave the bed empty');
 await open('home');await act('catloc',0);await act('catVisit');await wait(936);
 assert.match(await use(),/摸摸小满/);await photo('inside');
 await key('e');await wait(784);await snap('purr');
 await key('c');await wait(770);await load();
 const back=await read();assert(back.catHome&&!back.catRoam);assert.equal(back.catSpot,0);
 assert.deepEqual(back.bag,done.bag);await view('reload');
 await open('home');await act('catVisit');await wait(945);assert.match(await use(),/摸摸小满/);
 // Legacy saves with the discovery bit are still authoritative.
 const old=parked(first,6,100);old.finds=old.kits=32;delete old.catRoam;delete old.catHome;
 await load(old);await view('legacy');
 await open('home');assert(await btn('catVisit').isVisible());await close();await sign();
 assert.match(await use(),/回看杉林服务区/);
 await load({...s,day:100,hour:21});await view('sheltered');
 await load({...parked(first,3,100),hour:21,kits:4});
 await sign('dark');await key('e');await wait(276);await snap('wave');
 await wait(1687);await photo('full');
 assert.equal((await read()).finds,4);assert.match(await use(),/回看废弃机场/);
 await load();await sign('online');
 await key('e');await book.waitFor();assert.match(await book.innerText(),/登机口/);
 assert.equal(await btn('layFind',3).count(),0)
},{viewport:{width:1600,height:900}}).catch(e=>{console.error(e);process.exitCode=1})
