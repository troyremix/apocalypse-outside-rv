// The card faces are part of the existing computer display in world space. Buttons
// remain keyboard-focusable HTML controls, projected to the same four corners.
const windowDesk=(()=>{
 const dialog=$('pc'),cards=$('tiles'),memory=$('memory'),look=$('deskLook'),zoom=$('deskZoom'),cup=$('deskSip'),audio=$('deskAudio'),notice=$('benchNote');
 const charge=$('deskCharge'),meter=$('deskReadout');
 let sideView=false,backTo=null,readAt=0;
 const ink=display.image.getContext('2d'),icons={},tau=Math.PI*2;
 for(const k of Object.keys(cardNames))icons[k]=new Path2D(paths[k]);
 const mat4=new T.Matrix4(),basis=new T.Matrix4().makeScale(.377/1120,-.213/653,1);
 basis.setPosition(-.377*.5,.213*.5,0);
 const zoomAt=V();
 const faceWorld=()=>has('computer')?wideMonitor:monitorWorld;
 const from=V(),dest=V(),hasBoard=()=>!memory.hidden;
 let focus=false,wide=false,magnify=false,modeTime=1,oldFov=61,oldPitch=0,oldYaw=0,wrote=false,angle=0,tilt=-.04,dragging=null;
 let touched=-1,usingKeys=false,delayUntil=0,tipTo=0,version=-1,previous='',cupCount=-1,caption='',lastProjection='';
 function badge(msg,t=2.55){
  notice.textContent=msg;tipTo=awakeTime+t;notice.classList.add('deskShown')
 }
 function cardNote(message,last){
  if(message)badge(message,5.4);
  else if(notice.textContent===last)notice.classList.remove('deskShown')
 }
 const lastDeskEye=V();
 let lastDeskPitch=0,lastDeskYaw=0,lastDeskLens=60;
 function resumeView(){
  from.copy(lastDeskEye);oldPitch=lastDeskPitch;oldYaw=lastDeskYaw;oldFov=lastDeskLens;
  modeTime=$('steady').checked?1:0
 }
 function startTween(){
  from.copy(cam.position);oldFov=cam.fov;oldPitch=cam.rotation.x;oldYaw=cam.rotation.y;
  modeTime=$('steady').checked?1:0
 }
 // The desk and the glass share a single player, trip, drink and deck.
 const tools=$('paneTools'),aim=$('pcFocus'),rag=$('pcCloth'),sign=$('pcMark'),heat=$('pcHeat'),token=$('pcKeep'),power=$('pcPower');
 const eye=V(-.128,1.374,-1.043),sight=V();
 let closeUp=false,cleaning=false,pendingPower=false,glanceBack=null,atSignal=false;
 function button(el,txt){el.hidden=!txt;if(txt&&el.textContent!==txt)el.textContent=txt}
 // Reserve the actual height of wrapped tools, even with extra languages,
 // font scaling, an enlarged touch target or a rotated screen.
 const toolLayout=new ResizeObserver(entries=>{
  for(const box of entries)if(box.contentRect.height>0)dialog.style.setProperty('--sill-h',Math.ceil(box.contentRect.height)+'px')
 });
 toolLayout.observe(tools);
 const lensButton=$('pcWatch'),more=$('pcMore'),still=$('deskHide'),focusCar=V();
 let replying=false,tracking=false,toolsOpen=false,returnToSpan=false,drinkingAtGlass=false;
 function panorama(){
  startTween();delayUntil=0;replying=true;atSignal=tracking=returnToSpan=false;
  // Flat offsets are relative to the optical centre of the full cable span.
  angle=0;tilt=-.071
 }
 function frameCar(){
  // Anchor the view to the hanging coach, not its oscillating wheels or a second timer.
  lantern.aimAtCar(focusCar).sub(eye);
  angle=Math.atan2(-focusCar.x,-focusCar.z);
  tilt=Math.atan2(focusCar.y,Math.hypot(focusCar.x,focusCar.z))
 }
 function cleanView(){
  if(dialog.classList.contains('deskClean')){dialog.classList.remove('deskClean');return}
  if(cleaning||pendingPower){lift();shelf()}
  dialog.classList.add('deskClean')
 }
 still.onclick=cleanView;
 more.onclick=()=>{
  lift();if(tracking||returnToSpan)panorama();toolsOpen=!toolsOpen;
  if(!toolsOpen){panorama();notice.classList.remove('deskShown')}
  shelf()
 };
 lensButton.onclick=()=>{
  lift();toolsOpen=false;
  if(tracking||returnToSpan){panorama();badge('看全程　·　右边出发，左边进站。')}
  else{
   startTween();delayUntil=0;atSignal=false;tracking=replying=true;frameCar();
   badge(touch?'轻点「净景」隐藏按钮　·　拖动可停止跟随':'按 H 隐藏界面　·　拖动可停止跟随',3)
  }
  shelf()
 };
 function snowView(){
  if(!snowStation())return;
  startTween();lift();delayUntil=0;closeUp=wide=true;atSignal=false;
  glanceBack=null;toolsOpen=false;panorama();showMode();
  badge(storedTrip&&S.snowTime?(touch?'独立参观　·　短灯　长灯　短灯　·　点上方开声音':'独立参观　·　短　长　短　·　M 听风　·　Esc 后按 Y 返回'):windowBlinds()?'先升起百叶，再看松岭的信号。':S.wayReply===3?'点「重温夜班车」，缆车会再走一趟。':'邮局在等一组回灯　·　短　长　短　·　没有时限',6)
 }
 const canSeeKitchen=()=>atSignal===true&&kitchenAim.z<0&&!replying&&!citySky&&snowStation()&&here().restored;
 function shelf(){
  charge.hidden=!hasBoard()||!S.usb.hub||closeUp;
  tools.hidden=!wide||!closeUp;
  dialog.classList.toggle('byGlass',closeUp);dialog.classList.toggle('pcWipe',cleaning);
  dialog.classList.toggle('nightDesk',replying&&closeUp&&!windowBlinds());
  if(tools.hidden){dialog.classList.remove('lightsOnly');return}
  const b=windowBlinds(),local=!lay(),p=here(),x=landmarks[S.site],kit=S.places[0].found;
  const send=!b&&snowStation()&&(replying||S.snowTime||S.wayLamp);
  const compact=send&&replying;
  more.setAttribute('aria-expanded',String(toolsOpen));
  button(more,compact&&(toolsOpen?'回灯前':'窗边工具'));
  const inspect=compact&&toolsOpen;
  const simple=compact&&!inspect;
  dialog.classList.toggle('lightsOnly',simple);
  button(lensButton,send&&!inspect&&(tracking||returnToSpan?'看全景':'近看缆车'));
  lensButton.setAttribute('aria-pressed',String(tracking));
  button($('pcWarm'),!inspect&&send&&!S.wayLamp&&'装信号灯 · 1 金属 1 元件');
  button($('pcShort'),!inspect&&send&&S.wayLamp&&S.wayReply<3&&'短灯');
  button($('pcLong'),!inspect&&send&&S.wayLamp&&S.wayReply<3&&'长灯');
  button($('pcAgain'),!inspect&&send&&S.wayReply===3&&'重温夜班车');
  button(aim,simple?'':b?'升起百叶':canSeeKitchen()?'望向对楼':atSignal?'望向远处':local?'望向'+x.tag:'望向地标');
  button(rag,!simple&&!b&&(cleaning?'放下绒布':'擦窗'));rag.setAttribute('aria-pressed',String(cleaning));
  button(sign,!simple&&!b&&local&&!p.found&&(p.marked?'查看标记':'标记货箱'));
  button(heat,!simple&&!b&&kit&&(S.demister?(S.defog?'关闭除雾':'打开除雾'):'装上除雾条'));
  button(token,!simple&&!b&&local&&p.found&&(p.display?'收起纪念物':'摆上'+x.keepsake));
  button(power,!simple&&!b&&local&&p.found&&!p.restored&&(pendingPower?'确认送出':S.site===1?'接通航标':'恢复供电'));
 }
 function lift(){
  if(dragging?.ink)paneCloth.lift();
  dragging=null;cleaning=false;pendingPower=false;
 }
 function clearGlass(){
  lift();tracking=toolsOpen=returnToSpan=drinkingAtGlass=false;replying=false;closeUp=false;atSignal=false;glanceBack=null;
  dialog.classList.remove('byGlass','pcWipe','lightsOnly','nightDesk');tools.hidden=true
 }
 function aimAt(){
  if(windowBlinds())return;
  const t=lay()?layTarget(sight):sight.copy(fieldAim[S.site]);
  t.sub(eye);angle=Math.atan2(-t.x,-t.z);tilt=clamp(Math.atan2(t.y,Math.hypot(t.x,t.z))-.036,-.29,.22);
  tracking=returnToSpan=false;atSignal=true
 }
 function approach(target=false){
  if(living.busy)return;
  if(target&&!wide&&hasBoard())recordDeskLook('q');
  startTween();lift();delayUntil=0;
  if(!wide){wide=true;angle=0;tilt=-.045}
  if(!closeUp)glanceBack={angle,tilt};
  if(closeUp&&!target){
   angle=glanceBack?.angle||0;tilt=glanceBack?.tilt??-.045;clearGlass();
   notice.classList.remove('deskShown')
  }else{
   closeUp=true;atSignal=false;angle=clamp(angle,-1.02,1.02);tilt=clamp(tilt,-.36,.44);
   if(target)aimAt();
   badge(windowBlinds()?'百叶已降下。升起后可以看向窗外。':target&&!lay()?(here().restored?landmarks[S.site].reply:here().found?landmarks[S.site].find:landmarks[S.site].clue):(touch?'点「擦窗」后用手指擦去水汽':'按住 Shift 拖动擦窗　·　Q 望向地标'),4.5)
  }
  showMode()
 }
 function doWork(action,arg=''){
  if(action!=='restore')pendingPower=false;
  if(roadConflict&&!storedTrip&&!fieldTrial){badge('另一页更新了旅程，请先备份并刷新。',4);return}
  try{
   const edit=applyRoadEdit(()=>transact(action,arg));
   if(!edit.ok){
    pendingPower=false;previous='';shelf();
    return badge(edit.error||roadWriteNotice('未能保存，原有物资和设备已保留。可以重试。'),4)
   }
   const r=edit.result;
   if((action==='mistkit'||action==='snowLamp')&&fieldTrial&&!storedTrip)fieldTrial.built(action,arg);
   if(action==='blinds')audiomix();else refreshRoad(false);
   if(action==='snowSignal')lantern.pulse(arg);
   if(!landmarkSound(action,arg))cue(r.tone);
   badge(r.line,4);previous='';pendingPower=false;shelf()
  }catch(e){pendingPower=false;shelf();badge(e.message,4)}
 }
 function signalNote(){
  if(windowBlinds())return;
  if(lay()){badge(recovered(S.detour)?lay().memory:lay().object+'　·　到窗景手记查看物资。',3.5);return}
  const p=here(),x=landmarks[S.site];
  if(p.found)badge(p.restored?x.reply:x.find,4.6);
  else if(!p.marked)doWork('mark');
  else badge(S.event?'航图已标记。等险情结束后再飞。':'已存入航图。合上电脑，按 G 放飞无人机。',3.6)
 }
 aim.onclick=()=>{
  lift();delayUntil=0;if(replying)toolsOpen=true;
  if(windowBlinds()){if(citySky)roadAction('blinds');else doWork('blinds');return}
  startTween();
  if(canSeeKitchen()){
   const delta=sight.copy(kitchenAim).sub(eye);
   angle=Math.atan2(-delta.x,-delta.z);tilt=Math.atan2(delta.y,Math.hypot(delta.x,delta.z));
   atSignal='kitchen';notice.classList.remove('deskShown')
  }else if(atSignal){if(replying)panorama();else{angle=0;tilt=-.045;atSignal=false}notice.classList.remove('deskShown')}
  else{aimAt();badge(lay()?(recovered(S.detour)?lay().memory:lay().object):here().restored?landmarks[S.site].reply:here().found?landmarks[S.site].find:landmarks[S.site].clue,4.5)}
  shelf()
 };
 rag.onclick=()=>{
  const before=cleaning;lift();cleaning=!before;shelf();
  if(cleaning)badge(windowRain()?'按住玻璃拖动　·　外面的雨滴依然会落下':'按住玻璃拖动　·　擦开内侧的水汽和霜',2.6);else notice.classList.remove('deskShown')
 };
 sign.onclick=()=>{if(!atSignal)aim.onclick();signalNote()};
 $('pcWarm').onclick=()=>{lift();if(!tracking)panorama();doWork('snowLamp')};
 function respondLamp(s){
  lift();
  if(!tracking)panorama();else if(s==='again')startTween();
  doWork('snowSignal',s)
 }
 $('pcShort').onclick=()=>respondLamp('short');
 $('pcLong').onclick=()=>respondLamp('long');
 $('pcAgain').onclick=()=>respondLamp('again');
 heat.onclick=()=>doWork(S.demister?'misttoggle':'mistkit');
 token.onclick=()=>doWork('keep',String(S.site));
 power.onclick=()=>{
  const x=landmarks[S.site];
  if(!affordable(x.price)){badge(shortOf(x.price),4);return}
  if(!pendingPower){
   lift();if(!atSignal)aim.onclick();
   pendingPower=true;shelf();
   badge('送出'+x.work+'　·　'+Object.entries(x.price).map(([k,v])=>stores[k]+' '+v).join('，'),6);
   return
  }
  doWork('restore')
 };
 function startInk(e){
  if(living.busy||windowBlinds()||modeTime<.96||!paneCloth.onPane(e))return false;
  paneCloth.lift();paneCloth.dab(e);dragging={id:e.pointerId,ink:true};
  delayUntil=0;dialog.setPointerCapture(e.pointerId);e.preventDefault();return true
 }
 function stopInk(e){
  if(!dragging||e&&e.pointerId!==dragging.id)return;
  if(dragging.ink)paneCloth.lift(e?.type==='pointerup');dragging=null
 }
 dialog.addEventListener('lostpointercapture',stopInk);
 window.addEventListener('blur',()=>stopInk());

 function readCharge(){
  const {hub,ports,total,status}=usbMeter(),devices=ports.filter(p=>p.device);
  const title=hub.name+'　·　'+total+' W　'+status+(S.usb.floor?' · 留 '+S.usb.floor:'');
  const detail=devices.map(p=>usbDevices[p.device].name+' '+p.percent+'%').join('　');
  if(meter.firstChild.textContent!==title)meter.firstChild.textContent=title;
  if(meter.lastChild.textContent!==detail)meter.lastChild.textContent=detail;
  readAt=awakeTime+.2
 }
 function side(on){
  sideView=on;
  dialog.classList.toggle('chargeView',on);
  charge.setAttribute('aria-pressed',String(on));
  charge.textContent=on?(wide?'回到窗边':'回到牌局'):(touch?'充电台':'充电台 · 4');
  charge.title='4　侧看充电台或返回';
  cards.inert=wide||on;meter.hidden=!on
 }
 function peek(){
  if(charge.hidden||dragging||living.busy||delayUntil)return;
  startTween();
  dialog.classList.remove('deskClean','deskHover');notice.classList.remove('deskShown');
  if(!sideView){
   backTo=cards.contains(document.activeElement)?document.activeElement:null;
   side(true);readCharge();charge.focus({preventScroll:true})
  }else{
   side(false);
   (backTo?.isConnected&&!backTo.disabled?backTo:charge).focus({preventScroll:true});
   backTo=null
  }
 }
 charge.onpointerdown=e=>e.preventDefault();
 charge.onclick=peek;
 function updateButtons(force=false){
  const sips=drinkMod.cupSips(S),name=drinkMod.cupName(S);
  if(force||cupCount!==sips||cup.title!=='T　'+name){
   cupCount=sips;
   cup.textContent=(sips>=4?(S.blend?.served?'换回原杯':'续满'):'喝'+(name==='热茶'?'茶':name))+' · '+(4-sips)+'/4';
   cup.title='T　'+name;
  }
  const sound=muted?'开声音':'静音';
  if(audio.textContent!==sound)audio.textContent=sound;
  if(!force)return;
  still.hidden=!wide;look.textContent=wide?'回到电脑':'看窗外';look.title='空格　抬头看窗外或回到电脑';
  zoom.textContent=wide?(closeUp?'退后':'靠窗'):magnify?'还原':'放大';zoom.title=wide?'Z　靠近或远离窗玻璃':'Z　调整牌面大小';
  zoom.hidden=!wide&&!hasBoard();audio.title='M　开关声音';
  $('deskLeave').textContent='关闭';$('deskLeave').title='Esc　合上电脑';
  $('shuffle').textContent=matches===6?'再来一盘':'洗牌';
  $('shuffle').title='换一副牌，自由重玩';
 }
 function showMode(){
  const active=hasBoard()||wide;
  dialog.classList.toggle('deskScene',active);if(!active)dialog.classList.remove('deskClean');
  dialog.classList.toggle('deskSky',wide);
  document.body.classList.toggle('atMonitor',active);
  cards.inert=wide;shelf();
  updateButtons(true);
  if(wide||!hasBoard()){touched=-1;usingKeys=false}
  if(!hasBoard()&&wrote){wrote=false;board?.hide();redraw();picturehouse.sync()}
 }
 function enter(){
  if(!dialog.open)return;clearGlass();
  $('pcAlerts').hidden=!!S.event;
  $('startGame').textContent=S.table.solved===4095?'翻牌 · 已完成':S.table.solved||S.table.up?'继续翻牌':'窗边翻牌';
  previous='';caption=$('score').textContent;version=-1;wide=false;focus=true;magnify=false;
  delayUntil=0;dragging=null;lastProjection='';notice.classList.remove('deskShown');
  side(false);startTween();showMode();
  if(hasBoard()){drawGame();badge(touch?'轻点电脑翻牌　·　可随时抬头看窗外':'点屏幕翻牌　·　空格看窗外　·　Q 靠窗　·　T 喝一口',3.6)}
 }
 function end(){
  if(!focus)return;
  clearGlass();wide=false;focus=false;delayUntil=0;touched=-1;dragging=null;
  dialog.classList.remove('deskScene','deskSky','deskClean','deskHover');document.body.classList.remove('atMonitor');
  side(false);backTo=null;charge.hidden=true;notice.classList.remove('deskShown');
  if(wrote){wrote=false;board?.hide();redraw();picturehouse.sync()}
 }
 function returnHome(){
  if(!focus)return;
  $('startGame').textContent=S.table.solved===4095?'翻牌 · 已完成':S.table.solved||S.table.up?'继续翻牌':'窗边翻牌';
  clearGlass();wide=false;magnify=false;delayUntil=0;notice.classList.remove('deskShown');
  showMode();$('startGame').focus({preventScroll:true})
 }
 function watch(action=''){
  if(!wide&&hasBoard()&&action)recordDeskLook(action);
  startTween();clearGlass();wide=!wide;delayUntil=0;dragging=null;
  if(wide){angle=0;tilt=-.045;badge(touch?'拖动环视　·　点「靠窗」擦去水汽':'拖动环视　·　Z 靠窗　·　空格返回电脑',2.7)}
  else notice.classList.remove('deskShown');
  showMode();if(usingKeys)look.focus({preventScroll:true})
 }
 function drinkNow(){
  if(living.busy)return;
  const drank=drinkMod.cupSips(S)<4,wasBlend=S.blend?.served;
  // Leave the current view, focus and board untouched if saving fails.
  const ok=sip(()=>{
   if(closeUp){
    if(replying&&!atSignal&&!cleaning){startTween();drinkingAtGlass=true}
    else{approach(false);angle=0;tilt=-.045}
   }
   if(!wide){watch();delayUntil=awakeTime+2.95}
  },line=>badge(line,4));
  if(!ok)return;
  updateButtons(true);
  badge(wasBlend?(!drank?'换回了'+S.drink:drinkMod.cupSips(S)===4?'再按 T 换回原杯。':drinkMod.cupName(S)+'还热着。'):drank?S.sips===4?'刚好喝完。再按一次 T 可以续杯。':S.drink==='咖啡'?'咖啡还热着。':'杯沿还是暖的。':'又倒满了一杯'+S.drink+'。',1.8)
 }
 function sound(){soundToggle().then(()=>updateButtons(true))}
 look.onclick=()=>watch('button');cup.onclick=drinkNow;audio.onclick=sound;
 zoom.onclick=()=>{if(wide){approach();return}startTween();magnify=!magnify;updateButtons(true);notice.classList.remove('deskShown')};
 $('deskLeave').onclick=closeModal;
 $('score').setAttribute('aria-live','polite');
 function rounded(ink,x,y,w,h,r){ink.beginPath();ink.roundRect(x,y,w,h,r)}
 function label(ink,text,x,y,size,col,align='left',style='normal'){
  ink.fillStyle=col;ink.font=style+' '+size+'px "Microsoft YaHei",sans-serif';ink.textAlign=align;ink.textBaseline='middle';ink.fillText(text,x,y)
 }
 function line(ink,x1,y1,x2,y2,color){
  ink.beginPath();ink.moveTo(x1,y1);ink.lineTo(x2,y2);ink.strokeStyle=color;ink.lineWidth=2;ink.stroke()
 }
 // Reuse one texture and one small mesh on both computers. Flipping a
 // card changes texture coordinates, not the whole 1120 by 653 display.
 const cardKeys=Object.keys(cardNames);
 function faceAtlas(){
  return canvasMap(1056,1120,ink=>{
   ink.lineJoin='round';ink.lineCap='round';
   function tile(n,key,ok,over){
    const up=!!key,x=9+(n%4)*264,y=8+Math.floor(n/4)*164;
    rounded(ink,x,y,246,148,15);ink.fillStyle=ok?'#2e4e48':up?'#e5c595':over?'#486266':'#2c4246';ink.fill();
    ink.lineWidth=over?6:2;ink.strokeStyle=over?'#ffe5ae':up?'#b1bfa5':'#788984';ink.stroke();
    if(up){
     ink.save();ink.translate(x+123,y+74);ink.scale(3.6,3.6);ink.translate(-12,-12);
     ink.strokeStyle=ok?'#dfd7ad':'#233436';ink.lineWidth=1.75;ink.stroke(icons[key]);ink.restore();
     if(ok){line(ink,x+202,y+26,x+211,y+34,'#b8ceb8');line(ink,x+211,y+34,x+226,y+15,'#b8ceb8')}
    }else{
     for(let j=0;j<2;j++){
      const inset=9+j*5;rounded(ink,x+inset,y+inset,246-2*inset,148-2*inset,8);
      ink.strokeStyle=j?'#b3b4912e':'#b3b49169';ink.lineWidth=1.5;ink.stroke()
     }
     ink.fillStyle='#e1ce9a';ink.beginPath();ink.arc(x+148,y+53,10,0,tau);ink.fill();
     for(let j=0;j<3;j++){
      ink.strokeStyle=j===2?'#d7bf8f':'#95ada5';ink.lineWidth=4.-.45*j;ink.beginPath();
      for(let k=-6;k<=6;k++){
       const v=x+123+k*10,h=y+92+j*6-39*Math.max(0,1-Math.abs(k+1-j*.5)/4)+Math.sin(k*2.1+j)*4;
       if(k===-6)ink.moveTo(v,h);else ink.lineTo(v,h)
      }
      ink.stroke()
     }
    }
   }
   tile(0,null,false,false);tile(1,null,false,true);
   cardKeys.forEach((k,i)=>{
    tile(2+i,k,false,false);tile(8+i,k,false,true);tile(14+i,k,true,false)
   });
   for(let n=0;n<=6;n++)label(ink,n===6?'六对齐了':'已找到  '+n+' / 6',320+n%3*352,854+Math.floor(n/3)*72,36,'#dfcb9f','right');
   for(let n=0;n<2;n++)label(ink,n?'完成一局　·　可随时再来一盘':'驻车休息　/　没有倒计时',26+n*528,1074,29,'#b9c4ae')
  })
 }
 // The position of each quad is fixed in monitor space. Leave a gutter
 // between atlas cells so mipmaps cannot leak the neighbouring card.
 function makeBoard(){
  const atlas=faceAtlas(),geo=new T.BufferGeometry(),pos=[],idx=[],sizes=[];
  function rect(x,y,w,h){
   const base=pos.length/3;
   for(const [a,b] of [[0,0],[0,h],[w,h],[w,0]])pos.push((x+a)/1120-.5,.5-(y+b)/653,.00018);
   idx.push(base,base+1,base+2,base,base+2,base+3);sizes.push([w,h])
  }
  for(let i=0;i<12;i++)rect(36+i%4*263,95+Math.floor(i/4)*164,258,160);
  rect(764,23,316,62);rect(39,587,492,56);
  const uv=new T.BufferAttribute(new Float32Array(sizes.length*8),2);
  uv.setUsage(T.DynamicDrawUsage);
  geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',uv);
  // The ambient occlusion pass reads normals even on an emissive screen.
  geo.computeVertexNormals();
  const panel=new T.Mesh(geo,basic(0xffffff,{map:atlas,transparent:true,depthWrite:false}));
  panel.matrixAutoUpdate=false;panel.visible=false;scene.add(panel);
  function sample(i,x,y){
   const [w,h]=sizes[i],u=x/1056,v=1-y/1120,r=u+w/1056,b=v-h/1120;
   uv.setXY(i*4,u,v);uv.setXY(i*4+1,u,b);uv.setXY(i*4+2,r,b);uv.setXY(i*4+3,r,v)
  }
  function show(state,hot){
   if(!panel.visible){
    const pro=has('computer');
    panel.matrix.copy(faceWorld()).scale(V(pro?.538:.377,pro?.282:.213,1));
    panel.matrixWorldNeedsUpdate=true;panel.material.color.setHex(pro?0xe0e6df:0xffffff);panel.visible=true
   }
   for(let i=0;i<12;i++){
    const code=state[i],n=code==='-'?(hot===i?1:0):(code==='m'?14:hot===i?8:2)+cardKeys.indexOf(deck[i]);
    sample(i,3+n%4*264,2+Math.floor(n/4)*164)
   }
   sample(12,13+matches%3*352,823+Math.floor(matches/3)*72);
   sample(13,18+(matches===6?528:0),1046);uv.needsUpdate=true
  }
  return {show,hide(){panel.visible=false}}
 }
 let board=null;
 function drawGame(){
  if(!hasBoard()||!deck.length)return;
  const hot=usingKeys?Array.from(cards.children).indexOf(document.activeElement):touched;
  const state=Array.from(cards.children,b=>b.disabled?'m':b.className==='open'?'v':'-').join('');
  const stamp=state+hot+deck.join('');
  if(stamp===previous&&display.version===version)return;
  previous=stamp;
  if(!wrote||display.version!==version){
   wrote=true;
   ink.save();ink.setTransform(1,0,0,1,0,0);ink.globalAlpha=1;ink.shadowBlur=0;
   const grd=ink.createLinearGradient(0,0,1120,653);grd.addColorStop(0,'#1a2c30');grd.addColorStop(1,'#0d191b');ink.fillStyle=grd;ink.fillRect(0,0,1120,653);
   ink.lineJoin='round';ink.lineCap='round';
   etchedPeak(ink,64,53,.44,'#d5b981');
   label(ink,'林间小屋',122,53,41,'#f1e2c2','left','bold');
   label(ink,'第 '+S.day+' 天　 '+String(S.hour).padStart(2,'0')+':00',1070,615,30,'#d5c49b','right');
   ink.restore();display.needsUpdate=true;version=display.version
  }
  if(!board)board=makeBoard();
  board.show(state,hot);
  if(caption!==$('score').textContent){
   caption=$('score').textContent;if(matches===6)badge(caption,5.4);
   updateButtons(true)
  }
 }
 function project(){
  // A single projective transform puts the accessible 1120 x 653 grid in screen space.
  if(has('computer')){basis.makeScale(.538/1120,-.282/653,1);basis.setPosition(-.538*.5,.282*.5,0)}
  else {basis.makeScale(.377/1120,-.213/653,1);basis.setPosition(-.377*.5,.213*.5,0)}
  mat4.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(faceWorld()).multiply(basis);
  const m=mat4.elements,w=innerWidth*.5,h=innerHeight*.5,s=m[15];
  if(s<=0){cards.style.visibility='hidden';lastProjection='';return}
  const d=[w*(m[3]+m[0]),h*(m[3]-m[1]),0,m[3],w*(m[7]+m[4]),h*(m[7]-m[5]),0,m[7],0,0,s,0,w*(s+m[12]),h*(s-m[13]),0,s];
  const tag='matrix3d('+d.map(n=>(n/s).toFixed(9)).join(',')+')';
  if(tag!==lastProjection){cards.style.transform=tag;cards.style.visibility='';lastProjection=tag}
 }
 function frame(dt){
  if(!focus||!dialog.open)return;
  if(pendingPower&&awakeTime>=tipTo){pendingPower=false;shelf()}
  if(awakeTime>tipTo&&notice.classList.contains('deskShown'))notice.classList.remove('deskShown');
  if(delayUntil&&awakeTime>=delayUntil){delayUntil=0;if(wide){watch();resumeView()}}
  updateButtons();if(hasBoard())drawGame();
  if(!wide&&!hasBoard()&&modeTime>=1)return;
  const slim=clamp((1.24-cam.aspect)/.84,0,1);
  let lens=normalFov,x=pitch,y=yaw;dest.copy(pos);
  if(sideView){
   if(awakeTime>=readAt)readCharge();
   dest.set(-1.141-.049*slim,1.115+.045*slim,-.57+.23*slim);
   x=-.425+.05*slim;y=.225-.12*slim;
   lens=Math.max(36,2*Math.atan(.323/(.62+.22*slim)/cam.aspect)*180/pi)
  }else if(wide){
   if(drinkingAtGlass&&!living.busy){drinkingAtGlass=false;resumeView()}
   if(drinkingAtGlass){
    dest.set(-.13,1.199,-.423);lens=64+slim*29;x=-.045;y=0
   }else if(closeUp&&tracking){
    frameCar();dest.copy(eye);x=tilt;y=angle;
    lens=2*Math.atan(Math.max(.112,.156/cam.aspect))*180/pi
   }else if(closeUp&&replying&&!atSignal){
    // Give both towers a margin. A vertical FoV alone cropped both ends on phones.
    // Keep a real perspective projection so the glass, the hands and picking agree.
    dest.set(-.127,1.27,-.60);
    const spanLens=2*Math.atan(.745/cam.aspect)*180/pi;
    lens=Math.max(55,Math.min(128,spanLens));
    x=tilt;y=angle-lerp(.137,.047,T.MathUtils.smoothstep(cam.aspect,1.39,1.93))
   }
   else if(closeUp){dest.copy(eye);lens=atSignal==='kitchen'?8+slim*6:atSignal?39+slim*22:50+slim*16}
   else{dest.set(-.13,1.199,-.423);lens=64+slim*16}
   if(!drinkingAtGlass&&!(closeUp&&replying&&!atSignal)){x=tilt;y=angle}
   // In a narrow port view keep both the ship and the old high-water line.
   const gauge=closeUp&&atSignal&&S.site===1&&!S.detour&&!citySky&&northPier.tideGauge;
   if(gauge){
    const bearing=Math.atan2(eye.x-gauge.x,eye.z-gauge.z);
    const span=angle-bearing+.132,half=Math.atan(Math.tan(lens*pi/360)*cam.aspect);
    const pan=clamp(span-half,0,Math.max(0,(angle-bearing)*.49));
    y-=pan;
    lens=clamp(Math.atan(Math.tan(span-pan)/cam.aspect)*360/pi,lens,98)
   }
  }else if(hasBoard()){
   const pro=has('computer');
   if(magnify){
    zoomAt.set(0,0,.51).applyMatrix4(faceWorld());dest.copy(zoomAt);x=pro?-.127:-.234;y=pro?.252:.275;
    lens=2*Math.atan(Math.max((pro?.282:.213)/(2*.51*.64),(pro?.538:.377)/(2*.51*.88*cam.aspect)))*180/pi
   }else{
    const room=T.MathUtils.smoothstep(cam.aspect,1.25,1.8);
    dest.set(lerp(-.315+room*.048,-.40,slim),1.165-room*.019,-.641+slim*.085+room*.052);x=-.185;y=lerp(.109-room*.048,pro?.34:.395,slim);
    lens=Math.max(57+slim*14,2*Math.atan((pro?.324:.265)/(.88*cam.aspect))*180/pi)
   }
  }
  modeTime=Math.min(1,modeTime+dt/(wide?.79:.67));
  const f=modeTime**2*(3-2*modeTime);
  cam.position.lerpVectors(from,dest,f);cam.rotation.set(lerp(oldPitch,x,f),lerp(oldYaw,y,f),0,'YXZ');cam.fov=lerp(oldFov,lens,f);
  lastDeskEye.copy(cam.position);lastDeskPitch=cam.rotation.x;lastDeskYaw=cam.rotation.y;lastDeskLens=cam.fov;
  cam.updateProjectionMatrix();cam.updateMatrixWorld();if(hasBoard()&&!wide&&!sideView)project()
 }
 cards.addEventListener('pointerover',e=>{usingKeys=false;touched=Array.from(cards.children).indexOf(e.target.closest('button'))});
 cards.addEventListener('pointerleave',()=>touched=-1);
 const cast=new T.Raycaster(),hoverPoint=V(),lampReach=items.find(item=>item.kind==='light').bounds,cupReach=new T.Box3(V(cupX-.071,top,cupZ-.073),V(cupX+.114,top+.158,cupZ+.073));
 function reading(){
  const line=turnReading();
  badge(line,line.startsWith('阅读灯')?1.8:4)
 }
 function deskItem(e){
  if(sideView||modeTime<.99||magnify&&!wide||e.target.closest('button'))return '';
  cast.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  if(closeUp&&!windowBlinds()){
   const g=objectByGlass(cast.ray);if(g&&(!has('computer')||!cast.ray.intersectBox(lampReach,hoverPoint)))return g.kind;
   if(fieldPick(cast.ray))return 'landmark'
  }
  if(!charge.hidden&&usbStationPick(cast.ray)<Infinity)return 'station';
  if(!closeUp&&!living.busy&&cast.ray.intersectBox(cupReach,hoverPoint))return 'cup';
  if(cast.ray.intersectBox(lampReach,hoverPoint))return 'lamp';
  if(!wide&&e.clientY<innerHeight*.405)return 'sky';
  return ''
 }
 dialog.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||!dialog.classList.contains('deskScene'))return;
  if(sideView){if(dialog.classList.contains('deskClean'))cleanView();return}
  if(dragging)return;
  if(wide&&(e.shiftKey||cleaning)&&startInk(e))return;
  const object=deskItem(e);
  if(object==='station')e.preventDefault();
  dragging={id:e.pointerId,x:e.clientX,y:e.clientY,n:0,object};dialog.setPointerCapture(e.pointerId);
 });
 dialog.addEventListener('pointermove',e=>{
  const d=dragging; if(!d){if(dialog.classList.contains('deskScene')&&e.pointerType!=='touch')dialog.classList.toggle('deskHover',!!deskItem(e));return}
  if(d.id!==e.pointerId)return;
  if(d.ink){paneCloth.dab(e);return}
  const a=e.clientX-d.x,b=e.clientY-d.y;d.n+=Math.abs(a)+Math.abs(b);d.x=e.clientX;d.y=e.clientY;
  if(d.n>6){if(!wide){if(d.object!=='sky')return;watch('drag');dragging=d}delayUntil=0;
   if(closeUp&&tracking){
    startTween();tracking=false;returnToSpan=true;angle+=lerp(.137,.047,T.MathUtils.smoothstep(cam.aspect,1.39,1.93));
    shelf();notice.classList.remove('deskShown')
   }
   if(closeUp&&(atSignal||pendingPower)){atSignal=false;pendingPower=false;startTween();shelf();notice.classList.remove('deskShown')}
   const gain=closeUp?.00197:.0032;angle=clamp(angle-a*gain,closeUp?-1.18:-1.67,closeUp?1.18:1.67);tilt=clamp(tilt-b*gain,closeUp?-.49:-1.23,closeUp?.79:1.21)}
 });
 dialog.addEventListener('pointercancel',stopInk);
 dialog.addEventListener('pointerup',e=>{
  if(!dragging||dragging.id!==e.pointerId)return;
  if(dragging.ink){stopInk(e);return}
  const tap=dragging.n<7,item=dragging.object;dragging=null;
  if(!tap)return;
  if(dialog.classList.contains('deskClean')&&touch){cleanView();return}
  if(item==='station'){peek();return}
  if(item==='cup'){drinkNow();return}
  if(item==='lamp'){reading();return}
  if(dialog.classList.contains('deskClean')){dialog.classList.remove('deskClean');return}
  if(closeUp){
   if((tracking||returnToSpan)&&!cleaning){panorama();shelf();return}
   if(item==='landmark'){if(!atSignal)aim.onclick();else signalNote()}
   else if(item==='shiftframe'||item==='misttoggle'||item==='snowSwitch')doWork(item);
   else if(pendingPower){pendingPower=false;shelf();notice.classList.remove('deskShown')}
   else if(!cleaning)approach()
   return
  }
  if(wide||item==='sky')watch('tap')
 });
 window.addEventListener('keydown',e=>{
  if(!dialog.open||e.ctrlKey||e.altKey||e.metaKey)return;
  const k=e.code;
  if((k==='Digit4'||k==='Numpad4')&&!charge.hidden||sideView&&(k==='Escape'||k==='Space')){
   e.stopImmediatePropagation();e.preventDefault();if(!e.repeat)peek();return
  }
  if(k==='Tab'){usingKeys=true;return}
  if(sideView&&['KeyT','KeyQ','KeyZ','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(k)){
   e.stopImmediatePropagation();e.preventDefault();
   if(!e.repeat&&(k==='KeyT'||k==='KeyQ')){peek();if(k==='KeyT')drinkNow();else approach(true)}
   return
  }
  if(!['Space','KeyT','KeyM','KeyL','KeyR','KeyP','KeyZ','KeyH','KeyK','KeyQ','ArrowUp','ArrowLeft','ArrowDown','ArrowRight'].includes(k))return;
  if(k.startsWith('Arrow')&&(!hasBoard()||wide))return;
  e.stopImmediatePropagation();e.preventDefault();if(e.repeat&&!k.startsWith('Arrow'))return;
  if(k==='KeyT'&&e.shiftKey){if(!living.busy){closeModal();cafe.show()}}
  else if(k==='KeyT')drinkNow();
  else if(k==='KeyH'&&dialog.classList.contains('deskScene'))cleanView();
  else if(k==='KeyM')sound();
  else if(k==='KeyK'){
   if(!has('photo')){badge('先在建造的数码分类添置电子相框。');return}
   snapshotWanted=S;badge('已按下快门　·　照片可在旅记里查看。',1.7)
  }
  else if(k==='KeyP')closeModal();
  else if(k==='KeyL'){if(e.shiftKey)reading();else toggleL()}
  else if(k==='KeyR'&&!S.event){weather();shelf()}
  else if(k==='KeyQ'){if(closeUp)aim.onclick();else approach(true)}
  else if(k==='KeyZ'&&(wide||hasBoard()))zoom.click();
  else if(k==='Space'||k==='KeyH')watch('space');
  else if(k.startsWith('Arrow')){
   usingKeys=true;const list=Array.from(cards.children);
   let i=list.indexOf(document.activeElement),step=({ArrowRight:1,ArrowLeft:-1,ArrowUp:-4,ArrowDown:4})[k];
   if(i<0)i=-step;
   for(let n=0;n<12;n++){i=(12+i+step)%12;if(!list[i].disabled){list[i].focus({preventScroll:true});break}}
  }
 },true);
 return {enter,returnHome,frame,end,snowView,cardNote,get playingCards(){return focus&&dialog.open&&hasBoard()},letter: ()=>badge('夜班车进站了。白姨的回信收在旅记里。',5)}
})();