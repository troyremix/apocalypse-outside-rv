// Two detents on the acoustic liner. While held, the spindle and the
// outside sound follow the hand. Only a released detent changes the trip.
const windowLatch=(()=>{
 const x=-.424,y=.828,z=-1.704,limit=1.024;
 const left=V(),right=V();
 let pivot,owner,needle=0;
 function mount(frame,spun,edge){
  const plate=group(frame,x,y,-1.732);
  const ivoryInk=litColor(0xffe2af,.50,.115);
  const satin=metal(0xdeae68,.61,.345),darkFace=mat(0x42423a,{metalness:.26,roughness:.47});
  box(plate,0,0,.005,.184,.059,.022,spun,.009,4);
  box(plate,0,0,.017,.177,.052,.008,darkFace,.006,3);
  rim(plate,0,0,.021,.171,.046,.005,.0014,.0008,satin);
  for(const s of [-1,1]){
   cyl(plate,.077*s,0,.022,.0048,.003,brass,.0045,18,Q);
   box(plate,.077*s,0,.0236,.006,.0012,.0005,iron).rotation.z=.51*s
  }
  // Inlaid sound marks. Left compresses the lining, right lets snow in.
  for(const s of [-1,1]){
   const at=.053*s;
   const count=s<0?1:3;
   for(let j=0;j<count;j++){
    const stroke=ring(plate,at-.006,0,.02155,.006+j*.0045,.00097,ivoryInk,0,0,1.92,15);
    stroke.rotation.z=-.96
   }
   if(s<0)box(plate,at+.005,0,.022,.0018,.018,.001,ivoryInk);
   cyl(plate,at-.006,0,.022,.0025,.001,ivoryInk,.0025,14,Q);
   box(plate,at,-.015,.022,s<0?.014:.024,.0013,.0008,bronze)
  }
  cyl(plate,0,0,.018,.036,.016,spun,.036,56,Q);
  cyl(plate,0,0,.026,.033,.003,iron,.033,56,Q);
  ring(plate,0,0,.027,.033,.0018,edge);
  for(let j=-6;j<=6;j++){
   const a=limit*j/6,r=.028;
   box(plate,-r*Math.sin(a),r*Math.cos(a),.028,.00147,j%3?.0037:.006,.001,j%3?brass:ivoryInk).rotation.z=a
  }
  pivot=group(scene,x,y,z);
  cyl(pivot,0,0,.006,.02,.011,satin,.018,48,Q);
  ring(pivot,0,0,.011,.0165,.0017,edge);
  box(pivot,0,.019,.016,.021,.066,.016,satin,.005,4);
  box(pivot,0,.028,.024,.015,.041,.003,darkFace,.002,3);
  for(let j=0;j<5;j++)box(pivot,0,.016+.004*j,.0256,.012,.0015,.001,bronze);
  box(pivot,0,.042,.026,.011,.004,.001,ivoryInk,.00045);
  cyl(pivot,0,0,.024,.011,.006,edge,.01,32,Q);
  cyl(pivot,0,0,.027,.007,.001,spun,.007,28,Q);
  box(pivot,0,0,.028,.009,.0013,.0007,iron).rotation.z=.25;
  return pivot
 }
 function start(e){
  if(player!=='desk'||!has('frame')||hiddenUI()||tour.active||e.button!==0)return;
  if(pick(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)?.kind!=='decor:paneEcho')return;
  left.set(x-.041,y+.025,z+.023).project(cam);
  right.set(x+.041,y+.025,z+.023).project(cam);
  const span=Math.max(e.pointerType==='touch'?42:27,(right.x-left.x)*innerWidth*.5);
  return {owner:S,base:!!S.paneEcho,amount:Number(!!S.paneEcho),start:e.clientX,span}
 }
 function valid(grip){
  return grip&&grip.owner===S&&grip.base===!!S.paneEcho&&player==='desk'&&has('frame')
   &&!terminal&&!inMotion&&!S.travel&&!tour.active&&!hiddenUI()
 }
 function pull(grip,e){
  if(!valid(grip))return;
  grip.amount=clamp(+grip.base+(e.clientX-grip.start)/grip.span,0,1)
 }
 function finish(grip,e){
  if(!valid(grip))return;
  pull(grip,e);
  if(Math.abs(grip.amount-Number(grip.base))>=.53)roadAction('paneEcho')
 }
 function step(visible,dt){
  pivot.visible=visible;
  const grip=dt>0?drag?.latch:null,held=valid(grip);
  const target=held?grip.amount:Number(!!S.paneEcho&&!paneTrial);
  if(!visible||!dt||owner!==S||$('steady').checked||held)needle=target;
  else needle=lerp(needle,target,1-Math.exp(-dt*22));
  if(Math.abs(target-needle)<.0004)needle=target;
  owner=S;
  pivot.rotation.z=limit*(1-2*needle);
  // The spring lifts the handle over the cam and seats it in either notch.
  pivot.position.z=z+.0056*Math.sin(pi*needle)
 }
 return {mount,start,pull,finish,step,get mix(){return owner===S&&!paneTrial?needle:0}}
})();
