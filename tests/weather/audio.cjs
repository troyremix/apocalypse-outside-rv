// node tests/weather/audio.cjs path/to/offline-build.html
// Requires Playwright and local Chrome. No real profile or system sound is used.
const {enterGame}=require('../helpers/enter-game.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const file=process.argv[2]||'../窗外是末日·雪幕.html';
const uri=pathToFileURL(path.resolve(file)).href;
const saveKey=require('node:fs').readFileSync(path.join(__dirname,'../../src/systems/survival.js'),'utf8').match(/const saveKey='([^']+)'/)[1];
function monitor({saveKey,fixture}){
 // A separate test save puts the visible sky at midnight while the trip clock is noon.
 localStorage.setItem(saveKey,JSON.stringify({...fixture,hour:12,sunRun:true,sunMin:0,wet:false,quiet:true,event:null}));
 const trace=window.probe={stage:'start',sky:0,hz:0,hits:[],flashes:[],marks:[],voices:[],core:[]};
 let ctx,prior=0;
 const con=AudioNode.prototype.connect,tone=new WeakMap(),voiceByFrequency=new WeakMap();
 const stamp=()=>ctx?ctx.currentTime:0;
 // Passively inspect the first impact partial, the near wash and thunder paths.
 AudioNode.prototype.connect=function(out,...args){
  const dest=con.call(this,out,...args);
  ctx=this.context;
  if(this instanceof BiquadFilterNode&&out instanceof GainNode&&this.type==='bandpass'){
   tone.set(out,[this.frequency.value,Math.round(this.Q.value*100),this.frequency])
  }
  if(out instanceof StereoPannerNode&&tone.has(this)){
   const [hz,q,frequency]=tone.get(this),pan=out.pan.value,t=stamp(),stage=trace.stage;
   const kind=hz===272&&q===237?'reply':hz===74&&q===481?'fan':hz===934&&q===291?'ice':
    hz===241&&q===163?'vent':hz===181&&q===164?'gate':hz===857&&q===124?'grit':
    hz===374&&q===680?'pull':hz===343&&q===173?'break':hz===102&&q===118?'taut':hz===561&&q===274?'plate':
    hz===189&&q===77?'knock':hz===131&&q===75?'splash':hz===117&&q===72?'swell':
    (hz===368||hz===227)&&q===82?'thunder':q===88&&hz>=91&&hz<=193?'echo':'';
   if(kind){
    const a={kind,stage,t,pan,hz};trace.voices.push(a);
    if(kind==='thunder'||kind==='echo')voiceByFrequency.set(frequency,a);
    if(kind==='knock'||kind==='splash'){
     trace.hits.push(a);
     const splitter=ctx.createChannelSplitter(2);
     con.call(out,splitter);
     const channels=[0,1].map(i=>{
      const m=ctx.createAnalyser();m.fftSize=8192;con.call(splitter,m,i);return m
     });
     setTimeout(()=>{
      const buf=new Float32Array(8192),energy=channels.map(m=>{
       m.getFloatTimeDomainData(buf);return buf.reduce((s,v)=>s+v*v,0)
      });
      a.dbRL=+(10*Math.log10(energy[1]/energy[0])).toFixed(2);
      out.disconnect(splitter);splitter.disconnect()
     },135)
    }
   }
  }
  return dest
 };
 // Read the scheduled sound onset, not the slightly earlier node creation time.
 const event=AudioParam.prototype.setValueAtTime,target=AudioParam.prototype.setTargetAtTime;
 AudioParam.prototype.setValueAtTime=function(v,t){
  const a=voiceByFrequency.get(this);if(a)a.t=t;
  return event.call(this,v,t)
 };
 AudioParam.prototype.setTargetAtTime=function(v,...a){
  if(v===2270||v===2900)trace.hz=v;
  return target.call(this,v,...a)
 };
 const gl=WebGL2RenderingContext.prototype,keys=new WeakMap();
 for(const method of ['getUniformLocation','uniform1f','uniform4f','bufferData']){
  const original=gl[method];
  gl[method]=function(...args){
   const result=original.apply(this,args),[u,v]=args;
   if(method==='getUniformLocation'&&result)keys.set(result,v);
   if(method==='bufferData'&&trace.stage==='storm'&&v instanceof Float32Array&&v.length>1000&&Math.abs(v[1]-22)<1.1&&Math.abs(v[2]+41)<.72){
    // Positions on the uploaded lightning mesh near y=5, including any branches.
    trace.core=[];
    for(let i=0;i<v.length;i+=3)if(Math.abs(v[i+1]-5)<.8)trace.core.push([v[i],v[i+2]])
   }
   const name=keys.get(u);
   if(name==='night')trace.sky=v;
   if(name==='tapWindow'&&args[4]>0&&trace.marks.at(-1)?.w!==args[4])trace.marks.push({x:v,z:args[3],w:args[4],t:stamp()});
   if(name==='arc'){
    const low=document.getElementById('lowFlash').checked,level=low?v/.105:v;
    if(level>.18&&prior<=.18){
     trace.flashes.push({t:stamp(),stage:trace.stage,low,peak:v,core:trace.core});
     trace.core=[]
    }
    if(level>.18){
     const f=trace.flashes.at(-1);f.peak=Math.max(f.peak,v)
    }
    prior=level
   }
   return result
  }
 }
}
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--disable-background-networking','--mute-audio']});
 const p=await b.newPage({viewport:{width:1366,height:768},offline:true}),errors=[];
 const wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k),click=s=>p.locator(s).first().click();
 const act=(a,x)=>click('#book button[data-do="'+a+'"][data-ref="'+x+'"]');
 const trace=()=>p.evaluate(()=>window.probe),stage=s=>p.evaluate(x=>probe.stage=x,s);
 const warn=async k=>{await key('x');await act('warn',k);await wait(1060)};
 const end=async()=>{await key('x');await act('respond','wait');await wait(440);if(await p.locator('#book[open]').count())await key('Escape');await wait(620)};
 const drag=async dx=>{await p.mouse.move(682,407);await p.mouse.down();await p.mouse.move(682+dx,407,{steps:9});await p.mouse.up();await wait(350)};
 const pc=async()=>{await key('p');await p.waitForSelector('#pc[open]');if(await p.locator('#startGame').isVisible())await click('#startGame');await wait(900);await key('Space');await p.waitForSelector('#pc.deskSky');await wait(1100)};
 p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.addInitScript(monitor,{saveKey,fixture:require('../fixtures/legacy-save.json')});
  await p.goto(uri,{timeout:68000});await enterGame(p);await p.waitForSelector('#load.done',{state:'attached',timeout:60000});await wait(1050);
  await key('m');await wait(1650);
  if(process.argv.includes('--refuge')){
   const capture=async(name,kind,count=1)=>{
    await p.waitForFunction(([s,k,n])=>probe.voices.filter(a=>a.stage===s&&a.kind===k).length>=n,[name,kind,count]);
    return (await trace()).voices.filter(a=>a.stage===name)
   };
   await stage('station');await warn('ice');await key('x');await act('heatCall','');
   const events=(await capture('station','vent')).filter(a=>['reply','fan','ice','vent'].includes(a.kind));
   assert.deepEqual(events.map(a=>a.kind),['reply','fan','ice','ice','vent']);
   assert(events[0].pan>events[1].pan&&events[4].pan<events[1].pan);
   await end();await stage('cordon');await warn('infection');
   await capture('cordon','gate');await wait(1090);await end();
   assert.equal((await trace()).voices.filter(a=>a.stage==='cordon'&&a.kind==='gate').length,1);
   await stage('wall');await warn('radiation');
   const sand=(await capture('wall','grit',5)).filter(a=>a.kind==='grit');
   assert(sand[0].pan>0&&sand[4].pan<0);
   assert(sand.every((a,i)=>!i||sand[i-1].pan>a.pan&&sand[i-1].t<a.t));
   console.log('station',events.map(a=>a.kind),'one gate, dust stereo',sand.map(a=>+a.pan.toFixed(3)));
   assert.deepEqual(errors,[]);console.log('PASS');return
  }
  const midnight=await trace();
  console.log('midnight',midnight.sky,midnight.hz);assert(midnight.sky>.9&&midnight.hz===2270);
  await key('q');await act('sunset','auto');await key('Escape');await wait(1950);
  const day=await trace();
  console.log('noon',day.sky,day.hz);assert(day.sky<.1&&day.hz===2900);
  await warn('horde');await pc();
  for(const [label,offset] of [['right',420],['left',-420]]){
   if(label==='left')await drag(-420);
   await drag(offset);await stage(label);
   await p.waitForFunction(l=>new Set(probe.hits.filter(a=>a.stage===l&&Number.isFinite(a.dbRL)).map(a=>a.pan)).size>=2,label,{timeout:32000});
   const {hits}=await trace(),parts=hits.filter(h=>h.stage===label&&Number.isFinite(h.dbRL));
   console.log('knocks',label,JSON.stringify(parts));
   const want=label==='right'?[-.80148,-.55204]:[.76730,.76959];
   for(const expected of want)assert(parts.some(h=>Math.abs(h.pan-expected)<.001));
   assert(parts.every(h=>Math.sign(h.dbRL)===Math.sign(h.pan)));
  }
  await key('Escape');await wait(520);await end();await stage('flood');await warn('flood');
  await p.waitForFunction(()=>probe.hits.filter(h=>h.kind==='splash'&&Number.isFinite(h.dbRL)).length>=2);
  const water=await trace(),froth=water.hits.filter(h=>h.kind==='splash');
  console.log('flood',JSON.stringify(froth));
  for(const hit of froth){
   const mark=water.marks.find(a=>Math.abs(a.t-hit.t)<.22);
   assert(mark,'visible pane impulse');
   const dx=mark.x+.124,dz=mark.z+.343;
   const expected=.89*(dx*Math.cos(.002)-dz*Math.sin(.002))/Math.hypot(dx,dz,.68);
   assert(Math.abs(expected-hit.pan)<.001)
  }
  await end();await click('#guide');await p.locator('#lowFlash').uncheck();await key('Escape');await stage('storm');await warn('storm');
  await p.waitForFunction(()=>['thunder','plate'].every(k=>probe.voices.some(a=>a.kind===k&&a.stage==='storm')));
  const pole=(await trace()).voices.filter(a=>a.stage==='storm'&&['pull','break','taut','plate'].includes(a.kind));
  assert.deepEqual(pole.map(a=>a.kind),['pull','break','taut','plate','plate','plate']);
  assert(pole[1].pan<0&&pole[2].pan>0,'The broken end is caught to the right of the stump');
  assert(pole[2].t-pole[1].t>.69&&pole[3].t-pole[2].t>.31);
  console.log('pole',JSON.stringify(pole));
  await click('#guide');await p.locator('#lowFlash').check();await key('Escape');await pc();await drag(420);await stage('soft');
  await p.waitForFunction(()=>probe.flashes.some(f=>f.stage==='soft')&&probe.voices.filter(a=>a.kind==='echo'&&a.t>probe.flashes.find(f=>f.stage==='soft').t).length>=4);
  const heard=await trace();
  const normal=heard.flashes.find(f=>!f.low),soft=heard.flashes.find(f=>f.stage==='soft');
  assert(soft.low);
  for(const flash of [normal,soft]){
   const voices=heard.voices.filter(a=>a.t>=flash.t-.1&&a.t<flash.t+5);
   const thunder=voices.filter(a=>a.kind==='thunder'),echo=voices.filter(a=>a.kind==='echo');
   assert.equal(thunder.length,1);assert.equal(echo.length,4);
   const main=thunder[0],lag=main.t-flash.t;
   const impliedDistance=155+415*(1-flash.peak/(flash.low?.105:1))/.18;
   console.log('lightning',JSON.stringify({low:flash.low,peak:flash.peak,lag,main,echoes:echo.map(a=>a.pan),stemSamples:flash.core.length}));
   assert(Math.abs(lag-impliedDistance/343)<.28,'brightness and propagation agree');
   assert(lag>.31&&lag<1.82);assert(echo.every(a=>a.t>main.t));
   if(flash.low)assert(flash.peak<=.1051&&main.pan<-.59);
   else{
    assert(flash.peak>.76);
    assert(flash.core.some(([x,z])=>{
     const dx=x+.124,dz=z+.343,look=Math.atan2(.53-.124,9.824-.343);
     return Math.abs(main.pan-.89*(dx*Math.cos(look)-dz*Math.sin(look))/Math.hypot(dx,dz,.68))<.04
    }),'thunder matches visible stem')
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS')
 }catch(e){
  const d=await trace().catch(()=>null);
  if(d)console.error('trace',JSON.stringify({...d,core:d.core.length,flashes:d.flashes.map(f=>({...f,core:f.core.length}))}).slice(-5000));
  console.error(errors,e);process.exitCode=1
 }finally{await b.close()}
})();
