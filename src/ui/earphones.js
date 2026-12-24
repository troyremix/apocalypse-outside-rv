// A view of the actual left end of the desk. The wearer can walk away or
// return to the same seat. Neither a sample nor a fit is a USB transaction.
const earphones=(()=>{
 const panel=document.createElement('dialog');
 panel.id='earPanel';panel.setAttribute('aria-labelledby','earTitle');body.append(panel);
 const buttons=(key,labels)=>Object.entries(labels).map(([id,name])=>
  '<button data-'+key+'="'+id+'">'+name+'</button>').join('');
 panel.innerHTML=`
  <div class="earRow"><h2 id="earTitle">随身耳机</h2><button id="earClose" aria-label="返回">${svg('close')}</button></div>
  <div class="earFits">${buttons('pair',{max:'监听耳机',buds:'降噪耳塞'})}</div>
  <div class="earModes">${buttons('fit',{off:'摘下',open:'通透',hush:'降噪'})}</div>
  <p id="earHint"></p>
  <div class="earRow"><b>试听</b><button id="earPower"></button></div>
  <div class="earClips">${buttons('clip',{roof:'车顶雨声',wood:'柜体低鸣',keys:'近处琴声'})}</div>
  <div class="earMeter"><i></i></div>
  <div id="earNote" role="status"></div>
  <button id="earBack">返回车内</button>`;
 const faces=[...panel.querySelectorAll('[data-pair]')],modes=[...panel.querySelectorAll('[data-fit]')];
 const previews=[...panel.querySelectorAll('[data-clip]')];
 const meter=panel.querySelector('.earMeter'),hint=$('earHint'),info=$('earNote');
 let device='max',mode='off',owner,clip='',back=null,watching=false;
 const fitName={off:'已摘下',open:'通透',hush:'降噪'};
 const clips={roof:'车顶雨声',wood:'柜体低鸣',keys:'近处琴声'};
 function sync(){
  const charge=S.usb.battery[device];
  for(const b of faces){
   const k=b.dataset.pair;
   b.setAttribute('aria-pressed',String(k===device));
   const label=usbDevices[k].name+'　'+S.usb.battery[k]+'%';
   if(b.textContent!==label)b.textContent=label
  }
  for(const b of modes){
   b.setAttribute('aria-pressed',String(b.dataset.fit===mode));
   b.disabled=!charge&&b.dataset.fit!=='off'
  }
  for(const b of previews){
   b.setAttribute('aria-pressed',String(b.dataset.clip===clip));b.disabled=muted
  }
  hint.textContent=!charge?'电量用完了。按 4 充电，或换另一副。':mode==='off'?'原车声场。选通透或降噪戴上耳机。':
   mode==='open'?'听得清窗外的雨，音乐就在耳边。':'压低风雨和柜体的低鸣，保留近处音乐。';
  $('earPower').textContent=muted?'开启声音':'静音';
  $('earPower').setAttribute('aria-pressed',String(!muted));
  const quiet=clip&&+$(clip==='roof'?'vol0':clip==='wood'?'vol1':'vol2').value===0;
  info.textContent=muted?'当前静音。手动开启声音后可试听。':quiet?'这一声道的音量为零，可在房车设置里调整。':
   clip?'正在试听 · '+clips[clip]+'　再点一次停止':'每段约 4 秒。试听时可随时切换模式。';
  $('earBack').textContent=back?'返回'+(back==='book'?'快充台':'房车设置'):mode==='off'?'返回车内':'戴着听'
 }
 function stop(){
  if(clip)earSample();
  clip='';meter.classList.remove('live')
 }
 function listen(id){
  if(muted)return;
  const again=clip===id;stop();
  if(!again){
   clip=id;void meter.offsetWidth;meter.classList.add('live');
   earSample(id,()=>{clip='';meter.classList.remove('live');if(panel.open)sync()})
  }
  sync()
 }
 function hud(){
  if(owner!==S||!S.usb.battery[device]&&mode!=='off'){
   stop();mode='off';owner=S;device=S.usb.battery.max?'max':'buds';earMix(device,mode)
  }
  const worn=mode!=='off';
  $('earMenu').textContent=worn?fitName[mode]+' · 耳机':'随身耳机';
  if(worn){
   $('sound').title+='　·　'+usbDevices[device].name+' '+fitName[mode]+' (Shift + M)';
   if(!muted)$('sound').innerHTML=svg('phones')
  }
  if(panel.open){if(muted)stop();sync()}
 }
 function open(id){
  if(inMotion||flight.active||S.travel||tour.active||panel.open)return;
  back=book.open?'book':$('help').open?'help':null;
  if(terminal&&!back)return;
  if(back)closeModal();
  watching=hiddenUI();if(watching)silent(false);
  if(id&&id!==device){
   device=id;
   if(!S.usb.battery[id])mode='off';
   earMix(device,mode)
  }
  modal('earPanel');panel.scrollTop=0;ui()
 }
 function finish(){
  if(!panel.open)return;
  const target=back;back=null;
  stop();cam.clearViewOffset();closeModal();
  if(target)modal(target);
  else if(watching)silent(true);
  else if(mode!=='off')msg(usbDevices[device].name+' · '+fitName[mode]+(muted?' · 静音':'')+'　Shift + M 调节',2700)
 }
 function frame(){
  listeningView=panel.open;
  if(!listeningView)return false;
  const rect=panel.getBoundingClientRect(),wide=rect.left>innerWidth*.32,dock=S.usb.hub?.019:0;
  const small=device==='buds';
  const x=small?-1.304:-1.442,z=small?-1.04:-1.059,y=top+dock+(small?.034:.115);
  const dx=small?.043:.27,dy=small?.128:.087,dz=small?.162:.313;
  cam.position.set(x+dx,y+dy,z+dz);
  cam.rotation.set(-Math.atan2(dy,Math.hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ');
  const fit=wide?1:innerHeight/Math.max(120,rect.top);
  cam.fov=2*Math.atan((small?.28:.413)*fit)*180/pi;
  cam.setViewOffset(innerWidth,innerHeight,wide?(innerWidth-rect.left)*.5:0,wide?0:(innerHeight-rect.top)*.5,innerWidth,innerHeight);
  cam.updateMatrixWorld();return true
 }
 $('earMenu').onclick=()=>open();$('earBack').onclick=finish;$('earClose').onclick=finish;
 $('earPower').onclick=soundToggle;
 panel.addEventListener('cancel',e=>{e.preventDefault();finish()});
 panel.addEventListener('close',()=>{if(!panel.open){stop();cam.clearViewOffset()}});
 panel.addEventListener('keydown',e=>{
  if(e.code!=='KeyM'||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  e.stopPropagation();e.preventDefault();if(e.shiftKey)finish();else soundToggle()
 });
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const {pair,fit,clip:id}=b.dataset;
  if(id)return listen(id);
  if(!pair&&!fit)return;
  if(pair)device=pair;
  mode=S.usb.battery[device]?fit||mode:'off';
  earMix(device,mode);ui()
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&panel.open){stop();sync()}
 });
 // A guided tour runs a separate synthetic trip. Its temporary audio
 // settings must not replace the listener's fit on return.
 function restore(fit){
  owner=S;device=fit.device;mode=S.usb.battery[device]?fit.mode:'off';earMix(device,mode)
 }
 return {hud,frame,open,restore,get fit(){return {device,mode}},get previewing(){return panel.open},get wearing(){return mode==='off'?'':device},get device(){return device}}
})();
