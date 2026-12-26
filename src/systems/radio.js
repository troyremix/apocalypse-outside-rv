// Manual signal matching on the three in-world repeaters.
const receiver=(()=>{
 let dial=[24,53,15],relaySite=-1;
 const bands=[[66,36,72],[40,70,45],[77,60,28]];
 const lines=[
  '“……山脊站……亮着的那扇窗。能听到请回话。”',
  '“七号车……这里是北港。我们给你留了一个泊位。”',
  '“机房一切正常。你听，风里还有松针的声音。”'
 ];
 function strength(){let a=bands[S.site];return Math.round(100-((Math.abs(a[0]-dial[0])+Math.abs(a[1]-dial[1])+Math.abs(a[2]-dial[2]))*.5))}
 function wave(){
  let plate=$('scope');if(!plate)return;
  const ref=bands[S.site],ctx=plate.getContext('2d'),w=plate.width,h=plate.height;
  ctx.fillStyle='#0f1918';ctx.fillRect(0,0,w,h);
  ctx.strokeStyle='#c4d4bd18';ctx.lineWidth=1;
  for(let x=0;x<w;x+=25)ctx.strokeRect(x,0,0,h);for(let y=0;y<h;y+=25)ctx.strokeRect(0,y,w,0);
  function drawCurve(a,c,line){
   ctx.save();ctx.beginPath();ctx.lineWidth=line;ctx.strokeStyle=c;ctx.shadowColor=c;ctx.shadowBlur=6;
   for(let x=0;x<=w;x+=2){
    let t=x/w,sig=(t*(1.4+a[0]*.075)+a[2]*.01)*tau;
    let y=h*.5+h*.37*(.18+a[1]*.0083)*(.85*Math.sin(sig)+.15*Math.sin(sig*2.0));
    if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.stroke();ctx.restore()
  }
  drawCurve(ref,'#d9b273',6);drawCurve(dial,'#b1ece1',3);
  const score=Math.max(0,strength()),ok=score>=96;
  $('powerBars').textContent='信号吻合 '+score+'%';
  $('rxCaption').textContent=ok?lines[S.site]:score>=83?'人声越来越清晰，继续微调。':'沙沙声中夹着微弱的呼叫。';
  for(let i=0;i<3;i++)$('showDial'+i).textContent=String(dial[i]).padStart(2,'0');
  $('tuner').querySelector('[data-do=link]').disabled=!ok
 }
 function view(){
  if(relaySite!==S.site){dial=[24,53,15];relaySite=S.site}
  let a=pane('07　/　长波中继器',regions[S.site][5]+' · 寻找呼号','调节三只滑杆，让浅绿色波形接近金色波形。信号吻合 96% 后可以接通。','', 'sound');
  a+='<div class="sheet" id="tuner"><div class="between"><small>金色 / 远端信号　　 绿色 / 车载中继</small><b id="powerBars"></b></div><canvas id="scope" width="1200" height="236" style="width:100%;display:block;margin:12px auto;border-radius:6px"></canvas>';
  ['频率','幅度','相位'].forEach((name,i)=>{
   a+='<label style="display:flex;align-items:center;gap:18px;margin:10px 0;touch-action:none">'+name+'<input aria-label="'+name+'" type="range" data-dial="'+i+'" value="'+dial[i]+'" min="0" max="99" style="flex:1;accent-color:#a5c8b3;min-width:30px;touch-action:none"><b id="showDial'+i+'"></b></label>'
  });
  return a+'<p id="rxCaption"></p><div class="flex">'+btn('辅助校准','assist')+btn('接通电台 · 3 元件 2 金属 8 电量','link','','main',true)+navTo('返回路线','map')+'</div></div>'
 }
 book.addEventListener('input',event=>{
  const n=event.target.dataset.dial;if(n===undefined)return;
  dial[+n]=+event.target.value;wave()
 });
 book.addEventListener('change',event=>{if(event.target.dataset.dial!==undefined)strength()>=96?cue('signal'):note([220+strength()*2],.019)});
 function assist(){
  const a=bands[S.site];let i=a.findIndex((q,j)=>q!==dial[j]);if(i>=0){dial[i]=a[i];book.querySelector('[data-dial="'+i+'"]').value=dial[i];wave();strength()>=96?cue('signal'):note([262,330,392].slice(0,i+1),.027)}
 }
 return {view,wave,assist}
})();

// The set sits below the window. Closing the dial never consumes a turn.
const coachRadio=(()=>{
 const panel=$('coachSet'),band=$('coachBand'),answer=$('coachAnswer'),audio=$('coachAudio');
 let owner=null,lastTick=-Infinity,lockedOn=false;
 function read(sound=false){
  const [target,words,reply]=coachBands[S.site],freq=+band.value,delta=target-freq;
  const hit=busLocked(S.site,freq),heard=!!owner.answered;
  const mhz=(freq/10).toFixed(1)+' MHz';
  band.setAttribute('aria-valuetext',mhz);
  $('coachFreq').textContent=mhz;
  $('coachWords').textContent=heard?reply:hit?'“'+words+'”':Math.abs(delta)<17?
   '“七号车……七号……” 再往'+(delta>0?'右':'左')+'一点。':'沙沙声里有一段旋律。把指针拨到亮处。';
  audio.textContent=muted?'开声音':'静音';
  panel.classList.toggle('tuned',hit);
  band.disabled=heard;answer.disabled=!hit;
  answer.textContent=heard?'重听回话':'向司机回话';
  $('coachSeek').hidden=heard;
  const now=performance.now();
  if(sound&&hit&&!lockedOn)cue('busTune');
  else if(sound&&!hit&&now-lastTick>83){lastTick=now;tap(750+Math.min(90,Math.abs(delta))*14,.072,.091)}
  lockedOn=hit
 }
 function open(){
  if(S.event?.kind!=='virus'||inMotion||S.travel||flight.active)return;
  if(terminal)closeModal();
  if(player!=='desk')return teleport('desk',open);
  const target=coachBands[S.site][0];
  if(owner!==S.event){
   owner=S.event;band.value=959;
   panel.style.setProperty('--station',(target-880)/2+'%')
  }
  if(owner.answered||has('virus'))band.value=target;
  lockedOn=false;read(!owner.answered);modal('coachSet');
  (owner.answered?answer:band).focus({preventScroll:true})
 }
 band.oninput=()=>read(true);
 $('coachSeek').onclick=()=>{band.value=coachBands[S.site][0];read(true);answer.focus({preventScroll:true})};
 audio.onclick=async()=>{await soundToggle();if(panel.open){lockedOn=false;read(!muted&&!owner.answered)}};
 panel.addEventListener('keydown',e=>{if(e.code==='KeyM'&&!e.repeat)audio.click()});
 answer.onclick=()=>{
  if(S.event!==owner)return closeModal();
  if(owner.answered){closeModal();cue('busReply');msg(coachBands[S.site][2],5900);return}
  if(busLocked(S.site,+band.value))roadAction('replyBus',+band.value)
 };
 function listen(){
  if(S.event?.kind!=='virus'||inMotion||S.travel||flight.active)return;
  if(!S.detour||S.blinds||windowBlinds()||S.event!==fogCoachEvent)return open();
  if(terminal)closeModal();
  const eye=V(-.028,1.431,-.972);
  const d=V(0,2.31,1.416).applyMatrix4(fogCoachLocal.clone().invert()).sub(eye);
  teleport('desk',open,[...eye.toArray(),Math.atan2(-d.x,-d.z),Math.atan2(d.y,Math.hypot(d.x,d.z)),47])
 }
 function retry(){
  if(!panel.open||S.event?.kind!=='virus')return;
  owner=S.event;read();
  $('coachWords').textContent='回话未能保存。频率已经调好，清出存档空间后可以重试。'
 }
 return {open,listen,retry}
})();
