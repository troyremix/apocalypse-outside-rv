// Run in a complete checkout with tags. Never open the installed game or a user profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const repo=path.resolve(__dirname,'../..'),name='窗外是末日·雪幕.html';
const old=require('node:child_process').execFileSync('git',['show','v07.27.0:'+name],{cwd:repo,maxBuffer:20000000});
const current=fs.readFileSync(process.argv[2]||path.join(repo,name));
const out=path.resolve(process.argv[3]||path.join(repo,'tests/artifacts/save-boundary'));
fs.mkdirSync(out,{recursive:true});
const temp=fs.mkdtempSync(path.join(out,'isolated-')),file=path.join(temp,'trial.html');
const key='weather.rover07.snowlight.v3',legacy='weather.rover07.snowlight.v2';
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--mute-audio']});
 const ctx=await b.newContext({offline:true,viewport:{width:1280,height:720}}),errors=[];
 let p;
 const open=async(html,seed)=>{
  if(p)await p.close();
  fs.writeFileSync(file,html);p=await ctx.newPage();p.setDefaultTimeout(30000);
  p.on('pageerror',e=>errors.push(e.message));
  if(seed)await p.addInitScript(([k,s])=>localStorage.setItem(k,s),[key,seed]);
  await p.goto(pathToFileURL(file).href,{timeout:90000});
  await p.locator('#load.done').waitFor({state:'attached',timeout:90000});
  await p.waitForTimeout(1200);if(await p.isVisible('#soundLater'))await p.click('#soundLater')
 };
 const state=async(k=key)=>JSON.parse(await p.evaluate(k=>localStorage.getItem(k),k));
 const press=k=>p.keyboard.press(k);
 const act=(name,x='')=>p.locator('#book[open] [data-do="'+name+'"][data-ref="'+x+'"]').first();
 const craft=async id=>{
  await press('2');await act('rig','craft:'+id).click();await act('rig','toggle:'+id).waitFor();
  await press('Escape');await p.waitForTimeout(450)
 };
 const upload=data=>p.locator('#savein').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
 try{
  await open(old);await craft('fairy');const lights=await state(legacy);assert.equal(lights.rig.owned,16);
  await open(current);assert.equal((await state()).rig.owned,16);await craft('winterroom');
  const both=await state();assert.equal(both.rig.owned,1040);assert.equal(both.v,3);assert.deepEqual(await state(legacy),lights);
  await open(old);await press('l');await p.waitForTimeout(500);
  assert.notEqual((await state(legacy)).lights,lights.lights);assert.deepEqual(await state(),both);
  await open(current);await press('2');await act('rig','toggle:winterroom').waitFor();
  await act('rig','toggle:fairy').waitFor();assert.deepEqual((await state()).rig,both.rig);assert.deepEqual((await state()).bag,both.bag);
  await p.screenshot({path:path.join(out,'preserved.jpg')});console.log('27 → current → 27 → current',both.rig,both.bag);
  await act('tab','notes').click();
  const before=await state();await upload(lights);await act('replace','read').waitFor();await act('tab','notes').click();
  assert.deepEqual(await state(),before);
  await upload({...both,rig:{...both.rig,owned:5136}});
  await p.getByText(/无法读取这个存档/).first().waitFor();assert.equal(await act('replace','read').count(),0);
  await upload(lights);await act('replace','read').waitFor();
  await p.evaluate(key=>{
   const old=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){if(key===k)throw new DOMException('quota','QuotaExceededError');return old.call(this,k,v)}
  },key);
  await act('replace','read').click();await p.getByText(/未能保存，当前旅程已保留/).first().waitFor();
  assert.deepEqual(await state(),before);
  const [copy]=await Promise.all([p.waitForEvent('download'),act('export').click()]);
  assert.deepEqual(JSON.parse(fs.readFileSync(await copy.path(),'utf8')),before);
  console.log('cancel, unknown upgrade, quota failure preserve active trip');
  for(const raw of ['{',JSON.stringify({...both,experimental:true}),JSON.stringify({...both,rig:{...both.rig,equipped:5136}})]){
   await open(current,raw);await press('l');await press('b');await act('tab','notes').click();
   const [backup]=await Promise.all([p.waitForEvent('download'),act('recover').click()]);
   assert.equal(fs.readFileSync(await backup.path(),'utf8'),raw);
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),raw)
  }
  assert.deepEqual(errors,[]);console.log('PASS raw recovery, no fallback or silent overwrite')
 }catch(e){if(p&&!p.isClosed())await p.screenshot({path:path.join(out,'failure.jpg')});throw e}
 finally{await b.close();fs.unlinkSync(file);fs.rmdirSync(temp)}
})().catch(e=>{console.error(e);process.exitCode=1});
