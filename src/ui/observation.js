// Two observations through real glass. A close or reload never rolls back a completed step.
const coveView=(()=>{
 const panel=document.createElement('dialog');panel.id='coveStation';panel.setAttribute('aria-label','灯火归途 · 窗边操作台');
 panel.innerHTML='<div class="cvTop"><div><small id="cvTag"></small><b id="cvTitle"></b></div><div class="cvActions"><button id="cvSound"></button><button id="cvPause">暂停</button><button id="cvHide" title="隐藏界面 · H">观景</button><button id="cvExit">回车内</button></div></div>'+
 '<div id="cvMarks">'+[0,1,2].map(i=>'<button id="cvMark'+i+'" class="cvMark">'+(i+1)+'</button>').join('')+'<div id="cvAim"></div></div>'+
 '<div id="cvDeck" aria-live="polite"></div><div id="cvSub"></div><div id="cvReel"><span id="cvBar"></span></div>';
 document.body.appendChild(panel);
 const deck=$('cvDeck'),marks=$('cvMarks'),aim=$('cvAim'),sub=$('cvSub'),bar=$('cvBar'),pins=[0,1,2].map(i=>$('cvMark'+i));
 let c,port,driver,mode='off',paused=false,idx=0,matched=false,target=50,manual=0,value=11,busy=0,clip='',lastKnob=-1,shade=false;
 const number=v=>String(v).padStart(2,'0'),mask=()=>S.cove[c.task],done=i=>!!(mask()&1<<i);
 function audioLabel(){$('cvSound').textContent=muted?'开启声音':'静音';$('cvSound').title='M'}
 function status(next){
  mode=next;panel.dataset.mode=mode;
  marks.hidden=mode!=='tune';deck.hidden=mode==='film';$('cvPause').hidden=mode!=='film';$('cvReel').hidden=mode!=='film';sub.hidden=mode!=='film';
  $('cvExit').textContent=mode==='film'?'跳过':'回车内';
  $('cvHide').hidden=mode==='film'&&paused;
  paused=false;sub.textContent='';$('cvPause').textContent='暂停';panel.classList.remove('cvStill','cvClear','cvLocked');
  deck.innerHTML='';matched=false;manual=0;clip='';
 }
 function start(){
  c=coveHere();if(!c||!coveCan(c)||!S.cove[c.art]||inMotion)return;
  if(terminal)closeModal();clear();fridge=false;fridgeStep=null;
  shade=S.blinds;if(shade)S.blinds=false;
  port=S.site===1;driver=port?northPier:firGrid;
  $('cvTitle').textContent=c.title;$('cvTag').textContent=c.tag;audioLabel();
  document.body.classList.add('coving');modal('coveStation');
  if(coveDone(c))film(true);else advance()
 }
 function leave(){
  if(!panel.open)return;
  if(mode==='film')driver.skip();if(mode!=='shelf')coveSound('skip');paused=false;
  if(shade){S.blinds=true;shade=false;saveRoad()}
  mode='off';document.body.classList.remove('coving');closeModal();ui()
 }
 function shelf(){
  if(!(S.cove.home||S.cove.town)||S.travel||inMotion||flight.active)return;
  if(!panel.open){
   if(terminal)closeModal();clear();fridge=false;fridgeStep=null;shade=false;
   document.body.classList.add('coving');modal('coveStation')
  }
  status('shelf');audioLabel();
  $('cvTag').textContent=(storedTrip?'参观　·　':'')+'07　/　窗边木架';
  $('cvTitle').textContent='带回车里的灯火';
  deck.innerHTML='<div class="cvEnding"><div><small id="cvSoundNote">窗外的风到这里就停了。</small></div><div class="cvActions">'+
   (S.cove.home?'<button id="cvChime">轻敲船钟</button>':'')+(S.cove.town?'<button id="cvLamp"></button>':'')+'</div></div>';
  if($('cvChime'))$('cvChime').onclick=()=>{harborShelf.ring();$('cvSoundNote').textContent=muted?'按 M 打开声音，再轻敲船钟。':'钟声在木墙间慢慢散了。'};
  if($('cvLamp')){
   const refresh=()=>{$('cvLamp').textContent=S.cove.lantern?'熄灭雪屋':'点亮雪屋'};refresh();
   $('cvLamp').onclick=()=>{harborShelf.glow();refresh();$('cvSoundNote').textContent=S.cove.lantern?'今晚，也有人等你回家。':'雪屋的灯熄了。'}
  }
 }
 function advance(){
  if(mask()===7){summary(false);return}
  choose([0,1,2].find(i=>!done(i)),true)
 }
 function choose(i,init=false){
  if(!init&&(mode!=='tune'||done(i)))return;
  if(!init)coveSound('select',i);idx=i;
  status('tune');value=port?(i===2?24:77):[16,77,12][i];target=port?50:[72,25,61][i];
  aim.hidden=!port;const item=c.items[i];
  const choices=c.items.map(([name],j)=>'<button data-step="'+j+'" aria-pressed="'+(i===j)+'" '+(done(j)?'disabled':'')+'><span>'+(done(j)?'✓':number(j+1))+'</span> '+name+'</button>').join('');
  deck.innerHTML='<div class="cvBrief"><div id="cvSteps">'+choices+'</div><div id="cvHint">'+item[1]+'</div></div>'+
  '<div class="cvLine"><div class="cvKnob"><div class="cvScale"><span id="cvDial"></span><span id="cvRead"></span></div>'+
  '<canvas id="cvWaves" width="860" height="72" '+(port?'hidden':'')+'></canvas>'+
  '<div class="cvTrack"><i id="cvTarget"></i><input aria-label="'+(port?'调整吊钩':'调整波形')+'" id="cvRange" type="range" min="0" max="100" step="1" value="'+value+'"></div></div>'+
  '<button id="cvAssist">'+(port?'辅助瞄准':'自动校准')+'</button><button id="cvConfirm" class="cvGo" disabled>'+c.verb+item[0]+'</button></div>';
  for(let b of deck.querySelectorAll('[data-step]'))b.onclick=()=>choose(+b.dataset.step);
  for(let j=0;j<3;j++){const p=pins[j];p.setAttribute('aria-label',c.items[j][0]);p.classList.toggle('selected',j===i);p.hidden=true}
  $('cvRange').oninput=e=>adjust(+e.target.value);$('cvAssist').onclick=align;$('cvConfirm').onclick=submit;
  if(port&&cam.aspect<1)northPier.find(i);
  updateDial()
 }
 function updateDial(){
  $('cvDial').textContent=matched?(port?'已锁定吊钩':'波形已重合'):port?'拖动滑杆，对准金色刻度':'拖动滑杆，重合两条波纹';
  $('cvRead').textContent=matched?'✓　就绪':number(Math.round(value))+' / '+number(Math.round(target));
  $('cvConfirm').disabled=!matched;$('cvAssist').disabled=matched;panel.classList.toggle('cvLocked',matched);
  $('cvRange').value=value;$('cvTarget').style.left=target+'%';
  if(port)return;
  const w=$('cvWaves'),ctx=w.getContext('2d');ctx.clearRect(0,0,w.width,w.height);
  for(const [n,col] of [[target,'#ebc48d'],[value,matched?'#abd9c5':'#b2d2d5']]){
   ctx.beginPath();
   for(let x=0;x<=w.width;x+=2){
    let y=36+25*Math.sin(x*(2+idx)*tau/w.width+n*.062);
    if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y)
   }
   ctx.strokeStyle=col;ctx.lineWidth=matched?4:3;ctx.stroke()
  }
 }
 function adjust(next){
  if(mode!=='tune')return;manual=1;value=clamp(next,0,100);
  const was=matched;matched=Math.abs(value-target)<=3.3;
  if(matched)value=target;
  if(matched&&!was)coveSound('select',idx);
  else if(!matched&&awakeTime-lastKnob>.083){lastKnob=awakeTime;coveSound('click',idx)}
  updateDial()
 }
 function align(){if(mode==='tune')adjust(target)}
 function submit(){
  if(mode!=='tune'||!matched)return;
  try{
   const r=coveWork('catch',idx);
   if(port)driver.collect(idx);else driver.connect(idx);
   coveSound(r.sound,idx);status('busy');busy=0;
   deck.innerHTML='<div class="cvQuiet"><small>'+c.items[idx][0]+'　 + '+joinGoods(c.items[idx][3])+'</small><p>'+c.items[idx][2]+'</p></div>'
  }catch(err){if($('cvHint'))$('cvHint').textContent=err.message}
 }
 let payout=0;
 function summary(end){
  status(end?'done':'ready');
  const receipt=end&&payout?'　·　路票 '+S.bag.cash+'（+'+payout+'）':'';
  deck.innerHTML='<div class="cvEnding"><div><small>'+(end?c.final+receipt:'03　/　03　·　'+c.tag)+'</small><p>'+(end?c.reward:c.ready)+'</p></div><div class="cvActions">'+
    (end?'<button id="cvReplay">重温</button><button id="cvShelf" class="cvGo">去看木架</button><button id="cvReturn">回车内</button>':'<button id="cvLaunch" class="cvGo">'+c.action+'</button>')+'</div></div>';
  if(end){$('cvShelf').onclick=shelf;$('cvReplay').onclick=()=>film(true);$('cvReturn').onclick=leave}
  else $('cvLaunch').onclick=()=>film(false)
 }
 function film(replay){
  const before=S.bag.cash;
  if(!replay){
   if(mode!=='ready')return;
   try{coveWork('final')}catch(e){
    deck.querySelector('.cvEnding p').textContent=e.message;return
   }
  }
  payout=S.bag.cash-before;
  status('film');bar.style.transform='scaleX(0)';if(replay)driver.replay();else driver.arrive();coveSound(c.end)
 }
 function finish(){
  if(mode!=='film')return;
  driver.skip();coveSound('skip');summary(true)
 }
 function pause(){
  if(mode!=='film')return;
  paused=!paused;$('cvPause').textContent=paused?'继续':'暂停';panel.classList.toggle('cvStill',paused);panel.classList.remove('cvClear')
 }
 const captions=[
  [[.035,'阿川　　收到。九号灯船，准备回港。'],[.24,''],[.42,'阿川　　看见窗边那盏灯了，别关。'],[.61,''],[.79,'一声长笛穿过雨幕。'],[.97,'']],
  [[.04,'林工　　听，水轮转起来了。'],[.24,''],[.36,'林工　　现在，往山上看。'],[.54,''],[.74,'很久没有这么多扇窗同时亮着了。'],[.97,'']]
 ];
 function frame(t,dt){
  if(!panel.open)return;
  const slim=clamp((1.12-cam.aspect)/.72,0,1);
  if(mode==='shelf'){
   cam.position.set(2.063,1.494,-1.034);cam.rotation.set(-.163,-.42,0,'YXZ');
   cam.fov=42+slim*38;cam.updateProjectionMatrix();cam.updateMatrixWorld();return
  }
  const tuning=mode==='tune'||mode==='busy',pan=slim*(tuning&&!port?[.29,.06,-.31][idx]:0);
  const tilt=port?(tuning?-.292:-.193):.095;
  cam.position.set(.34,port?1.212:1.23,-1.55);cam.rotation.set(tilt-slim*.058,pan,0,'YXZ');
  cam.fov=(port?63:62)+slim*22;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const tag=(storedTrip?'参观　·　':'')+c.tag+(port?'　/　潮位 '+Math.round(northPier.level*100)+'%':'　/　回路 '+coveCount(mask())+' / 3');
  if($('cvTag').textContent!==tag)$('cvTag').textContent=tag;
  if(mode==='busy'){
   busy+=dt;if(port?(!northPier.hauling||busy>16):busy>2.55)advance()
  }else if(mode==='film'){
   const u=driver.run;
   bar.style.transform='scaleX('+u+')';let line='';
   for(const [n,txt] of captions[port?0:1])if(u>=n)line=txt;
   if(clip!==line)sub.textContent=clip=line;
   if(u>=1)finish()
  }else if(mode==='tune'){
   for(let j=0;j<3;j++){
    const pos=done(j)?null:driver.target(j),pin=pins[j];
    if(!pos){pin.hidden=true;continue}
    const v=pos.clone().project(cam),x=50*(1+v.x),y=50*(1-v.y);
    pin.hidden=x<3||x>97||y>87||y<14||v.z>1;
    pin.style.left=x+'%';pin.style.top=y+'%';
    if(j===idx&&port){
     const n=clamp(Math.round(x),2,98);
     if(n!==target){
      target=n;if(matched)value=n;else if(manual&&Math.abs(value-target)<=3){value=n;matched=true;coveSound('select',idx)}
      updateDial()
     }
     aim.style.left=(matched?x:value)+'%';aim.style.top=y+'%';
    }
   }
  }
 }
 animators.push(frame);
 pins.forEach((el,i)=>el.onclick=()=>{if(idx!==i)choose(i);else align()});
 $('cvSound').onclick=async()=>{await soundToggle();audioLabel()};
 $('cvHide').onclick=()=>panel.classList.add('cvClear');$('cvExit').onclick=()=>mode==='film'?finish():leave();
 $('cvPause').onclick=pause;
 panel.addEventListener('click',e=>{
  if(e.target!==panel)return;
  if(panel.classList.contains('cvClear')){panel.classList.remove('cvClear');return}
  if(mode!=='shelf')return;
  const cast=new T.Raycaster();cast.setFromCamera({x:e.clientX*2/innerWidth-1,y:1-e.clientY*2/innerHeight},cam);
  const x=harborShelf.hit(cast.ray,true);if(x)$(x.kind==='bell'?'cvChime':'cvLamp')?.click()
 });
 panel.addEventListener('cancel',e=>{e.preventDefault();leave()});
 window.addEventListener('keydown',e=>{
  if(!panel.open||e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;
  if(e.key==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  e.stopImmediatePropagation();e.preventDefault();
  const k=e.code;
  if(panel.classList.contains('cvClear')&&!['KeyY','KeyM','KeyQ','KeyK','Escape'].includes(k)&&!(mode==='film'&&k==='Space')){panel.classList.remove('cvClear');return}
  if(e.repeat&&!['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k))return;
  if(k==='KeyY'&&storedTrip){leave();viewGuest()}
  else if(k==='Escape'||k==='KeyQ')leave();
  else if(k==='KeyM')$('cvSound').click();
  else if(k==='KeyK'&&has('photo'))snapshotWanted=S;
  else if(k==='KeyH')$('cvHide').click();
  else if(mode==='shelf'){if(k==='KeyE'||k==='Space')$('cvChime')?.click();if(k==='KeyL')$('cvLamp')?.click()}
  else if(mode==='film'){if(k==='Space')pause();if(k==='Enter')finish()}
  else if(mode==='tune'){
   if(/^Digit[123]$/.test(k))choose(+k.slice(-1)-1);
   else if(['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(k))adjust(value+(['KeyA','ArrowLeft'].includes(k)?-2:2));
   else if(k==='KeyF')align();
   else if(k==='Space'||k==='KeyE'||k==='Enter')submit()
  }else if(mode==='ready'&&['Space','KeyE','Enter'].includes(k))film(false);
  else if(mode==='done'&&['Space','KeyE','Enter'].includes(k))leave()
 },true);
 return {open:start,shelf,get originalShade(){return !!(shade&&panel.open)},get active(){return panel.open},get paused(){return paused}}
})();
