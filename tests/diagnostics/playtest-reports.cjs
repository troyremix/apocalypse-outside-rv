const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL,fileURLToPath}=require('node:url'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../..')),file=s=>path.join(root,s),uri=f=>pathToFileURL(file(f)).href,read=f=>fs.readFileSync(file(f),'utf8');
const game=read('build.cjs').match(/process\.argv\[2\]\|\|'([^']+\.html)'/)[1],version=read('src/diagnostics/playtest.js').match(/coachEdition='([^']+)'/)[1];
assert.equal(version,'07.41.0');assert.equal(game,'窗外是末日·雪幕.html');
assert(read('src/core/game-loop.js').includes("#playtest")&&read('src/core/game-loop.js').includes("#performance"));
assert(read('src/diagnostics/benchmark.js').includes('edition:coachEdition'));
const mk=(edition,sec,item='dock')=>({edition,session:'local-playtest',seconds:sec,sit:null,returnToWindow:null,deskLook:null,stuck:null,build:{at:0,action:'build',item},answers:{view:'隔离回归 · 虚拟记录 · 不做人工判定'}});
const sample=(edition,quality='流畅',mean=10)=>({edition,quality,pacing:'native-rAF',viewport:[1024,640],pixels:quality==='流畅'?[720,450]:[1024,640],warmupSeconds:3,measureSeconds:9,results:['超级风暴','过境尸群','洪峰过境'].map(scene=>({scene,seconds:9,frames:mean*9,mean,slowest:mean-4,heapMiB:null,rafCallbacks:mean*9,skipped:0,draws:mean*9,rafHz:mean}))});
const altered=patch=>{const x=sample(version);Object.assign(x.results[1],patch);return x};
const marks={safe:'pending',return:'pending',next:'pending'};
const notes=[],log=(x)=>{notes.push(x);console.log(x)};
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking']});
const c=await b.newContext({offline:true,acceptDownloads:false});let errors=[],net=0;
async function fresh(f){const p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))net++});p.on('dialog',d=>d.type()==='beforeunload'?d.accept():d.dismiss());p.setDefaultTimeout(4800);await p.goto(uri(f));return p}
async function send(p,target,msg,items){const records=items.map((r,i)=>({name:'SYNTHETIC-'+i+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(r))}));await p.setInputFiles('#'+target,records);await p.waitForFunction(()=>!document.querySelector('.wrapper').inert);const m=await p.innerText('#'+msg);log(m);return m}
// Inspect the real export serialization without saving synthetic data to disk.
async function capture(p){return p.evaluate(async()=>{
 const original=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
 let result;
 try{
  URL.createObjectURL=blob=>{result=blob;return 'blob:synthetic'};
  HTMLAnchorElement.prototype.click=()=>{};
  document.getElementById('save').click();
  return JSON.parse(await result.text())
 }finally{URL.createObjectURL=original;HTMLAnchorElement.prototype.click=click}
})}
try{
const entry=await fresh('playtest/index.html'),links=await entry.locator('a').evaluateAll(all=>all.map(a=>[a.href,a.getAttribute('href')]));
assert.deepEqual(links.map(a=>a[1]),['../'+game+'#playtest','../'+game,'../'+game+'#performance']);
for(const [url] of links)assert.equal(fileURLToPath(url),file(game));
assert(fs.existsSync(file(game)));
assert.equal((await entry.innerText('header')).match(/雪幕.*?(\d+\.\d+\.\d+)/s)?.[1],version);log('入口三个相对链接与构建默认文件名一致。目标文件在该源码目录存在 '+fs.existsSync(file(game))+'。未加载游戏。');
let p=await fresh('playtest/review-locally.html');
const incoming=mk(version,4),old=mk('07.9.2',5),newer=mk('08.0',5),other=mk('07.9',5);
const r=await send(p,'reports','notice',[incoming,old,newer,other]);assert.match(r,/加入 1 份/);assert.match(r,/3 份版本不符/);assert.equal(await p.locator('#roster button').count(),1);
assert.match(await p.locator('.place').nth(1).innerText(),/舷侧吊臂/);log('设备名 '+await p.locator('.place').nth(1).innerText());
await p.click('#again');const duplicate=await send(p,'reports','notice',[incoming,mk(version,8,'unit')]);assert.match(duplicate,/跳过 1 份重复/);assert.match(await p.locator('.place').nth(1).innerText(),/远端机组控制台/);log('设备名 '+await p.locator('.place').nth(1).innerText());
const summary=(edition,format='rover-'+version+'-playtest-review-v1')=>({schema:format,groups:{first:[{id:1,report:incoming,judgments:marks}],again:[{id:1,report:mk(edition,8,'unit'),judgments:marks}]}});
for(const x of [summary('07.9.1'),summary(version,'rover-07.9.1-playtest-review-v1')])assert.match(await send(p,'restore','notice',[x]),/无法载入/);
assert.equal(await p.locator('#roster button').count(),1);
p=await fresh('playtest/review-locally.html');assert.match(await send(p,'restore','notice',[summary(version)]),/已载入两组/);assert.match(await p.innerText('#group0'),/1\/5/);assert.match(await p.innerText('#group1'),/1\/5/);
const seat=(source,at=11)=>({...mk(version,15),sit:{where:'desk',at:2},build:{action:'build',item:'bench',at:6},returnToWindow:{where:'desk',at,source}});
const logSeats=await send(p,'reports','notice',[seat('manual-seat'),seat('auto-sip'),seat('manual-seat',4),seat(undefined)]);
assert.match(logSeats,/加入 1 份/);assert.match(logSeats,/3 份版本不符/);
const opinion=await capture(p);
assert.equal(opinion.groups.first[1].report.returnToWindow.source,'manual-seat');
assert.equal(opinion.summary.first.return.pending,2);assert.equal(opinion.summary.first.return.met,null);
const board=(action,at=8,source='manual-board')=>({...mk(version,15),build:{action:'build',item:'bench',at:6},deskLook:{at,source,action}});
const both={...seat('manual-seat'),deskLook:board('q').deskLook};
const invalidLooks=[board('tap',5),board('tap',16),board('sip'),board('tap',8,'manual-seat'),board('q',8,'auto-sip'),
 {...board('space'),build:null},{...board('space'),deskLook:undefined}];
assert.match(await send(p,'reports','notice',invalidLooks),/7 份版本不符/);
assert.deepEqual(await capture(p),opinion);
const lookStatus=await send(p,'reports','notice',[both,board('space'),board('button')]);
assert.match(lookStatus,/加入 3 份/);
assert.match(await p.locator('.place').nth(3).innerText(),/Q 键靠窗/);
await p.click('#again');assert.match(await send(p,'reports','notice',[board('drag'),board('tap')]),/加入 2 份/);
assert.match(await p.locator('.place').nth(3).innerText(),/拖动窗景/);
const logs=await capture(p);
assert.deepEqual(logs.groups.first[2].report.deskLook,both.deskLook);
assert.deepEqual(logs.groups.first[2].report.returnToWindow,both.returnToWindow);
assert.equal(logs.groups.first[3].report.sit,null);assert.equal(logs.groups.first[3].report.returnToWindow,null);
assert.equal(logs.summary.first.return.pending,5);assert.equal(logs.summary.first.return.met,null);
assert.equal(logs.summary.again.return.pending,3);
const tampered=structuredClone(logs);tampered.groups.first[2].report.deskLook.source='auto-sip';
assert.match(await send(p,'restore','notice',[tampered]),/无法载入/);
p=await fresh('playtest/review-locally.html');
assert.match(await send(p,'restore','notice',[logs]),/已载入两组/);
assert.deepEqual(await capture(p),logs);
p=await fresh('playtest/bench-review.html');
const rb=await send(p,'samples','status',[sample(version),sample('07.9.1'),sample('08.0'),sample(version,'精细'),sample(version)]);
assert.match(rb,/流畅 1 轮、精细 1 轮/);assert.match(rb,/版本不符 2 份/);assert.match(rb,/内容重复 1 份/);
const skipped=altered({skipped:2,rafCallbacks:92});
const rejects=await send(p,'samples','status',[
 {...sample(version),pacing:'capped'},{...sample(version),pacing:undefined},
 skipped,altered({rafCallbacks:91}),altered({draws:87}),altered({rafHz:11}),
 altered({rafHz:undefined}),altered({skipped:-1}),altered({draws:90.1})
]);
assert.match(rejects,/流畅 0 轮、精细 0 轮/);assert.match(rejects,/非原生回调测试 2 份/);
assert.match(rejects,/存在主动跳帧 1 份/);assert.match(rejects,/回调与绘制读数不符 3 份/);assert.match(rejects,/调度读数缺失或无效 3 份/);
assert.match(await send(p,'samples','status',[sample(version,'流畅',14),sample(version,'流畅',12)]),/流畅 2 轮/);
await p.click('#deviceInfo');await p.fill('input[name=refresh]','144 Hz');await p.locator('.raw summary').first().click();
assert.match(await p.locator('.raw').first().innerText(),/主动跳帧/);
const stored=await capture(p),slot=stored.slots[0];
assert.equal(stored.schema,version+'-bench-review-v1');assert.equal(stored.edition,version);
assert.equal(slot.runs.length,4);assert.deepEqual(slot.runs[0],sample(version));
assert.equal(slot.info.refresh,'144 Hz');assert.equal(slot.summary[0].rounds,3);
for(const m of slot.summary[0].results){
 assert.equal(m.mean,12);assert.equal(m.slowest,8);assert.equal(m.rafHz,12);assert.equal(m.heapRange,null)
}
assert.equal(slot.summary[1].results[0].mean,null);
for(const bad of [sample('07.9.1'),skipped,altered({rafHz:undefined})]){
 const copy=structuredClone(stored);copy.slots[0].runs[0]=bad;
 assert.match(await send(p,'restore','status',[copy]),/格式无效/)
}
assert.match(await send(p,'restore','status',[{...stored,schema:'07.9.1-bench-review-v1'}]),/格式无效/);
assert.deepEqual(await capture(p),stored);
p=await fresh('playtest/bench-review.html');assert.match(await send(p,'restore','status',[stored]),/已恢复三栏/);
assert.deepEqual(await capture(p),stored);
assert.equal(net,0);assert.deepEqual(errors,[]);log('所有合成测试通过。已验证内存中的导出与恢复，无落盘、联网请求或页面错误。')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
