// Exercise the actual 3D targets at a fixed desktop resolution, offline.
// After switching the lamp, compare light on the napkin and the bare wood.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/dining-drag'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await browser.newPage({offline:true,viewport:{width:1920,height:1080}}),errors=[];
 p.setDefaultTimeout(18000);p.setDefaultNavigationTimeout(100000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 const panel=p.locator('#dineEdit[open]'),book=p.locator('#book[open]');
 const act=(id,x='')=>book.locator('[data-do="'+id+'"][data-ref="'+x+'"]').first().click();
 const key=k=>p.keyboard.press(k),wait=ms=>p.waitForTimeout(ms),click=id=>p.click('#dine'+id);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const snap=async name=>{await wait(500);return p.screenshot({path:path.join(out,name+'.jpg'),quality:96})};
 const hint=()=>p.innerText('#dineHint'),close=async()=>{await panel.waitFor({state:'hidden'});await wait(500)};
 async function light(shot){
  return p.evaluate(async src=>{
   const img=document.createElement('img');img.src='data:image/jpeg;base64,'+src;await img.decode();
   const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
   const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
   function luma(x,y){
    const pix=ctx.getImageData(x,y,60,36).data;let sum=0;
    for(let i=0;i<pix.length;i+=4)sum+=pix[i]*.2126+pix[i+1]*.7152+pix[i+2]*.0722;
    return Math.round(sum/(pix.length/4)*10)/10
   }
   return [luma(541,656),luma(1230,460)]
  },shot.toString('base64'))
 }
 try{
  await p.goto(pathToFileURL(file).href);await enterGame(p);await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await wait(950);if(await p.isVisible('#soundLater'))await p.click('#soundLater');
  await key('2');await act('rig','craft:winterroom');await act('rig','craft:winterseat');await act('winterSeatGo');
  await book.waitFor({state:'hidden'});await wait(1500);const start=await read();
  await p.mouse.click(460,450);await panel.waitFor();assert.equal(await p.getAttribute('#dineLamp','aria-pressed'),'true');
  const left=await light(await snap('left'));
  await p.mouse.move(366,345);await p.mouse.down();await p.mouse.move(960,345);
  assert.match(await hint(),/餐盘/);await snap('blocked');
  await p.mouse.move(1520,345);await p.mouse.up();await wait(350);
  assert.equal(await p.innerText('#dineSwitch'),'换到左侧');
  const right=await light(await snap('right'));console.log('Luma left and right samples',left,right);
  assert(left[0]>right[0]+2&&right[1]>left[1]+2,'lamp should light the new side');
  assert.deepEqual((await read()).diningLayout,start.diningLayout);
  await key('Control+z');assert(await p.isDisabled('#dineUndo'));
  await p.mouse.move(685,551);await p.mouse.down();await p.mouse.move(1487,551);await p.mouse.up();
  assert.equal(await p.getAttribute('#dineTray','aria-pressed'),'true');
  assert.equal(await p.innerText('#dineSwitch'),'换到左侧');await snap('tray');
  await click('View');await snap('seated');await click('View');await click('Apply');await close();
  const saved=await read();assert(saved.diningLayout.tray[0]>0);assert.deepEqual(saved.diningLayout.lamp,start.diningLayout.lamp);
  for(const k of ['turn','hour','bag','sips','dish','deskPose'])assert.deepEqual(saved[k],start[k],k);
  console.log('PASS physical lamp, continuous drag across blocked mat, moving light, undo, tray drag and view');
  await click('Open');await panel.waitFor();await click('Lamp');await click('Switch');await snap('pair');
  await click('Apply');await close();const pair=(await read()).diningLayout;assert(pair.lamp[0]>0&&pair.tray[0]>0);
  await key('j');await act('diningEdit');await panel.waitFor();await click('Reset');await key('z');await close();
  assert.deepEqual((await read()).diningLayout,pair);
  await key('t');const grip=p.locator('body.drinking');await grip.waitFor({state:'attached'});await wait(155);
  await p.screenshot({path:path.join(out,'hand.jpg'),quality:96});await grip.waitFor({state:'detached',timeout:40000});
  assert.equal((await read()).sips,start.sips+1);
  assert.deepEqual(errors,[]);console.log('PASS hint and journal shortcuts, same side, Z cancellation, wrist clearance sequence, no console or network errors')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors);throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
