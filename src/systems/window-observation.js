// Window desk. The inventory is shared by the glass view, computer and route notebook.

// A fixed signal is repeated by the roof lamps. There is no clock, miss or reset.
const snowLetter='“七号车，谢谢你的灯。今天最后一班车上只有两个人，老贺和他女儿。进站前，她一直贴在玻璃上数你窗边的光。我们也给你留了一盏。”';
function snowTitle(){return !S.snowTime?'山口的暴风雪':snowNames[snowStage()]+'　·　'+(S.snowTime===1800?'雪已停':S.skyHold?'停留中':'自然变化')}
function snowPanel(){
 const active=!!S.snowTime;
 const trail=active&&S.snowTime<1800?btn(S.skyHold?'继续变化':'停在此刻','snowstep','hold'):'';
 let html='<section class="skyConsole winterSky"><div class="between"><h3 id="snowTitle">'+snowTitle()+'</h3><small>约 3 分钟</small></div>'+
  '<div class="rainstrip">'+snowNames.map((n,i)=>btn(n,'snowstep',String(i),active&&snowStage()===i?'main':'')).join('')+'</div>'+
  '<p id="snowText">'+(active?snowText[snowStage()]:'选一个时刻停留。要看雪怎样封住山口，就从头开始。')+'</p>'+
  '<div class="flex">'+btn('从初雪开始','snowstep','start')+trail+(active?btn('结束观雪','snowstep','end'):'')+btn('回到窗边','watch')+'</div></section>';
 return html
}
function snowMail(){
 if(!S.wayLamp&&!snowStation())return '';
 const local=snowStation(),done=S.wayReply===3;
 let about=!local?'信号灯随车旅行。松岭邮局能收到它的回光。':done?snowLetter:'邮局那边，末班缆车在雪里等着回灯。灯号是短、长、短。可以边喝茶边试，晚一点也没关系。';
 let buttons=S.wayLamp?btn(S.wayLit?'熄灭信号灯':'点亮信号灯','snowSwitch'):btn('装信号灯 · 1 金属 1 元件','snowLamp');
 if(local)buttons+=prime(done?'再看夜班车':'去灯前回信','signalView');
 return rowBox(done?'letter':'lamp','雪线夜班'+(done?'　/　已到站':S.wayLamp?'　/　回灯 '+S.wayReply+' / 3':''),about,buttons)
}
function previewSnow(){
 if(fieldTrial||flight.active||tour.active||S.travel||inMotion)return;
 if(!storedTrip){viewGuest(3);return}
 closeModal();release();fridge=false;fridgeStep=null;
 // Only the independent showcase vehicle can move here. Returning with Y
 // restores the owner's trip, including its open alert and unfinished replies.
 Object.assign(S,{site:0,detour:0,hour:23,wet:false,skyHold:true,weatherWatch:true,sunRun:false,
   event:null,aftermath:S.places[0].trace,wayLamp:true,wayLit:true,wayReply:0,snowTime:886,defog:false,blinds:false,shadeBack:false,quiet:true,sips:0});
 player='desk';place(destinations.desk);updateRoad();modal('pc');windowDesk.snowView()
}
function visitSignal(){
 if(!snowStation()||inMotion)return;
 if(terminal)closeModal();if(hiddenUI())silent(false);
 const see=()=>{modal('pc');windowDesk.snowView()};
 if(player==='desk')see();else teleport('desk',see)
}
function refreshSky(){
 if($('snowTitle')&&S.snowTime){
  $('snowTitle').textContent=snowTitle();$('snowText').textContent=snowText[snowStage()];
  for(const e of book.querySelectorAll('[data-do="snowstep"]'))if(/^[0-4]$/.test(e.dataset.ref))e.classList.toggle('main',+e.dataset.ref===snowStage())
 }
 const tag=$('rainTitle');if(!tag||!S.wet)return;
 if($('rainCaption'))$('rainCaption').textContent=['风里有潮气，云开始贴近楼顶。','雨点连成线，顺着窗框往下淌。','白光掠过山口。等几秒，听远处的雷。','雨柱散开，窗上还挂着水珠。','低处的雾缓缓松开，积水映出天光。'][rainIndex(S.shower)];
 tag.textContent=rainNames[rainIndex(S.shower)]+'　·　'+(S.skyHold?'停留中':'自然变化');
 for(const e of book.querySelectorAll('[data-do="rainstep"]'))if(/^[0-4]$/.test(e.dataset.ref))e.classList.toggle('main',S.wet&&!S.event&&+e.dataset.ref===rainIndex(S.shower))
}
function pierRoute(){
 if(S.site!==1||S.detour)return '';
 const title='北港 · 下层栈桥';
 if(S.event)return rowBox('plane',title,'险情过后再进桥底。时间和潮位都由你来定。',navTo('查看险情','danger'));
 const view=btn('低潮飞行','pierFlight','ebb')+btn('半潮飞行','pierFlight','half');
 if(S.pierTaken)return rowBox('plane',title,'09 号维修箱已取回。桥下的值班室还亮着灯，随时可以免费重访。',view);
 return rowBox('plane',title,'选个潮位，沿桥底飞到值班室。手飞和自动回收共用一箱。<br>'+joinGoods(pierKit)+'　·　带回用 6 电量、2 小时，空返免费。',view+btn('自动回收','pierQuote'))
}
function localBox(){
 if(lay())return layBox();
 const p=here(),x=landmarks[S.site],at=p.restored;
 let status=at?x.reply:p.found?x.find+'\n接通'+x.work+'，需要 '+funds(x.price)+'。':x.clue;
 let acts='';
 if(p.found&&!at)acts+=btn('送出 · '+x.work,'restore','','main');
 if(!p.found&&!p.marked)acts+=btn('标记地标','mark','','main');
 if(!p.found||p.salvage)acts+=S.event?navTo('雨停后再飞 · 查看险情','danger'):btn(p.marked?'飞往标记 · 6 电量':'放飞无人机','drone','',p.marked?'main':'');
 acts+=btn('望向'+x.tag,'observe');
 if(p.found)acts+=btn('打开回收舱','parcel',S.site)+btn(p.display?'收起纪念物':'摆上'+x.keepsake,'keep',String(S.site));
 let ret=pane(regions[S.site][0]+'　/　'+(at?'回信 · '+x.call:p.found?'货物已归舱':p.marked?'航图已标记':'窗外的线索'),at?x.effect:x.name,status,acts,at?'letter':'pin');
 if(p.salvage)ret+=rowBox('box','待回收 · '+distress[p.salvage][0],joinGoods(salvageGoods(p.salvage))+(p.backlog.length?'。另有 '+p.backlog.length+' 处在等你。':'。离开后依旧保留。'),S.event?navTo('查看险情','danger'):btn('去回收','drone'));
 return ret+pierRoute()
}
function overlook(){
 if(lay())return focusLay();
 const p=here(),x=landmarks[S.site];
 if(terminal)closeModal();
 if(S.blinds){S.blinds=false;updateRoad();cue('shutter')}
 if(hiddenUI())silent(false);
 if(!inMotion)teleport('desk',()=>{
  const a=fieldAim[S.site].clone().sub(pos);yaw=lockX=Math.atan2(-a.x,-a.z);
  pitch=clamp(Math.atan2(a.y,Math.hypot(a.x,a.z))-.017,-.21,.095);normalFov=54;
  msg(p.restored?x.effect:p.found?'按 Q 查看驻地工程。':'点击窗外地标可查看线索。',3300)
 })
}
function fieldPick(r){
 if(S.travel||S.blinds||player==='bed'||player==='driver'||player==='passenger'||r.direction.z>-.09)return null;
 const target=lay()?layTarget():fieldTargets[S.site],distance=r.origin.distanceTo(target);
 const contact=r.origin.clone().addScaledVector(r.direction,(-1.79-r.origin.z)/r.direction.z);
 if(contact.x< -1.54||contact.x>2.55||contact.y<.82||contact.y>2.193)return null;
 if(lay())return r.distanceToPoint(target)<1.68?{kind:'trailItem',name:trailLabel(),t:distance}:null;
 if(S.site===0&&!citySky){
  const theatre=snowDistrict.hit(r);if(theatre)return theatre
 }
 if(S.site===1&&!citySky){
  const liner=strandedLiner.hit(r);if(liner)return liner
 }
 if(r.distanceToPoint(target)>[1.82,1.53,2.25][S.site])return null;
 return {kind:'landmark',name:here().restored?landmarks[S.site].effect:landmarks[S.site].name+' · 窗边手记',t:distance}
}
// The scene is observed from inside the actual desk window. A close-up
// respects the same curtain, emergency notice and portrait rules as travel.
function distantView(site,from,aim,fov,span,arrived){
 if(S.site!==site||S.detour||citySky||storedTrip||inMotion||S.travel||flight.active||tour.active)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 const save=S,v=V(...aim),eye=ashLook(v,V(...from));
 v.sub(eye);
 stopShot=[eye,fov,0,span];
 teleport('desk',()=>{
  if(save===S&&S.site===site&&!S.detour&&!S.travel&&!citySky)arrived()
 },[eye.x,eye.y,eye.z,Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.x,v.z)),fov])
}
function playhouseNote(){
 if(S.day>=65)return '招牌只靠一头吊着。雪落在敞开的琴盖和幕布上。';
 if(S.day>=15)return '钟楼暗了。幕布从挂钩上滑下来，还在随风摆动。';
 if(S.day>=12)return '钟楼熄了灯。乐谱上方还剩一盏小灯。';
 if(S.day>=7)return '招牌歪了。灯光只照着钟面和没翻完的乐谱。';
 if(S.day>=3)return '高窗一扇扇暗下去，招牌开始倾斜。';
 return '墙塌了一角。舞台上还摊着一本乐谱，琴盖没合上。'
}
function playhouse(which){
 const detail=which==='stage',music=which==='record';
 if(music&&snowDistrict.stopping()&&!windowBlinds()){
  if(terminal)closeModal();
  snowDistrict.play();return
 }
 const eye=detail?[-.19,1.61,-1.22]:[-.124,1.188,-.343];
 const aim=detail?[15.413,3.423,-11.89]:snowDistrict.aim;
 distantView(0,eye,aim,detail?10.72:snowDistrict.fov,detail?1.676:1.28,()=>{
  if(music){snowDistrict.play();return}
  cue('stageWindow',detail);
  msg('松岭剧场 · 第 '+S.day+' 天　'+playhouseNote()+'　Q 返回手记',4800)
 })
}
function railNote(){
 if(S.day>=78)return '大片积雪盖住了客厢。司机室下面，前轮还悬在山谷上方。';
 if(S.day>=39)return '司机室的玻璃结了霜。隧道口的积雪顺着铁轨压过来。';
 if(S.day>=22)return '车灯全灭了。钢梁压弯，车头朝谷底又低了一截。';
 if(S.day>=8)return '隧道那头的灯越来越暗。能听见桥底掉下来的碎冰。';
 return '四号隧道外，列车的前轮已经悬空。车厢里还有两扇窗亮着。'
}
function alpineLedger(){
 if(S.site!==2||S.detour||citySky||storedTrip)return '';
 const local=S.cove?.town?'山腰的机组还在，泵房和避难所都有电。':here().restored?'你修好的坝顶检修灯还亮着。':'';
 return rowBox('peak','枞林水电站 · 第 '+S.day+' 天',dayPlanMod.alpine.valley(S.day).note+local,
  btn('看 W02 西闸','alpineView','gate')+btn('看山脊旧线','alpineView','ridge')+btn('回到书桌','deskHome'))+
  rowBox('peak','断雪山谷　/　41 号列车',railNote(),btn('看断轨上的列车','alpineView','rail'))
}
function alpineView(which){
 if(which==='rail'){
  distantView(2,[-.124,1.188,-.343],snowRail.aim,snowRail.fov,1.63,()=>{
   cue('railEcho');
   msg('41 号列车 · 第 '+S.day+' 天　'+railNote()+'　Q 返回手记',4900)
  });
  return
 }
 if(S.site!==2||S.detour||citySky||inMotion)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 const ridge=which==='ridge',eye=ridge?V(.16,1.334,-.807):V(-.837,1.524,-1.483);
 const v=ridge?V(-13.29,12.57,-48.2):V(-13.63,-.394,-19.69);
 v.sub(ashLook(v,eye));
 teleport('desk',()=>{
  cue('alpineView',ridge);
  msg('枞林 · 第 '+S.day+' 天　'+dayPlanMod.alpine.valley(S.day).note+'　Q 返回手记',4600)
 },[eye.x,eye.y,eye.z,Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.x,v.z)),ridge?23.9:18.9])
}
function ferryNote(){
 if(S.event?.kind==='flood')return '洪峰漫过低处的栏杆。海鸥只敢落在高高翘起的船头。';
 if(S.day>=74)return '船尾已经沉了。救生艇只剩一道吊索绷着，船名还在水面上。';
 if(S.day>=37)return '后甲板进了水。救生艇歪到一边，吊绳松了。';
 if(S.day>=24)return '烟囱折向船尾，舷窗里的光只剩零星几点。';
 if(S.day>=9)return '船向近岸这一侧倾斜，烟囱根部裂开一道缝。';
 return '客轮搁浅在外港。船头的锚链还垂在水里。'
}
function lostFerry(which){
 if(fieldTrial)return;
 const bow=which==='bow',horn=which==='horn';
 if(horn&&strandedLiner.bayView()&&!windowBlinds()){
  if(terminal)closeModal();
  strandedLiner.hail();return
 }
 distantView(1,bow?[-1.146,1.897,-1.355]:[-1.104,1.917,-1.336],
  bow?[-3.38,2.631,-35]:[-.596,3.607,-36],bow?18.9:23.8,1.52,()=>{
   if(horn){strandedLiner.hail();return}
   cue('shipHull',bow);
   const light=rigHas(S.rig,'searchlight')?'　3 切换探照灯，定焦跟随视线。':'';
   msg('「春望」　'+ferryNote()+light,3820)
  })
}
function harbourLedger(){
 if(S.site!==1||S.detour||citySky||storedTrip)return '';
 const ship=S.cove?.home?'N09 就泊在近处。':here().restored?'你接通的引航灯还亮着。':'';
 return rowBox('peak','北港码头 · 第 '+S.day+' 天',dayPlanMod.pier.harbour(S.day).note+ship,
  btn('看 B-09 吊机','harbourView','west')+btn('看东堤和货场','harbourView','east')+btn('回到书桌','deskHome'))+
  (fieldTrial?'':rowBox('sound','沉船湾　/　春望号',ferryNote()+' 望向船头鸣笛，听听海湾的回声。'+
   (rigHas(S.rig,'searchlight')?' 探照灯定焦时跟随视线。':' 装好车顶探照灯，夜里也能看清船名。'),
   btn('看搁浅客轮','ferry','whole')+btn('近看船名','ferry','bow')+btn('向海湾鸣笛','ferry','horn')+
   (rigHas(S.rig,'searchlight')?btn('探照灯 · '+['关','扫射','定焦'][S.rig.beam],'rig','beam'):'')))
}
function harbourView(which){
 if(S.site!==1||S.detour||citySky||inMotion)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 const east=which==='east',eye=V(.16,1.368,-.835),v=east?V(16.51,4.65,-31.6):V(-7.36,4.75,-20.1);
 v.sub(ashLook(v,eye));
 teleport('desk',()=>{
  cue('harbourView',east);
  msg('北港 · 第 '+S.day+' 天　'+dayPlanMod.pier.harbour(S.day).note+'　Q 返回手记',4600)
 },[eye.x,eye.y,eye.z,Math.atan2(-v.x,-v.z),Math.atan2(v.y,Math.hypot(v.x,v.z)),east?33.8:41.6])
}
function winterLedger(){
 if(S.site!==0||S.detour||citySky||storedTrip)return '';
 const {note}=dayPlanMod.passWinter(S.day);
 const local=here().restored?'你接通的那栋楼还有电。':here().found?'邮局的红箱已经收回。':'';
 return rowBox('peak','松岭隘口 · 第 '+S.day+' 天',note+local,
  btn('看断桥和巴士','passView','road')+btn('看山坡旅馆','passView','hotel')+btn('回到书桌','deskHome'))+
  rowBox('sound','松岭剧场　/　《散场》',playhouseNote()+' 在车里放一段旧录音，借车灯照亮舞台。',btn('看松岭剧场','playhouse','house')+btn('看舞台','playhouse','stage')+
   btn(snowDistrict.label(),'playhouse','record'))
}
function passView(which){
 if(S.site!==0||S.detour||citySky||inMotion)return;
 if(windowBlinds()){sayRoad('百叶挡住了窗外。升起百叶后再看。',true);return}
 if(terminal)closeModal();
 const hotel=which==='hotel',target=hotel?V(-11.66,6.9,-40):V(2.08,1.21,-31);
 teleport('desk',()=>{
  target.sub(ashLook(target,pos));
  yaw=lockX=Math.atan2(-target.x,-target.z);
  pitch=Math.atan2(target.y,Math.hypot(target.x,target.z));normalFov=hotel?23:24;
  cue('passView',hotel);
  msg('松岭 · 第 '+S.day+' 天　'+dayPlanMod.passWinter(S.day).note+'　Q 返回手记',4600)
 })
}
function windowPage(){
 const post=S.places[0],r=rainIndex(S.shower),caption=rainNames[r];
 const modes=['风里有潮气，云开始贴近楼顶。','雨点连成线，顺着窗框往下淌。','白光掠过山口。等几秒，听远处的雷。','雨柱散开，窗上还挂着水珠。','低处的雾缓缓松开，积水映出天光。'];
 const lined=has('frame');
 let html=localBox()+rowBox('sound',lined?'夹层车窗 · '+(S.paneEcho?'听雪':'隔音'):'书桌旁的车窗',
  lined?'转动桌灯左边的黄铜窗扣，调整窗框传来的风声。两档都保持密封。':'夹层玻璃能减轻内侧霜雾。坐到茶杯旁，听听同一阵风穿过两种车窗。',
  (lined?btn(S.paneEcho?'压紧 · 隔音':'松一档 · 听雪','paneEcho'):btn('试装听风','tryFrame','frame'))+
  btn('靠近窗扣','paneSeat')+(has('light')?btn(S.amberOff?'打开琥珀灯':'关掉琥珀灯','amber'):'')
 )+alpineLedger()+harbourLedger()+winterLedger()+snowMail()+coveNote();
 if(post.found)html+=rowBox('bolt',S.demister?'窗底除雾条 · '+(S.defog?'加热中':'已关闭'):'从红箱里找到了密封材料','装在窗框底下，能让水汽慢慢散开。反复使用不收费。',S.demister?btn(S.defog?'关掉除雾':'加热除雾','misttoggle'):prime('装上除雾条','mistkit'));
 html+=subhead('车窗外　/　天气和天光');
 html+=rowBox('eye','车窗内侧','按住 Shift 拖动，或拿起绒布，在玻璃上擦出一块清楚的地方。',btn('拿起绒布','cloth'));
 if(S.event)html+=rowBox('danger',distress[S.event.kind][0],'先看完这场险情。普通雨雪将在结束后恢复。',navTo('查看应对','danger'));
 else{
  html+=snowPanel();
  html+='<section class="skyConsole"><div class="between"><h3 id="rainTitle">'+(S.wet?caption+'　·　'+(S.skyHold?'停留中':'自然变化'):S.snowTime?'等一场雨':'雨势变化')+'</h3><small>一场雨约 3 分钟</small></div>'+
   '<div class="rainstrip">'+rainNames.map((q,i)=>btn(q,'rainstep',String(i),S.wet&&r===i?'main':'')).join('')+'</div>'+
   '<p id="rainCaption">'+(S.wet?modes[r]:'轻点一个阶段，随时停在喜欢的雨里。')+'</p>'+
   '<div class="flex">'+btn('从第一滴雨开始','firstRain')+(S.wet?btn(S.skyHold?'继续变化':'停在此刻','rainstep','hold')+btn('换回雪天','snowback'):'')+btn('回到窗边','watch')+'</div></section>';
  const curSight=typeof ambientWorld!=='undefined'?ambientWorld.current():null;
  const beamOn=rigHas(S.rig,'searchlight');
  if(typeof cyberCity!=='undefined'){
   const cOn=cyberCity.active,cMode=cyberCity.mode;
   html+='<section class="skyConsole" style="border-color:#c98a4b48;background:linear-gradient(125deg,#2a1e16,#191c1e)"><div class="between"><h3>2049 末日废都　·　陆家嘴 × 黄浦江 × 曼哈顿巨构</h3><small>'+(cOn?'只切换窗景，行动照常保存':'观景不改变旅程时间和天气')+'</small></div>'+
    '<div class="rainstrip" style="grid-template-columns:repeat(3,minmax(0,1fr))">'+cyberCity.modes.map((m,i)=>btn('2049 '+m.name,'cyberMode',String(i),cOn&&cMode===i?'main':'')).join('')+'</div>'+
    '<p>'+(cOn?cyberCity.modes[cMode].description:'把 07 号房车停在外滩破损高架上：隔江远眺没入浓雾云底的东方明珠残塔、陆家嘴螺旋巨塔、环金风洞巨构、华莱士式巨型金字塔与防洪海堤。')+'</p>'+
    '<div class="flex">'+(cOn?btn('回到窗边观景','watch')+btn('退出废都 · 7','cyberExit'):prime('驶入 2049 废都 · 7','cyberMode','0'))+'</div></section>';
  }
  html+='<section class="skyConsole"><div class="between"><h3>窗外末日动向　·　'+(curSight?curSight[1]:'自然偶发中')+'</h3><small>平时每隔片刻自动出现</small></div>'+
   '<div class="rainstrip">'+ambientWorld.list.map(([id,name])=>btn(name,'sighting',id,curSight&&curSight[0]===id?'main':'')).join('')+'</div>'+
   '<p>'+(curSight?curSight[2]:'远方废墟与夜空不再静止。可等它自然发生，或直接召唤一幕在窗边细看。')+'</p>'+
   '<div class="flex">'+(beamOn?btn('车顶探照灯 · '+['关','扫射','定焦'][S.rig.beam],'rig','beam'):navTo('安装车顶探照灯','rig'))+btn('回到窗边','watch')+'</div></section>';
 }
 html+=rowBox('moon','一日天光 · '+(S.sunRun?'循环中':'跟随旅程'),'用 12 分钟看完日出与日落。只改变光线，行动时钟和物资不变。',btn(S.sunRun?'跟随旅程':'循环天光','sunset','auto'));
 let found=S.places.filter(p=>p.found).length;
 const showing=S.places.findIndex(p=>p.display);
 if(showing>=0)html+=rowBox('camera','窗前相框 · '+landmarks[showing].keepsake,'在车内点相框也能挪动。',frameSites.map(([n],i)=>btn(n,'shiftframe',i,i===S.framePlace?'main':'')).join(''));
 html+=subhead('从旅途中带回　/　'+found+' 件纪念物');
 html+=gridBox(landmarks.map((x,i)=>{
   const p=S.places[i];
   return tileBox(p.found?'tick':'camera',p.found?x.keepsake:x.tag,p.found?x.find:'从'+x.tag+'带回一件纪念物。',p.found?btn(p.display?'收起':'放到桌上','keep',i)+btn('开箱','parcel',i):i===S.site?btn('望向窗外','observe'):navTo('查看路线','map'),regions[i][0],p.display)
  }),true);
 return html
}
// The portable headphone stand also occupies the left footprint without a
// USB hub. Use the existing lamp shelf for that same saved slot in all trips.
const lampFrame=['台灯旁',-1.374,1.055,-1.159,.53];
const frameSites=[lampFrame,['窗框上',-.081,.835,-1.682,-.055],['右窗台',1.11,1.04,-1.564,-.246]];
const frameSite=()=>frameSites[S.framePlace];
function objectByGlass(ray){
 if(!['desk','walk','sofa'].includes(player)||tour.active||S.travel||flight.active)return;
 const display=S.places.findIndex(p=>p.display);
 const test=(x,y,z,w,h,d)=>{
  const loc=ray.intersectBox(new T.Box3(V(x-w,y-h,z-d),V(x+w,y+h,z+d)),intersection);
  return loc&&loc.distanceTo(ray.origin)<2.81?loc.distanceTo(ray.origin):Infinity
 };
 if(S.wayLamp){const t=test(.356,1.002,-1.628,.099,.173,.097);if(t<Infinity)return {kind:'snowSwitch',name:(S.wayLit?'熄灭':'点亮')+'信号灯',t}}
 if(display>=0){
  const [,x,y,z]=frameSite(),t=test(x,y+.083,z,.115,.086,.069);
  if(t<Infinity)return {kind:'shiftframe',name:'移动'+landmarks[display].keepsake+' · '+frameSites[(S.framePlace+1)%3][0],t}
 }
 if(S.demister){
  const t=Math.min(test(-.424,.919,-1.707,touch?.067:.049,touch?.035:.025,.019),test(.52,.862,-1.717,1.993,.021,.019));
  if(t<Infinity)return {kind:'misttoggle',name:S.defog?'关闭除雾条':'加热除雾条',t}
 }
}
function keepsakes(){
 const gallery=group(decor,...lampFrame.slice(1));
 const frame=group(gallery);frame.rotation.x=-.201;
 box(frame,0,.089,0,.225,.157,.018,wood,.007);
 rim(frame,0,.089,.008,.216,.149,.007,.008,.005,brass);
 box(gallery,0,.006,.005,.226,.013,.071,dark,.005);
 function paper(){
  const ticket=canvasMap(860,482,(c,w,h)=>{
   c.fillStyle='#ede1c3';c.fillRect(0,0,w,h);c.fillStyle='#45706d';c.fillRect(7,12,w-14,69);
   c.fillStyle='#ede1c3';c.font='bold 32px Georgia';c.fillText('N O R T H E R N     R A I L W A Y',50,60);
   c.fillStyle='#283835';c.font='bold 66px SimSun';c.fillText('松 岭    →    白鸟湾',57,203);
   c.font='31px Georgia';c.fillText('SONGLING                           WHITE BAY',60,251);
   c.fillStyle='#75342a';c.font='bold 50px SimSun';c.fillText('07 车　 16A   靠窗',56,361);
   c.lineWidth=4;c.strokeStyle='#7d5447';c.setLineDash([12,7]);c.beginPath();c.moveTo(691,0);c.lineTo(691,h);c.stroke();
   c.translate(783,118);c.rotate(Q);c.font='bold 35px Georgia';c.fillText('Nº 087214',30,0)
  });
  return surface(frame,0,.089,.01,.202,.134,new T.MeshStandardMaterial({map:ticket,roughness:.74}))
 }
 function badge(i){
  const obj=group(frame),tone=metal(i?0xb89b73:0xb28b58,.64,.42);
  const f=canvasMap(384,384,(c,w,h)=>{
   c.fillStyle=i?'#263f39':'#203036';c.fillRect(0,0,w,h);
   c.strokeStyle='#dfc49b';c.fillStyle='#dfc49b';c.lineWidth=6;c.beginPath();c.arc(192,192,172,0,tau);c.stroke();
   c.textAlign='center';c.font='bold 53px SimSun';c.fillText(i?'枞 林':'北 港',192,145);
   c.font='bold 92px Georgia';c.fillText(i?'03':'09',192,247);c.font='24px Georgia';c.fillText(i?'R I D G E':'P I E R',192,294)
  });
  cyl(obj,0,.09,.016,.064,.009,tone,.064,36,Q);ring(obj,0,.09,.022,.061,.0031,tone);
  const m=new T.MeshStandardMaterial({map:f,roughness:.43,metalness:.15});mesh(obj,new T.CircleGeometry(.059,48),m,0,.09,.021);return obj
 }
 const figures=[paper(),badge(false),badge(true)];
 const rest=group(gallery);
 for(const s of [-1,1]){
  box(rest,.085*s,-.033,-.014,.017,.073,.026,bronze,.002);
  box(rest,.085*s,-.063,.01,.017,.013,.059,brass,.003)
 }
 const strip=group(decor);
 const lampShelf=group(decor),rightShelf=group(decor);
 for(const [g,site] of [[lampShelf,lampFrame],[rightShelf,frameSites[2]]]){
  const [,x,y,z]=site;
  grainBox(g,0,-.012,0,.262,.024,.16,oak,.006);
  box(g,0,-.014,.08,.239,.0025,.0025,brass);
  if(g===lampShelf){
   rod(g,[.147,-.014,-.271],[.038,-.014,0],.009,bronze);
   rod(g,[.147,-.137,-.271],[.038,-.02,0],.007,bronze)
  }else for(const dx of [-.084,.084]){
   rod(g,[dx,-.25,-.062],[dx,-.02,-.062],.009,bronze);
   rod(g,[dx,-.136,-.062],[dx,-.021,.056],.0065,brass)
  }
  batch(g);g.position.set(x,y,z)
 }
 box(strip,.52,.858,-1.735,4.026,.022,.017,paint,.005);
 for(let i=0;i<68;i++)box(strip,-1.425+i*.058,.861,-1.722,.035,.009,.004,bronze);
 // Clip-on heater switch above the liner dial. The three engraved heat
 // strokes stay legible when the pin light is dark.
 const toggle=group(strip,-.424,.919,-1.718);
 box(toggle,0,-.034,-.012,.052,.069,.016,iron,.004);
 box(toggle,0,0,0,.093,.044,.024,bronze,.007,3);
 box(toggle,0,0,.011,.084,.038,.009,ebony,.005,2);
 rim(toggle,0,0,.015,.081,.035,.004,.0013,.0011,brass);
 for(const s of [-.009,0,.009]){
  const x=s-.014;
  tube(toggle,[[x-.002,-.009,.016],[x+.001,-.003,.016],[x-.001,.003,.016],[x+.002,.009,.016]],.00102,ivory,9)
 }
 box(toggle,-.014,-.011,.016,.031,.0017,.0018,ivory);
 cyl(toggle,.021,0,.017,.012,.008,brass,.0115,28,Q);
 cyl(toggle,.021,0,.021,.0098,.003,rubber,.0098,28,Q);
 batch(strip);
 const indicator=basic(0xffce91);box(strip,-1.469,.856,-1.719,.019,.013,.004,indicator,.002);
 cyl(strip,-.403,.919,-1.695,.007,.002,indicator,.007,28,Q);
 animators.push(()=>{
  const selected=S.places.findIndex(p=>p.display);gallery.visible=selected>=0;
  lampShelf.visible=selected>=0&&frameSite()===lampFrame;
  rightShelf.visible=selected>=0&&S.framePlace===2;
  if(selected>=0){
   const [,x,y,z,a]=frameSite();
   gallery.position.set(x,y,z);gallery.rotation.y=a;rest.visible=S.framePlace===1
  }
  for(let i=0;i<3;i++)figures[i].visible=i===selected;
  strip.visible=S.demister;indicator.color.setHex(S.defog?0xffcb7d:0x383931)
 })
}
keepsakes();
