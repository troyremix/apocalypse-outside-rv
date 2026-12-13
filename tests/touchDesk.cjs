const {chromium}=require('playwright'),assert=require('node:assert/strict');
const uri=require('url').pathToFileURL(require('path').resolve(process.argv[2]||'../窗外是末日·雪幕.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,offline:true}),errors=[];
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['error','warning'].includes(m.type()))console.log(m.type(),m.text().slice(0,1900))});p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,500))});p.setDefaultTimeout(35000);p.setDefaultNavigationTimeout(50000);
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),snap=async(n,ms=320)=>{await wait(ms);await p.screenshot({path:'qa'+n+'.jpg',quality:94})},click=s=>p.locator(s).first().click(),read=sel=>p.locator(sel).innerText(),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v2'))),act=(a,x='')=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),tab=x=>act('tab',x),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:46000});
 try{
 

 await p.goto(uri);await ready();await wait(800);
 const tap=sel=>p.locator(sel).first().tap(),go=(a,x='')=>tap('#book button[data-do="'+a+'"][data-ref="'+x+'"]'),open=()=>tap('#bookOpen'),hand=()=>p.locator('#pc').evaluate(e=>[e.open,e.classList.contains('deskSky')]);
 await open();await go('tab','home');await go('play');await p.waitForSelector('#pc[open] #deskAudio');await wait(1190);
 await tap('#deskAudio');await wait(500);assert.equal(await read('#deskAudio'),'静音');await tap('#deskZoom');await wait(1050);
 await p.locator('#tiles button').nth(11).tap();await wait(500);let base=await st();assert.equal(base.table.up,12);await snap('tapCardPortrait');
 await tap('#deskSip');await wait(1050);assert.equal((await st()).sips,1);assert.deepEqual(await hand(),[true,true]);await snap('tapCup');await wait(3400);assert.deepEqual(await hand(),[true,false]);
 await tap('#deskLook');await wait(880);assert.deepEqual(await hand(),[true,true]);await p.setViewportSize({width:844,height:390});await wait(890);await tap('#deskLook');await wait(1070);
 assert.equal(await p.locator('#tiles .open').count(),1);const pair=base.table.order.indexOf(base.table.order[11]);await p.locator('#tiles button').nth(pair).tap();await wait(660);
 let mid=await st();assert.equal(mid.table.solved,(1<<pair)|2048);assert.equal(mid.turn,base.turn);await snap('tapCardLandscape');await tap('#deskLeave');await wait(810);assert.deepEqual(await hand(),[false,false]);
 console.log('Touch portrait -> landscape: audio, zoom, card 12, tea, glance, pair, leave passed');
 await open();await go('tab','notes');const [d]=await Promise.all([p.waitForEvent('download'),go('export')]);const data=JSON.parse(require('node:fs').readFileSync(await d.path(),'utf8'));assert.deepEqual(data.table,mid.table);
 data.gear=['phone','photo'];data.quiet=true;data.skyHold=true;await p.locator('#savein').setInputFiles({name:'traveller.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});await go('replace','read');await wait(2120);
 assert.deepEqual((await st()).table,mid.table);await key('p');await tap('#startGame');await wait(1200);await key('ArrowRight');await key('Enter');await wait(580);assert((await st()).table.up>0);
 await key('k');await wait(1220);assert.deepEqual(await hand(),[true,false]);const photo=await st();assert.equal(photo.photos.length,1);assert(photo.photos[0].src.startsWith('data:image/'));await snap('tapSnap');
 await key('Escape');await wait(810);await key('b');await go('tab','notes');await go('tab','album');assert.equal(await p.locator('img.spreadPhoto').count(),1);assert(await p.locator('img.spreadPhoto').evaluate(e=>e.naturalWidth>0));await snap('tapAlbum');await key('Escape');await wait(510);
 console.log('Archive roundtrip, imported camera, keyboard and in-game monitor snapshot passed');
 await key('q');await go('coveSample',1);await p.waitForSelector('#cvRange');await wait(1110);const before=await p.locator('#cvSound').textContent();
 await tap('#cvHide');await key('m');await wait(760);assert.notEqual(await p.locator('#cvSound').textContent(),before);assert(await p.locator('#coveStation').evaluate(e=>e.classList.contains('cvClear')));
 await key('k');await wait(850);await key('Escape');await wait(840);assert.equal(await p.locator('#coveStation[open]').count(),0);await key('y');await wait(1460);assert.deepEqual((await st()).photos,photo.photos);assert.deepEqual((await st()).table,photo.table);
 console.log('Clean view M/Esc and guest camera isolation passed');
console.log('ERRORS',errors);assert.equal(errors.length,0)
 }catch(e){console.error(e);await snap('Failure');console.log((await read('body')).slice(-420));process.exitCode=1}finally{await b.close()}
})()
