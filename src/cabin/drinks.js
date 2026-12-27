// All six objects stay in coach coordinates, including the one being inspected.
// Only the landing point belongs in a save. Reloading always frees the player's hands.
const drinkTray=(()=>{
 const {drinks,spots,clock,degrees,available,change,COLD}=drinkMod;
 const rack=group(decor);
 grainBox(rack,0,.006,0,.448,.012,.224,oak,.005,0,.41,3);
 grainBox(rack,0,.012,0,.434,.003,.21,leather,.001,0,.28);
 roundSeam(rack,0,.0136,0,.421,.197,.009,stitch,.00066,-Q);
 for(const side of [-1,1]){
  grainBox(rack,0,.014,side*.109,.448,.014,.006,oak,.002,0,.38,2);
  grainBox(rack,side*.221,.014,0,.006,.014,.216,oak,.002,0,.29,2);
  box(rack,0,.014,side*.112,.442,.0015,.001,brass);
  for(const z of [-.047,.047])cyl(rack,side*.221,.022,z,.0026,.016,bronze);
  cyl(rack,side*.221,.03,0,.0026,.103,brass,.0026,16,Q)
 }
 batch(rack);rack.position.set(.61,top,-1.10);
 const homes=[[.47,-1.148],[.605,-1.148],[.49,-1.049],[.744,-1.148],[.623,-1.049],[.758,-1.049]];
 const places=[null,[-.77,-1.052,.27],[.104,-1.060,-.19]];
 const contact=basic(0xffffff,{map:canvasMap(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  g.addColorStop(0,'#150d07e6');g.addColorStop(.56,'#100a05ae');g.addColorStop(1,'#11090300');
  c.fillStyle=g;c.fillRect(0,0,96,96)
 }),transparent:true,depthWrite:false});
 const models=drinks.map((d,i)=>{
  const m=drinkModels.make(i),size=m.radius*3.46;
  decor.add(m.root);m.casters=[];
  m.root.traverse(o=>{if(o.castShadow)m.casters.push(o)});
  m.shade=surface(decor,0,0,0,size,size,contact,0,-Q);
  m.bounds=new T.Box3();m.base=V();m.angle=new T.Quaternion();
  return m
 });
 const dialog=document.createElement('dialog');
 dialog.id='bottles';dialog.setAttribute('aria-label','窗边饮品');
 dialog.innerHTML='<div class="bottleShelf">'+drinks.map((d,i)=>'<button data-id="'+i+'">'+d.label+'</button>').join('')+'<button id="bottleCool">冰箱 <kbd>9</kbd></button></div>'+
  '<section><div class="bottleInfo"><h2 id="bottleName"></h2><span id="bottleLevel"></span></div>'+
  '<div class="bottleLine"><i></i></div><div class="bottleDetail"><span id="bottleNotes" aria-live="polite"></span><button id="bottleChill"></button></div>'+
  '<div class="bottleActions"><button id="bottleUse"></button><button id="bottleSeal">拧紧</button><button id="bottleMove">换个位置</button><button id="bottlePut">放下</button></div>'+
  '<div class="bottleSpots" hidden>'+spots.map((s,k)=>'<button data-spot="'+k+'">'+s+'</button>').join('')+'<button id="bottleBack">取消</button></div></section>';
 body.appendChild(dialog);
 const buttons=[...dialog.querySelectorAll('[data-id]')],destinations=[...dialog.querySelectorAll('[data-spot]')];
 const actions=dialog.querySelector('.bottleActions'),locations=dialog.querySelector('.bottleSpots');
 let owner=null,hour=-1,held=-1,last=0,began=0,spin=0,nod=0,grip=null,motion=null,leaving=0,placed='';
 const time=()=>cabinNow()/1000;
 const ease=v=>T.MathUtils.smoothstep(v,0,1);
 const pitchAxis=V(1,0,0),up=V(0,1,0),rot=new T.Quaternion(),target=V(),offset=V(),intersect=V();
 function layout(i){
  const m=models[i],a=S.drinks[i],r=m.radius;
  const cold=a.spot===COLD;
  const [x,z,angle=-.22]=cold?[drinkShelf.slots[i][0],drinkShelf.slots[i][2],pi]:places[a.spot]||homes[i];
  const y=cold?drinkShelf.slots[i][1]:top+(a.spot?0:.0135);
  m.base.set(x,y,z);m.angle.setFromAxisAngle(up,angle);
  m.shade.position.set(x,y+.00055,z);
  const pad=r+(touch?.011:.004);
  m.bounds.min.set(x-pad,y,z-pad);m.bounds.max.set(x+pad,y+m.height,z+pad)
 }
 function rest(i){
  const m=models[i],a=S.drinks[i];
  for(const o of m.casters)o.castShadow=true;
  m.root.position.copy(m.base);m.root.quaternion.copy(m.angle);
  m.shade.visible=m.root.visible=a.spot!==COLD||open>.002;
  m.update(a.ml/drinks[i].ml,a.cap==='open',degrees(S,i))
 }
 function sync(){
  owner=S;hour=clock(S);
  for(let i=0;i<models.length;i++){models[i].arrive=0;layout(i);rest(i)}
  renderer.shadowMap.needsUpdate=true
 }
 function move(ids,spot,report){
  if(held>=0||!ids.length)return false;
  if(!drinkEdit(()=>ids.every(i=>change(S,i,'place',spot)),report))return false;
  // Once the entire shelf is saved, move each bottle to its own well.
  for(const i of ids){
   layout(i);rest(i);models[i].arrive=spot===COLD&&chiller.active?time():0
  }
  renderer.shadowMap.needsUpdate=true;return true
 }
 function heldEdit(action,spot){
  return drinkEdit(()=>change(S,held,action,spot),line=>{
   $('bottleNotes').classList.add('retry');$('bottleNotes').textContent=line
  })
 }
 function hit(ray){
  if(terminal||inMotion||tour.active||S.travel)return;
  let best=2.46,found;
  for(const [i,m] of models.entries()){
   const cold=S.drinks[i].spot===COLD;
   if(cold&&(!fridge||open<.82))continue;
   if(!ray.intersectBox(m.bounds,intersect))continue;
   const t=intersect.distanceTo(cam.position);
   if(t<best){best=t;found={t,cold,kind:'bottle:'+i,name:'拿起'+drinks[i].name+' · '+S.drinks[i].ml+' ml'+(cold?' · '+degrees(S,i)+' °C':'')}}
  }
  return found
 }
 function paint(){
  const a=S.drinks[held],d=drinks[held],open=a.cap==='open';
  const state=a.ml===0?'空了':open?'已开封':a.cap==='closed'?'已拧紧':'未开封';
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===held));b.disabled=!!motion;b.classList.toggle('cooled',S.drinks[i].spot===COLD)});
  $('bottleMove').disabled=$('bottleChill').disabled=$('bottleCool').disabled=!!motion;
  $('bottleChill').textContent=!a.ml?'补货 · 0':a.spot===COLD?'取回托盘':'放进冰箱';
  $('bottlePut').textContent=a.spot===COLD?'放回冰箱':'放下';
  $('bottleName').textContent=d.name;
  $('bottleLevel').textContent=a.ml+' / '+d.ml+' ml';
  dialog.querySelector('.bottleLine i').style.width=100*a.ml/d.ml+'%';
  const stored=S.reserve.counts[held];
  const hint=!a.ml?(stored?'储备 '+stored+' 件':'剩余 '+S.bag.cash+' 路票'):a.ml===d.ml?'第一口精力 +2':'拖动查看';
  $('bottleNotes').classList.remove('retry');
  $('bottleNotes').textContent=degrees(S,held)+' °C · '+state+' · '+spots[a.spot]+' · '+hint;
  $('bottleSeal').hidden=!open||d.can||!a.ml;
  $('bottleUse').disabled=!!motion||!a.ml&&!stored&&S.bag.cash<d.cost;
  $('bottleUse').innerHTML=!a.ml?(stored?'取用储备':'换新 · '+d.cost+' 路票'):(open?'喝一口':d.can?'拉开拉环':'拧开')+'<kbd>E</kbd>';
  $('bottleSeal').disabled=!!motion;
  for(const [k,b] of destinations.entries()){
   b.disabled=!available(S,held,k);
   b.textContent=spots[k]+(b.disabled?(k===COLD?' · 空瓶':' · 占用'):k===a.spot?' ✓':'')
  }
 }
 function choose(on){locations.hidden=!on;actions.hidden=on}
 function take(i=last){
  if(inMotion||S.travel||flight.active||tour.active||benchmark.active||hiddenUI()||terminal&&!dialog.open)return;
  if(living.busy){msg('等茶杯放稳再拿饮品。');return}
  if(held===i||leaving||motion)return;
  if(owner!==S||hour!==clock(S))sync();
  if(held>=0)rest(held);
  models[i].root.visible=true;models[i].arrive=0;
  for(const o of models[i].casters)o.castShadow=false;
  held=last=i;spin=nod=0;began=time();grip=null;
  if(!dialog.open){body.classList.add('holdingDrink');modal('bottles');dialog.focus({preventScroll:true})}
  choose(false);paint();cue('cuff');renderer.shadowMap.needsUpdate=true
 }
 function use(action){
  if(held<0||leaving||motion||actions.hidden)return;
  const d=drinks[held],a=S.drinks[held],from=a.ml;
  if(!action)action=!from?'exchange':a.cap==='open'?'sip':'open';
  const spot=a.spot;
  if(!heldEdit(action))return;
  if(spot!==S.drinks[held].spot)layout(held);
  const sip=action==='sip';
  motion={action,from,start:time(),length:sip?1.49:action==='exchange'?.59:.39};
  if(sip)dialog.classList.add('sipping');
  if(!sip)cue(action==='open'?(d.can?'drinkTab':'drinkCap'):action==='close'?'drinkSeal':'cupLift');
  ui();paint()
 }
 function put(spot){
  if(leaving||held<0)return;
  if(motion){motion.putAfter=true;return}
  if(spot!==undefined){
   const from=S.drinks[held].spot;
   if(!heldEdit('place',spot))return;
   if(!chiller.active&&from!==spot&&(from===COLD||spot===COLD)){
    placed=drinks[held].label+(spot===COLD?'已放进冰箱 · 按 9 查看':'已放回'+spots[spot])+' · '+degrees(S,held)+' °C'
   }
   layout(held)
  }
  leaving=time();grip=null;motion=null;dialog.classList.add('lowering')
 }
 function finish(){
  if(held<0)return;
  if(owner===S)rest(held);
  held=-1;motion=grip=null;leaving=0;
  cupGrip.holdBottle(null);body.classList.remove('holdingDrink');dialog.classList.remove('lowering','sipping');
  renderer.shadowMap.needsUpdate=true;
  if(dialog.open)closeModal();
  if(chiller.active)chiller.back();
  else if(placed&&owner===S)msg(placed,2100);
  placed=''
 }
 $('hints').addEventListener('click',e=>{if(e.target.closest('#drinkOpen'))take()});
 buttons.forEach((b,i)=>b.onclick=()=>take(i));
 destinations.forEach((b,k)=>b.onclick=()=>put(k));
 $('bottleUse').onclick=()=>use();$('bottleSeal').onclick=()=>use('close');
 $('bottleMove').onclick=()=>choose(true);$('bottleBack').onclick=()=>choose(false);
 $('bottlePut').onclick=()=>put();
 $('bottleChill').onclick=()=>S.drinks[held].ml?put(S.drinks[held].spot===COLD?0:COLD):supply();
 function supply(){
  if(held<0||motion||leaving)return;
  const i=held;finish();
  if(chiller.active)chiller.reserves(i);
  else stockDrawer.show(()=>take(i),i)
 }
 function cooler(){
  if(held<0||motion||leaving)return;
  const returnToShelf=chiller.active;finish();
  if(!returnToShelf)chiller.show()
 }
 $('bottleCool').onclick=cooler;
 dialog.addEventListener('cancel',e=>{e.preventDefault();put()});
 dialog.oncontextmenu=e=>{e.preventDefault();put()};
 dialog.onpointerdown=e=>{
  if(e.target!==dialog||e.button!==0)return;
  e.preventDefault();dialog.setPointerCapture(e.pointerId);grip={x:e.clientX,y:e.clientY,id:e.pointerId}
 };
 dialog.onpointermove=e=>{
  if(grip?.id===e.pointerId){
   spin+=(e.clientX-grip.x)*.016;nod=clamp(nod+(e.clientY-grip.y)*.008,-.42,.66);
   grip.x=e.clientX;grip.y=e.clientY
  }
 };
 dialog.onlostpointercapture=()=>grip=null;
 window.addEventListener('keydown',e=>{
  if(!dialog.open||e.altKey||e.metaKey||e.ctrlKey)return;
  if(!['KeyE','Digit8','Digit9','Digit0','Escape','ArrowLeft','ArrowRight','KeyM'].includes(e.code))return;
  e.stopPropagation();e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyE'){if(S.drinks[held]?.ml)use()}
  else if(e.code==='KeyM')soundToggle();
  else if(e.code==='Digit9')cooler();
  else if(e.code==='Digit0')supply();
  else if(e.code.startsWith('Arrow'))take((held+(e.code==='ArrowLeft'?-1:1)+drinks.length)%drinks.length);
  else if(!locations.hidden)choose(false);else put()
 },true);
 const temperatures=drinks.map(()=>null);
 let shelfOpen=false;
 function updateShelf(){
  if(open<=.002&&!shelfOpen)return;
  shelfOpen=open>.002;
  for(let i=0;i<drinks.length;i++){
   const m=models[i],stored=S.drinks[i].spot===COLD;
   temperatures[i]=stored&&i!==held?degrees(S,i):null;
   if(!stored||i===held)continue;
   m.root.visible=m.shade.visible=shelfOpen;
   if(m.arrive){
    // A fast tap can land before the hinged panel clears the rack.
    if(chiller.active&&open<.82){m.arrive=time();m.root.visible=m.shade.visible=false;continue}
    const f=chiller.active?ease((time()-m.arrive)/.4):1;
    m.root.position.copy(m.base);m.root.position.z-=.29*(1-f);
    // Keep the 1.5 L cap below the upper shelf while clearing the rail.
    m.root.position.y+=(m.height>.3?.017:.048)*ease(f*2)*(1-ease((f-.92)/.08));
    m.shade.visible=f>.87;
    if(f===1){m.arrive=0;renderer.shadowMap.needsUpdate=true}
   }
  }
  drinkShelf.update(temperatures,S.bag.energy>0)
 }
 function frame(t){
  if(owner!==S||hour!==clock(S)){
   if(owner!==S){finish();last=0}
   sync()
  }
  updateShelf();
  if(held<0)return;
  if(!dialog.open){finish();return}
  const now=time(),elapsed=now-began;
  if(leaving&&now-leaving>=.41){cue('cupDown');finish();return}
  const d=drinks[held],m=models[held],a=S.drinks[held],root=m.root;
  const lift=ease(elapsed/.46)*(leaving?1-ease((now-leaving)/.41):1);
  let ml=a.ml,tilt=.115+nod,near=0,cap=a.cap==='open',turn=spin,dip=0,twist=0;
  if(motion){
   const s=now-motion.start;
   if(motion.action==='sip'){
    near=ease(s/.56)*(1-ease((s-.94)/.55));
    tilt=lerp(tilt,1.105+.46*(1-motion.from/d.ml),near);
    turn=spin*(1-near);ml=lerp(motion.from,ml,ease((s-.5)/.45));
    if(!motion.heard&&s>.43){cue('drinkGulp');motion.heard=true}
   }else if(motion.action==='exchange')dip=.38*Math.sin(pi*clamp(s/motion.length,0,1));
   else{
    if(d.can){
     if(s<.11)cap=false;
     nod=.54;tilt=.655+.26*Math.sin(pi*clamp(s/.39,0,1))
    }else{
     twist=motion.action==='open'?ease(s/.34):1-ease(s/.34);
     cap=twist>=1;
     turn+=Math.sin(pi*clamp(s/.39,0,1))*.16
    }
   }
   if(s>=motion.length){
    const putAfter=motion.putAfter;
    motion=null;dialog.classList.remove('sipping');paint();if(putAfter)put()
   }
  }
  // Frame the complete package between shelf and controls on both axes.
  const span=Math.tan(cam.fov*pi/360),h=m.height;
  const compact=innerHeight<=540;
  const depth=Math.max(.195,h/(span*(compact?.93:1.03)),m.radius*2.55/(span*cam.aspect))+
   .06*Math.max(0,tilt-.18)*(1-near);
  const bob=.002*Math.sin(t*2.2);
  target.set((compact&&cam.aspect>=1.5?-.28:-.045)*depth,depth*span*(compact?.07:.17)+bob-dip,-depth);
  target.y+=h*.5*Math.cos(tilt);target.z+=h*.5*Math.sin(tilt);target.lerp(offset.set(0,-.026,-.112),near);
  rot.setFromAxisAngle(pitchAxis,tilt);
  target.sub(offset.set(held===4?.009:0,h,held===2||held===4?.012:0).applyQuaternion(rot));
  target.applyQuaternion(cam.quaternion).add(cam.position);
  // Remote transfers leave the frame below the wrist rather than travelling
  // through a closed refrigerator door or across the whole vehicle.
  const remote=a.spot===COLD?(!fridge||open<.82):chiller.active||fridge;
  const start=remote?offset.set(.09,-.62,-depth).applyQuaternion(cam.quaternion).add(cam.position):m.base;
  root.position.lerpVectors(start,target,lift);root.position.y+=(!remote&&a.spot===COLD&&h>.3?.016:.052)*Math.sin(pi*lift);
  rot.premultiply(cam.quaternion);
  root.quaternion.copy(remote?rot:m.angle).slerp(rot,lift).multiply(rot.setFromAxisAngle(up,turn*lift));
  m.shade.visible=!remote&&lift<.1;m.update(ml/d.ml,cap,degrees(S,held),(tilt+cam.rotation.x)*lift,twist,turn*lift);
  cupGrip.holdBottle(lift>.09?m:null,turn*lift,held===4,lift)
 }
 sync();animators.push(frame);
 return {take,hit,move,refresh:sync}
})();
