// Physical wear is a function of the calendar, including time spent elsewhere.
// No per-visit counter, save field, timer or reward is tied to these views.
function ramp(d,a,b){
 const u=Math.min(1,Math.max(0,(d-a)/(b-a)));
 return u*u*(3-2*u)
}
export function conditions(id,day){
 const out={id,day,rise:0};
 if(id===2||id===4){
  out.snow=.22*ramp(day,1,9)+.29*ramp(day,8,25)+.34*ramp(day,20,55)+.15*ramp(day,50,100);
  out.rime=.37*ramp(day,1,14)+.39*ramp(day,10,43)+.24*ramp(day,41,93);
  if(id===2){
   out.post=ramp(day,13,62);
   out.views=['除雪车','北线里程牌'];
   out.note=[
    '铲刀还露在外面。路边停着一辆落满雪的养护车。',
    '车辙模糊了，冰挂从除雪车的顶灯旁垂下来。',
    '雪快埋到轮轴了，北线的里程牌也在歪。',
    '前窗下堆满了雪。快看不见除雪车的铲刀了。',
    '冰挂连成了帘子。还能认出路边斜着的北线牌。'
   ][day<6?0:day<18?1:day<35?2:day<70?3:4]
  }else{
   out.broken=day>=32;
   out.split=out.broken?.38+.62*ramp(day,32,91):0;
   out.pitch=.046+.157*out.snow+out.split*.851;
   out.stretch=out.broken?1:1/Math.cos(out.pitch);
   out.iceLock=ramp(day,6,27);
   out.views=['峡谷旧吊桥','测风架'];
   out.note=[
    '峡谷上还有一座木索桥。风杯转得很快。',
    '木板之间积了雪，索桥的中段开始下垂。',
    '风杯冻在支架上了，山谷里的桥索还绷着。',
    '木桥从中间断开了，脚下的观景台还很稳。',
    '桥的两头垂在雾里。观测镜依旧朝着云海。'
   ][day<7?0:day<27?1:day<32?2:day<69?3:4]
  }
 }
 if(id===3||id===6){
  out.damp=.27*ramp(day,1,13)+.39*ramp(day,9,44)+.34*ramp(day,38,100);
  if(id===3){
   out.tear=.43*ramp(day,2,23)+.34*ramp(day,16,41)+.23*ramp(day,38,83);
   out.sink=.19*ramp(day,6,22)+.64*ramp(day,19,52)+.17*ramp(day,49,97);
   out.views=['跑道风向袋','登机梯'];
   out.note=[
    '风把布袋吹得鼓鼓的，一架空登机梯停在跑道边。',
    '风向袋的尾巴磨破了。水坑里能看见跑道线。',
    '布条挂在支架上，登机梯有些沉下去了。',
    '登机梯的顶台降到了半空，地上的白线快被泥水盖住了。',
    '风向袋只剩下几节，登机梯伏在停机坪上。'
   ][day<7?0:day<21?1:day<37?2:day<73?3:4]
  }else{
   out.sag=ramp(day,4,66);
   out.lean=ramp(day,10,93);
   out.fall=day<29?ramp(day,1,29)*.21:.73+.27*ramp(day,29,71);
   out.views=['檐下的软垫','林边加油机'];
   out.note=[
    '雨棚里的小灯还亮着。右手边是林场留下的加油机。',
    '檐口的水槽有点歪。加油机后面的一棵杉树也在倾斜。',
    '树干上那道折痕越来越深。空地上积了一片水。',
    '杉树倒在加油机后面。雨棚里还有一处干燥的角落。',
    '林边的灯牌歪了，雨槽也垂了下来。软垫边的小灯还亮着。'
   ][day<8?0:day<17?1:day<29?2:day<72?3:4]
  }
 }
 if(id===7){
  out.damp=.32*ramp(day,1,11)+.34*ramp(day,7,37)+.34*ramp(day,31,100);
  out.outage=.43*ramp(day,1,8)+.57*ramp(day,6,32);
  out.slip=day<34?.027*ramp(day,3,33):.217+.139*ramp(day,34,90);
  out.rust=.21*ramp(day,1,16)+.46*ramp(day,14,45)+.33*ramp(day,39,94);
  out.views=['末班车海报','午夜场售票窗'];
  out.note=[
   '玻璃顶漏雨了。左边的海报上，有一列跨海的火车。',
   '票亭的漆皮开始剥落，水顺着海报往下淌。',
   '海报的边缘泡开了。票亭前积着水，能看见穹顶的倒影。',
   '左边的海报掉了一颗螺钉，歪在灯箱里。',
   '墨水快褪光了。雨里还认得出那列末班车。'
  ][day<6?0:day<17?1:day<34?2:day<74?3:4]
 }
 if(id===8){
  out.snow=.19*ramp(day,1,9)+.46*ramp(day,6,31)+.21*ramp(day,28,58)+.14*ramp(day,51,100);
  out.rime=.38*ramp(day,1,22)+.62*ramp(day,19,81);
  out.sag=.174*ramp(day,5,24)+(day<25?0:.59+.236*ramp(day,25,78));
  out.views=['救援帐篷','七只搪瓷碗'];
  out.note=[
   '西边的急救帐篷还立着。另一顶帐篷里，长桌一直没收。',
   '雪攒在急救帐篷的脊线上，压弯了两边的帆布。',
   '绳子都结了冰，左边支架有些吃不住雪了。',
   '西边帐篷塌了一角。右边长桌上还摆着一束干花。',
   '雪堆几乎埋住了路障，帐篷的门口只剩一条缝。'
  ][day<6?0:day<15?1:day<25?2:day<70?3:4]
 }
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

// West shelter. Windward eave, ribs, hanging ropes and snow deform in the
// same coordinates. Pegs stay anchored. Always start from the dry geometry.
export function canvasLoad(p,x,y,z,sag){
 const load=Math.min(1,Math.max(0,(y-.03)/2.01))*sag;
 const west=ramp(-x,-2.12,1.89),front=ramp(z,-3.94,-.13);
 const fold=(.197+.803*west)*(.47+.53*front)*load;
 p.x=x+.54*fold;p.y=y-1.617*fold;p.z=z-.361*fold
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
