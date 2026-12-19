// A close view into the actual galley, using its existing door, light, shelves
// and drinks. Neither the player's seat nor their walking position is changed.
const chiller=(()=>{
 const {drinks,COLD,degrees,canCool,coolShelf}=drinkMod;
 const panel=document.createElement('dialog');
 panel.id='chiller';panel.setAttribute('aria-label','冰箱饮品层');
 panel.innerHTML='<div class="coolHead"><div><h2>饮品冷藏层</h2><span id="coolCount"></span></div>'+
  '<nav><button id="coolReserve">储备 <kbd>0</kbd></button><button id="coolExit">返回 <kbd>Esc</kbd></button></nav></div>'+
  '<section><div id="coolSlots">'+drinks.map((d,i)=>'<button data-cool="'+i+'"><strong>'+d.label+'</strong><small></small></button>').join('')+
  '</div><div class="coolFoot"><div id="coolStatus" role="status"></div>'+
  '<button id="coolAll">全部放入</button><button id="coolNow">整层速冷 · 1 电</button></div></section>';
 body.appendChild(panel);
 const shortcut=document.createElement('button');
 shortcut.id='coolOpen';shortcut.className='btn';shortcut.hidden=true;
 shortcut.innerHTML='饮品冷藏层 <kbd>9</kbd>';$('hud').appendChild(shortcut);
 const slots=[...panel.querySelectorAll('[data-cool]')];
 let visit=null,looking=false,changedAt=0,cache='';
 function paint(note=''){
  const power=S.bag.energy,items=S.drinks,count=items.filter(a=>a.spot===COLD).length;
  $('coolCount').textContent=count+' / 6　·　'+(power?'目标 4 °C':'断电保温')+'　·　车电 '+power;
  slots.forEach((b,i)=>{
   const a=items[i],inside=a.spot===COLD;
   b.disabled=!a.ml;b.setAttribute('aria-pressed',String(inside));
   b.querySelector('small').textContent=!a.ml?'已喝完':inside?degrees(S,i)+' °C · 取出':'＋ 放入';
   b.title=drinks[i].name+' · '+a.ml+' ml · '+degrees(S,i)+' °C'
  });
  $('coolAll').disabled=!items.some(a=>a.ml>0&&a.spot!==COLD);
  $('coolNow').disabled=!canCool(S);
  $('coolStatus').textContent=note||(!power?'断电后缓慢回温，补电后继续制冷。':
   !count?'选饮品放入，随旅程时间降温。':canCool(S)?'随旅程时间降温。点实物拿起。':'已冷透。点实物拿起，或取回托盘。');
  changedAt=note?performance.now():0;cache=power
 }
 function show(){
  if(visit||terminal||inMotion||S.travel||flight.active||tour.active||benchmark.active||hiddenUI())return;
  if(living.busy){msg('等茶杯放稳再打开冰箱。');return}
  visit={owner:S,fridge,step:fridgeStep};
  if(!fridge)cue('unseal');
  fridge=true;fridgeStep={t:1};body.classList.add('atChiller');
  modal(panel.id);paint()
 }
 function exit(){
  if(!visit)return;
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
  looking=true;closeModal();drinkTray.take(i);
  if(!$('bottles').open)back()
 }
 function move(i){
  const inside=S.drinks[i].spot===COLD;
  if(!drinkTray.move(i,inside?0:COLD))return;
  cue(inside?'cupLift':'cupDown');
  paint(drinks[i].label+(inside?'已取回托盘':'已放进冰箱')+' · '+degrees(S,i)+' °C')
 }
 $('coolAll').onclick=()=>{
  let n=0;
  for(const [i,a] of S.drinks.entries())if(a.ml&&a.spot!==COLD&&drinkTray.move(i,COLD,false))n++;
  if(n){saveRoad();cue('cupDown');paint('已放入 '+n+' 件饮品。')}
 };
 $('coolNow').onclick=()=>{
  if(!coolShelf(S))return;
  saveRoad();ui();drinkTray.refresh();cue('quickCool');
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
  if(e.target!==panel||open<.8)return;
  probe.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
  if(!probe.ray.intersectPlane(plane,at)||at.y<1.15||at.y>1.565)return;
  const i=drinkShelf.slots.findIndex(([x])=>Math.abs(x-at.x)<.093);
  if(i<0)return;
  if(S.drinks[i].spot===COLD)inspect(i);else move(i)
 };
 animators.push(()=>{
  const hide=terminal||!fridge||open<.81||inMotion||hiddenUI()||S.travel||tour.active;
  if(shortcut.hidden!==hide)shortcut.hidden=hide;
  if(!visit)return;
  if(visit.owner!==S||!(panel.open||looking&&$('bottles').open)){exit();return}
  const distance=Math.max(.96,Math.min(1.64,1.04/cam.aspect));
  cam.position.set(-1.295,1.46,1.128-distance);
  cam.rotation.set(-Math.atan(.112/distance),pi,0,'YXZ');
  const angle=2*Math.atan(Math.max(.38,.68/cam.aspect)/distance)*180/pi;
  cam.fov=looking?Math.max(60,angle):angle;cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(panel.open&&(cache!==S.bag.energy||changedAt&&performance.now()-changedAt>2400))paint()
 });
 return {show,back,reserves,get active(){return !!visit}}
})();
