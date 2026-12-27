const titlePrefs=(()=>{
 const key='weather.rover07.atmos.v1',qualityKey=key+'.quality',reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let sound=false,quality=null,live=false,context,wind,notify=null;
 const prefs={levels:[86,80,62],lowFlash:reduce,steady:reduce,showFps:false};
 function sync(){
  try{
   const q=localStorage.getItem(qualityKey);
   if(['fast','high'].includes(q))quality=q==='high';
   const o=JSON.parse(localStorage.getItem(key));
   if(Array.isArray(o?.levels)&&o.levels.length===3&&o.levels.every(Number.isFinite)){
    prefs.levels=o.levels.map(v=>clamp(v,0,100));
    for(const k of ['lowFlash','steady','showFps'])prefs[k]=!!o[k]
   }
  }catch{}
 }
 sync();
 function store(k,v){
  try{localStorage.setItem(k,v)}catch{$('prefNote').textContent='浏览器无法保存设置，本次有效。'}
 }
 function setQuality(value){quality=value;store(qualityKey,value?'high':'fast')}
 // Gentle, filtered gusts. Create no audio nodes before the sound switch is used.
 function mix(){
  if(!live)return;
  $('homeSound').setAttribute('aria-pressed',String(sound));
  $('homeSound').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(sound?'M15 8q4 4 0 8M18 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'+(sound?'关闭风雪声':'开启风雪声');
  if(!sound||document.hidden){context?.suspend().catch(()=>{});return}
  try{
   if(!context){
    context=new (window.AudioContext||window.webkitAudioContext)();
    const c=context,buffer=c.createBuffer(1,c.sampleRate*7,c.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    wind=c.createGain();wind.gain.value=0;wind.connect(c.destination);
    for(const [hz,q,gain,period] of [[160,.67,.95,11],[490,1.05,.22,7],[1280,3,.038,17]]){
     const source=c.createBufferSource(),filter=c.createBiquadFilter(),amp=c.createGain(),lfo=c.createOscillator(),depth=c.createGain();
     source.buffer=buffer;source.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
     lfo.frequency.value=1/period;depth.gain.value=hz*.27;lfo.connect(depth).connect(filter.frequency);
     amp.gain.value=gain;source.connect(filter).connect(amp).connect(wind);source.start(0,period%6);lfo.start()
    }
   }
   context.resume().catch(()=>{});wind.gain.setTargetAtTime(prefs.levels[0]*.0035,context.currentTime,.26)
  }catch{sound=false;$('homeNotice').textContent='浏览器未能开启声音。';mix()}
 }
 function setSound(v){sound=v;mix()}
 const panel=$('settingsPanel'),pairs={prefLowFlash:'lowFlash',prefSteady:'steady',prefFps:'showFps'};
 function show(callback=null){
  sync();notify=callback;
  $('prefQuality').value=(quality??high)?'high':'fast';$('prefSound').checked=live?sound:!muted;
  for(const [id,k] of Object.entries(pairs))$(id).checked=prefs[k];
  prefs.levels.forEach((v,i)=>{const el=$('prefVol'+i);el.value=v;el.nextElementSibling.value=v+'%'});
  panel.showModal()
 }
 panel.addEventListener('keydown',e=>e.stopPropagation());
 $('settingsBack').onclick=()=>panel.close();
 panel.oninput=e=>{
  const el=e.target,id=el.id;
  if(id==='prefQuality')setQuality(el.value==='high');
  else if(id==='prefSound')setSound(el.checked);
  else{
   if(pairs[id])prefs[pairs[id]]=el.checked;
   else if(id.startsWith('prefVol')){prefs.levels[Number(id.at(-1))]=Number(el.value);el.nextElementSibling.value=el.value+'%'}
   store(key,JSON.stringify(prefs));mix()
  }
  notify?.(id,prefs,quality,el.checked)
 };
 $('homeSound').onclick=()=>setSound(!sound);
 $('homeSettings').onclick=()=>show();
 document.addEventListener('visibilitychange',mix);
 return {show,quality:setQuality,get high(){return quality},get sound(){return sound},
  begin(){live=true;mix()},end(){live=false;if(context){context.close().catch(()=>{});context=null}}}
})();
function snowOnTitle(){
 const sheet=$('homeSnow'),ctx=sheet.getContext('2d');
 if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches)return ()=>{};
 let frame,last=0,w=0,h=0;
 const flakes=Array.from({length:430},()=>[Math.random(),Math.random(),Math.random()**2]);
 function render(t){
  frame=requestAnimationFrame(render);
  if(document.hidden||t-last<32)return;
  if(w!==innerWidth||h!==innerHeight){
   w=innerWidth;h=innerHeight;sheet.width=Math.min(1920,w);sheet.height=Math.round(h*sheet.width/w);
   ctx.setTransform(sheet.width/w,0,0,sheet.height/h,0,0)
  }
  const dt=Math.min(65,t-last)/1000,gust=1+.18*Math.sin(t*.0008);last=t;
  ctx.clearRect(0,0,w,h);ctx.lineCap='round';ctx.strokeStyle='#eef7ff';
  for(const f of flakes){
   const z=f[2],speed=(.095+z*.47)*dt;
   f[0]=(f[0]-speed*gust*h/w+1)%1;f[1]=(f[1]+speed*.59)%1;
   const x=w*f[0],y=h*f[1],l=(1+z*8)*gust;
   if(x<w*.27||x<w*.52&&y<h*(.66-x/w*1.27))continue;
   ctx.globalAlpha=(.12+.22*z)*Math.min(1,(x/w-.27)*7);ctx.lineWidth=.55+z*1.05;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-l,y+l*.56);ctx.stroke()
  }
 }
 frame=requestAnimationFrame(render);return ()=>{cancelAnimationFrame(frame);sheet.width=sheet.height=1}
}
async function chooseAtTitle(){
 const home=$('homeScreen'),actions=$('homeActions'),start=$('homeContinue'),hint=$('homeNotice');
 $('bootTrips').onclick=()=>journeys.open(true);
 $('bootReturn').onclick=()=>{leavingTrip=true;if(location.hash)history.replaceState(null,'',location.href.split('#')[0]);location.reload()};
 $('homeScenes').onclick=()=>{history.replaceState(null,'','#scenes');location.reload()};
 if(location.hash==='#scenes'||location.hash.startsWith('#scenes/'))return vistaAlbum.boot();
 previewEntry=['#playtest','#performance','#snow'].includes(location.hash);
 if(previewEntry){$('previewWarning').hidden=false;$('previewWarning').onclick=$('bootReturn').onclick;return activateJourney(journeys.pick(true))}
 const pending=journeys.consume();
 if(pending&&activateJourney(pending.i,pending.raw))return;
 const unmarked=location.hash==='#choose-trip',choose=pending!==null||unmarked;
 if(unmarked)history.replaceState(null,'',location.href.split('#')[0]);
 let recent,stopped=false;
 const hud=$('hud');hud.inert=canvas.inert=true;
 function refresh(){
  if(stopped)return;
  let all=[];recent=null;hint.textContent='';
  try{
   all=journeys.list();
   if(choose)hint.textContent=unmarked?'未能记录最近旅程，请重新选择。':'旅程已变动，请在存档管理中重新选择。';
   else{
    const local=journeys.fallback(),selected=local??journeys.pick();
    recent=all.find(c=>c.i===selected&&c.valid);
    if(local!==null)hint.textContent=recent?'仅在本页记住了上次选择。':'请重新选择要继续的旅程。';
    else if(!recent&&all.length&&localStorage.getItem(saveKey+'.recent')===null)recent=all.find(c=>c.valid);
    if(!recent&&all.length)hint.textContent=all.some(c=>c.valid)?'请选择要继续的旅程。':'旧档已保护，可在存档管理中导出。'
   }
  }catch{hint.textContent='无法使用浏览器存储，请检查本机权限。'}
  start.hidden=!recent;
  $('homeDetail').textContent=recent?recent.name+'　·　'+recent.detail:'';
  highlight(recent?start:choose?$('homeSlots'):$('homeNew'))
 }
 const choices=Array.from(actions.querySelectorAll('button'));
 function highlight(btn){for(const b of choices)b.classList.toggle('chosen',b===btn)}
 for(const b of choices){b.onpointerenter=()=>highlight(b);b.onfocus=()=>highlight(b)}
 actions.onkeydown=e=>{
  const fresh=$('homeNew'),hard=$('homeHard'),inPair=e.target===fresh||e.target===hard;
  if(inPair&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();(e.key==='ArrowRight'?hard:fresh).focus();return
  }
  const options=choices.filter(b=>!b.hidden&&b!==hard),i=options.indexOf(inPair?fresh:e.target);
  if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();options[(i+(e.key==='ArrowUp'?-1:1)+options.length)%options.length].focus()}
 };
 $('homeNew').onclick=()=>journeys.start();
 $('homeHard').onclick=()=>journeys.start(true);$('homeSlots').onclick=()=>journeys.open();
 home.hidden=false;refresh();(recent?start:choose?$('homeSlots'):$('homeNew')).focus({preventScroll:true});
 const stopSnow=snowOnTitle();titlePrefs.begin();
 window.addEventListener('storage',refresh);$('journeys').addEventListener('close',refresh);
 return await new Promise(resolve=>{
  function go(c){
   if(stopped)return;
   if(!activateJourney(c.i,c.raw)){refresh();journeys.open();return}
   stopped=true;journeys.onSelect(null);stopSnow();titlePrefs.end();
   window.removeEventListener('storage',refresh);$('journeys').removeEventListener('close',refresh);
   $('journeys').close();home.hidden=true;hud.inert=canvas.inert=false;
   recent=null;resolve()
  }
  start.onclick=()=>{if(recent)go(recent)};
  journeys.onSelect(go)
 })
}
await chooseAtTitle();
if(!previewEntry&&protectedRoad===null){journeys.mark(activeTrip);if(roadRevision!==null)journeys.touch(activeTrip)}
if(titlePrefs.high!==null)high=titlePrefs.high;

// Paint the loading message before synchronous GPU setup.
if(sceneTrial||!previewEntry)await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
