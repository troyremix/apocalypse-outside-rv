const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:1920,height:1080},offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(45000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 
 const esc=async()=>{await key("Escape");await wait(326)};
 const turn=async(deltaX,deltaY)=>{await p.mouse.move(940,524);await p.mouse.down();await p.mouse.move(940+deltaX,524+deltaY,{steps:23});await p.mouse.up();await wait(310)};
 await p.goto(uri);await enterGame(p);await ready();await wait(840);await key('m');await key('x');await act('quiet');await tab('shop');await act('build','bench');
 await tab('map');for(let i of [0,0,0,0,1,1])await act('gather',i);
 await tab("home");await act('extend');console.log('deck?',(await st()).deck,(await st()).bag);assert((await st()).deck);
 await tab('works');await act('ws_route',1);await act('ws_mill',1);await snap('Warehouse');
 await esc();await key('u');await wait(1650);assert.equal((await st()).expanded,true);
 await key('b');await tab('camp');for(let x of [0,1,2])await act('power');
 let w=await st();console.log('progress',w.works,w.crop);assert.equal(w.crop,4);assert.equal(w.works.batches,2);assert.equal(w.works.trips,1);
 await tab('home');await act('gardenPick');assert.equal((await st()).crop,0);assert.equal((await st()).bag.green,6);await act('linger','day');await wait(1200);
 await key('b');await tab('home');await act('walkin');await wait(910);await key('h');await snap('Wintergarden');await key('h');
 await p.keyboard.down('w');await wait(1560);await p.keyboard.up('w');await wait(260);await key('h');await snap('Wintersun');await key('h');
 await key('u');await wait(1770);assert.equal((await st()).expanded,false);await snap('Folds');
 await key('b');await tab('home');await act('suite');await wait(610);await click('#outfitter [data-finish="1"]');await click('#outfitter [data-module="1"]');await snap('Birch');await click('#outfitter [data-op="apply"]');await wait(655);
 console.log('furniture',(await st()).furniture,(await st()).interior);assert.equal((await st()).interior,1);assert.equal((await st()).furniture,1);
 // Apply already closes the outfitter. Escape in the cabin now pauses.
 await p.locator('#outfitter[open]').waitFor({state:'hidden'});await wait(450);
 for(let n of [6,7]){
  await key('o');await act('layby',n);await wait(3150);await key('q');await act('layKit',n);await act('layFind',n);await wait(1050);let z=await st();console.log(n,z.finds);assert(z.finds&(1<<(n-1)));
 }
 await key('b');await tab('home');await act('catloc',1);await esc();await key('p');await wait(910);await click('#pcReel');await wait(8110);await snap('Screening');await click('#reelExit');await wait(390);await key('h');await snap('Cinema');await key('h');await key('p');await click('#pcReel');await click('#reelStop');await esc();
 const z=await st();assert(z.catHome&&z.finds===96&&z.catSpot===1);
 await p.reload();await enterGame(p);await ready();await wait(800);let y=await st();for(let k of ['catHome','finds','works','crop','deck','expanded','catSpot','interior','furniture','bag','detour'])assert.deepEqual(z[k],y[k]);
 console.log('saved',z.day,z.turn,z.finds,z.works,z.bag); 
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
