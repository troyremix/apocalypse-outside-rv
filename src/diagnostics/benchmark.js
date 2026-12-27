// Count visible callbacks at the gate and completed draw calls after rendering.
// Register input before the desk's keyboard handler can consume an event.
const framePace=(()=>{
 const pc=$('pc'),period=1000/30;
 let next=0,wasOpen=false,liveUntil=0,rafCallbacks=0,skipped=0,draws=0;
 // A clean view is only idle between actions. Looking around with the
 // button held and taking a bite should play at the normal cabin rate.
 function wakeDesk(e){
  if(pc.open||hiddenUI()&&(e?.type!=='pointermove'||e.buttons)||e?.code==='KeyJ')liveUntil=awakeTime+5
 }
 for(const kind of ['keydown','pointerdown','pointermove','pointerup','focusin','click']){
  addEventListener(kind,wakeDesk,{capture:true,passive:true})
 }
 function reset(){next=0;wasOpen=false}
 function ready(ms,delta,uncapped){
  rafCallbacks++;
  if(pc.open&&!wasOpen)wakeDesk();
  wasOpen=pc.open;
  if(uncapped){next=0;return true}
  if(homeAlbum.open||((hiddenUI()||wasOpen)&&awakeTime>=liveUntil&&!living.busy&&!snowDistrict.performing()&&!strandedLiner.moving())||(typeof book!=='undefined'&&book?.open)){
   const span=(typeof book!=='undefined'&&book?.open)?50:period;
   // Keep the phase of the 30 Hz clock across refresh rates, discard stale deadlines.
   if(next&&ms+.4<next){skipped++;return false}
   next=(!next||ms-next>span*.75?ms:next)+span;
   return true
  }
  next=0;
  // Allow native 60–120 Hz with room for timestamp jitter. Faster screens
  // use whole refresh intervals to avoid alternating short and long frames.
  if(delta<7.65){skipped++;return false}
  return true
 }
 return {ready,reset,drew(){draws++},sample(){return {rafCallbacks,skipped,draws}}}
})();

// Three reproducible camera paths, independent of the user's save.
// Time is sampled at the end of the actual draw, not from a separate animation callback.
const benchmark=(()=>{
 const dialog=$('probePanel'),band=$('profileBand'),status=$('probeState');
 const scenes=[0,3,1],titles=['超级风暴','过境尸群','洪峰过境'];
 let active=false,report=null,index=0,start=0,last=0,frames=[],lastPct=0,quality=false,baseline;
 const round=n=>Math.round(n*10)/10;
 function page(note=''){
  const act=(id,text)=>'<button class="btn" data-bench="'+id+'">'+text+'</button>';
  let html='<div class="blockTitle"><h2>本机性能</h2>'+act('return','关闭')+'</div>';
  if(note)html+='<p>'+note+'</p>';
  if(report){
   html+='<p>'+report.quality+'　/　渲染 '+report.pixels.join(' × ')+'　/　视口 '+report.viewport.join(' × ')+'</p>';
   html+='<div class="testGrid"><b>场景</b><b>平均帧率</b><b>最慢 1%</b><b>JS 堆</b>';
   for(let r of report.results)html+='<span>'+r.scene+'</span><strong>'+r.mean+'</strong><span>'+r.slowest+'</span><span>'+(r.heapMiB?r.heapMiB+' M':'—')+'</span>';
   const total=key=>report.results.reduce((sum,r)=>sum+r[key],0);
   html+='</div><p>采样期间浏览器回调 '+total('rafCallbacks')+' 次，绘制 '+total('draws')+' 帧，游戏主动跳过 '+total('skipped')+' 次。</p><p>帧率按提交绘制的间隔计算，受浏览器和屏幕刷新率影响。最慢 1% 取耗时最长的 1% 帧的平均耗时再换算。JS 堆是浏览器提供的近似值，不含显存。</p>'
  }else{
   html+='<p>在满配基础车里自动播放超级风暴、过境尸群和洪峰过境。各预热 3 秒，采样 9 秒，合计约 36 秒。测试期间关闭游戏限帧，不计入旅程。</p>'
  }
  html+='<p>当前设置　'+(high?'精细':'流畅')+'　'+canvas.width+' × '+canvas.height+'。请保持窗口可见，避免切换页面或调整尺寸。结果仅在本机显示。</p><div class="actions">'+act('begin',report?'重新测量':'开始测量')+(report?act('export','导出 JSON'):'')+act('settings','返回设置')+'</div>';
  dialog.innerHTML=html;if(!dialog.open)modal('probePanel')
 }
 function open(){if(terminal)closeModal();page()}
 function begin(){
  if(S.travel||flight.active||tour.active||inMotion||fieldTrial){page('请先结束试玩，回到驻车状态。');return}
  closeModal();report=null;active=true;index=0;start=0;last=0;frames=[];lastPct=-2;quality=high;
  report={edition:coachEdition,quality:high?'精细':'流畅',pacing:'native-rAF',viewport:[innerWidth,innerHeight],pixels:[canvas.width,canvas.height],warmupSeconds:3,measureSeconds:9,results:[]};
  band.hidden=false;body.classList.add('profiling');status.textContent='正在准备场景';
  tour.prepare()
 }
 function stop(complete=false){
  if(!active)return;
  active=false;band.hidden=true;body.classList.remove('profiling');tour.exit();
  if(!complete)report=null;
  page(complete?'测试完成，已回到原来的房车。':'测量已停止。保持页面可见、画质和窗口尺寸不变，再重新开始。')
 }
 function frame(now){
  if(!active)return;
  if(document.hidden||high!==quality||canvas.width!==report.pixels[0]||canvas.height!==report.pixels[1]||innerWidth!==report.viewport[0]||innerHeight!==report.viewport[1]){stop();return}
  if(!start)start=now;
  const elapsed=now-start;
  let pct=elapsed<3000?-1:Math.floor((elapsed-3000)/90);
  if(pct!==lastPct){status.textContent=(index+1)+' / 3　'+titles[index]+'　'+(pct<0?'准备中':Math.min(100,pct)+'%');lastPct=pct}
  if(pct<0)return;
  if(!last)baseline=framePace.sample();
  if(last&&now>last)frames.push(now-last);
  last=now;
  if(elapsed<12000||!frames.length)return;
  frames.sort((a,b)=>b-a);
  const slow=frames.slice(0,Math.ceil(frames.length*.01));
  const sum=x=>x.reduce((a,b)=>a+b,0),rate=x=>round(1000*x.length/sum(x));
  const end=framePace.sample(),seconds=sum(frames)/1000;
  const rafCallbacks=end.rafCallbacks-baseline.rafCallbacks,skipped=end.skipped-baseline.skipped,draws=end.draws-baseline.draws;
  report.results.push({scene:titles[index],frames:frames.length,seconds:round(seconds),mean:rate(frames),slowest:rate(slow),
   rafCallbacks,skipped,draws,rafHz:round(rafCallbacks/seconds),heapMiB:Math.round((performance.memory?.usedJSHeapSize||0)/1048576)||null});
  if(++index===3){stop(true);return}
  frames=[];start=0;last=0;lastPct=-2;tour.jump(scenes[index])
 }
 $('profileGo').onclick=open;$('probeStop').onclick=()=>stop();
 document.addEventListener('visibilitychange',()=>{if(active&&document.hidden)stop()});
 dialog.addEventListener('click',e=>{
  switch(e.target.closest('button')?.dataset.bench){
   case 'begin':begin();break;
   case 'settings':closeModal();modal('help');break;
   case 'return':closeModal();break;
   case 'export':if(report){
    const a=document.createElement('a');a.download='07号房车-'+report.quality+'-'+Date.now()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),12000)
   }break
  }
 });
 return {get active(){return active},frame,stop}
})();
