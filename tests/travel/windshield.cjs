// Usage: node tests/travel/windshield.cjs path/to/build.html path/to/new-report-directory [baseline] [both]
// Chrome + Playwright. Only observes WebGL / Web Audio calls and rendered frames.
// No clock, game state, asset or shader modification. Captures actual WebGL frames.
const {enterGame}=require('../helpers/enter-game.cjs');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const file=path.resolve(process.argv[2]),url=pathToFileURL(file).href;
const dir=path.resolve(process.argv[3]);fs.mkdirSync(dir,{recursive:true});
const baseline=process.argv.includes('baseline'),out=f=>path.join(dir,f);
const report={build:require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'),baseline,errors:[],requests:[],trips:[]};
const save=()=>fs.writeFileSync(out('summary.json'),JSON.stringify(report,null,2));
function monitor(){
 const w=window.wind={shots:{},frames:[],sounds:[],targets:[],active:false,trip:'',clock:0};
 const gl=WebGL2RenderingContext.prototype,uniform=new WeakMap(),hz=new WeakMap(),outputs=new WeakMap();
 const hook=(obj,name,fn)=>{const base=obj[name];obj[name]=function(...args){const val=base.apply(this,args);fn(this,args,val);return val}};
 let depth=null,angle=null,last=0,wet=[],ac=null,active=false,draw=0,view=null;
 const pos=()=>Number(document.getElementById('runProgress')?.style.transform?.match(/scaleX\(([^)]+)\)/)?.[1]||0)*45;
 const now=()=>ac?.currentTime||0;
 hook(gl,'getUniformLocation',(_,[,id],where)=>{if(where)uniform.set(where,id)});
 hook(gl,'uniform1f',(_,[id,v])=>{const k=uniform.get(id);if(k==='clockRun')w.clock++;if(['km','speed','direction','inside'].includes(k))w[k]=v});
 hook(gl,'uniformMatrix4fv',(_,[id,,m])=>{
  const name=uniform.get(id);
  if(name==='viewMatrix')view=m.slice();
  // Chrome optimizes out modelMatrix on some exterior materials. Recover
  // the same world transform from the ordinary rigid camera view.
  if(name==='modelViewMatrix'&&view){
   const x=m[12]-view[12],y=m[13]-view[13],z=m[14]-view[14];
   const zz=x*view[8]+y*view[9]+z*view[10];if(Math.abs(zz-.773)>.0001)return;
   const yy=x*view[4]+y*view[5]+z*view[6];if(Math.abs(yy-.897)>.0001)return;
   const xx=x*view[0]+y*view[1]+z*view[2];if(xx>-5.45)return;
   const a=m[0]*view[4]+m[1]*view[5]+m[2]*view[6];
   const b=m[0]*view[8]+m[1]*view[9]+m[2]*view[10];
   draw++;depth=+xx.toFixed(4);angle=+Math.atan2(-a,-b).toFixed(5)
  }else if(name==='modelMatrix'&&Math.abs(m[14]-.773)<.0001&&Math.abs(m[13]-.897)<.0001&&m[12]<-5.45){
   draw++;depth=+m[12].toFixed(4);angle=+Math.atan2(-m[1],-m[2]).toFixed(5)
  }
 });
 hook(gl,'texSubImage2D',(_,a)=>{
  if(a[4]===128&&a[5]===1&&a[8] instanceof Uint8Array&&a[8].length===128)wet=Array.from(a[8])
 });
 hook(AudioNode.prototype,'connect',(src,[dest])=>{
  ac=src.context;outputs.set(src,dest);
  if(src instanceof AudioBufferSourceNode&&dest instanceof BiquadFilterNode&&dest.type==='bandpass')hz.set(src,dest.frequency.value)
 });
 const sounds=new WeakMap();
 hook(AudioBufferSourceNode.prototype,'start',(src,[at])=>{
  const f=hz.get(src);
  if([645,576].includes(f)){const a={f,trip:w.trip,at:at||now(),queued:now(),position:pos()};
   w.sounds.push(a);sounds.set(src,a);src.addEventListener('ended',()=>{a.ended=now()});
   const gain=outputs.get(outputs.get(src));
   if(gain instanceof GainNode){
    const meter=src.context.createAnalyser(),buf=new Float32Array(4096);meter.fftSize=4096;
    gain.connect(meter);
    setTimeout(()=>{meter.getFloatTimeDomainData(buf);a.peak=buf.reduce((max,x)=>Math.max(max,Math.abs(x)),0);gain.disconnect(meter)},Math.max(0,a.at-now())*1000+140)
   }
  }
 });
 hook(AudioBufferSourceNode.prototype,'stop',(src,[at])=>{if(sounds.has(src))sounds.get(src).stop=at||now()});
 w.begin=(trip,targets)=>{Object.assign(w,{trip,targets,shots:{},frames:[],active:true});active=false;last=0};
 const raf=window.requestAnimationFrame;
 window.requestAnimationFrame=function(cb){return raf.call(window,t=>{
  const previous=draw,road=w.clock;cb(t);
  if(!w.active||previous===draw)return;
  const travel=!document.getElementById('hud').hidden?false:!!document.getElementById('runPhase');
  if(!travel&&!active)return;
  const elapsed=pos();
  if(travel&&elapsed<=last)return;
  if(!travel){w.active=false;w.parked=now()}
  active=true;last=elapsed;
  const frame={elapsed,travel,second:now(),angle,depth,km:travel?w.km:null,speed:travel?w.speed:null,tunnel:travel?w.inside:null,wet:wet.length?wet.lastIndexOf(255):null,cleared:wet.filter(v=>v>0).length};
  if(!travel)frame.roadDrawn=w.clock!==road;
  w.frames.push(frame);
  if(travel&&w.targets.length&&elapsed>=w.targets[0][0]){
   const [_,key]=w.targets.shift();w.shots[key]={frame,img:document.getElementById('stage').toDataURL('image/jpeg',.965)}
  }
 })};
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking','--no-first-run']});
 try{
  const p=await b.newPage({offline:true,viewport:{width:1440,height:864}});
  p.setDefaultTimeout(45000);report.chrome=b.version();
  p.on('pageerror',e=>report.errors.push(e.message));
  p.on('console',m=>{if(m.type()==='error')report.errors.push(m.text().slice(0,240))});
  p.on('request',r=>{if(r.url()!==url&&!/^(blob|data):/.test(r.url()))report.requests.push(new URL(r.url()).protocol)});
  const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click();
  const act=(name,ref='')=>click('#book button[data-do="'+name+'"][data-ref="'+ref+'"]'),tab=x=>act('tab',x);
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('weather.rover07.snowlight.v3')));
  const shot=name=>p.screenshot({path:out(name+'.jpg'),quality:96});
  await p.addInitScript(monitor);await p.goto(url);await enterGame(p);await p.waitForSelector('#load.done',{state:'attached'});await wait(420);
  await key('m');await key('b');await tab('danger');if(!(await state()).quiet)await act('quiet');
  await tab('map');if((await state()).express)await act('routeLength');
  async function trip(to,skip,name){
   if(!await p.locator('#book[open]').count()){await key('b');await tab('map')}
   if((await state()).bag.fuel<2)await act('gather',3);
   const before=await state();
   const targets=skip?[]:[[1.29,'high'],[2.36,'park'],[10.76,'check'],[22.9,'tunnel'],[29.99,'coast'],[32.49,'out'],[32.90,'apex'],[33.33,'back'],[34.1,'rest'],[43.9,'stop']];
   await p.evaluate(([n,t])=>wind.begin(n,t),[name,targets]);await act('go',to);
   await p.waitForSelector('#runPanel:visible');assert((await p.innerText('#runView')).includes('驾驶座'));
   if(await p.locator('#runStill').getAttribute('aria-pressed')!=='true')await key('v');
   if(await p.locator('#runAudio').getAttribute('aria-label')!=='静音')await key('m');
   if(skip){
    await p.waitForFunction(()=>wind.frames.at(-1)?.elapsed>=.73);
    if(skip==='button')await click('#runSkip');else await key('Escape')
   }
   await p.waitForSelector('#hud:not([hidden])',{state:'attached',timeout:88000});
   await p.waitForFunction(()=>!wind.active);await wait(1490);await shot(name+'-arrival');
   const q=await state(),data=await p.evaluate(()=>({frames:wind.frames,sounds:wind.sounds.filter(a=>a.trip===wind.trip),shots:wind.shots,parked:wind.parked}));
   fs.writeFileSync(out(name+'.json'),JSON.stringify(data.frames));
   const shots={};for(const [id,o] of Object.entries(data.shots)){shots[id]=o.frame;fs.writeFileSync(out(name+'-'+id+'.jpg'),Buffer.from(o.img.split(',')[1],'base64'))}
   const travel=data.frames.filter(a=>a.travel),park=data.frames.at(-1);
   const trip={name,skip,frames:travel.length,shots,sounds:data.sounds,parked:data.parked,late:data.sounds.filter(a=>a.at>data.parked||a.stop>data.parked+.035).length,park,site:q.site,legs:q.legs,spent:before.bag.fuel-q.bag.fuel};
   const errors=[],wrongDirection=[];
   for(const [i,a] of travel.entries()){
    const prev=travel[i-1];if(!prev)continue;
    if((a.km-prev.km)*(to?1:-1)<-.0001)wrongDirection.push(i);
    const expected=Math.min(127,Math.floor((Math.max(prev.angle,a.angle)+.036)*128/1.89-.5));
    errors.push(Math.abs(expected-a.wet))
   }
   trip.mask={missedByTwoOrMore:errors.filter(e=>e>=2).length,peakError:Math.max(...errors)};
   trip.road={start:travel[0].km,end:travel.at(-1).km,wrongDirection:wrongDirection.length,maxSpeed:Math.max(...travel.map(x=>x.speed))};
   report.trips.push(trip);save();
   console.log(name,trip.frames,'late',trip.late,'park',JSON.stringify(park));
   assert.equal(q.site,to);assert.equal(q.legs,before.legs+1);assert.equal(q.travel,false);assert.equal(trip.spent,before.gear.includes('engine')?1:2);
   assert(!wrongDirection.length&&data.sounds.some(s=>s.peak>0)&&travel.length>3);
   assert(!park.travel&&!park.roadDrawn&&park.angle===0&&park.cleared===0);
   if(!skip){
    assert.equal(trip.road.start,to?0:422);assert.equal(trip.road.end,to?422:0);
    assert.equal(travel.at(-1).speed,0);assert(Math.abs(trip.road.maxSpeed-422/35)<.0001);
    assert.equal(Object.keys(shots).length,10);assert(shots.apex.angle>1.78);
    assert(shots.stop.angle===0&&shots.tunnel.tunnel===1&&shots.tunnel.angle===0);
   }
   if(!baseline){
    assert(!trip.late&&trip.sounds.every(s=>s.ended<=trip.parked+.05&&s.stop<=trip.parked+.05));
    assert.equal(trip.mask.missedByTwoOrMore,0);
    assert(travel.every(f=>f.depth===-5.618&&f.angle>=0&&f.angle<=1.89&&(!f.tunnel||!f.angle)));
   }
  }
  await trip(1,false,'full');await trip(0,'escape','return');await trip(1,'button','button');
  if(process.argv.includes('both'))await trip(0,false,'reverse');
  assert.deepEqual(report.errors,[]);assert.deepEqual(report.requests,[]);report.passed=true;
 }finally{save();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
