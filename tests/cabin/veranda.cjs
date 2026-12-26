// Rear study. Use the normal tour, camera drags and crosshair, without game hooks.
'use strict';
const {enterGame}=require('../helpers/enter-game.cjs');
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const game=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/veranda'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking']});
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:720}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 page.setDefaultTimeout(15000);
 const key=k=>page.keyboard.press(k),wait=t=>page.waitForTimeout(t);
 const snap=name=>page.screenshot({path:path.join(out,name+'.jpg'),quality:95});
 const toast=txt=>page.locator('#toast').filter({hasText:txt}).waitFor({state:'attached'});
 let x=0,y=0;
 async function aim(name,dx,dy,expected){
  const sx=dx>x?250:1060,sy=300;
  await page.mouse.move(sx,sy);await page.mouse.down();
  await page.mouse.move(sx+dx-x,sy+dy-y,{steps:5});await page.mouse.up();
  x=dx;y=dy;await wait(450);
  const prompt=await page.isVisible('#use')?await page.innerText('#use'):'';
  if(['shelf','desk','filter','seated','books','coffee'].includes(name))await snap(name);
  if(expected)assert.match(prompt,expected,name+' / '+prompt);
  else assert.doesNotMatch(prompt,/咖啡/,name+' / '+prompt)
 }
 try{
  await page.goto(pathToFileURL(game).href,{timeout:90000});await enterGame(page);
  await page.locator('#load.done').waitFor({state:'attached',timeout:60000});
  await wait(850);if(await page.isVisible('#soundLater'))await page.click('#soundLater');
  await key('y');await toast('满配参观');
  await key('6');await toast('已步入车尾');await wait(720);
  assert.deepEqual(errors,[]);
  await aim('shelf',-473,-30);
  await aim('lamp',-171,36);
  await aim('old-hotspot',-175,58);
  await aim('journal',-131,89);
  await aim('desk',-112,57);
  console.log('No coffee over the lamp, notebook or previous hotspot.');
  const brew=/手冲一杯热黑咖啡/;
  await aim('mug',-63,92,brew);
  await aim('filter',-28,79,brew);
  await key('h');await wait(620);await snap('pour-over');await key('h');
  await aim('kettle',9,83,brew);
  await key('e');await toast('现磨手冲咖啡');
  await aim('vinyl',66,142,/落针播放黑胶唱片/);
  await key('e');await toast('黑胶唱针落下');
  await key('e');await toast('已抬起唱针');
  console.log('Cup, dripper, kettle and turntable have distinct targets.');
  await aim('chair',-282,77,/坐进悬挑窗景扶手椅/);
  await key('e');await toast('坐在车尾');await wait(650);
  x=y=0;await aim('seated',502,8,/轻啜窗边手冲咖啡/);
  await key('e');await toast('续了一杯');
  await key('c');await wait(1600);
  x=y=0;await aim('coffee',327,107,brew);
  await wait(1350);
  // Cross the yaw seam on the shorter arc towards the shelf.
  x-=Math.round(600*Math.PI);
  await aim('books',-805,-24);
  await key('h');await wait(560);await snap('shelf-front');await key('h');
  console.log('PASS seated and standing pours. Check books.jpg and filter.jpg for shelf support and steam.');
  assert.deepEqual(errors,[]);
 }catch(e){await snap('failure');throw e}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
