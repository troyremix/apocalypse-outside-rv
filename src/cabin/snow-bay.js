// The open threshold and its collision both replace the original loft window.
// Layout previews belong to one preview rig only. A real purchase starts empty.
const snowBay=(()=>{
 const plan=rvModsMod.bay,base=2.60,entry=[.06,4.08,1.83,-2.395,-.427,68];
 const root=group(scene,0,base),mount=group(root),target=new T.Box3(),point=V();
 const access=document.createElement('button');
 access.id='bayAccess';access.className='btn';access.hidden=true;access.innerHTML=svg('seat')+'布置听雪舱 <kbd>Z</kbd>';
 access.onclick=()=>bayEditor.open();$('radioLine').append(access);
 const flip=document.createElement('button');
 flip.id='trayToggle';flip.className='btn';flip.hidden=true;flip.onclick=toggleTray;
 const drinkButton=document.createElement('button');
 drinkButton.id='rockerSip';drinkButton.className='btn';drinkButton.hidden=true;drinkButton.onclick=drinkHere;
 const wrap=document.createElement('button');
 wrap.id='rockerThrow';wrap.className='btn';wrap.hidden=true;wrap.onclick=toggleThrow;
 $('radioLine').append(flip,drinkButton,wrap);
 let covered=false,spread=0,owner=null;
 function toggleThrow(){
  if(!inside()||player!=='rocker'||inMotion||terminal||living.busy||tour.active)return;
  covered=!covered;cue('wool')
 }
 function updateThrow(shown,dt){
  // The throw follows the sitter, never the trip or the passenger heater.
  const seated=shown&&player==='rocker'&&!inMotion&&!bayEditor.active&&!!layout();
  if(!seated||owner!==S){owner=S;covered=false;spread=0}
  wrap.hidden=!seated;
  if(wrap.getAttribute('aria-pressed')!==String(covered)){
   wrap.setAttribute('aria-pressed',String(covered));
   wrap.innerHTML=(covered?'收好羊毛毯':'盖上羊毛毯')+' <kbd>Shift V</kbd>'
  }
  const instant=!seated||$('steady').checked;
  spread=instant?+covered:clamp(spread+dt*(covered?1.06:-1.22),0,1);
  if(model)model.blanket.pose(spread)
 }
 function seatLabel(){
  if(player!=='walk')return;
  const local=inside();
  $('seat').innerHTML=svg('seat')+(local?(layout()?'摇椅坐下':'布置摇椅'):'窗边坐下')+'<kbd>C</kbd>'
 }
 const enabled=()=>!S.travel&&rigHas(activeRig(),'snowbay');
 const inside=()=>enabled()&&skyLoft.active&&pos.z>1.13&&(player==='walk'||player==='rocker');
 let tray,trialTray=0,opening=0,foldTime=0,caption='';
 let cabinet=null,trialCabinet=null;
 let model=null,trial=null,trialSeat=null,elapsed=8,stamp='',seated=null;
 root.visible=false;
 function layout(){
  if(rigPreview&&trial!==rigPreview){trial=rigPreview;trialSeat=S.rocker;trialTray=S.teaTray;trialCabinet=S.bayCabinet}
  // Camera tours temporarily replace both S and its preview and restore
  // the same rig on return. Keep its uncommitted furniture until then.
  if(!rigPreview&&trial&&!tour.active)trial=trialSeat=trialCabinet=null;
  return rigPreview?trialSeat:S.rocker
 }
 function status(){layout();return rigPreview?trialTray:S.teaTray}
 const away=Object.freeze([]);
 function location(){layout();return rigPreview?trialCabinet:S.bayCabinet}
 function elsewhere(){return plan.inWinter(location())}
 function storage(){return elsewhere()?away:location()}
 function winterPlace(){return winterRoom.enabled&&elsewhere()?location():null}
 function atCabinet(){
  if(!skyLoft.active||player!=='walk'||S.travel)return false;
  return elsewhere()?winterRoom.enabled&&pos.x< -1.43:inside()
 }
 function destination(){
  if(temporary())return '试住期间保留原位';
  const winter=elsewhere(),other=winter?'听雪舱':'冬储舱';
  if(winter&&!rigHas(S.rig,'skyloft'))return '请先装回星空舱';
  const id=winter?'snowbay':'winterroom';
  if(!rigHas(S.rig,id))return (rigOwned(S.rig,id)?'请先装回':'请先安装')+other;
  if(!winter)return [...plan.winterCabinet];
  return plan.findCabinet(layout())||plan.findCabinet(layout(),true)||'先挪开听雪舱的摇椅'
 }
 function transfer(proposed){
  if(!atCabinet()||!location()?.length||!proposed)return false;
  const next=destination(),old=S.bayCabinet;
  if(!Array.isArray(next)||String(proposed)!==String(next))return false;
  S.bayCabinet=next;
  if(saveRoad())return true;
  S.bayCabinet=old;return false
 }
 function temporary(){return !!(rigPreview||storedTrip||fieldTrial)}
 // The editor and the transaction use the same combined price. A folded
 // cabinet ([]) remains owned, even if the chair is put away separately.
 function quote(n,c){
  const cost={};
  if(n&&!status())Object.assign(cost,plan.trayCost);
  if(c?.length&&!storage())for(const [k,v] of Object.entries(plan.cabinetCost))cost[k]=(cost[k]||0)+v;
  return cost
 }
 function put(p,n,c=storage()){
  if((status()&&!n)||(!status()&&n&&!p)||(storage()&&!c)||(!storage()&&c&&!c.length))return false;
  // Editing the rocker must not recall or duplicate a cabinet in another room.
  if(elsewhere()){
   if(c?.length)return false;
   c=location()
  }
  if(rigPreview){trialSeat=p;trialTray=n;trialCabinet=c;return true}
  const {rocker,teaTray,bayCabinet,bag}=S,{steel,cloth,wire}=bag;
  const cost=quote(n,c);
  if(!temporary()&&!affordable(cost))return false;
  if(!temporary())spend(cost);
  S.rocker=p;S.teaTray=n;S.bayCabinet=c;
  if(!temporary()&&!saveRoad()){
   Object.assign(S,{rocker,teaTray,bayCabinet});Object.assign(bag,{steel,cloth,wire});return false
  }
  return true
 }
 const coaster=V();
 function serving(){
  return player==='rocker'&&!inMotion&&inside()&&!rigPreview&&!!layout()&&status()===2&&
         !foldTime&&!bayEditor.active&&!!tray?.root.visible&&tray.leaf.rotation.z===0
 }
 function drinkHere(){
  if(player!=='rocker'||!inside()||inMotion||terminal||foldTime>0||living.busy)return;
  if(rigPreview)return msg('试住时保留原杯。正式安装茶桌后可在这里按 T 喝热饮。');
  if(!status())return msg('按 Z 给摇椅装上折叠茶桌，就能把热饮带到窗边。');
  if(status()===1)return toggleTray();
  if(serving())sip()
 }
 function toggleTray(){
  if(!inside()||inMotion||terminal||player!=='rocker'||foldTime>0)return;
  if(living.busy)return msg('等杯子放稳再收桌。');
  const state=status();
  if(!state){if(hiddenUI())silent(false);return bayEditor.open()}
  if(!put(layout(),3-state)){msg('保存失败，茶桌已留在原位。');return}
  foldTime=.66;cue('latch')
 }
 function updateTray(editing,p,dt){
  const n=editing?bayEditor.tray:status();
  if(!p||!n||editing||player!=='rocker')foldTime=0;
  if(foldTime>0)foldTime=Math.max(0,foldTime-dt);
  if(!tray&&p&&n)tray=makeRockerTray(model.chair);
  if(!tray)return;
  tray.root.visible=!!(p&&n);
  const a=T.MathUtils.smoothstep(foldTime,0,.66);
  opening=n===2?1-a:a;
  const angle=(1-opening)*Q;
  if(tray.leaf.rotation.z!==angle){
   tray.leaf.rotation.z=angle;
   if(!foldTime)renderer.shadowMap.needsUpdate=true
  }
 }
 function view([x,z,turn]){
  const a=turn*Q;
  return [x/100+.036*Math.sin(a),base+1.157,z/100+.036*Math.cos(a),a-pi,status()===2?-.282:-.129,69]
 }
 function go(){
  if(!enabled()||inMotion||flight.active)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  teleport('walk',()=>msg((rigPreview?'免费试住　·　布置不写入旅程':'二层听雪舱')+'　·　Z 布置家具　·　5 回一楼',3550),entry)
 }
 function sit(){
  const p=layout();if(!inside()||!p||inMotion||terminal)return;
  covered=false;spread=0;
  elapsed=8;seated=p;destinations.rocker=view(p);
  teleport('rocker',()=>{cue('rockerSit');msg((status()?(rigPreview?'Shift + E 收放茶桌':'T 热饮　·　Shift + E 收桌'):'Z 加装折叠茶桌')+'　·　E 轻摇　·　H 观景　·　C 起身',3100)},destinations.rocker)
 }
 function stand(){
  const p=layout();
  if(!p||!enabled())return skyLoft.goDown();
  teleport('walk',null,[plan.bounds(p)[0]-.30,base+1.48,p[1]/100,-Q,-.612,69])
 }
 function distance(r,[l,h,b,f],height,inset){
  target.min.set(l+inset,base,b+inset);target.max.set(h-inset,base+height,f-inset);
  if(!r.intersectBox(target,point))return Infinity;
  const t=point.distanceTo(r.origin);
  if(t>2.62)return Infinity;
  if(b>=1.52&&r.origin.z<1.52){
   const x=r.origin.x+r.direction.x*(1.52-r.origin.z)/r.direction.z;
   if(x<-.43||x>.63)return Infinity
  }
  return t
 }
 function winterHit(ray){
  const c=winterPlace();
  if(!c||!atCabinet())return null;
  const t=distance(ray,plan.cabinetBounds(c),.64,0);
  return t<Infinity?{kind:'skyloft:cabinet',t,name:bayDrawer.reachable(c)?'打开胡桃木矮柜':'走到矮柜正面'}:null
 }
 function hit(r){
  if(player==='rocker')return {kind:'skyloft:rock',t:0,name:'轻轻摇一摇'};
  const p=layout(),c=storage();
  if(!p&&!c?.length)return {kind:'skyloft:arrange',t:0,name:'摆一把胡桃木摇椅'};
  const t=p?distance(r,plan.bounds(p),1.166,.047):Infinity;
  const d=c?.length?distance(r,plan.cabinetBounds(c),.64,0):Infinity;
  if(d<t)return {kind:'skyloft:cabinet',t:d,name:bayDrawer.reachable(c)?'打开胡桃木矮柜':'走到矮柜正面'};
  return t<Infinity?{kind:'skyloft:rocker',t,name:'坐进胡桃木摇椅'}:null
 }
 function use(id){
  if(id==='cabinet'&&cabinet&&atCabinet())return bayDrawer.open(cabinet,location());
  if(!inside())return;
  if(id==='arrange')return bayEditor.open();
  if(id==='rocker')return sit();
  if(player!=='rocker'||elapsed<1.49)return;
  elapsed=0;cue('rockerPush')
 }
 function walk(x,z){
  if(!enabled())return false;
  const out=plan.walk(layout(),pos.x,pos.z,x,z,storage());
  if(!out)return false;
  pos.set(out[0],base+1.48,out[1]);return true
 }
 function arrange(p,n=status(),c=storage()){
  if(!inside()||(p&&!plan.valid(p))||plan.cabinetConflict(p,c)||!put(p,n,c))return false;
  foldTime=0;
  elapsed=8;
  if(player==='rocker'&&p){
   seated=p;destinations.rocker=view(p);place(destinations.rocker)
  }else if(player==='rocker'||!plan.canExit(p,c,pos.x,pos.z)){
   player='walk';place(entry)
  }
  return true
 }
 // One scene node follows a disposable preview or the committed location.
 // The winter room can remain installed without the loft or snow bay.
 let lastCabinet=null;
 function showCabinet(c){
  if(lastCabinet===c)return;
  lastCabinet=c;
  if(c?.length){
   if(!cabinet){cabinet=makeBayCabinet();scene.add(cabinet.root)}
   cabinet.root.position.set(c[0]/100,base,c[1]/100);cabinet.root.rotation.y=c[2]*Q
  }
  if(cabinet)cabinet.root.visible=!!c?.length;
  renderer.shadowMap.needsUpdate=true
 }
 function step(upstairs,upWalk,dt){
  const on=enabled(),live=upstairs&&on;
  baySeal.value=on?1:0;
  const shown=live&&inside();
  updateThrow(shown,dt);
  const showTray=shown&&player==='rocker'&&!inMotion&&!!status();
  flip.hidden=!showTray;
  if(showTray){
   const title=status()===2?'收起茶桌':'展开茶桌';
   if(caption!==title){caption=title;flip.innerHTML=title+' <kbd>Shift E</kbd>'}
  }
  const canDrink=shown&&serving();
  drinkButton.hidden=!canDrink;
  if(canDrink){
   const left=4-drinkMod.cupSips(S),line=cupAction()+(left?' · '+left+' 口':'');
   if(drinkButton.dataset.line!==line){
    drinkButton.dataset.line=line;drinkButton.innerHTML=line+' <kbd>T</kbd>'
   }
  }
  if(access.hidden===shown){access.hidden=!shown;seatLabel()}
  if(!inMotion&&upstairs&&skyLoft.enabled&&((pos.z>1.13&&!on)||player==='rocker'&&(!on||!layout()))){
   player='walk';place(on?entry:upWalk);ui()
  }
  root.visible=live;
  const editing=bayEditor.active,c=editing?bayEditor.cabinet:live?storage():null;
  showCabinet(upstairs?(bayDrawer.destination||winterPlace()||(live?c:null)):null);
  if(!live){
   if(stamp)renderer.shadowMap.needsUpdate=true;
   stamp='';foldTime=0;return
  }
  if(!model){
   model=snowBayModel();root.add(model.shell,model.roof);mount.add(model.chair,model.foot)
  }
  const seat=layout(),p=editing?bayEditor.draft:seat;
  if(!editing&&!inMotion&&player==='rocker'&&seat&&seated!==seat){
   seated=seat;destinations.rocker=view(seat);place(destinations.rocker)
  }
  if(!editing&&player==='walk'&&(plan.blocked(seat,pos.x,pos.z)||plan.cabinetBlocked(c,pos.x,pos.z)))place(entry);
  model.roof.visible=!editing;mount.visible=!!p;
  updateTray(editing,p,dt);
  const next=(editing?'plan':'live')+String(p)+'/'+String(c)+(tray?.root.visible?'tray':'');
  if(stamp!==next){
   stamp=next;renderer.shadowMap.needsUpdate=true;
   if(p){
    mount.position.set(p[0]/100,0,p[1]/100);mount.rotation.y=p[2]*Q
   }
  }
  if(!p)return;
  // The instantaneous centre travels R * angle, keeping the rails on the
  // floor. The seated camera moves with the seat only on a deliberate push.
  elapsed=player==='rocker'&&!editing?Math.min(8,elapsed+dt):8;
  const a=elapsed>=8?0:.064*Math.sin(4.14*elapsed)*Math.exp(-.653*elapsed)*(1-elapsed/8);
  const {chair,radius}=model;
  chair.rotation.x=a;chair.position.set(0,radius*(1-Math.cos(a)),radius*(a-Math.sin(a)));
  if(a&&!$('steady').checked&&!inMotion&&!terminal&&!tour.active&&!flight.active){
   const shift=.034*Math.sin(a)/.064;
   cam.position.x+=shift*Math.sin(p[2]*Q);cam.position.z+=shift*Math.cos(p[2]*Q);
   cam.position.y+=.006*(1-Math.cos(a))/.002;
   cam.updateMatrixWorld()
  }
 }
 return {go,sit,stand,step,walk,toggleThrow,hit,use,layout,arrange,seatLabel,toggleTray,status,storage,quote,temporary,drinkHere,
  elsewhere,location,winterPlace,winterHit,atCabinet,destination,transfer,
  get serving(){return serving()},
  // The porcelain foot is 2 mm above the cup origin. Transform its contact
  // point with the actual rocking frame, including the rail translation.
  get coaster(){return model.chair.localToWorld(coaster.set(.131,.731,.496))},
  get yaw(){return mount.rotation.y-pi},
  get pitch(){return -model.chair.rotation.x},get enabled(){return enabled()},get inside(){return inside()}}
})();
