// Seated table arrangement. During preview the scene reads an immutable
// draft. Only the confirm button may change the active trip.
const diningEditor=(()=>{
 const dialog=document.createElement('dialog');
 dialog.id='dineEdit';dialog.setAttribute('aria-label','布置窗边餐桌');
 dialog.innerHTML=`
  <div class="dineHead"><h2>窗边餐桌</h2><button id="dineView">坐着看</button><button id="dineCancel" aria-label="取消布置">取消 <kbd>Esc</kbd></button></div>
  <div id="dineSurface" aria-label="拖动餐灯或调味盘"></div>
  <section class="dineTools">
   <div id="dineHint" role="status"></div>
   <div class="dineBar">
    <div class="dineSelect"><button id="dineLamp">${svg('lamp')}餐灯</button><button id="dineTray"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M2 17h20l-2 3H4zM5 17V9h5v8M6 6h3M14 17l1-6-1-4h5l-1 4 1 6M15 4h3"/></svg>调味盘</button></div>
    <button id="dineSwitch">换到右侧</button>
    <div class="dineSteps">${['Left','Up','Down','Right'].map((d,i)=>'<button id="dine'+d+'" aria-label="向'+'左前后右'[i]+'移动一厘米">'+'←↑↓→'[i]+'</button>').join('')}</div>
    <div class="dineEnds"><button id="dineUndo">撤销</button><button id="dineReset">复原</button><button id="dineApply">摆好了</button></div>
   </div>
  </section>`;
 body.append(dialog);
 const area=$('dineSurface'),label=$('dineHint'),names={lamp:'餐灯',tray:'调味盘'};
 const cast=new T.Raycaster(),plane=new T.Plane(V(0,1,0)),history=[];
 const same=(p,q)=>p.lamp[0]===q.lamp[0]&&p.lamp[1]===q.lamp[1]&&p.tray[0]===q.tray[0]&&p.tray[1]===q.tray[1];
 let session=null,draft=null,selected='lamp',drag=null,seated=false,view=null;
 function draw(line='',warn=false){
  $('dineLamp').setAttribute('aria-pressed',String(selected==='lamp'));
  $('dineTray').setAttribute('aria-pressed',String(selected==='tray'));
  $('dineSwitch').textContent=draft[selected][0]<0?'换到右侧':'换到左侧';
  $('dineUndo').disabled=!history.length;
  $('dineReset').disabled=same(draft,settlementsMod.defaultDining());
  label.classList.toggle('blocked',warn);
  label.textContent=line||(seated?'从座位看摆设，可继续用方向键微调。':'拖动餐灯或调味盘，方向键每次挪动 1 厘米。')
 }
 function mark(old){
  if(same(old,draft))return;
  history.push({old,selected});if(history.length>40)history.shift();
  cue('cupDown')
 }
 function tryPlan(next,from){
  const why=settlementsMod.diningBlock(next);
  if(why){draw(why,true);return}
  if(same(next,draft)){if(label.classList.contains('blocked'))draw();return}
  draft=next;winterSeat.position(next);
  if(!drag)mark(from);
  const [x,z]=draft[selected],moved=Math.round(Math.hypot(x-from[selected][0],z-from[selected][1])/10);
  draw(moved?names[selected]+'移到'+(x<0?'左':'右')+'侧　·　移动 '+moved+' 厘米':'')
 }
 function step(dx,dz){
  if(drag)return;
  const [x,z]=draft[selected];
  tryPlan({...draft,[selected]:[x+dx*10,z+dz*10]},draft)
 }
 function switchSide(){
  const right=draft[selected][0]<0;
  const options=selected==='lamp'?
    (right?[[547,-1156],[355,-1156],[566,-1096]]:[[-576,-1156],[-355,-1156]]):
    (right?[[561,-1144],[572,-1174]]:[[-364,-1154],[-563,-1154]]);
  const next=options.map(p=>({...draft,[selected]:p})).find(plan=>!settlementsMod.diningBlock(plan));
  if(next)return tryPlan(next,draft);
  // Both pieces fit on either side if the other one makes room. Undo as one action.
  const old=draft;
  draft=right?{lamp:[355,-1156],tray:[561,-1144]}:settlementsMod.defaultDining();
  mark(old);winterSeat.position(draft);draw('另一件也挪了挪，给它腾出了位置。')
 }
 function open(key='lamp'){
  if(inMotion||S.travel||flight.active||dialog.open)return;
  if(!winterSeat.dining||rigPreview)return msg('按 2 安装餐座并退出试装后，就能布置餐桌。');
  if(living.busy)return msg('等杯子放稳再布置。');
  if(terminal)closeModal();
  selected=key;session=S;draft=S.diningLayout;history.length=0;
  seated=false;area.classList.remove('seated');view=null;$('dineView').textContent='坐着看';
  draw();modal('dineEdit');preview()
 }
 function clearPreview(){
  if(!session)return;
  drag=session=draft=view=null;history.length=0;
  cam.clearViewOffset();winterSeat.position(S.diningLayout)
 }
 function leave(){clearPreview();closeModal()}
 function apply(){
  if(session!==S||!winterSeat.dining||rigPreview){leave();return}
  if(same(draft,S.diningLayout)){leave();return}
  const old=S.diningLayout;S.diningLayout=settlementsMod.restoreDining(draft);
  const trial=storedTrip||fieldTrial;
  if(!trial&&!saveRoad()){
   S.diningLayout=old;
   draw('保存失败，原布置已保留。可重试或取消。',true);return
  }
  leave();cue('clothTrack');msg(trial?'已在本次体验中摆好。':'餐桌摆好了。',1900)
 }
 function undo(){
  const last=history.pop();if(!last)return;
  selected=last.selected;draft=last.old;winterSeat.position(draft);draw('已撤销上一步。')
 }
 function preview(){
  const w=innerWidth,h=innerHeight;
  if(!view||view.w!==w||view.h!==h){
   const rect=area.getBoundingClientRect();
   const size=Math.max(1.02*h/rect.height,1.94*h/rect.width);
   view={w,h,offset:h*.5-rect.top-rect.height*.5,fov:2*Math.atan(size/(2*Math.hypot(1.22,.47)))*180/pi}
  }
  const table=winterSeat.serving;
  cam.position.set(table.x,table.y+1.27,table.z+.43);
  cam.lookAt(table.x,table.y+.05,table.z-.04);
  cam.fov=view.fov;cam.setViewOffset(w,h,0,view.offset,w,h);cam.updateMatrixWorld()
 }
 animators.push(()=>{
  if(!session)return;
  if(!dialog.open){clearPreview();return}
  if(session!==S||!winterSeat.dining||rigPreview){leave();return}
  if(!seated)preview()
 });
 function pointer(e){
  cast.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  return cast.ray
 }
 // A fast touch drag must not start a browser fling: Chromium may
 // consume the very next toolbar tap to stop that fling.
 area.addEventListener('touchstart',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});
 area.onpointerdown=e=>{
  if(e.button!==0||drag||seated)return;
  const piece=winterSeat.findPiece(pointer(e));if(!piece)return;
  selected=piece.key;plane.constant=-piece.at.y;
  drag={id:e.pointerId,start:piece.at,old:draft};area.setPointerCapture(e.pointerId);
  draw('正在移动'+names[selected]+'，松手放下。')
 };
 // With the mug in place the tray has just a few centimetres to spare
 // on the right. Snap near misses to the nearest safe centimetre. Never
 // magnetise the keyboard controls, or allow a drop in the place setting.
 const offsets=[];
 for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
  const d=i*i+j*j;
  if(d&&d<=64)offsets.push({dx:i*10,dz:j*10,d})
 }
 offsets.sort((a,b)=>a.d-b.d);
 function nearby(x,z){
  const target={...draft,[selected]:[x,z]};
  if(Math.abs(x)<260||Math.abs(x)>670||!settlementsMod.diningBlock(target))return target;
  const p=target[selected];
  for(const {dx,dz} of offsets){
   p[0]=x+dx;p[1]=z+dz;
   if(!settlementsMod.diningBlock(target))return target
  }
  p[0]=x;p[1]=z;return target
 }
 area.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  const point=pointer(e).intersectPlane(plane,V());if(!point)return;
  const delta=point.sub(drag.start),[x,z]=drag.old[selected];
  tryPlan(nearby(x+Math.round(delta.x*100)*10,z+Math.round(delta.z*100)*10),drag.old)
 };
 area.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  mark(drag.old);drag=null;draw(label.classList.contains('blocked')?'已停在最近可放的位置。':'')
 };
 area.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  draft=drag.old;drag=null;winterSeat.position(draft);draw('已取消拖动。')
 };
 const steps={Left:[-1,0],Right:[1,0],Up:[0,-1],Down:[0,1]};
 for(const [dir,delta] of Object.entries(steps))$('dine'+dir).onclick=()=>step(...delta);
 $('dineLamp').onclick=()=>{selected='lamp';draw()};
 $('dineTray').onclick=()=>{selected='tray';draw()};
 $('dineView').onclick=()=>{
  seated=!seated;cam.clearViewOffset();$('dineView').textContent=seated?'回到桌面':'坐着看';
  area.classList.toggle('seated',seated);draw()
 };
 $('dineReset').onclick=()=>tryPlan(settlementsMod.defaultDining(),draft);
 $('dineSwitch').onclick=switchSide;
 $('dineUndo').onclick=undo;$('dineCancel').onclick=leave;$('dineApply').onclick=apply;
 // Ignore a second finger on the toolbar until the first has placed the object.
 dialog.addEventListener('click',e=>{if(drag)e.stopPropagation()},true);
 dialog.addEventListener('cancel',e=>{e.preventDefault();leave()});
 dialog.addEventListener('close',()=>{if(!dialog.open)clearPreview()});
 // Undo and reset can disable the focused button. Keep shortcuts alive
 // even when Chromium moves focus out of the dialog.
 addEventListener('keydown',e=>{
  if(!dialog.open||e.altKey)return;
  const delta=e.code.startsWith('Arrow')&&steps[e.code.slice(5)];
  if(delta){e.preventDefault();step(...delta)}
  else if(e.code==='KeyZ'&&(e.ctrlKey||e.metaKey)){e.preventDefault();if(!drag)undo()}
  else if(e.code==='KeyZ'&&!e.repeat){e.stopImmediatePropagation();leave()}
 },true);
 $('hints').addEventListener('click',e=>{if(e.target.closest('#dineOpen'))open()});
 return {open,get preview(){return session===S&&dialog.open?draft:null}}
})();
