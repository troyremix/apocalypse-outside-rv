// Look at the live fridge, never a screenshot. The editor owns an unsaved
// layout; an interrupted drag or failed storage commit cannot touch the slot.
const fridgeCollection=(()=>{
 const M=dayPlanMod.magnets,art=fridgeKeepsakes,panel=document.createElement('dialog');
 panel.id='fridgeCollection';panel.setAttribute('aria-labelledby','magTitle');
 panel.innerHTML='<div id="magView" tabindex="0" aria-label="冰箱门。拖动或轻点空处移动，方向键微调，Q 和 E 旋转。"><div id="magCursor" hidden></div></div>'+
  '<section><div class="magHead"><div><small>07　 /　厨房</small><h2 id="magTitle">冰箱门上的收藏</h2></div><button data-mag="back">收起</button></div>'+
  '<nav aria-label="选择收藏"><button data-page="home">车里的日子</button><button data-page="road">旅途中</button><button data-page="photo">相册</button></nav>'+
  '<div id="magTray"></div><div id="magLine"><div id="magDetail"></div><button data-mag="look" hidden>细看</button></div>'+
  '<div id="magTools"><button data-mag="left" aria-label="向左转三度">↶　3°</button><button data-mag="right" aria-label="向右转三度">↷　3°</button><button data-mag="remove">取下</button></div>'+
  '<p id="magStatus" role="status" aria-live="polite"></p>'+
  '<div class="magFoot" id="magRegular"><button data-mag="undo">撤销一步</button><button class="magGold" data-mag="keep">贴好并收起</button></div>'+
  '<div class="magFoot" id="magAsk" hidden><button data-mag="discard">放弃改动</button><button class="magGold" data-mag="stay">继续布置</button></div></section>';
 document.body.append(panel);
 const board=$('magView'),tray=$('magTray'),detail=$('magDetail'),cursor=$('magCursor'),note=$('magStatus');
 const button=id=>panel.querySelector('[data-mag="'+id+'"]');
 const homeNames=['07 号房车','第一盏灯','第一顿饭'];
 let v=null,owner=null,last=null,prints=null;
 function refresh(){
  owner=S;last=S.magnets;prints=S.homePrints;art.sync(last)
 }
 function page(id){return M.isPhoto(id)?'photo':M.stop(id)?'road':'home'}
 function title(id){
  const p=M.photo(S,id);
  return p?'第 '+p.day+' 天 · '+dayPlanMod.album.frames[p.frame][0]:
   !M.stop(id)?homeNames[id-9]:id===6?'小满的铃铛':turnouts[M.stop(id)-1]?.piece
 }
 const souvenir=id=>M.stop(id)?turnouts[M.stop(id)-1].name:title(id);
 const placed=id=>v.list.find(item=>item.id===id);
 const unavailable=()=>storedTrip||fieldTrial||rigPreview||protectedRoad!==null||roadConflict;
 const message=(s,error=false)=>{
  note.textContent=s;note.classList.toggle('magWarn',error)
 };
 const hint=()=>message(v.zoom?'点画面或按 Esc 回到整扇门。':unavailable()?'参观或存档受保护时只能查看。':v.id?'拖动或点空处移动。方向键微调，Q、E 旋转。':'选一件贴上去。点门上的收藏可以重新布置。');
 function shelf(){
  for(const b of panel.querySelectorAll('[data-page]')){
   b.setAttribute('aria-pressed',b.dataset.page===v.page?'true':'false')
  }
  tray.replaceChildren();tray.scrollTop=tray.scrollLeft=0;
  const ids=v.page==='photo'?S.homePrints.map((_,i)=>M.photoId(S,i)):M[v.page];
  if(!ids.length){
   const t=document.createElement('p');t.textContent='回到车里按 Shift + K，收下一张照片，就能贴在这里。';tray.append(t)
  }
  for(const id of ids){
   const p=M.photo(S,id),ok=M.earned(S,id);
   const b=document.createElement('button'),label=document.createElement('span');
   b.dataset.id=id;b.classList.toggle('magLocked',!ok);
   b.title=ok?title(id):'还没带回来';
   label.textContent=souvenir(id);
   if(p){
    const img=document.createElement('img');img.src=p.src;img.alt='';img.draggable=false;b.append(img)
   }else if(ok){
    const canvas=document.createElement('canvas'),map=art.ink(id).image;
    canvas.width=188;canvas.height=94;
    const scale=Math.min(canvas.width/map.width,canvas.height/map.height);
    canvas.getContext('2d').drawImage(map,(canvas.width-map.width*scale)/2,(canvas.height-map.height*scale)/2,map.width*scale,map.height*scale);
    b.append(canvas)
   }else{
    const symbol=document.createElement('i');symbol.textContent=M.stop(id)?String(M.stop(id)).padStart(2,'0'):'◇';b.append(symbol)
   }
   b.append(label);tray.append(b)
  }
 }
 function focus(){
  const w=innerWidth,h=innerHeight,r=board.getBoundingClientRect();
  const scale=Math.max(.005,Math.min(r.width/1380,r.height/1444));
  v.frame={w,h,scale,cx:r.left+r.width/2,cy:r.top+r.height/2,x:r.width/2,y:r.height/2};
  cam.setViewOffset(w,h,w/2-v.frame.cx,h/2-v.frame.cy,w,h);
  project();outline()
 }
 function project(){
  // Keep a fixed physical viewpoint for the door and a second, closer
  // inspection distance. Scale the framed width to the selected piece.
  const f=v.frame,u=v.zoomT,t=u*u*(3-2*u),p=v.inspect;
  const scale=f.scale*(p?Math.pow(p.factor,t):1),z=-.43+.95*t;
  const distance=1000*(1.008-.0365-z);
  cam.position.set(-fx-t*(p?.x||0)*.001,1.231+t*(p?.y||0)*.001,z);
  cam.rotation.set(0,pi,0,'YXZ');
  cam.fov=2*Math.atan(f.h/(2*scale*distance))*180/pi;
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 function look(){
  const p=placed(v.id);if(!p)return;
  const [w,h]=M.size(p.id);
  v.inspect={...p,factor:Math.min(7.8,860/Math.max(w,h))};
  v.zoom=!v.zoom;cue('printPaper');state()
 }
 function wide(){
  v.zoom=false;v.zoomT=0;v.inspect=null;project()
 }
 function outline(p=v.drag?.target||placed(v.id)){
  cursor.hidden=!p||open>.009||!v.frame||v.ask||v.zoom||v.zoomT>0;if(cursor.hidden)return;
  const [w,h,r]=M.size(p.id),f=v.frame,s=f.scale;
  Object.assign(cursor.style,{width:w*s+8+'px',height:h*s+8+'px',
   left:f.x+p.x*s+'px',top:f.y-p.y*s+'px',transform:'translate(-50%, -50%) rotate('+(-p.r)+'deg)',
   borderRadius:(r*s+4)+'px'});
  cursor.classList.toggle('magBad',!!v.drag?.error)
 }
 function state(){
  const {id,ask}=v,obj=placed(id),p=M.photo(S,id),locked=unavailable(),idle=!obj||!!locked||ask;
  for(const button of tray.querySelectorAll('[data-id]')){
   button.setAttribute('aria-pressed',+button.dataset.id===id?'true':'false');
   button.classList.toggle('magHere',!!placed(+button.dataset.id));button.disabled=ask
  }
  for(const b of panel.querySelectorAll('[data-page]'))b.disabled=ask;
  const head=document.createElement('strong'),sub=document.createElement('span');
  head.textContent=id?title(id)+(obj?'　'+(obj.r>0?'+':'')+obj.r+'°':''):'门上已有 '+v.list.length+' 件';
  sub.textContent=!id?'布置不耗时，也不消耗材料。':p?(p.note||p.place+' · '+dayHours(p.hour)):
   M.stop(id)?turnouts[M.stop(id)-1].memory:['旅程开始时，钥匙上就挂着它。','从那晚起，窗边有了一点橘色的光。','热气爬上了厨房的玻璃。'][id-9];
  detail.replaceChildren(head,sub);
  button('look').hidden=!obj||ask;button('look').textContent=v.zoom?'看全门':'细看';
  board.classList.toggle('magInspect',v.zoom);
  button('left').disabled=idle||obj.r>=18;button('right').disabled=idle||obj.r<=-18;
  button('remove').disabled=idle;button('undo').disabled=!v.history.length||!!locked;
  button('keep').disabled=!!locked;
  $('magAsk').hidden=!ask;$('magRegular').hidden=ask;
  if(ask)message('还没有贴好。要放弃这次布置吗？',true);
  else hint();
  outline()
 }
 function spring(p){
  if(!p)return;
  cue('magSnap',p.x*.0012);v.spring=$('steady').checked?null:{p,t:0};
  if(v.spring)art.pose(p,.012)
 }
 function replace(next,id,sound=true){
  const prev=placed(id),p=next.find(x=>x.id===id);
  if(prev&&p&&p.x===prev.x&&p.y===prev.y&&p.r===prev.r){
   art.pose(prev);state();return
  }
  v.history.push({list:v.list,id:v.id});if(v.history.length>60)v.history.shift();
  v.list=next;v.id=p?id:0;v.spring=null;art.sync(next);state();
  if(sound)spring(p)
 }
 function place(p){
  if(unavailable()||v.ask)return;
  const why=M.issue(v.list,p);
  if(why){message(why,true);return}
  replace(placed(p.id)?v.list.map(x=>x.id===p.id?p:x):[...v.list,p],p.id)
 }
 function select(id,move=true){
  if(!M.earned(S,id)){
   const text=id===10?'装上窗边的琥珀灯后，收下一枚灯笼章。':id===11?'在车里做一次饭，就有一枚热汤章。':
    '在「'+souvenir(id)+'」用'+turnouts[M.stop(id)-1].gear+'找回纪念物。';
   message(text);return
  }
  if(v.id!==id)wide();
  if(v.page!==page(id)){v.page=page(id);shelf()}
  if(placed(id)){
   v.id=id;state();reveal();return
  }
  if(unavailable()||!move){hint();return}
  const item=M.suggest(v.list,id);
  if(item){place(item);reveal()}
  else message('空位不够。可以挪动一件，或先取下一件。',true)
 }
 function reveal(){
  const b=tray.querySelector('[data-id="'+v.id+'"]');
  if(b)b.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function adjust(dx,dy,r){
  const p=placed(v.id);if(!p||unavailable()||v.ask)return;
  if(v.zoom&&(dx||dy))return;
  place({...p,x:p.x+dx,y:p.y+dy,r:clamp(p.r+r,-18,18)})
 }
 function undo(){
  const old=v.history.pop();if(!old)return;
  wide();v.list=old.list;v.spring=null;v.id=old.id;v.page=page(v.id);shelf();art.sync(v.list);state();reveal();cue('magLift',0)
 }
 function keep(){
  if(!v||v.owner!==S||unavailable()||v.drag||v.ask)return;
  const before=S.magnets;
  let layout;
  try{layout=M.restore(S,v.list)}catch(e){message(e.message,true);return}
  S.magnets=layout;
  if(!saveRoad()){
   S.magnets=before;
   message(roadConflict?'另一页已保存。请收起后刷新。':'未能保存。原来的摆放还在，可重试。',true);return
  }
  cue('magSnap',-.18);exit()
 }
 function visit(id=0,back=null){
  if(v||inMotion||terminal||flight.active||S.travel||tour.active||benchmark.active||hiddenUI())return false;
  v={owner:S,back,zoom:false,zoomT:0,id:0,page:page(id),list:S.magnets,history:[],fridge,step:fridgeStep,ask:false,
   savedLamp:cold.position.clone(),reach:cold.distance};
  if(fridge)cue('latch');
  fridge=false;fridgeStep=null;modal(panel.id);
  refresh();shelf();focus();state();if(id)select(id);board.focus({preventScroll:true});
  return true
 }
 function exit(){
  if(!v)return;
  const old=v;v=null;
  cold.position.copy(old.savedLamp);cold.distance=old.reach;cam.clearViewOffset();
  if(old.owner===S){fridge=old.fridge;fridgeStep=old.step;if(fridge)cue('unseal')}
  refresh();tray.replaceChildren();detail.replaceChildren();
  if(panel.open)closeModal();
  if(old.owner===S&&old.back)old.back()
 }
 function back(){
  if(!v)return;
  if(v.drag){cancel();return}
  if(v.zoom){look();return}
  if(v.ask){v.ask=false;state();return}
  if(JSON.stringify(S.magnets)!==JSON.stringify(v.list)&&!roadConflict){
   v.ask=true;state();button('stay').focus({preventScroll:true});return
  }
  exit()
 }
 function point(e){
  const f=v.frame;
  return {x:Math.round((e.clientX-f.cx)/f.scale),y:Math.round((f.cy-e.clientY)/f.scale)}
 }
 function move(e){
  const d=v?.drag;if(!d||d.pointer!==e.pointerId)return;
  const {x,y}=point(e);
  const item=d.target={...d.old,x:x-d.dx,y:y-d.dy};
  d.error=M.issue(v.list,item);
  art.pose(d.error?d.old:item,d.error?0:.018);outline(item);
  message(d.error||'松手贴在这里。',!!d.error)
 }
 function cancel(){
  const d=v?.drag;if(!d)return;
  v.drag=null;art.pose(d.old);state()
 }
 board.onpointerdown=e=>{
  if(!v||v.drag||v.ask||open>.009||e.button!==0)return;
  e.preventDefault();board.focus({preventScroll:true});
  if(v.zoom){look();return}if(v.zoomT>0)return;
  const {x,y}=point(e),p=v.list.find(a=>M.contains(a,x,y))||v.list.find(a=>M.contains(a,x,y,8));
  if(p)select(p.id,false);
  const selected=placed(v.id);if(!selected||unavailable())return;
  v.spring=null;art.sync(v.list);
  v.drag={pointer:e.pointerId,old:selected,dx:p?x-p.x:0,dy:p?y-p.y:0};
  board.setPointerCapture(e.pointerId);cue('magLift',selected.x*.0012);move(e)
 };
 board.onpointermove=move;
 board.onpointerup=e=>{
  const d=v?.drag;if(!d||d.pointer!==e.pointerId)return;
  move(e);v.drag=null;
  if(d.error){art.pose(d.old);state();message(d.error,true)}
  else place(d.target)
 };
 board.onpointercancel=board.onlostpointercapture=e=>{if(v?.drag?.pointer===e.pointerId)cancel()};
 window.addEventListener('blur',cancel);
 // A cancelled drag can suppress the following synthetic mouse click on
 // touch browsers. Complete a stationary tap at touchend, leaving scrolling,
 // multi-touch, assistive activation, pen and mouse to their native paths.
 let tap=null;
 panel.addEventListener('touchstart',e=>{
  const b=e.target.closest('button'),t=e.touches[0];
  tap=b&&!b.disabled&&e.touches.length===1?{b,x:t.clientX,y:t.clientY,id:t.identifier}:null
 },{passive:true});
 const moved=t=>!t||t.identifier!==tap.id||Math.hypot(t.clientX-tap.x,t.clientY-tap.y)>9;
 panel.addEventListener('touchmove',e=>{if(tap&&moved(e.touches[0]))tap=null},{passive:true});
 panel.addEventListener('touchcancel',()=>{tap=null},{passive:true});
 panel.addEventListener('touchend',e=>{
  if(!tap)return;
  const t=e.changedTouches[0],b=tap.b,hold=moved(t);tap=null;
  if(hold||e.touches.length||!e.cancelable||!panel.open||b.disabled)return;
  if(!b.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
  e.preventDefault();b.click()
 },{passive:false});
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!v||v.drag||b.disabled)return;
  const {id,page:tab,mag:cmd}=b.dataset;
  if(cmd==='back'){back();return}
  if(v.ask){if(cmd==='discard')exit();else if(cmd==='stay')back();return}
  if(cmd==='look'){look();return}
  if(tab){wide();v.page=tab;v.id=0;shelf();state();cue('printPaper');return}
  if(id){select(+id);return}
  if(unavailable())return;
  if(cmd==='left'||cmd==='right')adjust(0,0,cmd==='left'?3:-3);
  if(cmd==='remove'&&placed(v.id)){
   wide();cue('magLift',placed(v.id).x*.0012);replace(v.list.filter(p=>p.id!==v.id),v.id,false);message('已从门上取下，收藏还在。')
  }
  if(cmd==='undo')undo();if(cmd==='keep')keep()
 });
 panel.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(!v||v.ask||v.drag||e.altKey||e.metaKey)return;
  if(e.code==='Enter'&&e.target===board&&!e.repeat){e.preventDefault();look();return}
  if(unavailable())return;
  if(e.ctrlKey){if(e.code==='KeyZ'){e.preventDefault();undo()}return}
  if(!placed(v.id))return;
  const step=e.shiftKey?32:8;
  const args=({ArrowLeft:[-step,0,0],ArrowRight:[step,0,0],ArrowUp:[0,step,0],ArrowDown:[0,-step,0],KeyQ:[0,0,3],KeyE:[0,0,-3]})[e.code];
  if(args){e.preventDefault();adjust(...args)}
  if(e.code==='Delete'&&!e.repeat)button('remove').click()
 });
 panel.addEventListener('cancel',e=>{e.preventDefault();back()});
 panel.addEventListener('close',()=>{if(!panel.open&&v)exit()});
 animators.push((_,dt)=>{
  if(v){
   if(!panel.open||v.owner!==S||S.travel){exit();return}
   if(v.frame.w!==innerWidth||v.frame.h!==innerHeight){cancel();focus();reveal()}
   const target=Number(v.zoom);
   if(v.zoomT!==target){
    v.zoomT=$('steady').checked?target:clamp(v.zoomT+(v.zoom?1:-1)*dt/.32,0,1);
    if(v.zoomT===0)v.inspect=null
   }
   project();
   if(open>.0001||cursor.hidden&&v.id&&!v.zoom)outline();
   cold.position.set(-fx+.16,1.94,.214);cold.distance=2.65;cold.intensity=.394*level;
   if(v.spring){
    const s=v.spring;s.t=Math.min(1,s.t+dt/.153);
    art.pose(s.p,.012*(1-s.t)**3+.0013*Math.sin(pi*s.t)**2);
    if(s.t===1)v.spring=null
   }
  }else if(owner!==S||S.magnets!==last||S.homePrints!==prints)refresh();
  art.light(!!v)
 });
 function hit(ray){
  if(v||player!=='walk'||fridge||open>.009||ray.direction.z<.12)return;
  const t=(.964-ray.origin.z)/ray.direction.z;
  if(t<.012||t>2.43)return;
  const x=-(fx+ray.origin.x+t*ray.direction.x)*1000,y=(ray.origin.y+t*ray.direction.y-1.231)*1000;
  const item=S.magnets.find(p=>M.contains(p,x,y));
  if(!item&&!(Math.abs(x-406)<123&&Math.abs(y-483)<68))return;
  return {t,kind:'magnet:'+(item?.id||0),name:'布置冰箱门'+(item?' · '+title(item.id):'')}
 }
 refresh();
 return {visit,hit}
})();
