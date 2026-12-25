const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const file=path.resolve(process.argv[2]||path.join(__dirname,'../../窗外是末日·雪幕.html')),uri=require('node:url').pathToFileURL(file).href,base=path.resolve(process.argv[3]||'nightline');
const hash=b=>require('crypto').createHash('sha256').update(b).digest('hex'),sha=hash(fs.readFileSync(file));
fs.mkdirSync(base,{recursive:true});
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
 const p=await b.newPage({offline:true,viewport:{width:1600,height:900},acceptDownloads:true}),errors=[],online=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack.slice(0,570))});p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log('err',m.text().slice(0,900))}});p.on('request',r=>{if(/^https?:/i.test(r.url()))online.push(r.url())});
 p.setDefaultTimeout(27000);
 const wait=t=>p.waitForTimeout(t),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click(),read=s=>p.locator(s).first().innerText(),btn=(a,x='')=>'#book button[data-do="'+a+'"][data-ref="'+x+'"]',act=(a,x)=>click(btn(a,x)),st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3'))),ready=()=>p.waitForSelector('#load.done',{state:'attached',timeout:60000}),shot=async(n,t=320)=>{await wait(t);await p.screenshot({path:path.join(base,n+'.jpg'),quality:93})};
 try{await p.goto(uri);await ready();await wait(1170);
 const result={sha,version:'07.42.0',notes:[],frames:[]};
const note=s=>{console.log(s);result.notes.push(s)};
const snapshot=async(name)=>{
 const [dl]=await Promise.all([p.waitForEvent('download'),act('export')]);
 const bytes=fs.readFileSync(await dl.path()),state=JSON.parse(bytes);
 fs.writeFileSync(path.join(base,name+'.json'),bytes);return state
};
const restore=async saved=>{await p.setInputFiles('#savein',{name:'qa.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});await act('replace','read');await wait(1450);assert.deepEqual(await st(),saved)};
const reboot=async()=>{await p.reload();await ready();await wait(1050)};
const close=async()=>{await key('Escape');await wait(430)};
await key('m');await key('q');await act('snowstep',2);await wait(450);
const before=await st();assert.equal(before.snowTime,886);assert(before.weatherWatch&&before.skyHold&&!before.wet);
await act('signalView');await p.waitForSelector('#pc.byGlass');await wait(1640);await click('#pcWarm');await wait(530);
let lamp=await st();assert(lamp.wayLamp&&lamp.wayLit);assert.equal(lamp.wayReply,0);assert.deepEqual({...before.bag,steel:6,wire:4},lamp.bag);
assert.equal(lamp.turn,before.turn);assert.equal(lamp.hour,before.hour);
await click('#pcLong');assert.deepEqual(await st(),lamp);assert.match(await read('#benchNote'),/短灯/);await click('#pcShort');
let one=await st();assert.deepEqual(one,{...lamp,wayReply:1});await click('#pcShort');assert.deepEqual(await st(),one);
await close();await reboot();assert.deepEqual(await st(),one);note('lamp charged once, two misses free, first reply preserved on reload');
await key('q');await act('signalView');await p.waitForSelector('#pc.byGlass');await wait(1380);
await click('#pcLong');assert.deepEqual(await st(),{...one,wayReply:2});await wait(1510);await click('#pcShort');
const final=await st();assert.deepEqual({...final,log:lamp.log},{...lamp,wayReply:3});assert.equal(final.log.length,lamp.log.length+1);
await key('h');await shot('departure',1760);await shot('crossing',6450);await shot('arrival',9990);assert.deepEqual(await st(),final);
await key('h');await click('#pcAgain');await wait(1900);assert.deepEqual(await st(),final);
note('ride, a single record, replay with no inventory, time or record changes');
await close();await key('b');await act('tab','notes');assert.match(await read('#book'),/老贺/);const restored=await snapshot('completed');assert.deepEqual(restored,final);

await act('tab','reset');await act('replace','new');await wait(1500);const empty=await st();assert.equal(empty.wayReply,0);assert(!empty.wayLamp);
await key('b');await act('tab','notes');await restore(restored);await key('b');await act('tab','notes');assert.deepEqual(await snapshot('restored'),final);
await close();note('reset and file import preserve the independent night service');
await key('q');await act('snowSwitch');assert.equal((await st()).wayLit,false);await act('snowSwitch');assert.deepEqual(await st(),final);await act('tab','map');
if(!(await st()).express)await act('routeLength');await act('go',1);await wait(5280);const north=await st();assert.equal(north.site,1);assert.equal(north.wayReply,3);assert(north.wayLit&&north.wet&&!north.snowTime&&!north.weatherWatch);
await key('q');assert(!await p.locator(btn('signalView')).count());await act('tab','map');await act('go',0);await wait(5140);const home=await st();assert.equal(home.site,0);assert.equal(home.wayReply,3);assert(home.wayLit&&!home.snowTime);
note('two transfers preserve the lamp, stop the local snowclock and keep the letter');
await key('q');await act('winterVisit');await p.waitForSelector('#pc.byGlass');await wait(1670);await click('#pcShort');await click('#pcLong');await click('#pcShort');assert.deepEqual(await st(),home);
await close();await key('y');await wait(1530);assert.deepEqual(await st(),home);note('guest signal sequence leaves home unchanged');
await p.goto('about:blank');await p.goto(uri+'#snow');await ready();await p.waitForSelector('#pc.byGlass');await wait(1430);await shot('preview');await click('#pcShort');await click('#pcLong');await click('#pcShort');assert.deepEqual(await st(),home);
await close();await key('y');await wait(1290);assert.deepEqual(await st(),home);note('direct preview can be left and preserves the player slot');
await p.goto('about:blank');await p.goto(uri);await ready();await wait(1050);
await key('b');await act('tab','notes');const short={...empty,prologue:true,bag:{...empty.bag,wire:0}};
await restore(short);await key('q');await act('snowLamp');assert.match(await read('#book .bookfoot'),/元件/);assert.deepEqual(await st(),short);
note('shortage cannot change state');result.errors=errors;result.online=online;result.ended=Date.now();fs.writeFileSync(path.join(base,'verdict.json'),JSON.stringify(result,null,1));

assert.equal(sha,hash(fs.readFileSync(file)));assert.deepEqual(errors,[]);assert.deepEqual(online,[]);console.log('PASS',sha)
}catch(e){await shot('failure');console.error(e);console.log((await read('body')).slice(-430));process.exitCode=1}finally{await b.close()}
})()