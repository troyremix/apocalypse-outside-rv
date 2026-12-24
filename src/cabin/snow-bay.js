// The open threshold and its collision both replace the original loft window.
// Layout previews belong to one preview rig only. A real purchase starts empty.
const snowBay=(()=>{
 const plan=rvModsMod.bay,base=2.60,entry=[.06,4.08,1.83,-2.395,-.427,68];
 const root=group(scene,0,base),mount=group(root),target=new T.Box3(),point=V();
 const access=document.createElement('button');
 access.id='bayAccess';access.className='btn';access.hidden=true;access.innerHTML=svg('seat')+'布置摇椅 <kbd>Z</kbd>';
 access.onclick=()=>bayEditor.open();$('radioLine').append(access);
 function seatLabel(){
  if(player!=='walk')return;
  const local=inside();
  $('seat').innerHTML=svg('seat')+(local?(layout()?'摇椅坐下':'布置摇椅'):'窗边坐下')+'<kbd>C</kbd>'
 }
 const enabled=()=>!S.travel&&rigHas(activeRig(),'snowbay');
 const inside=()=>enabled()&&skyLoft.active&&pos.z>1.13&&(player==='walk'||player==='rocker');
 let model=null,trial=null,trialSeat=null,elapsed=8,stamp='',seated=null;
 root.visible=false;
 function layout(){
  if(rigPreview&&trial!==rigPreview){trial=rigPreview;trialSeat=S.rocker}
  if(!rigPreview)trial=trialSeat=null;
  return rigPreview?trialSeat:S.rocker
 }
 function view([x,z,turn]){
  const a=turn*Q;
  return [x/100+.036*Math.sin(a),base+1.157,z/100+.036*Math.cos(a),a-pi,-.129,69]
 }
 function go(){
  if(!enabled()||inMotion||flight.active)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  teleport('walk',()=>msg((rigPreview?'免费试住　·　布置不写入旅程':'二层听雪舱')+'　·　Z 布置摇椅　·　5 回一楼',3550),entry)
 }
 function sit(){
  const p=layout();if(!inside()||!p||inMotion||terminal)return;
  elapsed=8;seated=p;destinations.rocker=view(p);
  teleport('rocker',()=>{cue('rockerSit');msg('按 E 轻轻摇一摇　·　H 安静观景　·　C 起身',3100)},destinations.rocker)
 }
 function stand(){
  const p=layout();
  if(!p||!enabled())return skyLoft.goDown();
  teleport('walk',null,[plan.bounds(p)[0]-.30,base+1.48,p[1]/100,-Q,-.612,69])
 }
 function hit(r){
  if(player==='rocker')return {kind:'skyloft:rock',t:0,name:'轻轻摇一摇'};
  const p=layout();
  if(!p)return {kind:'skyloft:arrange',t:0,name:'摆一把胡桃木摇椅'};
  const [l,h,b,f]=plan.bounds(p);
  target.min.set(l+.047,base,b+.048);target.max.set(h-.047,base+1.166,f-.048);
  if(!r.intersectBox(target,point))return null;
  const t=point.distanceTo(r.origin);
  if(t>2.62)return null;
  if(r.origin.z<1.52){
   const x=r.origin.x+r.direction.x*(1.52-r.origin.z)/r.direction.z;
   if(x<-.43||x>.63)return null
  }
  return {kind:'skyloft:rocker',t,name:'坐进胡桃木摇椅'}
 }
 function use(id){
  if(!inside())return;
  if(id==='arrange')return bayEditor.open();
  if(id==='rocker')return sit();
  if(player!=='rocker'||elapsed<1.49)return;
  elapsed=0;cue('rockerPush')
 }
 function walk(x,z){
  if(!enabled())return false;
  const out=plan.walk(layout(),pos.x,pos.z,x,z);
  if(!out)return false;
  pos.set(out[0],base+1.48,out[1]);return true
 }
 function arrange(p){
  if(!inside()||(p&&!plan.valid(p)))return false;
  const old=layout();
  if(rigPreview)trialSeat=p;
  else{
   S.rocker=p;
   if(!storedTrip&&!fieldTrial&&!saveRoad()){S.rocker=old;return false}
  }
  elapsed=8;
  if(player==='rocker'&&p){
   seated=p;destinations.rocker=view(p);place(destinations.rocker)
  }else if(player==='rocker'||plan.blocked(p,pos.x,pos.z)){
   player='walk';place(entry)
  }
  return true
 }
 function step(upstairs,upWalk,dt){
  const on=enabled(),live=upstairs&&on;
  baySeal.value=on?1:0;
  const shown=live&&inside();
  if(access.hidden===shown){access.hidden=!shown;seatLabel()}
  if(!inMotion&&upstairs&&skyLoft.enabled&&((pos.z>1.13&&!on)||player==='rocker'&&(!on||!layout()))){
   player='walk';place(on?entry:upWalk);ui()
  }
  root.visible=live;
  if(!live){
   if(stamp)renderer.shadowMap.needsUpdate=true;
   stamp='';return
  }
  if(!model){
   model=snowBayModel();root.add(model.shell,model.roof);mount.add(model.chair,model.foot)
  }
  const editing=bayEditor.active,seat=layout(),p=editing?bayEditor.draft:seat;
  if(!editing&&!inMotion&&player==='rocker'&&seat&&seated!==seat){
   seated=seat;destinations.rocker=view(seat);place(destinations.rocker)
  }
  if(!editing&&player==='walk'&&plan.blocked(seat,pos.x,pos.z))place(entry);
  model.roof.visible=!editing;mount.visible=!!p;
  const next=(editing?'plan':'live')+String(p);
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
 return {go,sit,stand,step,walk,hit,use,layout,arrange,seatLabel,get enabled(){return enabled()},get inside(){return inside()}}
})();
