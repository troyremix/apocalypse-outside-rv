// Optional side trips branch from the three supply hubs; all finds move with the player.
const turnouts=[
 {name:'沉没都市',region:0,wet:1,cap:'地铁尽头',object:'漂浮的行李箱',gear:'结绳浮钩',price:{steel:2,cloth:1},prize:{cloth:4,food:2},piece:'白鸟湾时刻表',clue:'站台已经沉了下去，水面上只有一只棕色皮箱在起伏。',memory:'箱里的时刻表被封在塑料袋里。末班车抵达白鸟湾的时间，正好是日落。',aim:[-4.8,.26,-10.23],sky:.271},
 {name:'极寒高速',region:2,wet:0,cap:'雪线以北',object:'路边的蓝色冷藏箱',gear:'保温回收箱',price:{cloth:2,steel:1},prize:{green:4,food:3},piece:'刻着雪花的保温壶',clue:'听得见冰层从远处裂开的声音。冷藏箱卡在倾斜的路障下面。',memory:'壶身有一张没撕干净的贴纸。原来这里也有过开满野花的夏天。',aim:[3.01,.62,-8.26],sky:.398},
 {name:'废弃机场',region:1,wet:1,cap:'最后一次进近',object:'风向袋下的信号机',gear:'气象接收台',price:{wire:2,steel:1},prize:{wire:4,fuel:2},piece:'旧航站楼登机牌',clue:'湿漉漉的跑道旁，风向袋仍在摆动。恢复供电，也许能让整条跑道重新亮起来。',memory:'一串灯光向云底伸去。广播里，旅客正在前往一个早已不存在的登机口。',aim:[-5.8,1.46,-12.8],sky:.405},
 {name:'云顶观景台',region:2,wet:0,cap:'远雷之后',object:'半山观测镜',gear:'长焦镜组',price:{wire:1,steel:1},prize:{cash:29,rep:1},piece:'云海底片',clue:'一架旧观测镜对准云海。透过云隙能看到塔楼最顶上的几层。',memory:'底片上不是城市，是两个背影并肩坐在山坡上。云海像一张盖到天边的被子。',aim:[4.8,1.13,-10.32],sky:.516},
 {name:'海岸度假酒店',region:1,wet:1,cap:'悬崖上的来信',object:'近岸航标',gear:'浮标呼叫器',price:{wire:2,cloth:1},prize:{food:5,water:4},piece:'珐琅房卡 207',clue:'对面酒店的泳池只剩边框。绿色灯塔旁的浮标还接收着遇险船的旧消息。',memory:'浮标传回一段海鸟的录音。箱子的夹层里，有人把房卡串在一小截珊瑚上。',aim:[3.2,.52,-9.92],sky:.321},
 {name:'杉林服务区',region:2,wet:1,cap:'迟到的客人',object:'屋檐下的猫窝',gear:'车载猫窝',price:{cloth:3,food:1},prize:{food:2,rep:2},piece:'铃铛和一只猫',clue:'废弃的雨棚下面传来一声小小的回应。备好干毯子，就能邀请它一起上路。',memory:'它先占住了那张最靠近暖气的毯子。新乘客叫“小满”，有时睡得比你还沉。',aim:[-3.02,.3,-7.59],sky:.433},
 {name:'寂静商场',region:0,wet:1,cap:'午夜场',object:'售票亭的放映盒',gear:'放映解码器',price:{wire:2,steel:1},prize:{cash:23,wire:2},piece:'露天影院胶片',clue:'拱顶下传来发条转动的声音。废弃的售票亭一直没有关门。',memory:'有人把白鸟湾的末班车拍成了短片。离开这里以后，按 P 还能在「午夜放映」里找到它。',aim:[4.41,1.04,-10.52],sky:.459},
 {name:'静默隔离区',region:0,wet:0,cap:'城市边缘',object:'救援站的值班灯',gear:'独立通讯屏',price:{wire:2,steel:1},prize:{water:5,rep:2},piece:'值班室的合影',clue:'雾里露出一排帐篷，值班灯还接着一条应急线路。开通远程屏幕，车门可以一直关着。',memory:'那头只有一张照片。七个人坐在同一张长桌前，桌上有热汤和一束花。',aim:[-4.42,1.33,-9.7],sky:.478},
 {name:'雪封游乐园',region:0,wet:0,cap:'散场之后',object:'售票亭的检票铃',gear:'防水接线夹',price:{wire:1,steel:1},prize:{cloth:2,rep:1},piece:'摩天轮珐琅章',clue:'售票亭旁留着一枚旧徽章。接上检票铃，也许摩天轮上的灯还能亮。',memory:'雪掩住了进场的脚印。检票铃响过，整圈灯从最低的吊舱一路亮到天上。',aim:[-3.41,1.606,-9.48],sky:.372,exposure:1.42},
 {name:'外海风场',region:1,wet:1,cap:'长夜值班',object:'外海的检修浮标',gear:'防水继电器',price:{wire:2,steel:1},prize:{steel:3,wire:1},piece:'风机铭牌',clue:'浮标上的红灯只剩一点微光。接通继电器，试试能不能叫醒海上的航标。',memory:'四号机回了一盏绿灯。铜牌背面还刻着「夜班交给我」。',aim:[-5.275,1.42,-10.12],sky:0.337,exposure:1.31},
 {name:'余烬林场',region:2,wet:0,cap:'灰烬里的呼叫',object:'消防车短波台',gear:'备用线圈',price:{steel:1,wire:1},prize:{cloth:3,water:2},piece:'铜制防火章',clue:'消防车的短波台还在。旋钮下压着一枚铜章。',memory:'指针转过最后半格，林场上空又亮起一盏红灯。',aim:[3.85,1.611,-10.09],sky:0.259,exposure:1.67},
 {name:'雾港花房',region:1,wet:1,cap:'庭院深处',object:'花房门口的保种盒',gear:'恒温种匣',price:{wire:1,cloth:1},prize:{green:4,rep:1},piece:'银杏叶书签',clue:'保种盒的灯还亮着。隔着一层水珠，能看见压在玻璃下的银杏叶。',memory:'把银杏叶夹进手记。保种盒里那盏育苗灯亮了，光照着几对新叶。',aim:[3.81,1.732,-9.38],sky:0.312,exposure:1.35}
];
const lay=()=>turnouts[S.detour-1]||null;
// World-space pick point. The scene updates this after surge and wind each frame.
let stopFocus=null,arrivingAt=0;
function layTarget(v=V()){
 return stopFocus?.id===S.detour?v.copy(stopFocus.point):v.set(...lay().aim)
}
const tidalStop=n=>n===1||n===5||n===10;
const spotName=()=>lay()?.name||regions[S.site][0];
const permit=(n)=>!!(S.kits&(1<<(n-1)));
const recovered=(n)=>!!(S.finds&(1<<(n-1)));
// Once the item leaves the scene, E opens the memory of the stop.
const trailLabel=()=>S.detour===9&&recovered(9)?'再响一次检票铃':recovered(S.detour)?'回看'+lay().name:lay().object;
const trailForecast=()=>recovered(S.detour)?lay().memory:lay().clue;
const roadCost=n=>n===0?{}:{fuel:turnouts[n-1]?.region===S.site||has('engine')?1:2};
function roadDefaults(){return {detour:0,stops:0,kits:0,finds:0,catHome:false,catSpot:0,catRoam:false}}
function verifyStops(state){
 const mask=(1<<turnouts.length)-1;
 state.stops&=mask;state.kits&=mask;state.finds&=state.kits;
 state.stops|=state.finds;state.catHome=!!(state.finds&32);
 if(state.catSpot>3)throw Error('无法识别小满的软垫位置。');
 if(!state.catHome||state.catSpot>=2)state.catRoam=false;
 if(turnouts[state.detour-1]?.region!==state.site)state.detour=0;
 if(state.detour)state.stops|=1<<(state.detour-1)
}
function takeBranch(verb,arg,check){
 const n=+arg,bit=1<<(n-1),x=turnouts[n-1];
 check(Number.isInteger(n)&&n>=0&&n<=turnouts.length,'无此停车点');
 let line='',tone='craft',effect='';
 if(verb==='layby'){
  check(!S.event,'先安顿当前险情。');check(n!==S.detour,'已经在这里了。');
  spend(roadCost(n));const old=S.site;
  if(n){S.site=x.region;S.visit|=1<<S.site;S.stops|=bit}
  S.detour=n;S.legs++;S.snowTime=0;S.skyHold=false;S.weatherWatch=false;S.sunRun=false;
  S.wet=n?!!x.wet:S.site===1;S.shower=x?.name==='杉林服务区'?1290:531;
  S.aftermath=here().trace;passTime(old===S.site?1:4,2,false,true);
  line='停在'+spotName()+'。'+(n?recovered(n)?x.memory:x.clue:'回到了熟悉的营地。');tone='drive';effect='branch'
 }else{
  check(n&&n===S.detour,'请先在这里停车。');
  if(verb==='layKit'){
   check(!permit(n),'设备已装好。');spend(x.price);S.kits|=bit;
   line='已装配'+x.gear+'。点击窗外的'+x.object+'。'
  }else if(verb==='layFind'){
   check(permit(n),'在沿途地图里先造好'+x.gear);check(!recovered(n),'已经收好这份纪念物了。');
   S.finds|=bit;
   if(n===6){S.catHome=true;S.catRoam=S.catSpot<2;S.catSpot=settlementsMod.warmSpot(S,dusk)}
   gain(x.prize);tone=n===6?'kitten':n===7?'broadcast':'echo';
   line='带回'+x.piece+' · '+joinGoods(x.prize)+'。'+x.memory;effect='discovery'
  }
 }
 logLine(line);return {line,tone,effect}
}
function trailPanel(i){
 const x=turnouts[i-1];
 return '<canvas class="stopPicture" data-stop="'+i+'" width="960" height="300" aria-label="'+x.name+'"></canvas>'
}
function layBox(){
 const i=S.detour,x=lay(),done=recovered(i);
 const hint=surgeLook(i)&&[2,4,7].includes(i)?'橙色浮环标着水下的回收点。':x.clue;
 const text=done?x.memory:hint+(permit(i)?' '+x.gear+'已经准备好了。':' 制造'+x.gear+'需要 '+funds(x.price)+'。');
 let act=(windowBlinds()&&has('shutter')?btn('升起百叶','blinds'):'')+btn((done?'回看'+x.name:'望向'+x.object),'focusLay');
 if(!done)act+=permit(i)?prime('辅助回收','layFind',i):prime('制作'+x.gear,'layKit',i);
 else {
  const id=dayPlanMod.magnets.road[i-1];
  act+=btn(S.magnets.some(p=>p.id===id)?'看冰箱上的纪念章':'贴上冰箱 · 纪念章','magnets',id)
 }
 if(done&&i===9)act+=btn('再响一次检票铃','parkRing');
 if(done&&i===7&&!storedTrip)act+=btn('午夜放映','openReel');
 act+=navTo('沿途地图','stops')+btn('返回'+regions[S.site][0],'layby','0','',!!S.event);
 return pane(x.name+'　 /　'+x.cap,done?x.piece:x.object,text,act,'pin')+stopLedger(i)
}
// Each sight line is relative to the landmark's local axes. The physical
// window, glass and desk are still rendered when looking through these views.
const stopViews={
 12:[[-7.746,4.746,-12.79,48.76,1.57],[0.083,0.05,0,15.527,1.34]],
 11:[[-16.48,4.36,-16.4,29.6,0.99],[0.337,-0.235,-0.24,14.4,1.372]],
 10:[[23.3847,8.101,-28.7236,36.39,1.346],[1.3117,0.263,-6.7591,27.41,1.286]],
 7:[[-3.822,-.025,-1.63,21.756,.841],[0,.024,.178,8.972,.833]],
 8:[[-3.568,-.946,-3.09,21.871],[3.179,-1.086,-2.957,10.58]],
 3:[[1.03,.416,-.017,18.32,1.103],[7.392,-.112,-1.113,25.12,1.314]],
 6:[[0,-.047,.056,11.46,1.51],[5.411,.472,-2.562,30.76,1.432],[-.49,1.27,0,49.1,1.43]],
 2:[[-5.14,.37,-4.936,26.7,1.162],[2.419,.717,-2.86,27.4,1.465]],
 4:[[-8.456,-1.733,-3.883,30.4,1.452],[2.712,.864,-1.14,26.3,1.358]],
 1:[[-2.07,1.02,-1.46,23.3,1.483],[3.69,.841,-2.14,24.2]],
 5:[[-3.27,.461,-2.91,24.6,1.76],[3.64,1.08,-6.28,26.8,1.451]],
 9:[[10.45,5.538,-13.4,42.24,1.066],[-.564,-.237,-.71,18.727,1.41]]
};
// During a surge the guide follows the visible part of the landmark.
// Dry-ground observations return as soon as the incident is over.
const highWaterViews={
 12:[[6.568,46.329],[1.906,14.36]],
 11:[[6.84,29.2],[1.88,14.1]],
 10:[[10.03,35.41],[2.744,23.7]],
 1:[[1.59,23.3],[1.47,25.7]],
 2:[[1.792,26.7],[1.689,23.2]],
 3:[[1.958,21.42],[1.926,28.4]],
 4:[[1.943,28.2],[2.158,24.9]],
 5:[[1.57,23.6],[1.98,26.8]],
 6:[[2.224,12.71],[1.397,26.21],[1.57,49.1]],
 7:[[1.796,20.38],[1.616,14.04]],
 8:[[1.83,17.71],[2.427,12.23]],
 9:[[7.34,40.73],[1.849,16.84]]
};
function surgeLook(n){return S.detour===n&&S.event?.kind==='flood'}
function stopNotes(n){
 const age=dayPlanMod.roadside.conditions(n,S.day);
 if(n===6)age.views.push('防汛浮台');
 if(!surgeLook(n))return age;
 const done=recovered(n);
 if(n===2)age.note='冷藏拖车沉在北线的水里。水面上的浮环连着车架。';
 if(n===3){age.views[1]='旧航站楼';age.note='跑道浸在水下，抬头还能看见航站楼的顶棚。'}
 if(n===4)age.note='水漫过了木桥，桥头的立柱还在。观测镜前有只浮环。';
 if(n===6)age.note=done?'小满已经上车。空窝和提灯还在浮台上。':'水涨了，四根导向桩之间的木台也升了起来。小满的毯子还干着。';
 if(n===10)age.note='海水漫过底层钢架，检修浮标跟着浪头一起起落。';
 if(n===11)age.note='水漫过了消防车的轮毂。短波台沿着座架升到水面上。';
 if(n===12)age.note='水漫上了花房台阶，保种盒还露在水面上。';
 if(n===9)age.note='水已经漫过检票口。檐下的检票铃还在水面上。';
 if(n===7)age.note=done?'广告牌一盏一盏亮起。回到桌边，还能听见短片里的火车。':'洪水淹过了售票窗的下沿。水面上的浮环系着防水放映盒。';
 if(n===8){
  age.views=['救援站屋脊','东帐信号灯'];
  age.note=done?'屋脊的应急灯已经亮了。洪水退去，帐篷里还能见到合影上的那张桌子。':'洪水漫过了帐门，东帐的灯忽明忽暗。接通值班灯，它就能一直亮着。'
 }
 return age
}
function stopLedger(i){
 if(citySky||storedTrip||!stopViews[i])return '';
 const age=stopNotes(i);
 const gauge=age.rise>0?' · 常水位较首日升高 '+Math.max(1,Math.round(100*age.rise))+' 厘米':'';
 return rowBox('peak',turnouts[i-1].name+' · 第 '+S.day+' 天'+gauge,age.note,
  age.views.map((v,j)=>btn('看'+v,'stopView',String(j))).join('')+btn('回到书桌','deskHome'))
}
// Normal portrait play needs a wide vertical field. For a close look,
// retain the subject's horizontal span even when the phone rotates.
let stopShot;
function shotAngle(fallback){
 if(!stopShot)return fallback;
 const [eye,f,n,span]=stopShot;
 if(player!=='desk'||S.detour!==n||normalFov!==f||!pos.equals(eye)){
  if(!inMotion)stopShot=null;
  return fallback
 }
 return cam.aspect>=span?f:360/pi*Math.atan(Math.tan(f*pi/360)*span/cam.aspect)
}
// From the upper corner of the same pane the recovery point is visible
// behind the walkers. The opposite corner looks along the inspection bay.
function upperPane(side){return V(side>0?1.531:-.974,1.947,-1.278)}
function watchShoulder(direction){
 if(S.event?.kind!=='horde'||inMotion||S.travel||citySky||storedTrip)return;
 if(windowBlinds()){sayRoad('升起百叶才能看见步道。',true);return}
 if(terminal)closeModal();
 const side=lay()?(lay().aim[0]<0?1:-1):direction==='left'?-1:1;
 const eye=V(side>0?.858:-.602,1.762,-1.282);
 const offset=S.site===1&&!lay()?dayPlanMod.crowd.wharfShift(side)*.826:0;
 const v=V((lay()?4.354:4.832)*side+offset,.745,-5.965).sub(eye),f=39.46;
 stopShot=[eye,f,S.detour,1.332];
 teleport('desk',()=>msg('检修步道　·　脚步声绕到车窗这边，门还锁着。　X 返回险情',3800),
  [eye.x,eye.y,eye.z,Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.x,v.z)),f])
}
function stopView(which,arrived){
 const n=S.detour,lens=stopViews[n]?.[which];
 if(!lens||citySky||inMotion||S.travel)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 const [x,y,z,angle,span=1.687]=lens,[X,Y,Z]=lay().aim,d=Math.hypot(X,Z);
 const [level,f]=surgeLook(n)?highWaterViews[n][which]:[Y+y,angle];
 const v=V(X-(Z*x+X*z)/d,level,Z+(X*x-Z*z)/d);
 const eye=S.event?.kind==='horde'?upperPane(X):ashLook(v,V(-.024,1.426,-1.287));
 // At the upper corner the lintel hides the highest cars. The sight line
 // from 23 cm lower is still above the crowd, even in portrait.
 if(n===9&&+which===0&&S.event?.kind==='horde')eye.y-=.23;
 v.sub(eye);
 stopShot=[eye,f,n,span];
 teleport('desk',()=>{
  if(arrived){arrived();return}
  const age=stopNotes(n);
  cue('stopView',+which);msg(age.views[which]+' · 第 '+S.day+' 天　'+age.note+'　Q 返回手记',4600)
 },[eye.x,eye.y,eye.z,Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.x,v.z)),f])
}
function stopsPage(){
 const count=turnouts.filter((_,i)=>recovered(i+1)).length;
 let t=lay()?layBox():pane('沿途停车　/　'+count+' 件旅途收藏','把家开到风景里','从三个驻地驶入支线。驻车不消耗物资，回到附近驻地不再扣油。每个停靠点都有一件独有的收藏。',navTo('主线地图','map'),'map');
 let list=turnouts.map((x,k)=>{
  const i=k+1,here=i===S.detour;
  return '<article class="stopTile">'+trailPanel(i)+'<div class="stopDesc"><div class="between"><h3>'+x.name+'</h3><small>'+regions[x.region][0]+' · '+(here?'停车中':S.stops&(1<<k)?'已到访':'未到访')+'</small></div><p>'+(recovered(i)?'已收藏 · '+x.piece:x.clue)+'</p><div class="flex">'+(here?btn('望向窗外','focusLay'):btn('驶往 · '+roadCost(i).fuel+' 燃料 / '+(S.site===x.region?1:4)+' 小时','layby',i,'main',!!S.event||!affordable(roadCost(i))))+(recovered(i)?btn('回忆','memory',i):'')+'</div></div></article>'
 });
 return t+fuelHelp(has('engine')?1:2)+'<div class="stopGrid">'+list.slice(8).concat(list.slice(0,8)).join('')+'</div>'
}
function paintStops(){
 for(const el of book.querySelectorAll('canvas[data-stop]')){
  const i=+el.dataset.stop-1,plate=stopMaps[i>>1].image,c=el.getContext('2d'),h=plate.height*.5;
  c.drawImage(plate,0,(i%2)*h+3,plate.width,h-6,0,0,el.width,el.height)
 }
}
function sideVisit(){
 closeModal();sealForDrive();
 $('hud').hidden=true;$('crossing').hidden=false;
 $('crossing').innerHTML='<small>07　 /　 沿途停车</small><h2>'+spotName()+'</h2>'+(lay()?trailPanel(S.detour):roadmap())+'<span></span><p>'+(lay()?.cap||'回到主路')+'</p>';
 const el=$('crossing').querySelector('canvas');
 if(el){const i=S.detour-1,img=stopMaps[i>>1].image;el.getContext('2d').drawImage(img,0,img.height*.5*(i%2),img.width,img.height*.5,0,0,el.width,el.height)}
 player='walk';place(destinations.walk);ui();
 // Give the crossing card a paint before building the next turnout.
 // Its duration and the player's travel cost stay exactly the same.
 const trip=S,stop=trip.detour;
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  if(S===trip&&S.travel&&S.detour===stop)arrivingAt=stop
 }));
 setTimeout(()=>{
  arrivingAt=0;S.travel=false;$('crossing').hidden=true;$('hud').hidden=false;ui();canvas.focus();
  msg(lay()?lay().name+' · X 查看预警，Q 观察，O 选下一站。':'已返回'+spotName()+' · X 查看预警',4700)
 },2490)
}
function focusLay(){
 if(!lay()||inMotion)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 teleport('desk',()=>{
  if(S.event?.kind==='horde')pos.copy(upperPane(lay().aim[0]));
  else ashLook(layTarget(),pos.set(-.018,1.342,-.473));
  const dir=layTarget().sub(pos);yaw=lockX=Math.atan2(-dir.x,-dir.z);pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));
  normalFov=46;msg(S.detour===9&&recovered(9)?'对准检票铃，按 E 或点击，重看亮灯。':recovered(S.detour)?lay().piece+'已收藏。按 Q 回看。':'对准'+lay().object+'，按 E 或点击互动。',3300)
 })
}
