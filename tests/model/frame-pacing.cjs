// Run with node tests/model/frame-pacing.cjs. These are virtual display ticks, not GPU timings.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../..',name),'utf8');
const noop=()=>{},lerp=(a,b,t)=>a+(b-a)*t;
const move=read('src/core/game-loop.js');
const loop=move.slice(move.indexOf(' let mark=0,count=0'),move.indexOf(" canvas.addEventListener('webglcontextlost'"));
assert(loop.includes('function loop(ms)'));

// Execute the production frame loop and benchmark UI with fake DOM, graphics and clock.
function simulate(){
 let time=0,pending=null,exported=null,actual=0;
 const nodes={},listeners={},jumps=[];
 const addEventListener=(name,cb)=>(listeners[name]??=[]).push(cb);
 const emit=(name,props={})=>(listeners[name]||[]).forEach(cb=>cb({type:name,...props}));
 const $=id=>nodes[id]??={classList:{add:noop,remove:noop},addEventListener(k,f){this[k]=f}};
 const context={
  snowDistrict:{performing:()=>false},strandedLiner:{moving:()=>false},$,addEventListener,performance:{now:()=>time},requestAnimationFrame:fn=>{assert.equal(pending,null);pending=fn},
  document:{hidden:false,addEventListener,createElement:()=>({click:noop})},location:{},body:$('body'),
  canvas:{width:1920,height:1080,focus:noop},innerWidth:1920,innerHeight:1080,
  URL:{createObjectURL:()=>'test',revokeObjectURL:noop},setTimeout:noop,
  Blob:class{constructor([json]){exported=JSON.parse(json)}},
  modal:id=>{$(id).open=true},closeModal:()=>{$('probePanel').open=false},
  hiddenUI:()=>context.quiet,quiet:false,high:true,coachEdition:'test',S:{},living:{busy:false},
  terminal:false,inMotion:false,paneTrial:null,fieldTrial:false,flight:{active:false},
  pauseActive:false,sceneTrial:false,titlePrefs:{sound:false},storedTrip:null,protectedRoad:null,msg:noop,
  tour:{prepare(){context.quiet=true},exit(){context.quiet=false},jump:i=>jumps.push(i)},
  awakeTime:0,tm:{},wet:0,windowRain:()=>true,level:1,lit:true,bedView:()=>null,tea:1,open:0,fridge:false,door:{rotation:{}},pi:Math.PI,
  prepareCabinViews:()=>assert.equal(actual,0),frameMove:noop,windowDesk:{frame:noop},lights:noop,animators:[],prompts:noop,draw:()=>actual++,
  snapshotWanted:false,phoneShot:null,homeAlbum:{open:false,pending:false},lerp
 };
 vm.runInNewContext(read('src/diagnostics/benchmark.js')+'\n'+loop+'\nrequestAnimationFrame(loop);this.stats=framePace.sample;this.probe=benchmark;',context);
 function at(ms){
  time=ms;
  const callback=pending;pending=null;
  callback(time)
 }
 function advance(hz,seconds,jitter=0){
  const start=time;
  for(let i=1;i<=Math.round(hz*seconds);i++)at(start+i*1000/hz+(i%2)*jitter)
 }
 function press(bench){$('probePanel').click({target:{closest:()=>({dataset:{bench}})}})}
 return {advance,emit,press,context,jumps,pc:$('pc'),sample:context.stats,draws:()=>actual,report:()=>exported}
}

const rates=[];
for(const [hz,expected] of [[60,60],[75,75],[90,90],[100,100],[120,120],[144,72],[165,82.5],[174,87],[240,120]]){
 const sim=simulate();
 sim.advance(hz,1);
 const base=sim.draws();
 sim.advance(hz,4,.2);
 const interactive=(sim.draws()-base)/4;
 assert.equal(interactive,expected,'active '+hz);
 sim.context.quiet=true;
 const start=sim.draws();
 sim.advance(hz,6);
 const quiet=(sim.draws()-start)/6;
 assert(Math.abs(quiet-30)<=1/6,'quiet '+hz);
 const {draws,skipped,rafCallbacks}=sim.sample();
 assert.equal(rafCallbacks,hz*11);
 assert.equal(draws,sim.draws());
 assert.equal(draws+skipped,rafCallbacks);
 rates.push({hz,interactive,quiet})
}
console.table(rates);
{
 const sim=simulate();
 sim.context.quiet=true;sim.advance(120,1);
 for(const [input,props] of [['keydown',{code:'KeyJ'}],['pointermove',{buttons:1}]]){
  const before=sim.draws();sim.emit(input,props);sim.advance(120,2);
  assert.equal(sim.draws()-before,240,'clean view action '+input);
  sim.advance(120,4);
  const idle=sim.draws();sim.emit('pointermove',{buttons:0});sim.advance(120,2);
  assert.equal(sim.draws()-idle,60,'clean view returns to idle')
 }
}
{
 const s=simulate();s.advance(120,1);
 const start=s.draws();
 s.context.homeAlbum.open=true;s.advance(120,5);
 assert(Math.abs(s.draws()-start-150)<=1,'album in the foreground');
 s.context.homeAlbum.open=false;s.advance(120,1);
 const next=s.draws();s.advance(120,1);
 assert.equal(s.draws()-next,120,'return from album')
}

{
 const sim=simulate(),ctx=sim.context;
 sim.pc.open=true;
 sim.advance(120,6);
 const start=sim.draws();
 sim.advance(120,2);
 assert.equal(sim.draws()-start,60);
 ctx.living.busy=true;
 sim.advance(120,1);
 assert.equal(sim.draws()-start,180);
 ctx.living.busy=false;
 for(const input of ['keydown','pointerdown','pointermove']){
  const before=sim.draws();
  sim.emit(input);sim.advance(120,1);
  assert.equal(sim.draws()-before,120,input);
  sim.advance(120,5)
 }
 ctx.document.hidden=true;sim.emit('visibilitychange');
 const asleep=sim.draws(),clock=ctx.awakeTime;
 sim.advance(30,3);
 assert.equal(sim.draws(),asleep);assert.equal(ctx.awakeTime,clock);
 ctx.document.hidden=false;sim.emit('visibilitychange');sim.advance(120,1);
 assert.equal(sim.draws()-asleep,120);
 assert(Math.abs(ctx.awakeTime-clock-1)<1e-8)
}

{
 const sim=simulate();
 sim.advance(174,1);sim.press('begin');sim.advance(174,37);
 assert(!sim.context.probe.active);
 sim.press('export');
 const report=sim.report();
 assert.equal(report.pacing,'native-rAF');
 assert.equal(report.results.length,3);assert.deepEqual(sim.jumps,[3,1]);
 for(const r of report.results){
  assert.equal(r.skipped,0);
  assert.equal(r.draws,r.frames);assert.equal(r.rafCallbacks,r.draws);
  assert.equal(r.mean,174);assert.equal(r.rafHz,174);assert.equal(r.slowest,174);
  assert.equal(r.seconds,9);assert(Math.abs(r.rafCallbacks-9*174)<=1)
 }
 sim.press('begin');sim.advance(174,5);
 sim.context.document.hidden=true;sim.emit('visibilitychange');
 assert(!sim.context.probe.active);
 sim.press('export');assert.equal(sim.report(),report,'discard interrupted measurements')
}

const light=read('src/core/lighting.js');
// Isolate the day/night interpolation from weather uniforms and the renderer.
const fade=light.match(/function lights\([^)]*\)\{\s*nightFade\s*\+=[^;]+;/)?.[0];
assert(fade,'night fade calculation in lights()');
for(const hz of [30,60,75,120,174,240]){
 const night={dayLook:()=>1,nightFade:0};
 vm.runInNewContext(fade+'}',night);
 const pc={open:false};
 const env={T:require('three'),stormShutters:{coverage:0},bedView:()=>null,benchmark:{active:false},animators:[],
  terminal:true,$:id=>{assert.equal(id,'pc');return pc},S:{defog:true,wet:false,hour:18},
  tour:{active:false},flight:{active:false},journey:{active:true,sweep:1.6},coveView:{active:false},
  here:()=>({}),book:{open:false},ui:noop,lerp,wet:0,rain:false,tau:2*Math.PI};
 vm.runInNewContext(read('src/weather/weather-clock.js')+'\nthis.track=bladeTrack;this.heater=heaterStrip',env);
 const tick=env.animators[0];
 tick(0,1/hz);
 assert.equal(env.track[63],255);assert.equal(env.heater.value,0,'menu freezes heater');
 pc.open=true;
 for(let i=1;i<=hz;i++){tick(i/hz,1/hz);night.lights(1/hz)}
 assert.equal(env.track[63],78,'fade after 1s at '+hz);
 assert(Math.abs(night.nightFade-(1-.945**60))<1e-8);
 assert(Math.abs(env.heater.value-(1-Math.exp(-.37)))<1e-8);
 env.journey.active=false;env.S.defog=false;tick(2,1/hz);
 assert(!env.track.some(Boolean));assert(env.heater.value<1-Math.exp(-.37));
 env.journey.active=true;env.journey.sweep=.01;tick(3,1/hz);
 assert.equal(env.track[63],0,'no ghost marks after restarting')
}
console.log('PASS – virtual cadence, PC idle, visibility, benchmark export, night light, heater and wipers');
