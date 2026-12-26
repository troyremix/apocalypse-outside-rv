// Switch plate on the upholstered headboard. Its centre is on the third
// rib to the window side, between the stitched lines and clear of the pillow.
const bedSwitch=(()=>{
 const base=V(5.398,1.197,-1.415),point=V();
 const panelBox=new T.Box3(V(base.x-.051,base.y-.099,base.z-.067),V(base.x,base.y+.099,base.z+.067));
 let plate,rocker,dial,bead;
 function build(){
  const frame=new T.Group(),caseM=metal(0x534536,.43,.67),vellum=mat(0xe8d9bd,{roughness:.4});
  const enamel=mat(0x24312e,{roughness:.37,metalness:.18});
  box(frame,0,0,0,.119,.189,.012,iron,.006,3);
  box(frame,0,0,.006,.114,.184,.012,brass,.006,4);
  box(frame,0,0,.011,.108,.178,.008,enamel,.004,4);
  for(const s of [-1,1]){
   cyl(frame,0,.079*s,.0157,.0036,.0016,brass,.0036,20,Q);
   box(frame,0,.079*s,.0166,.005,.00078,.0002,caseM).rotation.z=s*.41
  }
  rim(frame,0,.034,.016,.07,.073,.011,.003,.004,bronze);
  box(frame,0,.034,.016,.066,.069,.008,iron,.004,3);
  const porcelain=canvasMap(256,272,(c,w,h)=>{
   c.fillStyle='#f4e7ce';c.fillRect(0,0,w,h);
   c.fillStyle='#574633';c.beginPath();c.arc(127,132,48,.23,pi*1.55);
   c.arc(152,108,48,pi*1.36,pi*.32,true);c.fill();
   c.beginPath();c.moveTo(159,80);c.lineTo(164,94);c.lineTo(177,99);
   c.lineTo(164,104);c.lineTo(159,118);c.lineTo(154,104);c.lineTo(141,99);c.lineTo(154,94);c.fill()
  });
  rocker=new T.Group();
  box(rocker,0,0,0,.058,.063,.015,vellum,.005,4);
  nameplate(rocker,0,0,.00765,.046,.049,porcelain,.003);
  box(rocker,0,-.0245,.0077,.025,.001,.0007,bronze,.0003);
  cyl(frame,0,-.042,.017,.032,.006,caseM,.031,48,Q);
  ring(frame,0,-.042,.0205,.031,.0011,brass);
  for(let n=-6;n<=6;n++){
   const a=n*.33;
   box(frame,.037*Math.sin(a),-.042+.037*Math.cos(a),.0155,.00094,n%3?.003:.005,.0006,brass).rotation.z=-a
  }
  dial=new T.Group();
  cyl(dial,0,0,0,.026,.017,brass,.025,56,Q);
  for(let n=0;n<52;n++){
   const a=n*tau/52;
   box(dial,.0256*Math.sin(a),.0256*Math.cos(a),0,.0011,.0016,.014,caseM,.0003).rotation.z=-a
  }
  cyl(dial,0,0,.008,.022,.003,enamel,.022,56,Q);
  ring(dial,0,0,.0096,.019,.00065,bronze);
  box(dial,0,.017,.01,.002,.01,.001,vellum,.0005);
  bead=basic(0x794328);
  cyl(frame,.042,.034,.016,.0038,.002,brass,.0038,20,Q);
  cyl(frame,.042,.034,.0172,.0026,.001,bead,.0026,20,Q);
  batch(frame);batch(rocker);batch(dial);
  rocker.position.set(0,.034,.023);dial.position.set(0,-.042,.03);
  plate=group(scene,base.x,base.y,base.z,-Q);
  plate.add(frame,rocker,dial);plate.updateWorldMatrix(true,true)
 }
 function hit(ray){
  if(rigPreview||ray.direction.x<=0||!ray.intersectBox(panelBox,point))return null;
  const toggle=point.y>base.y-.005;
  return {kind:toggle?'nightToggle':'nightSetup',name:toggle?(bedView()?'恢复原灯光和遮光':'床边看雪'):'调节夜灯和遮光',t:point.distanceTo(ray.origin)}
 }

 const bar=document.createElement('div'),dialog=document.createElement('dialog');
 bar.id='nightBar';bar.hidden=true;
 bar.innerHTML='<button class="btn" id="nightToggle">'+svg('moon')+'<span></span><kbd>Shift + B</kbd></button><button class="btn" id="nightSetup">调节</button><button class="btn" id="nightRead">靠窗读书</button><button class="btn" id="nightTuck">盖冬被</button>';
 $('hud').append(bar);
 dialog.id='nightPanel';dialog.setAttribute('aria-labelledby','nightTitle');body.append(dialog);
 const pair=(key,items)=>items.map((name,i)=>'<button data-bed="'+key+'" data-val="'+i+'">'+name+'</button>').join('');
 dialog.innerHTML=`
  <div class="nightTitle"><h2 id="nightTitle">床边夜灯</h2><button id="nightClose" aria-label="取消设置">${svg('close')}</button></div>
  <div class="nightViews">${pair('view',['看窗外','看床头','看天窗'])}</div>
  <p>灯色</p><div class="nightColors">${pair('mood',rigMoods.map(([name],i)=>'<i style="--light:'+['#e3bf84','#c77a56','#8aaac6','#abc491'][i]+'"></i>'+name))}</div>
  <p>亮度</p><div class="nightDims">${pair('dim',[...rigDims,'熄灯'])}</div>
  <div class="nightLine"><span>风暴百叶</span><div>${pair('blinds',['升起','降下'])}</div><small>安装百叶后可用</small></div>
  <div class="nightLine"><span>天窗帘</span><div>${pair('shade',['打开','拉合'])}</div><small>安装卧室天窗后可用</small></div>
  <div id="nightStatus" role="status"></div>
  <div class="nightEnd"><button id="nightReset">默认</button><button id="nightApply">记住并开启</button></div>`;
 const controls=[...dialog.querySelectorAll('[data-bed]')],status=$('nightStatus');
 let editing=null;
 function hud(){
  bar.hidden=player!=='bed'||!!rigPreview;
  if(bar.hidden)return;
  $('nightRead').hidden=!has('books');$('nightTuck').hidden=!has('quilt');
  const active=!!bedView();
  $('nightToggle').querySelector('span').textContent=active?'恢复原状':'床边看雪';
  $('nightToggle').setAttribute('aria-pressed',String(active))
 }
 function show(preset){
  const previous=windowBlinds(),old=bedView()?.shade??S.skyShade;
  bedLook=preset?{owner:S,preset}:null;
  cue('switch');
  if(previous!==windowBlinds())cue('shutter');
  if(rearVeranda.skyEnabled&&old!==(preset?.shade??S.skyShade))cue('clothTrack');
  renderer.shadowMap.needsUpdate=true;ui()
 }
 const skyYaw=2.24,skyPitch=1.01;
 function lookSky(){yaw=skyYaw;pitch=skyPitch}
 const headAngle=()=>-.695-.39*clamp((1.09-innerWidth/innerHeight)/.65,0,1);
 let headYaw=headAngle();
 addEventListener('resize',()=>{
  if(player==='bed'&&yaw===headYaw)yaw=headAngle();
  headYaw=headAngle()
 });
 function ready(then){
  if(inMotion||flight.active||S.travel||tour.active||dialog.open)return;
  if(terminal)closeModal();
  if(rigPreview){msg('按 2 退出试装后，就能使用床边开关。');return}
  if(player==='bed'){then();return}
  if(hiddenUI())silent(false);
  const view=destinations.bed.slice();view[3]=headYaw;view[4]=.012;
  teleport('bed',()=>{lockX=destinations.bed[3];then()},view)
 }
 function toggle(){
  ready(()=>{
   const on=!bedView();
   show(on?{...S.bedPreset}:null);
   if(!hiddenUI())msg(on?'床边看雪 · 再按 Shift + B 或起身恢复。':'已恢复原来的灯光和遮光。',2800)
  })
 }
 function sync(message){
  const {draft,view}=editing;
  const values={...draft,view,dim:draft.lights?draft.dim:3,blinds:+draft.blinds,shade:+draft.shade};
  for(const b of controls){
   const {bed,val}=b.dataset;
   b.setAttribute('aria-pressed',String(+val===values[bed]));
   b.disabled=bed==='view'&&val==='2'&&!rearVeranda.skyEnabled
  }
  for(const key of ['blinds','shade']){
   const group=dialog.querySelector('[data-bed="'+key+'"]').parentElement;
   group.hidden=key==='blinds'?!has('shutter'):!rearVeranda.skyEnabled;
   group.nextElementSibling.hidden=!group.hidden
  }
  status.classList.toggle('error',!!message);
  status.textContent=message||'起身或再按开关恢复原状。百叶只影响观景。'
 }
 function setup(){
  ready(()=>{
   if(hiddenUI())silent(false);
   const draft={...(bedView()||S.bedPreset)};
   editing={owner:S,draft,previous:bedView(),view:1};
   show(draft);sync();modal('nightPanel')
  })
 }
 function finish(apply){
  if(!editing)return;
  const {owner,draft,previous}=editing;
  cam.clearViewOffset();
  if(owner!==S||player!=='bed'||rigPreview){editing=null;bedLook=null;closeModal();return}
  if(apply){
   const saved=S.bedPreset;
   S.bedPreset=rvModsMod.bedPreferences(draft);
   if(!storedTrip&&!fieldTrial&&!saveRoad()){
    S.bedPreset=saved;sync('保存失败，原设置已保留。可重试或取消。');return
   }
  }
  editing=null;closeModal();show(apply?draft:previous);
  if(apply)msg(storedTrip||fieldTrial?'本次体验已开启夜灯。':'已记住床边设置。起身后恢复原状。')
 }
 $('nightToggle').onclick=toggle;$('nightSetup').onclick=setup;
 $('nightClose').onclick=()=>finish(false);$('nightApply').onclick=()=>finish(true);
 $('nightReset').onclick=()=>{Object.assign(editing.draft,rvModsMod.bedPreferences());cue('switch');sync()};
 dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
 dialog.addEventListener('close',()=>{if(editing&&!dialog.open)finish(false)});
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('[data-bed]');
  if(!editing||!b||b.disabled)return;
  const {bed,val}=b.dataset,n=+val,d=editing.draft;
  if(bed==='view')editing.view=n;
  else if(bed==='dim'){d.lights=n!==3;if(d.lights)d.dim=n}
  else if(bed==='mood'){d.mood=n;d.lights=true}
  else d[bed]=!!n;
  cue(bed==='shade'?'clothTrack':bed==='blinds'?'shutter':'switch');sync()
 });
 function frame(dt){
  if(!plate)build();
  const active=bedView(),pref=active||S.bedPreset;
  const blend=1-Math.exp(-dt*17);
  rocker.rotation.x=lerp(rocker.rotation.x,active?.119:-.119,blend);
  dial.rotation.z=lerp(dial.rotation.z,pref.lights?(pref.dim-1)*1.22:2.12,blend);
  bead.color.setHex(active?0xffb963:0x825f3e);
 }
 function preview(){
  if(!editing||!dialog.open)return false;
  // Keep the selected subject in the unobstructed part of the viewport.
  const r=dialog.getBoundingClientRect(),wide=r.left>innerWidth*.3;
  const p=editing.view;
  const angle=p===0?.24:p===1?-1.267:skyYaw;
  const pitch=p===0?-.08:p===1?.072:skyPitch;
  const aspect=cam.aspect;
  cam.fov=wide?63:Math.max(69,2*Math.atan(.425/aspect)*180/pi);
  cam.rotation.set(pitch,angle,0,'YXZ');
  cam.setViewOffset(innerWidth,innerHeight,wide?(innerWidth-r.left)*.5:0,wide?0:(innerHeight-r.top)*.5,innerWidth,innerHeight);
  cam.updateMatrixWorld();
  return true
 }
 animators.push((t,dt)=>{
  const near=player==='bed'||pos.x>1.5&&pos.y<2.5;
  if(near)frame(dt);
  if(plate)plate.visible=near
 });
 $('nightRead').onclick=()=>bedBook.open();
 $('nightTuck').onclick=()=>bedTuck.toggle();
 return {hud,hit,toggle,setup,lookSky,preview,ready}
})();
