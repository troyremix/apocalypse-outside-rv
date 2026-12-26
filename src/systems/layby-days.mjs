// Physical wear is a function of the calendar, including time spent elsewhere.
// No per-visit counter, save field, timer or reward is tied to these views.
function ramp(d,a,b){
 const u=Math.min(1,Math.max(0,(d-a)/(b-a)));
 return u*u*(3-2*u)
}
export function conditions(id,day){
 const out={id,day,rise:0};
 if(id===1||id===5){
  const metro=id===1;
  const inundation=.23*ramp(day,1,10)+.26*ramp(day,9,26)+.29*ramp(day,23,59)+.22*ramp(day,50,100);
  out.rise=(metro?.74:.66)*inundation;
  out.sag=.28*ramp(day,2,13)+.43*ramp(day,12,37)+.29*ramp(day,42,95);
  out.lean=ramp(day,9,74);
  out.loss=ramp(day,2,28);
  out.views=metro?['白鸟湾站口','积水路口']:['泳池边的栈桥','旧灯塔'];
  out.note=(metro?[
   '还能看见地铁口的扶手。路口亮着一盏红灯。',
   '水沿台阶漫上来，站口最下面一排栏杆没了。',
   '路面塌了，信号灯一盏接一盏歪进水里。',
   '水下已看不清台阶。白鸟湾的站牌向右斜了。',
   '末班车的站牌还在水上，路口只剩下路灯。'
  ]:[
   '泳池边的躺椅还朝着海。扶梯一直通到水下。',
   '水漫过栈桥下的横梁，板缝里涌上来白沫。',
   '靠海的几根桩已经松动，躺椅也跟着歪了。',
   '栈桥的一头落进海里。远处的灯塔也歪向了海面。',
   '海水吞了躺椅和台阶，浮标还在浪尖上。'
  ])[day<6?0:day<18?1:day<32?2:day<76?3:4]
 }
 return out
}
// The surge uses its own absolute datum. A high tide must not be applied twice.
export function surfaceLevel(rise,surge,time){
 return Math.max(-.4+rise,-1.29+2.32*surge)+.078*Math.sin(time*.66)
}

// At the two narrow landings, reserve the 1.55 m between the rescue
// box's outer limit and the 207 mooring for a single file of debris.
// Local space relative to the water layer, in metres. Reuse the output.
export function channel(dest,index,seed,time){
 const run=3*index+.236*Math.sin(seed+time*.414)-time*.817;
 const x=run-36*Math.floor((run+18)/36);
 const gap=ramp(x,-4.16,-1.82)*(1-ramp(x,4.89,8.43));
 const near=-5.233+1.263*Math.sin(seed+.63*x)+.194*Math.cos(time*.863+.26*index);
 dest.x=x;dest.z=near+gap*(-8.174+.058*Math.sin(seed+time*.937)-near);
 dest.yaw=.216*Math.sin(.732*time+seed)+.39*(1-gap)*Math.cos(x*.74)
}
