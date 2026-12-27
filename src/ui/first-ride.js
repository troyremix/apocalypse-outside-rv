// The invitation belongs to the creation gesture, never to a guessed "empty" save.
// A bookmark is the only journey data. Everything else comes from the live cabin.
const firstRide=(()=>{
 const note=$('rideNote'),mute=$('rideMute'),resume=$('rideStart'),again=$('rideAgain');
 // An ordinary hint can only be requested by an interaction, never an idle timer.
 const tips={
  walk:['还差一点距离','挪近些，让准星停在把手、杯口或灯罩上。也可直接点物件。'],
  power:['电量不够起飞','带货返航需要 6 电。营地手摇发电可补 36 电，花 2 小时。'],
  photo:['还没有电子相框','想留张纪念？今日行程 → 旅记 → 我们的家，不用先买相框。'],
  blinds:['风暴百叶还没装','去建造页看材料和步骤。安装后可以随时开合。'],
  meal:['餐盒里已经有一份','餐桌和冰箱各放一份。先吃掉桌上的，再从冰箱取。'],
  drone:['这趟空舱返航','时间和电量都没变。选中货箱后，等「已入舱」再返航。']
 };
 let hint='',timer,misses=0;
 function suggest(id){
  if(!started||quiet||!personal()||!savedOK||roadConflict||S.rigGoal||S.event||watchTitle()||
    hiddenUI()||citySky||tour.active||terminal||inMotion||flight.active||S.travel||locked()||
    !['walk','desk'].includes(player)||stage&&stage!=='invite'&&stage!=='hint')return;
  if(id==='walk'&&++misses<2)return;
  misses=0;hint=id;pending=false;setStage('hint');clearTimeout(timer);
  timer=setTimeout(()=>{if(stage==='hint')fold()},11000)
 }
 const pref='weather.rover07.atmos.v1.hints';
 let stage='',quiet=false,started=false,pending=false,settled=false,previous='';
 try{quiet=localStorage.getItem(pref)==='off'}catch{}
 const personal=()=>!previewEntry&&!storedTrip&&!fieldTrial&&!rigPreview&&protectedRoad===null;
 const guiding=id=>personal()&&stage===id;
 const action=(id,name)=>'<button data-ride="'+id+'">'+name+'</button>';
 const fold=()=>{stage='';paint()};
 function bookmark(value){
  if(!personal()||S.lesson===value)return;
  const old=S.lesson;S.lesson=value;
  if(!saveRoad()){S.lesson=old;msg('手记未能保存。可以继续体验，或在旅记导出备份。')}
 }
 function options(){
  mute.textContent=quiet?'开启自动提示':'关闭自动提示';
  resume.textContent=S?.lesson&&S.lesson!=='done'?'继续上车手记':'上车手记';
  resume.hidden=again.hidden=!personal()
 }
 function paint(){
  if(!started)return;
  options();
  if(pending&&settled&&personal()&&!document.hidden&&!document.querySelector('dialog[open]')&&!locked()){
   pending=false;
   if(!stage&&!quiet&&!S.prologue&&!S.turn&&!S.lesson&&player==='walk'&&!hiddenUI()&&!tour.active)stage='invite'
  }
  if(stage==='invite'&&(S.turn||S.prologue||player!=='walk'))stage='';
  const hidden=!stage||locked()||!personal()||document.querySelector('dialog[open]')||hiddenUI()||tour.active||
   S.travel||flight.active||benchmark.active||roadConflict||!savedOK||S.event||watchTitle()||citySky||
   !['walk','desk'].includes(player);
  note.hidden=!!hidden;
  if(hidden)return;
  let title='',line='',links='';
  const seat=action('desk','坐到窗边');
  if(stage==='hint'){
   [title,line]=tips[hint];links=action('help','翻开相关指南')
  }else if(stage==='invite'){
   title='第一次上车？';
   links=action('look','一起安顿一下')+action('skip','我自己逛逛')
  }else if(stage==='look'){
   title='窗外再冷，车里也安全';
   line=touch?'滑动画面找茶杯，左下摇杆走动。靠近后轻点物件。':'拖动环视，WASD 走动。点茶杯，或用准星对准物件按 E。';
   links=action('choose','挑件想做的事')
  }else if(stage==='choose'){
   title=dayHours(S.hour)+'　想先做什么？';
   line='看雪、喝茶和装修都不走时。';
   links=action('lamp',has('light')?'试试桌灯':'添一盏灯')+action('tea','窗边喝茶')
   links+=action('meal',S.dish?'桌上的饭':S.boxedDish?'冰箱留餐':'做顿热饭')+action('route',!S.site&&!S.detour?'旧邮局红箱':'沿途探索')
  }else if(stage==='meal'||stage==='served'){
   const box=S.boxedDish&&pantry[S.boxedDish][0],hot=S.dish&&pantry[S.dish][0];
   const seated=player==='desk';
   if(hot){
    title=hot+'已上桌';
    line=box?'桌上这份可以吃了。冰箱里还有'+box+'。':S.agenda.ate&&stage!=='served'?'留给明早？把这一份收进冰箱，不再扣料。':'上桌还没吃。点餐盘享用，或另留到下一顿。';
    if(seated&&!touch)line+=' J 吃饭'+(box?'。':'，Shift + J 留餐。');
    const pack=box?'':action('pack','收入冰箱'),eat=seated?action('eat','享用'+hot):seat;
    links=S.agenda.ate&&stage!=='served'?pack+eat:eat+pack
   }else if(box){
    title='冰箱里留着'+box;
    line=(S.boxedDay&&S.boxedDay<S.day?'早饭已经备好。':'不用睡觉也能取出。')+'取出只上桌，吃下才恢复。';
    links=action('take','取出上桌')+(S.agenda.ate?action('time','看看时间'):action('hob','另做一份'))
   }else{
    title=S.agenda.ate?'再留一份早餐？':'试试窗边的汤锅';
    const missing=shortOf(pantry.stew[1]);
    line=missing?missing+'。先看补给，或换个安排。':'炖汤用'+joinGoods(pantry.stew[1])+'。试火免费，端上桌用 1 小时。'+(touch?'起居里能看库存。':'按 J 看起居和库存。');
    links=(missing?action('food','看缺口'):action('hob','去灶台'))+action('home','起居 · 库存')
   }
  }else if(stage==='route'){
   const place=here(),atPass=!S.site&&!S.detour;
   if(!atPass||place.restored){
    title=place.restored?'这里已经通电':'从这里出发';
    line=atPass?'看一看对楼的灯，或把余料用在车里。':'到路线页看迁营费用。松岭的红箱在主驻地。';
    links=action('map','查看路线')+action('shop','看看建造')
   }else if(place.found){
    title='红箱已经随车回来了';
    line='用'+joinGoods(landmarks[0].price)+'接通对楼，不耗时。也可以把材料留给自己。';
    links=action('path','看接电用料')+action('shop','看看建造')
   }else{
    title=place.marked?'航图上有记号了':'断桥对面的旧邮局';
    line=place.marked?'选「旧邮局 · 红箱」，等已入舱再返航。带货花 6 电量和 2 小时。':'沿途行程里可以先标记红箱。标记不走时，也可以直接飞。';
    links=action('path',place.marked?'看飞行准备':'看沿途行程')
   }
  }else if(stage==='lamp'){
   if(!has('light')){
    title='给窗边添一盏灯';
    const missing=shortOf(blueprints.light.parts);
    line=missing?missing+'。看看补给或购置价，也可以换个安排。':'茶杯旁刚好有个空位。去今日行程看用料，也可以先拍张照。';
    links=action('quote','看用料和价格')
   }else if(!S.lights){
    title='全车照明关着';
    line='桌灯已装好。点上方的灯形按钮恢复总灯，桌灯有自己的开关。';
    links=action('master','打开全车照明')
   }else if(player!=='desk'){
    title='小灯安在茶杯旁了';
    line='走近一点，试试点圆灯罩。左边的黑色阅读灯另有开关。';
    links=seat
   }else{
    title=S.amberOff?'再点一下，照亮茶杯':'试试单独关掉小灯';
    line='点杯旁的琥珀色灯罩。只动这盏灯，吊灯还亮着。';
    links=action('toggle',S.amberOff?'点亮桌灯':'关掉桌灯')
   }
  }else if(stage==='tea'){
   title='窗边的'+drinkMod.cupName(S);
   line=player==='desk'?'点杯子喝一口。杯子空了，再点一次就能续。':'坐下，找找书桌上冒着热气的杯子。';
   links=player==='desk'?action('sip',cupAction()):seat
  }
  if(!title){note.hidden=true;return}
  const markup='<div><strong>'+title+'</strong>'+action('fold','收起')+'</div>'+
    (line?'<p>'+line+'</p>':'')+'<div>'+links+(['look','choose','invite','hint'].includes(stage)?'':action('choose','换一个'))+'</div>';
  if(previous===markup)return;
  const focus=note.contains(document.activeElement)&&document.activeElement.dataset.ride;
  note.innerHTML=previous=markup;
  if(focus)(note.querySelector('[data-ride="'+focus+'"]')||note.querySelector('div:last-child button')).focus({preventScroll:true})
 }
 function setStage(next){
  stage=next;paint()
 }
 function start(replay=false){
  if(!personal())return;
  if(terminal)closeModal();
  pending=false;
  if(replay)bookmark('');
  const target=S.lesson&&S.lesson!=='done'?S.lesson:'look';
  if(!['walk','desk'].includes(player))msg('起身回到过道，就能接着看上车手记。');
  setStage(target)
 }
 function openStep(i){
  if(!dayPlanMod.cabinDay(S)){
   if(i!==0){showBook('home');return}
   installTarget='light';category=getFitItem('light').cat;showBook('install');return
  }
  showBook('start');daySelection=i;renderBook();
  book.querySelector('.dayTask')?.scrollIntoView({block:'nearest'})
 }
 note.onclick=e=>{
  const id=e.target.closest('button')?.dataset.ride;
  if(!id||inMotion||terminal||!personal())return;
  const focus=e.detail===0;
  switch(id){
   case 'help':fold();roadGuide.open('hint',hint);break;
   case 'fold':case 'skip':fold();break;
   case 'look':case 'choose':setStage(id);break;
   case 'route':case 'meal':case 'lamp':case 'tea':bookmark(id);setStage(id);break;
   case 'quote':openStep(0);break;
   case 'food':openStep(3);break;
   case 'home':case 'shop':case 'map':showBook(id);break;
   case 'path':
    showBook();
    if(dayPlanMod.cabinDay(S))roadAction('dayView','route');
    if(!dayPlanMod.cabinDay(S)&&!here().restored&&S.agenda.topic==='lights'){
     daySelection=here().found?2:here().marked?1:0;renderBook();
     book.querySelector('.dayTask')?.scrollIntoView({block:'nearest'})
    }
    break;
   case 'hob':galleyHob.show();break;
   case 'eat':roadAction('eat');break;
   case 'pack':roadAction('packMeal');break;
   case 'take':roadAction('unpackMeal');break;
   case 'time':openStep(S.hour>=6&&S.hour<21?1:4);break;
   case 'desk':deskAtHome();break;
   case 'master':toggleL();break;
   case 'toggle':roadAction('amber');break;
   case 'sip':sip();break;
  }
  if(!terminal&&focus)(note.hidden?canvas:note.querySelector('div:last-child button')).focus()
 };
 function toggle(){
  quiet=!quiet;if(quiet){pending=false;fold()}
  try{localStorage.setItem(pref,quiet?'off':'on')}catch{msg('自动提示偏好仅在本页有效。')}
  options()
 }
 mute.onclick=toggle;resume.onclick=()=>start();again.onclick=()=>start(true);
 function ready(){
  started=true;rideRefresh=paint;options();
  // Observe only transitions of existing overlays, never frame or scene updates.
  const observer=new MutationObserver(paint);
  for(const el of document.querySelectorAll('dialog'))observer.observe(el,{attributes:true,attributeFilter:['open']});
  observer.observe(body,{attributes:true,attributeFilter:['class']});
  if(boardingNow&&personal()&&!quiet){
   pending=true;
   document.addEventListener('pointerlockchange',paint);
   document.addEventListener('visibilitychange',paint);
   setTimeout(()=>{settled=true;paint()},2400)
  }
 }
 // Included in the same rollback boundary as the actual switch.
 function record(act){
  if(!personal())return;
  if(S.lesson==='meal'&&act==='unpackMeal')S.lesson='served';
  if(S.lesson==='served'&&act==='packMeal')S.lesson='meal';
  if(S.lesson==='served'&&act==='eat'||S.lesson==='route'&&act==='restore'&&!S.site&&!S.detour)S.lesson='done';
  if(act==='amber'&&S.lights&&!S.amberOff&&S.lesson==='lamp')S.lesson='done'
 }
 function changed(act,before){
  if(!before)return;
  if(stage==='hint')fold();
  if(guiding(before.lesson)&&S.lesson==='done')fold();
  else if(guiding(before.lesson)&&before.lesson!==S.lesson)setStage(S.lesson);
  else paint()
 }
 function sipped(){
  if(guiding('tea')){bookmark('done');fold()}
 }
 return {ready,paint,suggest,guiding,record,changed,sipped,start,toggle,get quiet(){return quiet}}
})();
