const paths={
  snow:'M12 2v20m-3-18 3 3 3-3M9 20l3-3 3 3M3 7l18 10M4 11l4-1-1-5m10 14-1-5 4-1M3 17 21 7M7 19l1-5-4-1m16-2-4-1 1-5',
  rain:'M5 15a4 4 0 1 1 .4-8A7 7 0 0 1 19 9a3.5 3.5 0 0 1 0 7M9 14l-3 6m7-6-3 7m7-7-2 5',
  lamp:'M8 3h8l4 10H4ZM12 13v8m-5 0h10m-1-8v4',
  eye:'M2 12q10-15 20 0-10 15-20 0zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  phones:'M4 14v-3a8 8 0 1 1 16 0v3M4 12h3v8H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 1-2M20 12h-3v8h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-1-2',
  sound:'M3 10v4m5-9v14m5-17v20m5-16v12m4-8v4',
  mute:'M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5',
  fs:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  guide:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.1 9a3 3 0 1 1 4.5 2.6c-1.1.6-1.5 1.1-1.5 2.4m-.1 3h.1',
  seat:'M6 3h12v10H6zm-2 10h16v3H4zM6 16l-1 5m13-5 1 5',
  up:'M5 10l7-7 7 7m-7-7v18',
  close:'M5 5l14 14M19 5 5 19',
  cup:'M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M7 2q-2 2 0 4m5-4q-2 2 0 4',
  leaf:'M20 3C12 7 4 3 4 13a7 7 0 0 0 7 7c11 0 10-11 9-17ZM2 22l13-13',
  moon:'M20 14A9 9 0 0 1 10 3a9.5 9.5 0 1 0 10 11ZM17 3v6m-3-3h6',
  peak:'M1 19 9 6l5 8 3-5 6 10Zm5-5 3-2 3 2'
 };
 const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
 $('load').insertAdjacentHTML('afterbegin',svg('peak'));document.querySelector('.brand').insertAdjacentHTML('afterbegin',svg('peak'));
 for(let id of ['guide','fs','lamp'])$(id).innerHTML=svg(id);
 const names={breaker:'书柜 · 配电盒',rocker:'听雪舱 · 胡桃木摇椅',kitten:'陪小满坐一会儿',winterSeat:'二层窗边餐座',desk:'窗边书桌',sofa:'窗边沙发',driver:'驾驶座',passenger:'副驾驶',bed:'卧室',terrace:'温室暖座',onsen:'观雪暖雾汤池',loftSeat:'360° 星空软榻',loftScope:'黄铜望远镜',verandaSeat:'车尾悬挑书房椅'};
 const keys={},stick={x:0,y:0,p:null};
 let fridgeStep=null;
 let timer,lastUse='',moveTime=0,inMotion=false,tip=null,tx=0,tz=0,dx=0,dz=0,lockX=0,drink=S.drink,sleepTimer,drag=null,hot=false;
 const body=document.body,hiddenUI=()=>body.classList.contains('silent');
 const helpHTML=$('hints').innerHTML;
 function msg(t,n=2680,meal=false){
  $('toast').classList.toggle('mealReceipt',meal);
  clearTimeout(timer);$('toast').textContent=t;$('toast').classList.add('live');timer=setTimeout(()=>$('toast').classList.remove('live'),n)
 }
 let rideRefresh;
 function ui(){
  rideRefresh?.();
  const climateName=currentWeather();
  roadHUD();
  const litNow=bedView()?.lights??lit;
  $('weather').innerHTML=svg(citySky?.icon??(rain?'rain':'snow'))+'<span>'+climateName+'</span><small>R</small>';
  $('lamp').title='L　全车照明　/　Shift + L　阅读灯高低档';
  $('lamp').setAttribute('aria-pressed',String(litNow));$('sound').setAttribute('aria-pressed',String(!muted));$('sound').title=muted?'开启环境音 (M)':'关闭环境音 (M)';$('sound').innerHTML=svg(muted?'mute':'sound');
  $('mixMute').textContent=muted?'开启声音':'静音';$('tourAudio').innerHTML=svg(muted?'mute':'sound');
  const walk=player==='walk';
  if(walk)snowBay.seatLabel();else $('seat').innerHTML=svg('up')+'起身<kbd>C</kbd>';
  $('hide').innerHTML=svg('eye')+'观景';
  const lb=$('loftBtn'),vb=$('verandaBtn');
  if(lb&&typeof skyLoft!=='undefined'){
   lb.hidden=!skyLoft.enabled&&!winterRoom.enabled;
   lb.setAttribute('aria-pressed',String(skyLoft.active));
   lb.innerHTML=(skyLoft.active?'回一楼':skyLoft.enabled?'星空舱':'冬储舱')+'<kbd>5</kbd>';
  }
  if(vb&&typeof rearVeranda!=='undefined'){
   vb.hidden=!rearVeranda.enabled;
   vb.setAttribute('aria-pressed',String(rearVeranda.active));
   vb.innerHTML=(rearVeranda.active?'回主舱':'尾阳台')+'<kbd>6</kbd>';
  }
  const cb=$('cyberBtn');
  if(cb&&typeof cyberCity!=='undefined'){
   cb.setAttribute('aria-pressed',String(cyberCity.active));
   cb.innerHTML=(cyberCity.active?'退出废都':'2049 废都')+' <small>7</small>';
  }
  const bedSleepLabel=S.hour>=18||S.hour<6?'睡 8 小时':'小憩 2 小时';
  $('hints').innerHTML=walk?helpHTML:('<span>'+(names[player]||'窗边')+'</span><span><kbd>C</kbd>起身</span>'+(player==='desk'?'<span><kbd>Q</kbd>窗景</span><span><kbd>P</kbd>电脑</span><span><kbd>T</kbd>'+(drinkMod.cupSips(S)>=4?(S.blend?.served?'换回'+S.drink:'续'+S.drink):'喝'+drinkMod.cupName(S))+'</span>':player==='bed'?'<span><kbd>J</kbd>'+bedSleepLabel+'</span><span><kbd>H</kbd>观景</span>'+(has('photo')?'<span><kbd>K</kbd>留影</span>':'')+(has('shutter')?'<span><kbd>V</kbd>百叶</span>':'')+'<span>拖动环视</span>':player==='verandaSeat'||player==='loftSeat'||player==='onsen'?'<span><kbd>E</kbd>互动</span><span><kbd>H</kbd>观景</span>'+(has('photo')?'<span><kbd>K</kbd>留影</span>':'')+'<span>拖动环视</span>':'<span>拖动环视</span>'));
  if(player==='gardener')$('hints').innerHTML+='<span><kbd>E</kbd>打理</span><span><kbd>Shift + G</kbd>选种</span><span><kbd>H</kbd>观景</span>';
  if(player==='fireside')$('hints').innerHTML+='<span><kbd>E</kbd>风门</span><span><kbd>T</kbd>热饮</span><span><kbd>H</kbd>观景</span>';
  if(player==='rocker')$('hints').innerHTML+='<span><kbd>H</kbd>观景</span>';
  if(player==='kitten')$('hints').innerHTML+='<span><kbd>E</kbd>摸摸小满</span><span><kbd>H</kbd>观景</span>';
  if(player==='winterSeat')$('hints').innerHTML+='<span><kbd>J</kbd>'+(winterSeat.dining?(S.dish?'享用'+pantry[S.dish][0]:'做饭'):'试坐中')+'</span>';
  if(winterSeat.dining){
   $('hints').innerHTML+='<button id="dineOpen"><kbd>Z</kbd>布置餐桌</button>';
   const left=4-drinkMod.cupSips(S);
   $('hints').innerHTML+='<span><kbd>T</kbd>'+cupAction()+(left?' · 余 '+left+' 口':'')+'</span>'
  }
  if(player==='desk')$('hints').innerHTML+='<button id="drinkOpen"><kbd>8</kbd>饮品</button>';
  if(player==='desk'&&S.dish)$('hints').innerHTML+='<span><kbd>J</kbd>享用'+pantry[S.dish][0]+'</span>';
  if((player==='desk'||winterSeat.dining)&&(!!S.dish!==!!S.boxedDish)){
   $('hints').innerHTML+='<span><kbd>Shift + J</kbd>'+(S.dish?'收入餐盒':'取出'+pantry[S.boxedDish][0])+'</span>'
  }
  if(player==='desk'&&S.drape!==undefined&&!S.dish)$('hints').innerHTML+='<span><kbd>1</kbd>听雨帘</span>';
  bedSwitch.hud();earphones.hud();busPanel.hud();
  $('stick').hidden=!walk;
  $('flags').textContent=climateName+'　/　室内 23°C　/　'+(litNow?'照明开启':'照明关闭');
  $('forecast').textContent=citySky?citySky.description:S.event?distress[S.event.kind][1]:lay()?trailForecast():S.site===1?'雾里的灯船正在值守。靠岸的水面一闪一闪。':S.site===2?'水电站的老机组还在转。树梢后面就是机房。':rain?'雨水漫过山脚的公路。我们在旧高架上，今晚可以安心停留。':'山口正在下雪。山下那座电视塔上，有一盏灯还在闪。';
  $('quality').textContent='画质　'+(high?'精细':'流畅')+' ⇄';
  lastUse='@'
 }
 function weather(){
  if(citySky)return cyberCity.setMode((cyberCity.mode+1)%cyberCity.modes.length);
  if(S.event){showBook('danger');return}rain=!rain;S.snowTime=0;S.wet=rain;S.skyHold=false;S.weatherWatch=false;if(rain)resetRain(390);saveRoad();redraw();audiomix();ui();note(rain?[293,220]:[220,294],.018)}
 function turnReading(){
  const result=applyRoadEdit(()=>{S.readLow=!S.readLow});
  if(!result.ok){
   const warning=result.error||roadWriteNotice('保存失败，已保留阅读灯的原档位。');
   if(!$('pc').open)msg(warning,4200);
   return warning
  }
  tap(S.readLow?407:563,.28,.063);
  const label='阅读灯　·　'+(S.readLow?'低档':'高档')+((bedView()?.lights??lit)?'':'　·　L 开启车内照明');
  if(!$('pc').open)msg(label,1850);
  return label
 }
 function toggleL(){if(bedView()){bedLook.preset.lights=!bedLook.preset.lights;tap(643,.33,.09);ui();return}lit=!lit;S.lights=lit;
  const saved=saveRoad();
  if(!saved&&!storedTrip&&!fieldTrial&&!previewEntry){lit=!lit;S.lights=lit;msg('照明未能保存，已保留原来的灯光。');ui();return false}
  if(player==='breaker')cue('cabinetTouch');else tap(643,.33,.09);
  ui()
 }
 function clear(){
  for(const k in keys)keys[k]=false;dx=dz=stick.x=stick.y=0;stick.p=null;$('stick').firstElementChild.style.transform='';drag=null;
 }
 const locked=()=>document.pointerLockElement===canvas;
 function release(){if(locked())document.exitPointerLock();clear()}
 function silent(mode){
  body.classList.toggle('silent',mode);$('return').classList.remove('wake');if(mode){release();wake()}
  if(!mode)canvas.focus()
 }
 function wake(){if(!hiddenUI())return;$('return').classList.add('wake');clearTimeout(sleepTimer);sleepTimer=setTimeout(()=>$('return').classList.remove('wake'),1700)}
 const destinations={
  desk:[-.124,1.188,-.343,.002,-.116,61],sofa:[1.892,1.163,-1.288,1.80,-.136,66],bed:[4.94,1.16,-1.28,.48,-.12,66],
  driver:[-3.963,1.316,.802,1.515,-.217,69],passenger:[-3.966,1.283,-.808,1.54,-.345,72],
  walk:[.518,1.52,.57,.284,-.214,65]
 };
 let pos=V(),yaw=0,pitch=0,normalFov=65,down=0;
 function place(ar){
  skyLoft.syncFloor(ar[1]);
  pos.set(ar[0],ar[1],ar[2]);yaw=lockX=ar[3];pitch=ar[4];normalFov=ar[5];down=0;
  cam.position.copy(pos);cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=normalFov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 const exits={breaker:[-2.117,-.679,.024],desk:[-.19,.178,.039],sofa:[1.755,-.25,-.02],bed:[3.85,.78,-.82],driver:[-3.257,.1,1.68],passenger:[-3.228,-.179,1.46]};
 function teleport(to,after,view){
  if(inMotion)return;
  if(to!=='bed')bedLook=null;
  fridge=false;fridgeStep=null;inMotion=true;clear();$('matte').classList.add('black');
  setTimeout(()=>{
   if(typeof skyLoft!=='undefined'&&skyLoft.active&&(!view||to==='desk')&&to!=='loftSeat'&&to!=='loftScope')skyLoft.resetDown();
   let ex=exits[player];
   place(view||(to==='walk'&&ex?[ex[0],1.52,ex[1],ex[2],-.183,65]:destinations[to]));
   player=to;ui();$('matte').classList.remove('black');
   if(to==='driver')msg('已驻车 · '+spotName()+'　按 B 选择路线');
   setTimeout(()=>{inMotion=false;if(after)after()},205)
  },226)
 }
 function seatToggle(){
  if(player==='rocker')return snowBay.stand();
  if(snowBay.inside)return snowBay.layout()?snowBay.sit():bayEditor.open();
  if(player==='winterSeat')return winterSeat.leave();
  if(typeof skyLoft!=='undefined'&&(player==='loftSeat'||player==='loftScope'))return skyLoft.leaveSeat();
  if(typeof rearVeranda!=='undefined'&&player==='verandaSeat')return rearVeranda.leaveSeat();
  if(player==='walk'&&!inMotion)recordSeat('desk');
  teleport(player==='walk'?'desk':'walk')
 }
 function modal(id){if(id==='pc')picturehouse.sync();release();$('toast').classList.remove('live');terminal=true;$(id).showModal();if(id==='pc')windowDesk.enter()}
 function closeModal(){if(paneTrial)glassTrial.leave(false);if($('pc').open)windowDesk.end();for(let e of document.querySelectorAll('dialog[open]'))e.close();terminal=false;clear();canvas.focus()}
 function game(){if(player==='desk')modal('pc');else{release();teleport('desk',()=>modal('pc'))}}
 function cupAction(){return drinkMod.cupSips(S)<4?'喝一口'+drinkMod.cupName(S):(S.blend?.served?'换回':'续一杯')+S.drink}
 function sip(beforeLift,report){
  const before=[S.spirit,S.hunger],result=living.sip(beforeLift,report);
  if(result!==true){ui();return !!result}
  if(result===true)firstRide.sipped();
  tea=2;lastUse='@';
  if(S.blend?.served){
   const gain=[];
   if(S.spirit>before[0])gain.push('精力 +'+(S.spirit-before[0]));
   if(S.hunger>before[1])gain.push('饱腹 +'+(S.hunger-before[1]));
   msg([drinkMod.cupName(S),...gain,S.blend.sips===4?'喝完了':'还剩 '+(4-S.blend.sips)+' 口'].join(' · '))
  }else{
   msg(S.drink==='热茶'?'喝了口红茶，杯子还暖着。':'咖啡刚好。先在这里坐一会儿。')
  }
  ui();return true
 }
 function act(k){
  if(!k||inMotion||terminal)return;
  if(k.startsWith('bottle:'))return drinkTray.take(+k.slice(7));
  if(k.startsWith('terrace:'))return terrace.use(k.slice(8));
  if(k.startsWith('skyloft:'))return skyLoft.use(k.slice(8));
  if(k.startsWith('veranda:'))return rearVeranda.use(k.slice(8));
  if(k.startsWith('listen:'))return earphones.open(k.slice(7));
  if(k==='hob')return galleyHob.show();
  if(k==='foodCase')return foodStow.visit('bulk');
  if(k.startsWith('magnet:'))return fridgeCollection.visit(+k.slice(7));
  if(k==='framePost')return showBook('rig');
  if(k==='nightToggle')return bedSwitch.toggle();
  if(k==='nightSetup')return bedSwitch.setup();
  if(k==='snowSwitch')return roadAction('snowSwitch');
  if(k==='shiftframe'||k==='misttoggle')return roadAction(k);
  if(k==='bell')return harborShelf.ring();
  if(k==='coveLamp')return harborShelf.glow();
  if(k==='drawing')return harborShelf.drawing();
  if(k==='parcel')return parcel.open();
  if(k==='lunchBox')return roadAction('unpackMeal');
  if(k==='stewPrep')return chiller.prepare();
  if(k==='reserve')return stockDrawer.show();
  if(k==='seatHeat'||k==='seatStyle')return frontSeat.use(k);
  if(['busVisit','busLight','busDial','busHandle'].includes(k))return busPanel.use(k);
  if(k==='watchKit')return showBook('danger');
  if(k==='coachRadio')return coachRadio.open();
  if(k==='curtainBody'||k==='curtainHem')return windowDrape.cycle();
  if(k==='warmToggle'||k==='heatCall'||k==='readAsh')return roadAction(k);
  if(k==='floatCast'||k==='floatReel')return roadAction('floodLine',k==='floatCast'?'cast':'reel');
  if(k==='floatDone')return showBook('danger');
  if(k==='pet')return catFriend.use();
  if(k==='suite')return interiors.use();
  if(k==='trailItem'&&S.detour===9&&recovered(9))return ringWheel();
  if(k==='trailItem')return permit(S.detour)&&!recovered(S.detour)?roadAction('layFind',S.detour):showBook('window');
  if(k==='shipHorn')return strandedLiner.hail();
  if(k==='playhouse')return snowDistrict.play();
  if(k==='landmark')return showBook('window');
  if(k.startsWith('living:'))return living.use(k.slice(7));
  if(k==='dish'){if(S.dish)roadAction('eat');return}
  if(k.startsWith('decor:')){useDecor(k.slice(6));return}
  if(k in destinations){if(k===player)seatToggle();else {recordSeat(k);teleport(k)}return}
  switch(k){
   case 'pc':game();break;
   case 'tea':sip();break;
   case 'refill':cafe.show();break;
   case 'fridge':
    fridge=!fridge;roadHUD();clear();fridgeStep=fridge?{at:pos.clone(),t:0,yaw,pitch}:null;
    cue(fridge?'unseal':'latch');msg(fridge?'冰箱　食材 '+shelfStock().cold.food+' · 净水 '+shelfStock().cold.water+' · 鲜蔬 '+shelfStock().cold.green+'　　点罐头备汤 · J 做饭':'关好冰箱了。',2230);break;
   case 'entry':showBook('map');break;
   case 'sound':soundToggle();break;
   case 'light':turnReading();break;
  }
 }
 const bounds={
   reserve:[.16,.101,.99,1.485,.59,1.099],fridge:[-1.91,.52,.92,-.683,1.924,1.163],driver:[-4.36,.309,.434,-3.49,1.734,1.164],passenger:[-4.36,.309,-1.164,-3.49,1.734,-.434],
   desk:[-.482,.23,-.84,.106,.97,-.209],tea:[.129,.749,-1.327,.326,.945,-1.157],pc:[-1.016,.738,-1.632,-.453,1.065,-1.146],
   light:[-1.34,.748,-1.592,-.775,1.418,-1.195],sofa:[.986,.21,-1.67,2.841,1.016,-.846],bed:[3.223,.23,-1.05,5.442,1.48,1.05],
   entry:[-2.913,.106,1.534,-2.004,2.179,1.81],sound:[-2.852,.863,-1.672,-2.273,1.209,-1.38],refill:[-.418,.94,1.155,.034,1.594,1.669]
 };
 for(let a of items){const b=bounds[a.kind];a.bounds=new T.Box3(V(...b.slice(0,3)),V(...b.slice(3))).expandByScalar(touch?.034:.007)}
 const intersection=V();
 function pick(x=0,y=0){
  ray.setFromCamera({x,y},cam);let d=99,result=null;
  if(player==='breaker')return busPanel.hit(ray.ray);
  if(player==='bed'){
   const item=bedSwitch.hit(ray.ray);if(item)return item
  }
  if(player==='passenger'){
   const target=passengerTray.hit(ray.ray)||lapThrow.hit(ray.ray);
   if(target)return target
  }
  if(player==='onsen'||player==='fireside'||player==='gardener')return terrace.hit(ray.ray);
  if(!skyLoft.active){const bay=terrace.hit(ray.ray);if(bay)return bay}
  if(typeof skyLoft!=='undefined'){
   const loft=skyLoft.hit(ray.ray);
   if(skyLoft.active)return loft;
   if(loft)return loft
  }
  if(typeof rearVeranda!=='undefined'){
   const ver=rearVeranda.hit(ray.ray);
   if(ver)return ver
  }
  const knob=warmBase.hit(ray.ray);if(knob)return knob;
  if(fridge&&open>.82&&player==='walk'){
   const box=lunchBox.hit(ray.ray);if(box)return box;
   if(chiller.findTin(ray.ray))return {kind:'stewPrep',name:'取食材 · 山野炖汤'}
  }
  const bottle=drinkTray.hit(ray.ray);
  if(bottle){d=bottle.t;result=bottle}
  for(let obj of items){
   if(terrace.open&&obj.kind==='entry')continue;
   if(obj.kind==='fridge'&&fridge&&bottle?.cold)continue;
   if((obj.kind==='pc'&&has('computer'))||(obj.kind==='sound'&&has('radio')))continue;
   if(player!=='walk'&&(!['light','pc','tea'].includes(obj.kind)||player!=='desk'))continue;
   const t=obj.reachAt?obj.reachAt(ray.ray):ray.ray.intersectBox(obj.bounds,intersection)?intersection.distanceTo(cam.position):Infinity;
   if(t<.007||t>obj.reach)continue;
   if(t<d){d=t;result=obj}
  }
  if(S.dish&&supperHit(ray.ray)<Math.min(d,2.82))return {kind:'dish',name:'享用'+pantry[S.dish][0]};
  const pot=galleyHob.hit(ray.ray);if(pot&&pot.t<d)return pot;
  const bin=foodStow.hit(ray.ray);if(bin&&bin.t<d)return bin;
  const magnet=fridgeCollection.hit(ray.ray);if(magnet&&(magnet.t<d||result?.kind==='fridge'))return magnet;
  const plate=framePost.hit(ray.ray);if(plate&&plate.t<d)return plate;
  const panel=busPanel.hit(ray.ray);if(panel&&panel.t<d)return panel;
  const kit=watchKit.hit(ray.ray);if(kit&&kit.t<d)return kit;
  const memoryItem=harborShelf.hit(ray.ray);if(memoryItem&&memoryItem.t<d)return memoryItem;
  const glassItem=objectByGlass(ray.ray);
  if(glassItem&&glassItem.t<d){
   if(glassItem.kind!=='misttoggle')return glassItem;
   // The heater sits behind the screen, shade and projecting brass handle.
   d=glassItem.t;result=glassItem
  }
  const pet=catFriend.hit(ray.ray);if(pet&&(pet.t<d||['passenger','sofa','bed'].includes(result?.kind)))return {...pet,name:pet.label};
  const suite=interiors.hit(ray.ray);if(suite&&(suite.t<d||result?.kind==='sofa')){d=suite.t;result=suite}
  const homeItem=living.hit(ray.ray);if(homeItem&&(homeItem.t<d||result?.kind==='sofa')){d=homeItem.t;result=homeItem}
  const parcelHit=parcel.hit(ray.ray);if(parcelHit&&(parcelHit.t<d||result?.kind==='fridge'&&parcelHit.t<d+.24))return parcelHit;
  const freight=worksPick(ray.ray);if(freight&&freight.t<d)return freight;
  const cloth=windowDrape.hit(ray.ray);
  if(cloth&&cloth.t<d){d=cloth.t;result=cloth}
  const listen=listeningStand.pick(ray.ray);if(listen&&listen.t<d)return listen;
  const socket=usbStationPick(ray.ray);
  if(socket<d)return {kind:'decor:usb',name:'数码充电 · 查看功率'};
  const found=decoratePick(ray.ray);
  if(found&&!(result?.kind==='misttoggle'&&found.kind==='frame')&&!(terrace.open&&found.kind==='brace')&&(found.t<d||result?.kind==='entry'&&found.kind==='brace'||result?.kind==='bed'&&found.kind==='pillow'))return {kind:'decor:'+found.kind,name:decorLabels[found.kind]||blueprints[found.kind]?.title};
  return result||floatLine.pick(ray.ray)||frostWorks.pick(ray.ray)||ashPaperHit(ray.ray)||fogCoachHit(ray.ray)||fieldPick(ray.ray)
 }
 function prompts(){
  tip=pick();
  let title=tip?.name||'';
  if(tip?.kind==='decor:tender')title=S.works.tend?'合上铜柄 · 暂停采收':'拨开铜柄 · 自动收窗台';
  if(tip?.kind==='decor:paneEcho')title='窗扣 · '+(S.paneEcho?'压紧隔音':'松一档听雪');
  if(tip?.kind==='light')title='阅读灯 · 调到'+(S.readLow?'高档':'低档');
  if(tip?.kind==='fridge'&&fridge)title='关上冰箱';
  if(tip?.kind==='reserve')title+=' · '+drinkMod.reserveTotal(S)+' / '+(S.reserve.rows*drinkMod.RESERVE_WIDTH);
  if(tip?.kind==='tea')title=cupAction();
  if(title===lastUse)return;lastUse=title;
  $('use').classList.toggle('deskPrompt',player==='desk'&&tip?.kind!=='readAsh');
  $('use').classList.toggle('mealPrompt',tip?.kind==='dish');
  $('use').classList.toggle('usbPrompt',tip?.kind==='decor:usb');
  $('use').classList.toggle('viewPrompt',tip?.kind==='playhouse'||tip?.kind==='shipHorn');
  $('use').classList.toggle('ticketPrompt',tip?.kind==='readAsh');
  $('dot').classList.toggle('hit',!!tip);$('use').hidden=!tip;$('use').innerHTML='<kbd>E</kbd>'+title;
 }
 $('use').onclick=()=>act(tip?.kind);
 $('weather').onclick=weather;$('lamp').onclick=toggleL;$('sound').onclick=soundToggle;
 $('pLight').onclick=toggleL;$('pWeather').onclick=weather;$('seat').onclick=seatToggle;
 $('guide').onclick=()=>modal('help');$('hide').onclick=()=>silent(true);$('return').onclick=()=>silent(false);
 if($('rigOpen'))$('rigOpen').onclick=()=>showBook('rig');
 if($('loftBtn'))$('loftBtn').onclick=()=>{if(typeof skyLoft!=='undefined')skyLoft.toggleFloor()};
 if($('verandaBtn'))$('verandaBtn').onclick=()=>{if(typeof rearVeranda!=='undefined')rearVeranda.toggleVisit()};
 if($('cyberBtn'))$('cyberBtn').onclick=()=>{if(typeof cyberCity!=='undefined')cyberCity.toggle()};
 $('quality').onclick=()=>{high=!high;if(typeof titlePrefs!=='undefined'&&!storedTrip&&!fieldTrial&&!previewEntry)titlePrefs.quality(high);size();ui()};
 $('reset').onclick=()=>{closeModal();fridge=false;player='walk';teleport('walk')};
 if(!document.fullscreenEnabled)$('fs').hidden=true;
 $('fs').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{msg('请使用浏览器的全屏功能。')}};
 document.querySelectorAll('.close').forEach(b=>{b.innerHTML=svg('close');b.onclick=closeModal});
 for(let d of document.querySelectorAll('dialog:not(#journeys,#settingsPanel,#pausePanel,#manual)')){
  d.addEventListener('cancel',e=>{e.preventDefault();closeModal()});
  d.addEventListener('click',e=>{if(e.target===d){const b=d.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeModal()}})
 }
 // Both the physical computer and the magnified board use these same accessible buttons.
 let deck=[],matches=0,pair=-1,swap=null,cardWarning='';
 animators.push(()=>{
  if(swap&&cabinNow()>=swap.until){swap.close();swap=null}
 });
 function storeCards(won=false,refocus=-1){
  let solved=0;
  for(let j=0;j<12;j++)if($('tiles').children[j]?.disabled)solved|=1<<j;
  // The sixth pair and the prize are one transaction. On failure restore
  // the exact previous face-up card so a retry uses the same board.
  const edit=applyRoadEdit(()=>{
   S.table={order:deck.slice(),solved,up:pair+1};
   return won?transact('match').line:''
  });
  if(!edit.ok){
   shuffle(false,deck);
   if(refocus>=0)$('tiles').children[refocus].focus({preventScroll:true});
   cardWarning=edit.error||roadWriteNotice('牌局未能保存。已恢复上一步，可以重试。');
   $('score').textContent=cardWarning;windowDesk.cardNote(cardWarning);
   return null
  }
  if(cardWarning){
   if($('score').textContent===cardWarning)$('score').textContent='已经找到 '+matches+' / 6 对。';
   windowDesk.cardNote('',cardWarning);cardWarning=''
  }
  if(won)roadHUD();
  return edit.result
 }
 function shuffle(fresh=false,fallback=null){
  swap=null;matches=0;pair=-1;
  const saved=resumeCards(fresh?null:S.table);
  if(saved.order.length){deck=saved.order;pair=saved.up-1}
  else if(fallback)deck=fallback;
  else{
   deck=Object.keys(cardNames).concat(Object.keys(cardNames));
   for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
  }
  const cards=$('tiles'),score=$('score');cards.replaceChildren();
  function turn(i,state){
   const b=cards.children[i],name=deck[i];
   b.disabled=state==='match';b.className=state;b.setAttribute('aria-label',state?cardNames[name]:'第'+(i+1)+'张');
   if(state)b.innerHTML=svg(name);else b.textContent='✧';
  }
  deck.forEach((k,i)=>{
   const b=document.createElement('button');b.type='button';cards.appendChild(b);
   b.style.left=(42+i%4*263)+'px';b.style.top=(101+Math.floor(i/4)*164)+'px';
   if(saved.solved&(1<<i)){turn(i,'match');matches+=.5}else turn(i,i===pair?'open':'');
   b.onclick=event=>{
    if(swap||pair===i||b.disabled||!$('pc').open||$('memory').hidden)return;
    const focus=event.detail===0?i:-1;
    cue('keycap');turn(i,'open');
    if(pair<0){pair=i;storeCards(false,focus);return}
    const a=pair;pair=-1;
    if(deck[a]===k){
     turn(i,'match');turn(a,'match');matches++;
     const prize=storeCards(matches===6,focus);
     if(prize===null)return;
     note([523,659],.04);score.textContent=matches===6?('全找到了。'+prize):'已经找到 '+matches+' / 6 对。'
    }else{
     swap={until:cabinNow()+1030,close(){turn(i,'');turn(a,'')}};storeCards(false,focus)
    }
   }
  });
  score.textContent=matches===6?'六对都找到了。可以随时开启下一盘。':matches?'已经找到 '+matches+' / 6 对。':'找出六对相同的图案。没有时间限制。';
  if(fresh)storeCards()
 }
 $('startGame').onclick=()=>{$('memory').hidden=false;$('homepc').hidden=true;if(!deck.length)shuffle();windowDesk.enter();if(!S.table.order.length)storeCards()};
 $('pcBack').onclick=()=>{$('memory').hidden=true;$('homepc').hidden=false;windowDesk.returnHome()};
 $('shuffle').onclick=()=>shuffle(true);
