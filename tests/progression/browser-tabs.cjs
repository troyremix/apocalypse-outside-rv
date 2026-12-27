// One local, isolated Playwright browser with two tabs on the same file.
const {enterGame}=require('../helpers/enter-game.cjs');
const journey=require('../helpers/journey-import.cjs');
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const filename=path.resolve(process.argv[2]||'../窗外是末日·雪幕.html'),uri=require('node:url').pathToFileURL(filename).href;
const report={sha256:require('node:crypto').createHash('sha256').update(fs.readFileSync(filename)).digest('hex'),errors:[]};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const context=await b.newContext({viewport:{width:880,height:620},acceptDownloads:true,offline:true});
 const ready=async p=>{await p.waitForSelector('#load.done',{state:'attached',timeout:55000});await p.waitForTimeout(1200)};
 const open=async()=>{const p=await context.newPage();p.setDefaultTimeout(19000);p.setDefaultNavigationTimeout(90000);p.on('pageerror',e=>report.errors.push(e.message));p.on('console',e=>{if(e.type()==='error')report.errors.push(e.text().slice(0,260))});await p.goto(uri);await enterGame(p);await ready(p);return p};
 const st=p=>journey.read(p),key=(p,c)=>p.keyboard.press(c),act=(p,name,n='')=>p.locator('#book [data-do="'+name+'"][data-ref="'+n+'"]').first().click(),tab=(p,n)=>act(p,'tab',n);
 const wait=ms=>new Promise(res=>setTimeout(res,ms));
 const snap=(p,name)=>p.screenshot({path:name+'.jpg',quality:88});
 const check=async(p,sel,re)=>assert.match(await p.locator(sel).innerText(),re);
 const book=async(p,k='b')=>{await key(p,k);await p.waitForSelector('#book[open]')};
 const close=async p=>{await key(p,'Escape');await wait(300)};
 const upload=async (p,data)=>{await book(p);await tab(p,'notes');await journey.importRoad(p,data);};
 const save=()=>fs.writeFileSync('tabcheck-result.json',JSON.stringify(report,null,2));
 const add=(k,v)=>{report[k]=v;console.log(k,v);save()};
 let a,stale;
 try{
 a=await open();await check(a,'#objective',/装一盏暖灯/);await book(a);await close(a);
 await check(a,'#objective',/装一盏暖灯/);assert((await st(a)).prologue);
 await book(a);await act(a,'dayView','route');await close(a);await check(a,'#objective',/红箱/);
 await book(a);await close(a);await check(a,'#objective',/红箱/);await snap(a,'clueAfterBook');
 await book(a,'q');await act(a,'mark');await close(a);await check(a,'#objective',/航图已标记/);
 add('redBox','home and selected route preserved after B, changed on mark');
 const before=await st(a);const setting=await a.locator('#quality').textContent();
 await key(a,'y');await wait(1800);await a.click('#guide');await a.click('#quality');await close(a);
 const switched=await a.locator('#quality').textContent();assert.notEqual(switched,setting);
 await a.evaluate(()=>{for(let key of ['k','y'])dispatchEvent(new KeyboardEvent('keydown',{key,code:'Key'+key.toUpperCase()}))});
 await wait(1850);await check(a,'#location',/松岭/);assert(!(await a.locator('#location').innerText()).includes('参观'));
 assert.deepEqual(await st(a),before);assert.equal(await a.locator('#quality').textContent(),setting);add('guest',{before:setting,during:switched,after:setting,afterPhotos:(await st(a)).photos.length});
 stale=await open();await book(stale);await tab(stale,'notes');await journey.open(stale);await stale.click('#tripNew');
 await book(a);await tab(a,'shop');await act(a,'build','bench');await close(a);const saved=await st(a);assert.deepEqual(saved.gear,['bench']);
 await stale.click('#tripConfirm');await stale.locator('#tripStatus').filter({hasText:'其他页面'}).waitFor();
 await stale.click('#tripCancel');await stale.click('#tripBack');await stale.getByText('本页暂停自动保存',{exact:true}).waitFor();await snap(stale,'stale-warning');
 const [backup]=await Promise.all([stale.waitForEvent('download'),act(stale,'export')]);let staleBackup=JSON.parse(fs.readFileSync(await backup.path(),'utf8'));assert.deepEqual(staleBackup,before);
 await close(stale);await key(stale,'l');await wait(530);assert.deepEqual(await st(a),saved);await stale.close();await wait(640);assert.deepEqual(await st(a),saved);add('crossTab',{updated:saved.gear,backup:staleBackup.gear,survivedStaleClose:(await st(a)).gear});
 let test=structuredClone(saved);test.fast=!setting.includes('流畅');test.gear.push('frame','shutter');test.blinds=true;test.site=1;Object.assign(test.places[1],{found:true,restored:true,marked:true});test.cove.dock=true;test.quiet=true;test.skyHold=true;
 test.table={order:['snow','snow','moon','rain','leaf','cup','peak','moon','rain','leaf','cup','peak'],up:3,solved:3};
 await upload(a,test);assert.equal(await a.locator('#quality').textContent(),switched);assert.deepEqual((await st(a)).table,test.table);assert.equal((await st(a)).blinds,true);
 await book(a,'q');await act(a,'coveView');await a.click('#cvAssist');await a.click('#cvConfirm');await wait(380);const working=await st(a);assert.equal(working.blinds,true);assert.equal(working.cove.nets,1);
 await a.reload();await enterGame(a);await ready(a);assert.deepEqual(await st(a),working);await book(a,'x');await check(a,'#book',/升起百叶/);await snap(a,'blindsIntact');
 add('reload',{blinds:working.blinds,firstHaul:working.cove.nets,table:working.table.solved,quality:await a.locator('#quality').textContent()});await close(a);
 await book(a,'q');await act(a,'coveView');await a.click('#cvAssist');await a.click('#cvConfirm');await wait(420);await close(a);assert.equal((await st(a)).blinds,true);assert.equal((await st(a)).cove.nets,3);
 assert.deepEqual(report.errors,[]);add('passed',true);
 }catch(e){report.problem=String(e);save();console.error(e);for(const p of [a,stale])if(p&&!p.isClosed())await snap(p,p===a?'failureA':'failureB');process.exitCode=1}finally{await b.close()}
})()
