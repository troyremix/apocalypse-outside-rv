// Real overhead view of the room. Drag distances use a floor plane, not
// the height of the picked cushion. Cancel never has to restore a save.
const bayEditor=(()=>{
 const plan=rvModsMod.bay;
 const dialog=document.createElement('dialog');
 dialog.id='bayEdit';dialog.setAttribute('aria-label','布置听雪舱');
 dialog.innerHTML=`
  <div class="bayTitle"><div><small>二层　/　7.8 ㎡</small><h2>听雪舱</h2></div><span id="bayTrial">试住</span><button id="bayCancel">取消 <kbd>Esc</kbd></button></div>
  <div id="bayPlan" aria-label="在地板上拖动胡桃木摇椅"><i id="bayMat"></i><span id="bayLane">通　道</span><span id="bayArrow">↓</span></div>
  <section>
   <div class="bayRow"><b>胡桃木摇椅</b><span id="bayDetails"></span><button id="bayUndo">撤销</button></div>
   <div class="bayRow"><button id="bayWindow">朝向大窗</button><button id="baySide">朝向侧窗</button><button id="bayRotate">转向 <kbd>R</kbd></button><button id="bayFold">收起</button></div>
   <div class="bayRow" id="bayKit"><b>折叠茶桌</b><span id="bayPrice"></span><button id="bayTray"></button></div>
   <div class="bayRow"><div id="bayHint" role="status"></div><button id="bayApply">摆好了</button></div>
  </section>`;
 body.append(dialog);
 const area=$('bayPlan'),arrow=$('bayArrow'),lane=$('bayLane'),hint=$('bayHint');
 const cast=new T.Raycaster(),floor=new T.Plane(V(0,1,0),-2.60),history=[];
 let owner,preview,draft=null,drag=null,size=null,tray=0;
 const active=()=>owner===S&&dialog.open&&rigPreview===preview;
 const same=(a,b)=>String(a)===String(b);
 function draw(line='',warning=false){
  $('bayDetails').textContent=draft?['大窗','右窗','星空舱','左窗'][draft[2]]+'　·　'+Math.round((4.15-plan.bounds(draft)[3])*100)+' cm 至大窗':'空舱';
  $('bayRotate').disabled=$('bayFold').disabled=!draft;
  $('bayUndo').disabled=!history.length;
  const owned=snowBay.status(),purchase=!!(draft&&tray&&!owned),trial=snowBay.temporary();
  const ok=trial||owned||affordable(plan.trayCost);
  const action=$('bayTray');
  action.disabled=!draft||(!ok&&!purchase);
  action.textContent=owned?(tray===2?'收桌':'展开'):purchase?'取消加装':trial?'试装':'加装';
  $('bayPrice').textContent=!draft?(owned?'随摇椅收好':'先摆好摇椅'):owned?'Shift + E 收放':trial?'试装免费':!ok?shortOf(plan.trayCost):'金属 2 · 织物 1';
  $('bayApply').textContent=preview?'试试看':purchase&&!trial?'制作并摆好':draft?'摆好了':'留空';
  $('bayTrial').hidden=!(preview||storedTrip||fieldTrial);
  hint.classList.toggle('warn',warning);
  hint.textContent=line||(draft?'拖动摇椅，方向键每次移动 5 厘米。':'选一扇窗摆下摇椅，也可以留空。');
  arrow.hidden=!draft;
  if(draft)arrow.style.transform='translate(-50%,-50%) rotate('+(-90*draft[2])+'deg)'
 }
 function remember(old,prev=tray){
  if(same(old,draft)&&prev===tray)return;
  history.push({draft:old,tray:prev});if(history.length>32)history.shift()
 }
 function change(p){
  if(p&&!plan.valid(p)){
   if(drag)draft=plan.fit(p);
   const aisle=plan.bounds(p)[0]<.52;
   draw(aisle?'左侧留作通道，摇椅已停在安全位置。':'已到窗边，给椅背和弧形底座留点距离。',true);return
  }
  const old=draft;draft=p;if(!drag)remember(old);draw()
 }
 function open(){
  if(!snowBay.inside||inMotion||flight.active||terminal||tour.active)return;
  if(player==='rocker'&&living.busy)return msg('等杯子放稳再布置摇椅。');
  owner=S;preview=rigPreview;draft=snowBay.layout();tray=snowBay.status();history.length=0;
  size=null;draw();modal('bayEdit');position()
 }
 function clearView(){
  if(!owner)return;
  owner=preview=drag=draft=size=null;history.length=0;
  cam.clearViewOffset()
 }
 function leave(){clearView();closeModal()}
 function apply(){
  if(!active()||!snowBay.inside){leave();return}
  const trying=!!preview||storedTrip||fieldTrial;
  const n=draft?tray:snowBay.status(),purchase=n&&!snowBay.status();
  if(purchase&&!trying&&!affordable(plan.trayCost)){draw(shortOf(plan.trayCost),true);return}
  const changed=!same(draft,snowBay.layout())||n!==snowBay.status();
  if(changed&&!snowBay.arrange(draft,n)){
   draw('保存失败，原布置已保留。可重试或取消。',true);return
  }
  const p=draft;
  leave();ui();
  if(changed)cue('latch');
  if(purchase)return msg((trying?'仅本次体验':'折叠茶桌已装好')+'　·　坐下按 Shift + E 收放，低头看桌面。',3150);
  msg((trying?'仅本次体验　·　':'')+(p?player==='rocker'?'按 E 轻轻摇一摇':'对准摇椅按 E 坐下，按 Z 重新布置。':'空舱已留好，按 Z 随时摆回摇椅。'),2720)
 }
 function position(){
  const w=innerWidth,h=innerHeight;
  if(!size||w!==size.w||h!==size.h){
   const box=area.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
   const factor=Math.min(box.width/3.45,box.height/3.29);
   size={w,h,x:w*.5-cx,y:h*.5-cy,fov:2*Math.atan(h/(2*9.5*factor))*180/pi};
   const mat=$('bayMat');
   mat.style.width=(factor*3.29)+'px';mat.style.height=(factor*3.068)+'px';
   lane.style.left=(cx-box.left-.82*factor)+'px';lane.style.top='52%';
   lane.style.height=(factor*2.13)+'px'
  }
  cam.position.set(.9,12.10,2.80);cam.rotation.set(-Q,0,0,'YXZ');
  cam.fov=size.fov;cam.setViewOffset(w,h,size.x,size.y,w,h);cam.updateMatrixWorld();
  if(draft){
   const a=draft[2]*Q,x=draft[0]/100+.354*Math.sin(a),z=draft[1]/100+.354*Math.cos(a);
   const p=V(x,3.21,z).project(cam);
   arrow.style.left=(50+p.x*50)+'vw';arrow.style.top=(50-p.y*50)+'dvh'
  }
 }
 animators.push(()=>{
  if(!owner)return;
  if(!dialog.open){clearView();return}
  if(!active()||!snowBay.inside){leave();return}
  position()
 });
 function floorPoint(e){
  cast.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  return cast.ray.intersectPlane(floor,V())
 }
 area.addEventListener('touchstart',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});
 area.onpointerdown=e=>{
  if(!draft||e.button!==0||drag)return;
  const start=floorPoint(e);if(!start||!plan.blocked(draft,start.x,start.z))return;
  drag={id:e.pointerId,start,old:draft};area.setPointerCapture(e.pointerId)
 };
 area.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const pt=floorPoint(e);if(!pt)return;
  const [x,z,t]=drag.old;
  change(plan.snap(x/100+pt.x-drag.start.x,z/100+pt.z-drag.start.z,t))
 };
 area.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  remember(drag.old);drag=null;draw(hint.classList.contains('warn')?'已停在最近可放的位置。':'')
 };
 area.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  draft=drag.old;drag=null;draw('已取消这次拖动。')
 };
 function undo(){if(history.length){({draft,tray}=history.pop());draw('已撤销上一步。')}}
 $('bayTray').onclick=()=>{
  if(!draft||!active())return;
  const old=tray;
  tray=snowBay.status()?3-tray:tray?0:2;
  remember(draft,old);
  draw(tray&&!snowBay.status()?(snowBay.temporary()?'试装不消耗材料。':'确认摆放时扣料，之后收放免费。'):'')
 };
 function turn(){if(draft)change(plan.turnRight(draft))}
 $('bayWindow').onclick=()=>change([...plan.windowSeat]);
 $('baySide').onclick=()=>change([...plan.sideSeat]);
 $('bayRotate').onclick=turn;$('bayFold').onclick=()=>change(null);
 $('bayUndo').onclick=undo;$('bayApply').onclick=apply;$('bayCancel').onclick=leave;
 dialog.addEventListener('click',e=>{if(drag)e.stopPropagation()},true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();leave()});
 dialog.addEventListener('close',()=>{if(!dialog.open)clearView()});
 const steps={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};
 addEventListener('keydown',e=>{
  if(!dialog.open||e.altKey||drag)return;
  const delta=steps[e.code];
  if(delta&&draft){e.preventDefault();change([draft[0]+delta[0],draft[1]+delta[1],draft[2]])}
  if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();turn()}
  if(e.code==='KeyZ'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey)undo();else leave()}
 },true);
 return {open,get active(){return active()},get draft(){return draft},get tray(){return tray}}
})();
