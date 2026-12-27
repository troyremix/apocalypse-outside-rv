const obstacles=[
  [-5.64,-4.56,-2,2],[-4.41,-3.467,.411,1.226],[-4.41,-3.467,-1.226,-.411],
  [-3.11,-2.967,-1.83,-1.006],[-3.11,-2.967,1.006,1.83],[-2.975,-1.799,-1.83,-1.315],
  [-1.57,.895,-1.84,-.938],[-.48,.098,-.943,-.268],[.96,2.9,-1.84,-.869],
  [-1.986,-.535,.915,1.81],[-.535,2.855,.993,1.812],[-2.967,-1.98,1.57,1.93],
  [2.885,3.043,-1.849,-1.008],[2.885,3.043,1.008,1.83],[3.36,5.59,-1.84,.28],[4.91,5.59,.28,.95]
 ];
 function walkTo(x,z){
  if(typeof skyLoft!=='undefined'&&skyLoft.walk(x,z))return;
  if(typeof rearVeranda!=='undefined'&&rearVeranda.walk(x,z))return;
  if(terrace.walk(x,z))return;
  const r=.222;
  for(let n=0;n<3;n++){
   x=clamp(x,-4.391,4.95);z=clamp(z,-1.455,1.455);
   for(const b of obstacles){
    const qx=clamp(x,b[0],b[1]),qz=clamp(z,b[2],b[3]);
    const a=x-qx,c=z-qz,d=Math.hypot(a,c);
    if(d<r&&d>1e-6){x+=a*(r/d-1);z+=c*(r/d-1)}
   }
  }
  pos.x=x;pos.z=z
 }
 function frameMove(dt){
  const go=k=>keys[k]?1:0;
  let x=stick.x+go('KeyD')+go('ArrowRight')-go('KeyA')-go('ArrowLeft');
  let z=stick.y+go('KeyS')+go('ArrowDown')-go('KeyW')-go('ArrowUp');
  if(flight.active||S.travel||terminal||inMotion||hiddenUI()||player!=='walk')x=z=0;
  usbStepBack(x||z,dt);
  const speed=1.37/Math.max(1,Math.hypot(x,z));
  const c=Math.cos(yaw),s=Math.sin(yaw),f=1-Math.exp(-dt*17);
  dx=lerp(dx,(c*x+s*z)*speed,f);dz=lerp(dz,(c*z-s*x)*speed,f);
  if(player==='walk'&&!inMotion){
   const px=pos.x,pz=pos.z;
   walkTo(pos.x+dx*dt,pos.z+dz*dt);
   moveTime+=Math.hypot(pos.x-px,pos.z-pz);
   if(moveTime>.677){moveTime=0;tap(141,.259,.264)}
   if(fridge&&fridgeStep){
    if(x||z){fridge=false;fridgeStep=null;roadHUD()}
    else{
     let t=fridgeStep.t;
     if(t<1){
      t=fridgeStep.t=Math.min(1,t+dt*2.3);let f=t*t*(3.-2.*t);
      const from=fridgeStep.at;
      walkTo(lerp(from.x,-1.203,f),lerp(from.z,-.182,f));
      yaw=fridgeStep.yaw+Math.atan2(Math.sin(pi-fridgeStep.yaw),Math.cos(pi-fridgeStep.yaw))*f;
      pitch=lerp(fridgeStep.pitch,-.288,f)
     }
    }
   }
  }
  if(earphones.frame())return;
  if(bedBook.frame(dt)||player==='bed'&&bedSwitch.preview())return;
  // A slight turn toward the mug keeps both targets in reach on narrow screens.
  const narrow=player==='winterSeat'||player==='rocker'||player==='fireside'?clamp((.79-cam.aspect)/.33,0,1):0;
  // Keep the computer, latch, picture and lamp in reach even on a tall phone.
  const deskRoom=player==='desk'&&normalFov>=46?clamp((.67-cam.aspect)/.2,0,1):0;
  const turn=deskRoom&&normalFov===destinations.desk[5]?.047*deskRoom:0;
  cam.position.copy(pos);cam.rotation.set(pitch,yaw+turn+(player==='rocker'?.10:player==='fireside'?-.06:-.17)*narrow,0,'YXZ');
  const portrait=innerWidth<innerHeight;
  const angle=shotAngle(portrait?Math.max(normalFov,80+14*narrow+7*deskRoom):Math.min(normalFov,2*Math.atan(Math.tan(1.016)/cam.aspect)*180/pi));
  if(Math.abs(cam.fov-angle)>.001){cam.fov=angle;cam.updateProjectionMatrix()}
  cam.updateMatrixWorld()
 }
 function look(x,y,coarse=false){
  if(flight.active||S.travel||terminal||inMotion)return;
  const s=(coarse?3.26:locked()?1.78:2.4)/Math.max(565,Math.min(innerHeight,1100));
  yaw-=x*s;pitch=clamp(pitch-y*s,-1.37,1.39);
  if(player!=='walk')yaw=clamp(yaw,lockX-1.835,lockX+1.835)
 }
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 // Pointerup already acts on the object. Suppress the synthesized tap on
 // controls or the backdrop of a dialog that may now cover the canvas.
 canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 canvas.addEventListener('pointerdown',e=>{
  if(flight.active||S.travel||inMotion||terminal||benchmark.active)return;
  if(tour.active)tour.showPanel();
  if(locked()){if(tip)act(tip.kind);return}
  canvas.focus();canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dist:0,id:e.pointerId,breaker:busPanel.start(e),hem:windowDrape.start(e),latch:windowLatch.start(e)}
 });
 document.addEventListener('mousemove',e=>{if(locked())look(e.movementX,e.movementY);if(hiddenUI()&&e.clientY<116)wake()});
 canvas.addEventListener('pointermove',e=>{
  if(!drag||locked()||drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  drag.dist+=Math.abs(x)+Math.abs(y);drag.x=e.clientX;drag.y=e.clientY;
  if(drag.breaker){if(drag.dist>=7)busPanel.pull(drag.breaker,e);return}
  if(drag.hem){if(drag.dist>=7)windowDrape.pull(drag.hem,e);return}
  if(drag.latch){if(drag.dist>=7)windowLatch.pull(drag.latch,e);return}
  look(x,y,e.pointerType==='touch')
 });
 canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const tap=drag.dist<7,grip=drag.hem,breaker=drag.breaker,latch=drag.latch;drag=null;if(locked()||tour.active)return;
  if(!tap){
   if(breaker)return busPanel.finish(breaker);
   if(latch)return windowLatch.finish(latch,e);
   if(grip&&grip.owner===S&&!terminal&&!inMotion)roadAction('drawDrape',Math.round(100*grip.amount));
   return
  }
  if(hiddenUI()){silent(false);return}
  let item=pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  if(item)act(item.kind);
  else if(e.pointerType==='mouse'&&!supperHit.tasting()&&!supperHit.repeat()){
   if(canvas.requestPointerLock){
    try{const q=canvas.requestPointerLock();if(q?.catch)q.catch(()=>{})}catch{msg('按住鼠标拖动视角。')}
   }else msg('按住鼠标拖动视角。')
  }
 });
 canvas.addEventListener('pointercancel',()=>drag=null);
 canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
 document.addEventListener('pointerlockchange',()=>{clear();if(locked())msg('移动鼠标环视　·　Esc 释放鼠标',2150)});
 document.addEventListener('pointerlockerror',()=>msg('可以按住鼠标拖动视角。'));
 const joy=$('stick');function joyMove(e){
  if(stick.p!==e.pointerId)return;
  const b=joy.getBoundingClientRect(),x=e.clientX-b.left-b.width*.5,y=e.clientY-b.top-b.height*.5,d=Math.max(34,Math.hypot(x,y));
  stick.x=x/d;stick.y=y/d;joy.firstElementChild.style.transform='translate('+stick.x*28+'px,'+stick.y*28+'px)'
 }
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);stick.p=e.pointerId;joyMove(e)};
 joy.onpointermove=joyMove;
 joy.onpointerup=joy.onpointercancel=()=>{stick.p=null;stick.x=stick.y=0;joy.firstElementChild.style.transform=''};
 addEventListener('blur',clear);
 addEventListener('keyup',e=>keys[e.code]=false);
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||flight.active||S.travel)return;
  if(e.target.closest?.('#rideNote')&&['Space','Enter'].includes(e.code))return;
  if(terminal){if($('book').open&&!e.repeat&&(e.code==='KeyB'||bookTab==='stops'&&e.code==='KeyO'||(bookTab==='window'&&e.code==='KeyQ')||(bookTab==='rig'&&e.code==='Digit2')))closeModal();return}
  if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();
  if(e.repeat)return;
  if(e.code==='KeyK'&&e.shiftKey&&!inMotion){homeAlbum.show();return}
  if(e.code==='KeyM'&&e.shiftKey&&!inMotion){earphones.open();return}
  if(e.code==='KeyR'&&e.shiftKey&&!inMotion&&player==='bed'&&has('books')){bedBook.open();return}
  if(e.code==='KeyB'&&e.shiftKey&&!inMotion){bedSwitch.toggle();return}
  if(e.code==='Digit1'&&!inMotion&&S.drape!==undefined&&!tour.active){windowDrape.cycle();return}
  if(e.code==='KeyV'&&e.shiftKey&&player==='bed'){bedTuck.toggle();return}
  if(e.code==='KeyV'&&e.shiftKey&&player==='rocker'){snowBay.toggleThrow();return}
  if(player==='gardener'&&e.code==='KeyG'&&e.shiftKey){terrace.use('packet');return}
  if(e.code==='KeyT'&&!e.shiftKey&&player==='fireside'){terrace.use('tea');return}
  if(e.code==='KeyT'&&!e.shiftKey&&player==='rocker'){snowBay.drinkHere();return}
  if(e.code==='KeyE'&&e.shiftKey&&player==='breaker'&&!hiddenUI()&&!$('breakerHand').hidden){busPanel.use('hand');return}
  if(e.code==='KeyE'&&player==='onsen'&&(e.shiftKey||hiddenUI())){terrace.use(e.shiftKey?'valve':'scoop');return}
  if(e.code==='KeyE'&&e.shiftKey&&player==='rocker'){snowBay.toggleTray();return}
  if(e.code==='KeyT'&&player==='winterSeat'&&!winterSeat.dining){msg('正在试坐。按 2 安装餐座后可以把热饮带上楼。');return}
  if(hiddenUI()){
   if(e.code==='KeyH'||e.code==='Escape'||e.code==='Space')silent(false);
   else if(e.code==='KeyC'&&!e.shiftKey&&!inMotion&&player!=='walk'){silent(false);seatToggle()}
   else if(e.code==='KeyJ'&&!e.shiftKey&&!inMotion&&S.dish&&(player==='desk'||winterSeat.dining))roadAction('eat');
   else if(e.code==='KeyE'&&!e.shiftKey&&!inMotion&&player==='gardener')terrace.use('cut');
   else if(e.code==='KeyE'&&!e.shiftKey&&!inMotion&&player==='fireside')terrace.use('draft');
   else if(e.code==='KeyE'&&!e.shiftKey&&!inMotion&&player==='rocker')snowBay.use('rock');
   else if(e.code==='KeyR')weather();
   else if(e.code==='KeyM')soundToggle();
   else if(e.code==='KeyL')e.shiftKey?turnReading():toggleL();
   else if(e.code==='KeyV'&&!e.shiftKey&&has('shutter')&&!tour.active&&!benchmark.active)roadAction('blinds');
   else if(e.code==='KeyK')takePhoto();
   else if(e.code==='Digit3'||e.code==='F2'){e.preventDefault();roadAction('rig','beam')}
   else if(e.code==='Digit7'&&typeof cyberCity!=='undefined')cyberCity.toggle();
   else if(e.code==='KeyT'&&e.shiftKey){silent(false);cafe.show()}
   else if(e.code==='KeyT'&&(player==='desk'||frontSeat.serving||winterSeat.dining))sip();
   else if(e.code==='KeyP'&&player==='desk'){silent(false);game()}
   return
  }
  if(inMotion)return;
  keys[e.code]=true;
  switch(e.code){
   case 'Escape':if(!locked()&&!document.fullscreenElement){e.preventDefault();pauseMenu.open()}break;
   case 'KeyB':showBook();break;
   case 'KeyX':showBook('danger');break;
   case 'KeyQ':showBook('window');break;
   case 'KeyU':if(!S.deck){showBook('home');book.querySelector('[data-topic=side]')?.scrollIntoView({block:'center'})}else msg(terrace.toggle());break;
   case 'KeyO':showBook('stops');break;
   case 'KeyZ':if(craftBay.inside)craftBay.edit();else if(snowBay.inside)bayEditor.open();else if(player==='winterSeat')diningEditor.open();else living.open();break;
   case 'KeyY':viewGuest();break;
   case 'KeyN':showBook('phone');break;
   case 'Digit8':drinkTray.take();break;
   case 'Digit9':chiller.show();break;
   case 'Digit0':stockDrawer.show();break;
   case 'Digit4':showBook('usb');break;
   case 'KeyK':takePhoto();break;
   case 'KeyV':roadAction('blinds');break;
   case 'Digit1':showBook('home');break;
   case 'Digit2':showBook('rig');break;
   case 'Digit3':case 'F2':e.preventDefault();roadAction('rig','beam');break;
   case 'Digit5':if(typeof skyLoft!=='undefined')skyLoft.toggleFloor();break;
   case 'Digit6':if(typeof rearVeranda!=='undefined')rearVeranda.toggleVisit();break;
   case 'Digit7':if(typeof cyberCity!=='undefined')cyberCity.toggle();break;
   case 'KeyG':roadAction('drone');break;
   case 'KeyJ':
    if(!e.shiftKey&&supperHit.repeat()&&(player==='desk'||winterSeat.dining))break;
    if(e.shiftKey&&(player==='desk'||player==='winterSeat')){
     if(S.dish||S.boxedDish)roadAction(S.dish?'packMeal':'unpackMeal');
     else msg('还没有做好的一餐。按 J 选一道菜。');
     break
    }
    if(player==='winterSeat')winterSeat.meal();else if(player==='desk'&&S.dish)roadAction('eat');else if(player==='bed')roadAction(S.hour>=18||S.hour<6?'sleep':'nap');else showBook('home');break;
   case 'KeyE':if(tip)act(tip.kind);else if(!supperHit.tasting()){msg('靠近并对准想使用的物品。',1570);firstRide.suggest('walk')}break;
   case 'KeyR':weather();break;
   case 'KeyL':e.shiftKey?turnReading():toggleL();break;
   case 'KeyC':if(e.shiftKey)frontSeat.go();else seatToggle();break;
   case 'Space':seatToggle();break;
   case 'KeyP':game();break;
   case 'KeyT':if((player==='desk'||frontSeat.serving||winterSeat.dining)&&!e.shiftKey)sip();else cafe.show();break;
   case 'KeyM':soundToggle();break;
   case 'KeyH':silent(true);break;
   case 'KeyF':$('fs').click();break;
   case 'Home':$('reset').click();break;
   case 'Slash':case 'F1':e.preventDefault();modal('help');break;
  }
 });
 place(destinations.walk);ui();
 let mark=0,count=0,lowCount=0;
 document.addEventListener('visibilitychange',()=>{framePace.reset();mark=performance.now()});
 function loop(ms){
  if(document.hidden||pauseActive){requestAnimationFrame(loop);mark=ms;return}
  const delta=Math.max(1,ms-mark);
  if(!framePace.ready(ms,delta,benchmark.active||count<2)){requestAnimationFrame(loop);return}
  const dt=Math.min(.065,delta/1000);mark=ms;awakeTime+=dt;tm.value=awakeTime;
  wet=lerp(wet,windowRain()?1:0,1-Math.exp(-dt*2.55));level=lerp(level,(bedView()?.lights??lit)?1:0,1-Math.exp(-dt*8.19));tea=lerp(tea,.4,1-Math.exp(-dt*.17));
  open=lerp(open,fridge&&fridgeStep?.t>.81?1:0,1-Math.exp(-dt*(fridge?5.57:11.28)));
  door.rotation.y=pi+open*1.64;
  frameMove(dt);if($('pc').open)windowDesk.frame(dt);if(paneTrial)glassTrial.frame();lights(dt);
  for(let fn of animators)fn(awakeTime,dt);
  if(!flight.active)prompts();
  if(count===0)prepareCabinViews();
  draw();framePace.drew();
  if(benchmark.active)benchmark.frame(performance.now());
  if(snapshotWanted)savePicture();
  if(phoneShot)savePhoneShot();
  if(homeAlbum.pending)homeAlbum.expose();
  if(count===1){$('load').classList.add('done');canvas.focus();
   if(typeof firstRide!=='undefined')firstRide.ready();
   // A local test invitation only opens the information sheet. Start remains a separate choice.
   if(sceneTrial)vistaAlbum.start();
   else if(location.hash==='#playtest')studyPanel.show();
   else if(location.hash==='#performance')$('profileGo').click();
   else if(location.hash==='#snow')previewSnow()
   else if(titlePrefs.sound&&muted)soundToggle();

  }
  if(count>14&&count<106&&high&&delta>49)lowCount++;
  if(count===107&&high&&lowCount>58&&!benchmark.active){high=false;size();ui();msg('已调为流畅画质，可在帮助中切换。')}
  count++;requestAnimationFrame(loop)
 }
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('load').classList.remove('done');$('msg').textContent='图形上下文中断。请刷新页面重新载入。'});
 requestAnimationFrame(loop)
}
awake().catch(err=>{console.error(err);showBootFailure(err)})
