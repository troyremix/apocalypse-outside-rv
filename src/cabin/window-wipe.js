// Condensation is written in physical pane coordinates. A stroke stays on the glass when you turn.
const paneCloth=(()=>{
 const surface=document.createElement('canvas'),w=surface.width=832,h=surface.height=277,c=surface.getContext('2d',{alpha:false});
 const texture=clothMap.value;
 texture.image=surface;texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;
 const done=document.createElement('button');done.id='clothDone';done.className='btn';done.hidden=true;done.textContent='擦好了　×';document.body.appendChild(done);
 let previous=null,pointer=-1,active=false,dirty=false,updateAt=0,soundAt=-1,lastWet=-90,home=S,where=S.site,branch=S.detour;
 const cast=new T.Raycaster(),plane=new T.Plane(V(0,0,1),1.791),spot=V();
 function clearCloth(){
  c.globalAlpha=1;c.fillStyle='#000';c.fillRect(0,0,w,h);texture.needsUpdate=true;dirty=false;clothLive.value=0;
 }
 clearCloth();
 function point(e){
  const rect=canvas.getBoundingClientRect();
  cast.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},cam);
  const v=cast.ray.intersectPlane(plane,spot);
  if(!v||v.x< -1.56||v.x>2.60||v.y<.827||v.y>2.21||cam.position.distanceTo(v)>3.65)return null;
  if(windowDrape.hit(cast.ray))return null;
  return [(v.x+1.56)*200,(2.21-v.y)*200,v.x]
 }
 const stamp=document.createElement('canvas');stamp.width=64;stamp.height=64;
 const sc=stamp.getContext('2d'),blur=sc.createRadialGradient(32,32,0,32,32,31);
 for(const [p,a] of [[0,.97],[.64,.86],[.84,.62],[.91,.21],[1,0]])blur.addColorStop(p,'rgba(255,255,255,'+a+')');
 sc.fillStyle=blur;sc.fillRect(0,0,64,64);
 sc.globalCompositeOperation='destination-out';sc.fillStyle='rgba(0,0,0,.37)';
 for(let j=0;j<7;j++)sc.fillRect(0,6+j*8,64,.9);
 function paint(e){
  const p=point(e);
  if(!p){previous=null;cupGrip.releasePad();return}
  cupGrip.press(p[2],2.21-p[1]/200);
  const q=previous||p,dx=p[0]-q[0],dy=p[1]-q[1],dist=Math.hypot(dx,dy);
  if(previous&&dist<1.15)return;
  const parts=Math.ceil(Math.max(1,dist/4.6));
  c.globalAlpha=.86;
  for(let i=1;i<=parts;i++){
   const f=i/parts,x=q[0]+dx*f,y=q[1]+dy*f,diameter=56+3.5*Math.sin(.18*x+.04*y);
   c.drawImage(stamp,x-diameter/2,y-diameter/2,diameter,diameter)
  }
  previous=p;texture.needsUpdate=true;dirty=true;clothLive.value=1;lastWet=awakeTime;
  if(soundAt<awakeTime){soundAt=awakeTime+.36;if(typeof landmarkSound==='function')landmarkSound('wipe',p[2])}
 }
 function end(lift=false){pointer=-1;previous=null;cupGrip.releasePad(lift);drag=null}
 function finish(){end();if(active){active=false;canvas.classList.remove('wiping');done.hidden=true;body.classList.remove('usingCloth');canvas.focus()}}
 function start(){
  if(tour.active||inMotion||flight.active||S.travel)return;
  closeModal();release();
  if(windowBlinds()){
   if(citySky)citySky.blinds=false;
   else{S.blinds=false;updateRoad()}
   cue('shutter')
  }
  function begin(){
   if(terminal||S.travel||flight.active||tour.active)return;
   clear();active=true;canvas.classList.add('wiping');done.hidden=false;body.classList.add('usingCloth');
   msg('按住玻璃拖动，擦开内侧的水汽。',2400)
  }
  if(player==='desk'&&Math.abs(yaw)<.55&&Math.abs(pitch)<.3)begin();
  else teleport('desk',begin)
 }
 done.onclick=finish;
 canvas.addEventListener('pointerdown',e=>{
  if(!active&&!(e.shiftKey&&!locked()&&!hiddenUI()&&point(e)))return;
  if(terminal||inMotion||S.travel||flight.active||tour.active||windowBlinds())return;
  e.preventDefault();e.stopImmediatePropagation();if(pointer!==-1)return;
  canvas.focus();canvas.setPointerCapture(e.pointerId);pointer=e.pointerId;previous=null;paint(e)
 },true);
 for(const name of ['pointermove','pointerup','pointercancel','lostpointercapture']){
  canvas.addEventListener(name,e=>{
   if(pointer!==e.pointerId)return;
   e.stopImmediatePropagation();if(name==='pointermove')paint(e);else end(name==='pointerup')
  },true)
 }
 window.addEventListener('keydown',e=>{
  if(!active)return;
  if(e.code==='Escape'||e.code==='Space'||e.code==='Enter'){
   finish();e.stopImmediatePropagation();e.preventDefault()
  }else if(!['ShiftLeft','ShiftRight','KeyM','KeyL'].includes(e.code))finish()
 },true);
 window.addEventListener('blur',finish);
 animators.push(t=>{
  if((active||pointer>=0)&&(inMotion||terminal||S.travel||flight.active||tour.active||hiddenUI()||windowBlinds()))finish();
  if(home!==S||where!==S.site||branch!==S.detour){
   home=S;where=S.site;branch=S.detour;clearCloth();finish();
  }
  if(!dirty||t<updateAt)return;
  if(t-lastWet>34){clearCloth();return}
  c.fillStyle='#000';c.globalAlpha=.013+.011*wet;c.fillRect(0,0,w,h);texture.needsUpdate=true;updateAt=t+.133
 });
 return {start,get active(){return active},onPane:e=>!!point(e),dab:paint,lift(withdraw=false){previous=null;cupGrip.releasePad(withdraw)}}
})();
