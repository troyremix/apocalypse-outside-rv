'use strict';
// Deliberately use a new context for the sampler, even for a local file.
// Place a synthetic, invalid sentinel in each slot. Any read (including
// discovery or validation) fails the test as well as any write or deletion.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html'))).href;
const out=path.resolve(process.argv[3]||path.join(__dirname,'../artifacts/vista-album'));
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const failures=[],touched=[];
 try{
  for(const phone of [false,true]){
   const viewport=phone?{width:390,height:844}:{width:1920,height:1080};
   const p=await browser.newPage({viewport,hasTouch:phone,offline:true});
   p.setDefaultTimeout(27000);p.setDefaultNavigationTimeout(100000);
   p.on('pageerror',e=>{console.error(e.message);failures.push(e.message)});
   p.on('console',m=>{if(m.type()==='error')failures.push(m.text().slice(0,235))});
   p.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url())});
   await p.exposeFunction('caughtTripAccess',name=>touched.push(name));
   await p.addInitScript(()=>{
    const prefix='weather.rover07.snowlight.v3';
    const sentinel=i=>'synthetic trip sentinel '+i;
    if(location.hash.startsWith('#scenes')){
     for(let i=0;i<6;i++)localStorage.setItem(prefix+(i?'.slot'+i:''),sentinel(i));
     for(const method of ['getItem','setItem','removeItem','clear']){
      const original=Storage.prototype[method];
      Storage.prototype[method]=function(k){
       if(method==='clear'||String(k).startsWith('weather.rover07.snowlight'))window.caughtTripAccess(method+' '+k);
       return original.apply(this,arguments)
      }
     }
    }
   });
   const click=async selector=>{
    const opts={timeout:selector.includes('data-place')?95000:23000};
    return phone?p.tap(selector,opts):p.click(selector,opts)
   };
   const wait=ms=>p.waitForTimeout(ms);
   const snap=async name=>{await wait(280);await p.screenshot({path:path.join(out,name+'.jpg'),quality:93});console.log(name)};
   const ready=async()=>{await p.locator('#load.done').waitFor({state:'attached',timeout:95000});await wait(1570)};
   const panel=p.locator('#vistaPanel[open]');
   const show=async(key,day,hour)=>{
    if(!await panel.isVisible())await click('#previewWarning');
    await click('[data-day="'+day+'"]');await click('[data-hour="'+hour+'"]');
    await click('[data-place="'+key+'"]');await panel.waitFor({state:'hidden'});await ready();
    assert(await p.isVisible('#previewWarning'));
    if(await p.isVisible('#soundLater'))await click('#soundLater')
   };
   const key=k=>p.keyboard.press(k),check=async label=>{
    await key('q');await p.locator('#book[open]').waitFor();
    assert((await p.innerText('#book')).includes(label),label);
    await key('Escape');await wait(486)
   };
   try{
    await p.goto(url+'#scenes');await panel.waitFor();
    assert.equal(await panel.locator('[data-place]').count(),8);
    assert(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await snap(phone?'phone':'menu');
    if(!phone){
     for(const [id,label,day,hour] of [['rail','41 号列车',1,12],['rail','41 号列车',100,12],['wind','外海风场',64,12],
       ['ember','余烬林场',29,18],['garden','雾港花房',100,12],['wheel','雪封游乐园',1,22],
       ['stage','松岭剧场',1,22],['bridge','断桥和巴士',100,12],['bay','春望号',1,12]]){
      await show(id,day,hour);assert((await p.innerText('#hud')).includes('第 '+day+' 天'));
      await snap(id+day);await check(label);assert.deepEqual(touched,[]);assert.deepEqual(failures,[])
     }
     await key('e');await wait(560);await snap('horn');
     await key('h');await wait(451);assert(!await p.isVisible('#previewWarning'));await key('h');await wait(490);
     await click('#previewWarning');await key('Escape');await panel.waitFor({state:'hidden'});
     await show('wind',1,12);await key('q');await click('[data-do="layKit"][data-ref="10"]');
     await click('[data-do="focusLay"]');await wait(1360);await key('e');await wait(1151);await key('q');
     await click('[data-do="magnets"][data-ref="13"]');await p.locator('#fridgeCollection[open]').waitFor();
     await wait(690);await click('[data-mag="keep"]');await wait(430);await key('Escape');await wait(552);
     await show('wind',1,12);await key('q');assert(await p.isVisible('[data-do="layKit"][data-ref="10"]'));
     await key('Escape');await wait(448)
    }else{
     await show('garden',100,18);await snap('mobile');
     await click('#previewWarning');await panel.waitFor();
     await p.setViewportSize({width:844,height:390});await snap('phoneWide');
     await show('ember',29,12);await snap('mobileWide')
    }
    await click('#previewWarning');await panel.waitFor();await wait(231);assert.deepEqual(touched,[]);
    await click('#vistaBack');await p.locator('#homeScreen:visible:not(.vistaBackdrop)').waitFor({timeout:85000});
    await snap(phone?'normalMobile':'normal');assert(!new URL(p.url()).hash);
    assert(await p.evaluate(()=>Array.from({length:6},(_,i)=>localStorage.getItem('weather.rover07.snowlight.v3'+(i?'.slot'+i:''))==='synthetic trip sentinel '+i).every(Boolean)));
    await click('#homeScenes');await panel.waitFor({timeout:84000});assert.deepEqual(failures,[]);
   }catch(e){await snap('failure').catch(()=>{});throw e}
   await p.context().close()
  }
  assert.deepEqual(touched,[]);assert.deepEqual(failures,[]);console.log('PASS 8 views, recovery, no journey access, touch, title')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
