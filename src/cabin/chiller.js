// A close view into the actual galley, using its existing door, light, shelves
// and drinks. Neither the player's seat nor their walking position is changed.
const chiller=(()=>{
 const {drinks,COLD,degrees,canCool,coolShelf}=drinkMod;
 const panel=document.createElement('dialog');
 panel.id='chiller';panel.setAttribute('aria-label','冰箱冷藏层');
 panel.innerHTML='<div class="coolHead"><div><h2>饮品冷藏层</h2><span id="coolCount"></span></div>'+
  '<nav><button id="coolReserve">储备 <kbd>0</kbd></button><button id="coolExit">返回 <kbd>Esc</kbd></button></nav></div>'+
  '<section><div id="coolSlots">'+drinks.map((d,i)=>'<button data-cool="'+i+'"><strong>'+d.label+'</strong><small></small></button>').join('')+
  '</div><div class="coolFoot"><div id="coolStatus" role="status"></div>'+
  '<button id="stewPrep">取料炖汤</button><button id="coolAll">全部放入</button><button id="coolNow">整层速冷 · 1 电</button></div><div id="coolMeals"></div></section>'+
  '<section id="stewPanel"><div><strong>山野炖汤</strong><span id="stewStock"></span></div>'+
  '<div id="stewHint" role="status"></div><div class="stewActions"><button id="stewBack">放回冰箱</button>'+
  '<button id="stewCook">炖好端到窗边 · 1 小时</button></div></section>';
 body.appendChild(panel);
 const shortcut=document.createElement('button');
 shortcut.id='coolOpen';shortcut.className='btn';shortcut.hidden=true;
 shortcut.innerHTML='饮品冷藏层 <kbd>9</kbd>';$('hud').appendChild(shortcut);
 const slots=[...panel.querySelectorAll('[data-cool]')];
 let visit=null,looking=false,changedAt=0,cache='';
 // Borrow the actual parcels that the next inventory debit would remove.
 // The board and offsets are presentation only. Closing never writes a save.
 const board=group(decor),parts=[],hit=V(),trayY=1.236,trayZ=.793;
 const oldSeed=seed;
 grainBox(board,0,-.013,0,.465,.026,.215,oak,.011,0,.37,3);
 grainBox(board,0,-.025,0,.432,.017,.184,dark,.005,0,.21);
 box(board,0,-.016,-.107,.425,.002,.002,brass);
 for(const s of [-1,1]){
  grainBox(board,.22*s,.012,0,.022,.042,.183,wood,.007);
  for(const z of [-.062,.062])cyl(board,.22*s,.033,z,.004,.002,brass);
  box(board,.158*s,-.065,.068,.018,.089,.153,bronze,.004)
 }
 for(const x of [-.128,0,.128]){
  cyl(board,x,.0004,0,.05,.001,leather,.05,40);
  goldBand(board,x,.001,0,.049,.00075,brass)
 }
 batch(board);seed=oldSeed;board.visible=false;
 let preparing=false,pulled=0,boxView=false;
 function showBox(on,note=''){
  boxView=!!(on&&S.boxedDish);
  if(boxView)open=1;
  lunchBox.setInspecting(boxView);panel.classList.toggle('boxView',boxView);
  paint('',note)
 }
 function mealControls(note){
  const meal=$('coolMeals'),boxed=S.boxedDish;
  if(!S.dish&&!boxed){meal.replaceChildren();return}
  const label=boxed?pantry[boxed][0]:pantry[S.dish][0];
  const key=[S.dish,boxed,boxView].join('|');
  if(meal.dataset.state!==key||!meal.childElementCount){
   meal.dataset.state=key;
   meal.innerHTML='<div><strong>'+(boxed?'餐盒':'桌上')+' · '+label+'</strong><small role="status"></small></div>'+
    (boxed?'<button id="mealLook">'+(boxView?'返回冷藏层':'近看餐盒')+'</button><button id="mealTake" '+(S.dish?'disabled':'')+'>取出上桌</button>':
    '<button id="mealStore">收入餐盒</button>')
  }
  meal.querySelector('small').textContent=note||(boxed?(S.dish?'桌上已有餐点，先吃完再取。':'随时可取，不会过期。'):'收起后，桌上就能放下一餐。')
 }
 $('coolMeals').onclick=e=>{
  if(visit?.owner!==S||preparing)return;
  const id=e.target.closest('button')?.id;
  if(id==='mealLook'){cue('clothTrack');showBox(!boxView)}
  if(id==='mealStore')roadAction('packMeal');
  if(id==='mealTake')roadAction('unpackMeal')
 };
 function findTin(ray){
  return coldStore.food.find(p=>p.visible&&ray.intersectBox(p.userData.ingredient.box,hit)&&hit.distanceTo(ray.origin)<2.45)
 }
 function blocked(){
  if(S.dish)return '窗边还有一份'+pantry[S.dish][0]+(S.boxedDish?'，先吃完再开火。':'，先吃完或收入餐盒。');
  const missing=Object.entries(pantry.stew[1]).filter(([k,n])=>S.bag[k]<n).map(([k,n])=>(n-S.bag[k])+' '+stores[k]);
  return missing.length?'还缺 '+missing.join('、')+'。可用无人机搜寻，或在公路互助箱取补给。':''
 }
 function prepare(){
  if(!visit)show();
  if(!panel.open||preparing||visit?.owner!==S)return;
  if(open<.83)open=1;
  preparing=true;panel.classList.add('preparing');
  const [,cost,hunger,spirit]=pantry.stew,reason=blocked();
  $('stewCook').disabled=!!reason;
  $('stewStock').textContent=Object.entries(cost).map(([k,n])=>stores[k]+' '+n+'（有 '+S.bag[k]+'）').join('　');
  $('stewHint').textContent=reason||'吃下后饱腹 +'+hunger+'，精力 +'+spirit+'。放回不消耗物资。';
  let slot=0;
  for(const [k,n] of Object.entries(cost)){
   const shelf=coldStore[k],qty=shelfStock().cold[k];
   for(let i=0;i<n;i++,slot++){
    const parcel=shelf.find(p=>p.userData.ingredient.rank===qty-1-i);
    if(!parcel)continue;
    const {origin}=parcel.userData.ingredient;
    parts.push({parcel,delta:V(-fx+(.128*(1-slot)),trayY+.001,trayZ).sub(origin)})
   }
  }
  cue('cupLift');$('stewBack').focus()
 }
 function putBack(){
  preparing=false;panel.classList.remove('preparing');board.visible=false;pulled=0;
  for(const {parcel} of parts)parcel.position.set(0,0,0);
  parts.length=0
 }
 function drawTray(dt){
  if(open<.83)return;
  pulled=Math.min(1,pulled+dt*1.38);
  const ease=v=>{const f=clamp(v,0,1);return f*f*(3-2*f)};
  board.visible=true;board.position.set(-fx,trayY,trayZ+.20*(1-ease(pulled*2.6)));
  for(const [i,{parcel,delta}] of parts.entries()){
   const t=pulled*1.34-i*.17;
   // Lift clear of each retaining bar before pulling out toward the aisle.
   const lift=ease(t*5),across=ease((t-.16)*3),land=ease((t-.46)*1.86);
   const reach=delta.y>0?.17*(across-ease((t-.79)*5)):0;
   parcel.position.set(delta.x*land,delta.y*land+.082*lift*(1-land)+reach*.32,delta.z*across-reach)
  }
 }
 $('stewPrep').onclick=prepare;
 $('stewBack').onclick=()=>{putBack();cue('cupDown');$('stewPrep').focus()};
 $('stewCook').onclick=()=>{
  if(!preparing||visit?.owner!==S||blocked())return;
  exit();roadAction('cook','stew')
 };
 function paint(note='',mealNote=''){
  const power=S.bag.energy,items=S.drinks,count=items.filter(a=>a.spot===COLD).length;
  $('coolCount').textContent=count+' / 6　·　'+(power?'目标 4 °C':'断电保温')+'　·　车电 '+power;
  panel.querySelector('h2').textContent=boxView?'冰箱餐盒':'饮品冷藏层';
  if(boxView)$('coolCount').textContent='已留一餐';
  mealControls(mealNote);
  slots.forEach((b,i)=>{
   const a=items[i],inside=a.spot===COLD;
   b.disabled=!a.ml;b.setAttribute('aria-pressed',String(inside));
   b.querySelector('small').textContent=!a.ml?'已喝完':inside?degrees(S,i)+' °C · 取出':'＋ 放入';
   b.title=drinks[i].name+' · '+a.ml+' ml · '+degrees(S,i)+' °C'
  });
  $('coolAll').disabled=!items.some(a=>a.ml>0&&a.spot!==COLD);
  $('coolNow').disabled=!canCool(S);
  $('coolStatus').classList.remove('retry');
  $('coolStatus').textContent=note||(!power?'断电后缓慢回温，补电后继续制冷。':
   !count?'选饮品放入，随旅程时间降温。':canCool(S)?'随旅程时间降温。点实物拿起。':'已冷透。点实物拿起，或取回托盘。');
  changedAt=note?cabinNow():0;cache=power
 }
 function show(){
  if(visit||terminal||inMotion||S.travel||flight.active||tour.active||benchmark.active||hiddenUI())return;
  if(living.busy){msg('等茶杯放稳再打开冰箱。');return}
  visit={owner:S,fridge,step:fridgeStep};
  if(!fridge)cue('unseal');
  if($('steady').checked)open=1;
  fridge=true;fridgeStep={t:1};body.classList.add('atChiller');
  modal(panel.id);paint()
 }
 function exit(){
  if(!visit)return;
  putBack();boxView=false;lunchBox.setInspecting(false);panel.classList.remove('boxView');
  if(visit.owner===S){
   fridge=visit.fridge;fridgeStep=visit.step;
   if(!fridge)cue('latch')
  }else if(fridgeStep?.t===1&&!fridgeStep.at){fridge=false;fridgeStep=null}
  visit=null;looking=false;body.classList.remove('atChiller');
  if(panel.open)closeModal()
 }
 function back(){
  if(!looking)return;
  looking=false;
  if(visit?.owner===S&&!terminal){modal(panel.id);paint()}
  else exit()
 }
 function inspect(i){
  if(!panel.open||S.drinks[i].spot!==COLD)return;
  // Rapid E can pre-empt the door. Lift from a fully accessible rack.
  if(open<.83)open=1;
  looking=true;closeModal();drinkTray.take(i);
  if(!$('bottles').open)back()
 }
 function retry(line){
  paint(line);changedAt=0;$('coolStatus').classList.add('retry')
 }
 function move(i){
  const inside=S.drinks[i].spot===COLD;
  if(!drinkTray.move([i],inside?0:COLD,retry))return;
  cue(inside?'cupLift':'cupDown');
  paint(drinks[i].label+(inside?'已取回托盘':'已放进冰箱')+' · '+degrees(S,i)+' °C')
 }
 $('coolAll').onclick=()=>{
  const ids=[];
  for(const [i,a] of S.drinks.entries())if(a.ml&&a.spot!==COLD)ids.push(i);
  if(drinkTray.move(ids,COLD,retry)){cue('cupDown');paint('已放入 '+ids.length+' 件饮品。')}
 };
 $('coolNow').onclick=()=>{
  if(!drinkEdit(()=>coolShelf(S),retry))return;
  ui();drinkTray.refresh();cue('quickCool');
  paint('已降至 4 °C · 消耗 1 电量'+(S.bag.energy?'':'，车电用尽'))
 };
 function reserves(i){
  exit();stockDrawer.show(show,i)
 }
 $('coolReserve').onclick=()=>reserves();
 $('coolExit').onclick=exit;shortcut.onclick=show;
 slots.forEach((b,i)=>b.onclick=()=>move(i));
 panel.addEventListener('cancel',e=>{e.preventDefault();exit()});
 panel.oncontextmenu=e=>{e.preventDefault();exit()};
 // Placing everything disables the focused button. Keep keyboard control
 // even when the browser moves focus to the document.
 window.addEventListener('keydown',e=>{
  if(!panel.open||e.altKey||e.metaKey||e.ctrlKey||!['Escape','Digit9','Digit0','KeyM','KeyE'].includes(e.code))return;
  // The same E must not also open or drink from the bottle we just lifted.
  e.preventDefault();e.stopImmediatePropagation();if(e.repeat)return;
  if(preparing&&e.code==='KeyE')return;
  if(boxView&&e.code==='KeyE'){roadAction('unpackMeal');return}
  if(e.code==='Digit0')reserves();
  else if(e.code==='KeyM')soundToggle();
  else if(e.code==='KeyE'){
   const i=S.drinks.findIndex(a=>a.spot===COLD);
   if(i>=0)inspect(i)
  }else exit()
 },true);
 // A tap above a label addresses the whole well. An occupied well lifts
 // its own 3D package. Empty wells accept only their corresponding drink.
 const probe=new T.Raycaster(),plane=new T.Plane(V(0,0,-1),drinkShelf.slots[0][2]),at=V();
 panel.onclick=e=>{
  if(preparing||e.target!==panel||open<.8)return;
  probe.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  if(lunchBox.hit(probe.ray)){roadAction('unpackMeal');return}
  if(boxView)return;
  if(findTin(probe.ray)){prepare();return}
  if(!probe.ray.intersectPlane(plane,at)||at.y<1.15||at.y>1.565)return;
  const i=drinkShelf.slots.findIndex(([x])=>Math.abs(x-at.x)<.093);
  if(i<0)return;
  if(S.drinks[i].spot===COLD)inspect(i);else move(i)
 };
 // The short view is inside the 1.23 m swing arc of the refrigerator.
 // Stay beside the handle until it passes, then ease up to the shelf.
 // Convert the exponential hinge position back to elapsed opening time.
 function approach(aperture,aspect,pose){
  const k=Math.min(1,Math.max(0,(-Math.log(Math.max(.04,1-aperture))-.19)/2.76));
  const side=1-k*k*(3-2*k);
  const near=Math.max(.96,Math.min(1.64,1.04/aspect));
  pose.distance=near+(1.79-near)*side;
  pose.x=-1.295+.377*side;pose.y=1.46+.097*side;
  pose.aim=-1.295+.113*side;
  pose.span=Math.max(.38+.421*side,(.68+.164*side)/aspect)
 }
 const view={};
 animators.push((time,dt)=>{
  const hide=terminal||!fridge||open<.81||inMotion||hiddenUI()||S.travel||tour.active;
  if(shortcut.hidden!==hide)shortcut.hidden=hide;
  if(!visit)return;
  if(visit.owner!==S||!(panel.open||looking&&$('bottles').open)){exit();return}
  if(preparing)drawTray(dt);
  approach(open,cam.aspect,view);
  const {distance,x,y,aim,span}=view;
  cam.position.set(x,y,1.128-distance);cam.lookAt(aim,1.348,1.128);
  const angle=2*Math.atan(span/distance)*180/pi;
  cam.fov=looking?Math.max(60,angle):angle;
  if(preparing){
   const near=distance+trayZ-1.128;
   cam.position.y=1.522;
   cam.rotation.x=-Math.atan(.19/near);
   cam.fov=2*Math.atan(Math.max(.222,.316/cam.aspect)/near)*180/pi
  }
  if(boxView&&!looking&&!preparing)lunchBox.focus(cam);
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(panel.open&&(cache!==S.bag.energy||changedAt&&cabinNow()-changedAt>2400))paint()
 });
 return {show,back,reserves,prepare,findTin,showBox,exit,mealNotice:line=>paint('',line),get active(){return !!visit}}
})();
