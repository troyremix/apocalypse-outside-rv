// Disposable offline journey. Edge cases use synthetic copies through the real import dialog.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'));
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/winter-menu'));fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const desktop={width:1440,height:810},p=await b.newPage({offline:true,viewport:desktop}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 p.on('request',r=>{if(/^https?:/i.test(r.url()))errors.push(r.url())});
 p.setDefaultTimeout(21000);p.setDefaultNavigationTimeout(95000);
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k);
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
 const book=p.locator('#book[open]'),panel=p.locator('#winterStock[open]'),shelf=p.locator('#use').filter({hasText:'库存'});
 const act=(a,x='')=>book.locator('[data-do="'+a+'"][data-ref="'+x+'"]').first().click();
 const buy=panel.locator('#winterBuy'),back=panel.locator('#winterBack'),greens=panel.locator('#winterGreens');
 const menu=panel.locator('#winterMenu'),recipe=panel.locator('#winterRecipe'),quote=panel.locator('#winterQuote'),status=panel.locator('#winterStatus');
 const text=async el=>(await el.innerText()).replace(/\s+/g,'');
 const snap=async n=>{await wait(300);await p.screenshot({path:path.join(out,n+'.jpg'),quality:94});console.log('Frame',n)};
 const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:92000});await wait(850);if(await p.isVisible('#soundLater'))await p.click('#soundLater')};
 async function enter(preview=false){
  if(preview)await act('rigPreview','winterroom');else await act('winterGo');
  await book.waitFor({state:'hidden'});await shelf.waitFor();await wait(500)
 }
 async function open(){
  await shelf.waitFor();await key('e');await panel.waitFor();await menu.waitFor();
  assert.equal(await greens.isChecked(),false,'no extras from a previous order');
  assert.deepEqual(await panel.locator('[data-pots]').evaluateAll(els=>els.map(e=>Number(e.dataset.pots))),[4,7,10])
 }
 async function selectMenu(){
  if(await menu.getAttribute('aria-pressed')!=='true')await menu.click();
  assert.equal(await menu.getAttribute('aria-pressed'),'true');await recipe.waitFor();
  const summary=await text(recipe),name=(await text(menu))+summary;
  assert.match(name,/炖汤/);assert.match(name,/蔬菜派/);
  assert.match(summary,/烤箱/);assert.match(summary,/车电|电量/);
  assert.match(summary,/4/,'must disclose energy for both recipes');
  assert.equal(await panel.locator('[data-pots][aria-pressed=true]').count(),0)
 }
 async function checkQuote(expected,price,enabled){
  const line=await text(quote);
  for(const [name,n] of [['食材',expected.food],['净水',expected.water],['鲜蔬',expected.green]]){
   if(n)assert(line.includes(name+n)||line.includes(n+name),name+' missing from '+line);
   else if(price)assert(!line.includes(name),'surplus should not be purchased: '+line)
  }
  if(price)assert(line.includes(price+'路票'),'ticket quote '+line);
  else assert.match(line,/备足|备齐|无需|足够|已齐/);
  assert.equal(await buy.isEnabled(),enabled,line);
  console.log('Quote',line,await text(status))
 }
 async function closed(before,items={}){
  await panel.waitFor({state:'hidden'});await shelf.waitFor();
  return check(before,items)
 }
 async function check(before,items={}){
  const s=await read();
  assert.deepEqual(s.bag,{...before.bag,...items},'food, power and tickets');
  for(const k of ['rig','rigGoal','gear','day','hour','turn','cooked','dish','hunger','spirit','claimed','agenda','haul','site','legs'])
   assert.deepEqual(s[k],before[k],k);
  return s
 }
 async function layout(width,height,name){
  await p.setViewportSize({width,height});await wait(360);
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'horizontal overflow '+width);
  for(const btn of [menu,back,buy]){
   await btn.scrollIntoViewIfNeeded();
   const bounds=await btn.boundingBox();
   assert(bounds&&bounds.x>=-1&&bounds.y>=-1&&bounds.x+bounds.width<=width+1&&bounds.y+bounds.height<=height+1,'clipped '+width+' '+await btn.innerText());
   assert(await btn.evaluate(el=>{const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}),'obscured '+await btn.innerText())
  }
  await snap(name)
 }
 let installed;
 async function fixture(changes,gear=[]){
  await key('5');await p.locator('#loftBtn[aria-pressed=false]').waitFor({state:'attached'});await wait(700);
  const trial=structuredClone(installed);
  Object.assign(trial.bag,{food:0,water:0,green:0,energy:0,cash:70},changes);trial.gear=gear;
  await key('b');await act('tab','notes');
  await p.locator('#savein').setInputFiles({name:'test-menu.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(trial))});
  await act('replace','read');await book.waitFor({state:'hidden'});await wait(1400);
  await key('2');await enter();const s=await check(trial);
  await open();await selectMenu();return s
 }
 const all={food:3,water:1,green:2};
 try{
  await p.goto(pathToFileURL(html).href);await ready();await key('2');await book.waitFor();
  const fresh=await read();assert.equal(fresh.rig.owned,0);
  await enter(true);await open();await selectMenu();await checkQuote({green:2},12,false);
  assert.match(await text(status),/试住|预览|试装/);await back.click();await closed(fresh);
  await key('2');await act('rigPreviewExit');await act('rig','craft:winterroom');await enter();
  installed=await read();assert(installed.rig.equipped&1024);
  await open();
  const quick=async(n,price)=>{
   const btn=panel.locator('[data-pots="'+n+'"]');await btn.click();
   assert.equal(await btn.getAttribute('aria-pressed'),'true');assert.notEqual(await menu.getAttribute('aria-pressed'),'true');
   assert((await text(quote)).includes(price+'路票'));assert(await recipe.isHidden())
  };
  await quick(4,3);await quick(7,23);await quick(10,47);await greens.check();
  await selectMenu();await checkQuote({green:2},12,true);
  await snap('menu');await key('Escape');await closed(installed);
  console.log('PASS uninstalled preview, three pot presets, no extra case and cancellation');
  const empty=await fixture({});await checkQuote(all,23,true);
  const advice=await text(recipe);
  assert.match(advice,/缺|未装|还需|需|差|没有|不足|待装/,'oven/power shortage should be visible');
  await snap('empty');
  await layout(390,844,'portrait');await layout(844,390,'landscape');await p.setViewportSize(desktop);await wait(400);
  await back.click();await closed(empty);await open();await selectMenu();
  await p.evaluate(()=>{
   const raw=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==='weather.rover07.snowlight.v3'){Storage.prototype.setItem=raw;throw new DOMException('quota','QuotaExceededError')}
    return raw.call(this,k,v)
   }
  });
  await buy.click();assert.match(await text(status),/已恢复|未能保存|未扣/);
  assert.deepEqual(await read(),empty,'quota failure must preserve the entire saved trip');
  assert.match(await text(panel.locator('#winterCash')),/70/);await checkQuote(all,23,true);await snap('failed-save');
  await buy.evaluate(btn=>{btn.click();btn.click()});
  const filled=await closed(empty,{...all,cash:47});assert.equal(filled.log.length,empty.log.length+1);
  await p.reload();await ready();await key('2');await enter();await check(filled);
  await open();await selectMenu();await checkQuote({},0,false);await snap('enough');
  await back.click();await closed(filled);
  console.log('PASS empty stock, no oven or power auto-purchase, quota rollback, two immediate clicks, reload and adequate stock');
  const low=await fixture({cash:22,energy:4},['bench','oven']);await checkQuote(all,23,false);
  assert.match(await text(status),/差1路票|不足1路票/);await snap('short');await back.click();await closed(low);
  const some=await fixture({food:2,water:5,green:1,energy:2,cash:9},['bench','oven']);
  await checkQuote({food:1,green:1},9,true);assert.match(await text(recipe),/2/);
  await snap('partial');await buy.click();await closed(some,{food:3,green:2,cash:0});
  const pc=await fixture({energy:4,cash:20,rep:2},['bench','power','computer','oven']);
  await checkQuote(all,20,true);assert.match(await text(panel),/折扣|优惠|八折/);await snap('discount');
  await buy.click();await closed(pc,{...all,cash:0});assert.deepEqual(errors,[]);
  console.log('PASS shortage, partial stock, exact balance, discounted per-pack quote, time, energy, controls and offline console')
 }catch(e){await snap('failure').catch(()=>{});console.error(errors.slice(0,5));throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
