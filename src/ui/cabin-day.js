// A quiet alternative to the landmark itinerary. No separate tutorial state
// or rewards. Costs and actions always go through the normal journal.
function deskAtHome(note=''){
 if(terminal)closeModal();
 if(hiddenUI())silent(false);
 const seat=S.dish?[...destinations.desk.slice(0,3),.075,-.37,69]:null;
 teleport('desk',()=>{if(note)msg(note,4100,!!seat)},seat)
}
function cabinHint(home){
 if(S.dish)return '窗边 · '+pantry[S.dish][0]+'已上桌';
 if(home.breakfast)return '早餐 · 冰箱里的'+pantry[S.boxedDish][0];
 if(S.boxedDish&&S.agenda.ate)return '冰箱里留了'+pantry[S.boxedDish][0];
 return dayPeriod(S.hour)+' · '+home.rows[home.focus][1]
}
// Same boundary and rounding as the passive-time actions in transact().
function waitingNote(hours,rest=true){
 const span=watchRun.stopAfter(S,hours),gain=rest?Math.min(100-S.spirit,Math.ceil(20*span/hours)):0;
 const alert=S.vigil&&S.event&&watchRun.windowLeft(S)<=span?'将按当前防护自动结算险情。':
   S.vigil&&!S.event&&span===watchRun.stopAfter(S,span+1)?'到电台预警或抵达时停下。':'';
 return '推进 '+span+' 小时至 '+dayHours((S.hour+span)%24)+'，'+(gain?'精力 +'+gain+'，':'')+'不扣饱腹，不计工时。'+
  (has('solar')||has('filter')||has('garden')||S.charging||S.usb.hub?'生产与充电设备仍按时间结算。':'')+alert
}
function cabinDetail(key,home){
 const meal=S.dish&&pantry[S.dish][0],box=S.boxedDish&&pantry[S.boxedDish][0];
 const fridge=btn('打开冰箱','chill'),desk=btn('坐到窗边','deskHome');
 const card=(name,why,actions,time='不耗时',body='')=>
  '<div class="dayKicker">驻车生活<span>'+time+'</span></div><h3>'+name+'</h3><p>'+why+'</p>'+body+'<div class="flex">'+actions+'</div>';
 const recipe=(name,why,cost,actions,more,time)=>{
  const missing=Object.keys(cost).find(k=>S.bag[k]<cost[k]);
  const needs=Object.entries(cost).map(([k,n])=>dayNeed(k,n)).join('');
  return card(name,why,(missing?daySupply(missing):actions)+more,time,
   '<div class="dayCost">'+needs+'</div>'+(missing?'<p class="dayProblem">还差 '+(cost[missing]-S.bag[missing])+' '+stores[missing]+'。也可以先做别的。</p>':''))
 };
 if(rigPreview)return card('试住中','回到自己的车，再动用仓里的材料。',prime('退出试住','rigPreviewExit'));
 if(key==='lamp'){
  if(has('light'))return card('窗边的琥珀灯',(!S.lights?'总灯已关，收起手册后点顶栏灯形按钮恢复照明。':S.amberOff?'小灯关着，吊灯仍由全车照明控制。':'灯光落在木纹上。点一下桌灯，就能单独开关。')+' 开关不耗电。',
   prime('坐到灯旁','deskHome')+btn(S.amberOff?'打开桌灯开关':'关掉桌灯','amber')+btn('拍下窗边','homeAlbum','first'));
  const light=blueprints.light,price=discount(light.price);
  return recipe('给书桌添一盏琥珀灯','把小灯安在茶杯旁，沙发和床边也会多两盏纸罩吊灯。舒适 +'+light.cozy+'。可用材料制作，也可直接购置。',light.parts,
   prime('制作并点灯','build','light'),btn('购置 · '+price+' 路票','buy','light','',S.bag.cash<price)+desk+btn('先拍一张','homeAlbum','first'),'不耗时')
 }
 if(key==='window'){
  const dusk=S.hour>=6&&S.hour<21;
  return card('在窗边坐一会儿',(touch?'坐下点杯子喝茶，点观景收起界面。':'坐下后按 T 喝一口，按 H 收起界面。')+'看雪不走时。'+(dusk?'若待到夜晚，'+waitingNote(21-S.hour):''),
   prime('去窗边喝'+drinkMod.cupName(S),'deskHome')+(dusk?btn('待到 21:00 · '+(21-S.hour)+' 小时','linger','night'):'')+
   (!S.event?navTo('挑一场风雪','window'):''))
 }
 if(key==='bed'){
  const hours=(8-S.hour+24)%24||24;
  return card('躺下看一会儿','月牙键开关夜灯，旋钮调灯色和亮度。起身恢复原状。'+(box?'冰箱里还留着'+box+'。':'')+'不用睡觉。若待到早晨，'+waitingNote(hours),
   prime('调节床边夜灯','nightSetup')+btn('靠在床头','bedWatch')+
   btn('待到'+(S.hour<8?'今天':'明天')+' 08:00 · '+hours+' 小时','linger','day'))
 }
 const packing=key==='breakfast';
 if(packing&&box)return card(home.breakfast?'早饭留好了':'冰箱里的'+box,
  (S.boxedDay&&S.boxedDay<S.day?'第 '+S.boxedDay+' 天留的':'留好的')+box+'还在。'+(meal?'桌上已有'+meal+'，先吃完再取。':'取出只会上桌，点餐盘才会享用。也可以把它留到下一餐。'),
  (meal?prime('去吃桌上的饭','deskHome'):prime('取出'+box,'unpackMeal'))+fridge);
 if(meal)return card(meal+'已上桌',box?'餐盒里另有一份'+box+'。吃桌上的这一份不会动用它。':(touch?'点餐盘享用，或选「留给明早」。':'坐到桌前按 J 享用，或按 Shift + J 放进冰箱。')+'留餐后还能另做一份。',
  (packing?prime('收入餐盒','packMeal')+desk:prime('去窗边用餐','deskHome')+btn('享用'+meal,'eat')+(box?'':btn('留给明早','packMeal'))));
 return recipe(packing?'给明早多做一份':'煮一锅山野炖汤',
  packing?'煮好后回到这里选「收入餐盒」。只有一个餐盒，留餐不另扣材料。':
  (box?'冰箱里已有'+box+'，可以直接取出，也能另外开火。':'坐到窗边，趁热吃。')+'用餐恢复 '+pantry.stew[2]+' 饱腹、'+pantry.stew[3]+' 精力，最高 100。',
  pantry.stew[1],prime('煮山野炖汤 · 1 小时','cook','stew'),(box?btn('取出'+box,'unpackMeal'):'')+fridge+btn('去灶台试做','hob')+navTo('看库存 · 起居','home'),'烹饪 1 小时')
}
function cabinPage(home,plan){
 const i=daySelection<0?home.focus:daySelection;
 const icons=['moon','cup','box','food','bed'];
 const steps=home.rows.map((row,k)=>btn(svg(icons[k])+'<span>'+row[1]+'</span>'+(row[2]?svg('tick'):''),
  'dayStep',k,'dayStep'+(k===i?' selected':'')+(row[2]?' checked':''))).join('');
 const text=[has('light')?'琥珀灯已安好':'车内 23°C',S.agenda.ate?'今天吃过饭了':'',
  S.boxedDish?'冰箱里有一份'+pantry[S.boxedDish][0]:''].filter(Boolean).join('　·　');
 const tomorrow=S.day>1&&!S.rigGoal&&!S.event&&!watchTitle()?
  '<div class="cabinFacts">今天也可以　'+(S.boxedDish&&!S.dish?btn('看看留餐','dayStep',2):navTo(has('bench')?'安排补货':'看看工作台',has('bench')?'works':'shop'))+
  navTo(here().restored?'查看新路线':'去看旧邮局',here().restored?'map':'window')+'</div>':'';
 const switcher=btn('沿途行程 · '+plan.title,'dayView','route','daySwitch');
 const warn=S.vigil?watchLine():S.event?'<div class="cabinAlert">'+svg('danger')+distress[S.event.kind][0]+'　车内安全，外勤暂停'+navTo('查看应对','danger')+'</div>':'';
 return '<section class="dayPlan homeDay"><div class="dayCover '+(home.night?'songling-night':'songling')+'"><div><div class="dayStamp">第 '+S.day+' 天　 /　'+spotName()+'　 ·　'+dayPeriod(S.hour)+' '+dayHours(S.hour)+'</div>'+
  '<h3>'+home.title+'</h3><div class="cabinFacts">'+text+'</div></div>'+switcher+'</div>'+warn+
  '<div class="dayGrid"><div class="dayRoute"><div class="dayKicker">想做点什么<span>任选</span></div>'+steps+'</div>'+
  '<article class="dayTask" aria-live="polite">'+cabinDetail(home.rows[i][0],home)+'</article></div>'+tomorrow+dayStatus(plan)+'</section>'
}
