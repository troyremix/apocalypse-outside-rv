// Real overhead view of the room. Drag distances use a floor plane, not
// the height of the picked cushion. Cancel never has to restore a save.
const bayEditor=(()=>{
 const plan=rvModsMod.bay;
 const dialog=document.createElement('dialog');
 dialog.id='bayEdit';dialog.setAttribute('aria-label','布置听雪舱');
 dialog.innerHTML=`
  <div class="bayTitle"><div><small>二层　/　7.8 ㎡</small><h2>听雪舱</h2></div><span id="bayTrial">试住</span><button id="bayCancel">取消 <kbd>Esc</kbd></button></div>
  <div id="bayPlan" aria-label="在地板上拖动摇椅或矮柜"><i id="bayMat"></i><span id="bayLane">通　道</span><i id="bayOutline"></i><span id="bayArrow">↓</span></div>
  <section>
   <div class="bayRow"><button id="bayChair">摇椅</button><button id="bayCabinet">储物矮柜</button><span id="bayDetails"></span><button id="bayUndo">撤销</button></div>
   <div class="bayRow"><button id="bayWindow">朝向大窗</button><button id="baySide">朝向侧窗</button><button id="bayRotate">转向 <kbd>R</kbd></button><button id="bayFold">收起</button></div>
   <div class="bayRow" id="bayKit"><b id="bayItem">折叠茶桌</b><span id="bayPrice"></span><button id="bayTray"></button></div>
   <div class="bayRow"><div id="bayHint" role="status"></div><button id="bayApply">摆好了</button></div>
  </section>`;
 body.append(dialog);
 const area=$('bayPlan'),arrow=$('bayArrow'),lane=$('bayLane'),hint=$('bayHint'),outline=$('bayOutline');
 const cast=new T.Raycaster(),floor=new T.Plane(V(0,1,0),-2.60),history=[];
 let owner,preview,draft=null,drag=null,size=null,tray=0,cabinet=null,wood=false;
 const active=()=>owner===S&&dialog.open&&rigPreview===preview;
 const same=(a,b)=>String(a)===String(b);
 const selected=()=>wood?(cabinet?.length?cabinet:null):draft;
 const state=()=>({draft,tray,cabinet,wood});
 const restore=s=>{({draft,tray,cabinet,wood}=s)};
 const order=()=>snowBay.quote(draft?tray:snowBay.status(),cabinet);
 function draw(line='',warning=false){
  const p=selected(),rect=wood?plan.cabinetBounds:plan.bounds;
  const away=wood&&snowBay.elsewhere();
  $('bayWindow').disabled=$('baySide').disabled=away;
  $('bayChair').setAttribute('aria-pressed',String(!wood));
  $('bayCabinet').setAttribute('aria-pressed',String(wood));
  $('bayWindow').textContent=wood?'靠门试摆':'朝向大窗';
  $('baySide').textContent=wood?'窗边试摆':'朝向侧窗';
  $('bayDetails').textContent=away?'已在冬储舱':p?['朝大窗','朝右窗','朝舱门','朝左窗'][p[2]]+' · 距大窗 '+Math.round((4.15-rect(p)[3])*100)+' cm':wood&&!cabinet?'未制作':'已收起';
  $('bayRotate').disabled=$('bayFold').disabled=!p;
  $('bayUndo').disabled=!history.length;
  const owned=snowBay.status(),purchase=!!(draft&&tray&&!owned),trial=snowBay.temporary(),cost=order();
  const making=!!Object.keys(cost).length,missing=trial?'':shortOf(cost),both=purchase&&cabinet?.length&&!snowBay.storage();
  const ok=trial||owned||affordable(snowBay.quote(2,cabinet));
  const action=$('bayTray');
  action.hidden=wood;
  action.disabled=!draft||(!ok&&!purchase);
  action.textContent=owned?(tray===2?'收桌':'展开'):purchase?'取消加装':trial?'试装':'加装';
  $('bayItem').textContent=both?'两件合计':wood?'胡桃木矮柜':'折叠茶桌';
  const price=wood?plan.cabinetCost:plan.trayCost;
  $('bayPrice').textContent=both?(trial?'试装免费':missing||joinGoods(cost)):
   wood&&snowBay.storage()?'已制作 · 收放免费':!wood&&!draft?(owned?'随摇椅收好':'先摆好摇椅'):
   !wood&&owned?'Shift + E 收放':trial?'试装免费':shortOf(wood?price:snowBay.quote(2,cabinet))||joinGoods(price);
  $('bayApply').disabled=!!missing;
  $('bayApply').textContent=trial?'试试看':making?'制作并摆好':draft||cabinet?.length?'摆好了':'留空';
  $('bayTrial').hidden=!trial;
  hint.classList.toggle('warn',warning||!!missing);
  hint.textContent=line||(away?(winterRoom.enabled?'到冬储舱拉开抽屉，再选搬回。':'装回冬储舱后可以搬回矮柜。'):missing?(wood||both?'可以先试摆，补齐材料再制作。':missing+'。'):making&&!trial?'确认后扣除 '+joinGoods(cost)+'。':
   p?'拖动家具，方向键每次移动 5 厘米。':wood?'选个位置试摆，再拖动调整。':'选一扇窗摆下摇椅，也可以留空。');
  arrow.hidden=outline.hidden=!p;
  if(p)arrow.style.transform='translate(-50%,-50%) rotate('+(-90*p[2])+'deg)';
  size=null
 }
 function remember(old){
  if(same(old.draft,draft)&&same(old.cabinet,cabinet)&&old.tray===tray)return;
  history.push(old);if(history.length>32)history.shift()
 }
 function change(p){
  const old=state();
  let line='';
  if(p){
   const fit=wood?plan.fitCabinet:plan.fit,rect=wood?plan.cabinetBounds:plan.bounds;
   const snapped=fit(p);
   if(!same(p,snapped)){
    line=rect(p)[0]<.52?'左侧留作通道，家具已停在安全位置。':'已到窗边，给家具留点距离。';
    if(!drag)return draw(line,true);
    p=snapped
   }
  }
  const conflict=wood?plan.cabinetConflict(draft,p):plan.cabinetConflict(p,cabinet);
  if(conflict)return draw(conflict,true);
  if(wood)cabinet=p||(snowBay.storage()?[]:null);
  else draft=p;
  if(!drag)remember(old);draw(line,!!line)
 }
 function open(item){
  if(!snowBay.inside||inMotion||flight.active||terminal||tour.active)return;
  if(player==='rocker'&&living.busy)return msg('等杯子放稳再布置摇椅。');
  owner=S;preview=rigPreview;draft=snowBay.layout();tray=snowBay.status();history.length=0;
  cabinet=snowBay.storage();wood=item==='cabinet';draw();modal('bayEdit');position()
 }
 function clearView(){
  if(!owner)return;
  owner=preview=drag=draft=cabinet=size=null;history.length=0;
  cam.clearViewOffset()
 }
 function leave(){clearView();closeModal()}
 function apply(){
  if(!active()||!snowBay.inside){leave();return}
  const trying=!!preview||storedTrip||fieldTrial;
  const n=draft?tray:snowBay.status(),purchase=n&&!snowBay.status();
  const cost=order(),built=cabinet?.length&&!snowBay.storage();
  if(!trying&&!affordable(cost)){draw(shortOf(cost),true);return}
  const changed=!same(draft,snowBay.layout())||n!==snowBay.status()||!same(cabinet,snowBay.storage());
  if(changed&&!snowBay.arrange(draft,n,cabinet)){
   draw('保存失败，原布置已保留。可重试或取消。',true);return
  }
  const p=draft,placed=!!cabinet?.length,hasCabinet=!!cabinet;
  leave();ui();
  if(changed)cue('latch');
  if(wood&&snowBay.elsewhere())return msg('矮柜留在冬储舱。按 Z 重新布置。');
  if(built||wood&&hasCabinet)return msg((trying?'仅本次体验　·　':'')+(placed?(purchase?'茶桌与矮柜已装好':'矮柜已摆好'):'矮柜已收好')+'　·　Z 重新布置',2850);
  if(purchase)return msg((trying?'仅本次体验':'折叠茶桌已装好')+'　·　坐下按 Shift + E 收放，低头看桌面。',3150);
  msg((trying?'仅本次体验　·　':'')+(p?player==='rocker'?'按 E 轻轻摇一摇':'对准摇椅按 E 坐下，按 Z 重新布置。':placed?'摇椅已收好，矮柜留在原位。':'空舱已留好，按 Z 随时摆回摇椅。'),2720)
 }
 function position(){
  const w=innerWidth,h=innerHeight;
  if(!size||w!==size.w||h!==size.h){
   const box=area.getBoundingClientRect(),cx=box.left+box.width/2,cy=box.top+box.height/2;
   const factor=Math.min(box.width/3.45,box.height/3.29);
   size={w,h,factor,x:w*.5-cx,y:h*.5-cy,fov:2*Math.atan(h/(2*9.5*factor))*180/pi};
   const mat=$('bayMat');
   mat.style.width=(factor*3.29)+'px';mat.style.height=(factor*3.068)+'px';
   lane.style.left=(cx-box.left-.82*factor)+'px';lane.style.top='52%';
   lane.style.height=(factor*2.13)+'px'
  }
  cam.position.set(.9,12.10,2.80);cam.rotation.set(-Q,0,0,'YXZ');
  cam.fov=size.fov;cam.setViewOffset(w,h,size.x,size.y,w,h);cam.updateMatrixWorld();
  const item=selected();
  if(item){
   const [l,r,b,f]=(wood?plan.cabinetBounds:plan.bounds)(item);
   const tl=V(l,3.23,b).project(cam),br=V(r,3.23,f).project(cam);
   outline.style.left=(50+tl.x*50)+'vw';outline.style.top=(50-tl.y*50)+'dvh';
   outline.style.width=((br.x-tl.x)*50)+'vw';outline.style.height=((tl.y-br.y)*50)+'dvh';
   const a=item[2]*Q,d=wood?.13:.354,x=item[0]/100+d*Math.sin(a),z=item[1]/100+d*Math.cos(a);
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
  if(e.button!==0||drag)return;
  const start=floorPoint(e);if(!start)return;
  const onSeat=plan.blocked(draft,start.x,start.z),onBox=plan.cabinetBlocked(cabinet,start.x,start.z);
  if(!onSeat&&!onBox)return;
  if(onSeat&&onBox){
   const [l,r,b,f]=plan.cabinetBounds(cabinet,4);
   wood=start.x>=l&&start.x<=r&&start.z>=b&&start.z<=f
  }else wood=onBox;
  // Freeze the scale for this gesture. Selecting another item or wrapping a
  // warning can resize the plan, even while the pointer stays still.
  if(!size)position();
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,factor:size.factor,old:state(),item:selected()};
  area.setPointerCapture(e.pointerId);draw()
 };
 area.onpointermove=e=>{
  if(e.pointerId!==drag?.id)return;
  const [x,z,t]=drag.item;
  change(plan.snap(x/100+(e.clientX-drag.x)/drag.factor,z/100+(e.clientY-drag.y)/drag.factor,t))
 };
 area.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  remember(drag.old);drag=null;draw(hint.classList.contains('warn')?'已停在最近可放的位置。':'')
 };
 area.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  restore(drag.old);drag=null;draw('已取消这次拖动。')
 };
 function undo(){if(history.length){restore(history.pop());draw('已撤销上一步。')}}
 $('bayTray').onclick=()=>{
  if(!draft||!active())return;
  const old=state();
  tray=snowBay.status()?3-tray:tray?0:2;
  remember(old);
  draw(tray&&!snowBay.status()?(snowBay.temporary()?'试装不消耗材料。':'确认摆放时扣料，之后收放免费。'):'')
 };
 function turn(){
  const p=selected();if(!p)return;
  change(wood?plan.fitCabinet([p[0],p[1],(p[2]+3)%4]):plan.turnRight(p))
 }
 function preset(window){
  if(!wood)return change([...(window?plan.sideSeat:plan.windowSeat)]);
  const p=plan.findCabinet(draft,window);
  if(p)change(p);else draw('这里摆不下，请先移动摇椅。',true)
 }
 $('bayChair').onclick=()=>{wood=false;draw()};
 $('bayCabinet').onclick=()=>{wood=true;draw()};
 $('bayWindow').onclick=()=>preset(false);
 $('baySide').onclick=()=>preset(true);
 $('bayRotate').onclick=turn;$('bayFold').onclick=()=>change(null);
 $('bayUndo').onclick=undo;$('bayApply').onclick=apply;$('bayCancel').onclick=leave;
 dialog.addEventListener('click',e=>{if(drag)e.stopPropagation()},true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();leave()});
 dialog.addEventListener('close',()=>{if(!dialog.open)clearView()});
 const steps={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};
 addEventListener('keydown',e=>{
  if(!dialog.open||e.altKey||drag)return;
  const delta=steps[e.code],p=selected();
  if(delta&&p){e.preventDefault();change([p[0]+delta[0],p[1]+delta[1],p[2]])}
  if(e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){e.preventDefault();turn()}
  if(e.code==='KeyZ'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(e.ctrlKey||e.metaKey)undo();else leave()}
 },true);
 return {open,get active(){return active()},get draft(){return draft},get tray(){return tray},get cabinet(){return cabinet}}
})();
