// The invitation belongs to the creation gesture, never to a guessed "empty" save.
// A bookmark is the only journey data. Everything else comes from the live cabin.
const firstRide=(()=>{
 const note=$('rideNote'),mute=$('rideMute'),resume=$('rideStart'),again=$('rideAgain');
 const pref='weather.rover07.atmos.v1.hints';
 let stage='',quiet=false,started=false;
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
  if(stage==='invite'&&(S.turn||S.prologue||player!=='walk'))stage='';
  const hidden=!stage||!personal()||document.querySelector('dialog[open]')||hiddenUI()||tour.active||
   S.travel||flight.active||benchmark.active||roadConflict||!savedOK||S.event||watchTitle()||citySky||
   !['walk','desk'].includes(player);
  note.hidden=!!hidden;
  if(hidden)return;
  let title='',line='',links='';
  const seat=action('desk','坐到窗边');
  if(stage==='invite'){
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
  note.innerHTML='<div><strong>'+title+'</strong>'+action('fold','收起')+'</div>'+
    (line?'<p>'+line+'</p>':'')+'<div>'+links+(['look','choose','invite'].includes(stage)?'':action('choose','换一个'))+'</div>'
 }
 function setStage(next){
  stage=next;paint()
 }
 function start(replay=false){
  if(!personal())return;
  if(terminal)closeModal();
  if(replay)bookmark('');
  const target=S.lesson&&S.lesson!=='done'?S.lesson:'look';
  if(!['walk','desk'].includes(player))msg('起身回到过道，就能接着看上车手记。');
  setStage(target)
 }
 function openStep(i){
  if(!dayPlanMod.cabinDay(S)){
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
   case 'fold':case 'skip':fold();break;
   case 'look':case 'choose':setStage(id);break;
   case 'lamp':case 'tea':bookmark(id);setStage(id);break;
   case 'quote':openStep(0);break;
   case 'desk':deskAtHome();break;
   case 'master':toggleL();break;
   case 'toggle':roadAction('amber');break;
   case 'sip':sip();break;
  }
  if(!terminal&&focus)(note.hidden?canvas:note.querySelector('div:last-child button')).focus()
 };
 function toggle(){
  quiet=!quiet;if(quiet)fold();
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
  if(boardingNow&&personal())setTimeout(()=>{
   if(!stage&&!quiet&&!S.prologue&&!S.turn&&!S.lesson&&player==='walk'&&!hiddenUI()&&!terminal&&!locked()&&!tour.active)setStage('invite')
  },2400)
 }
 // Included in the same rollback boundary as the actual switch.
 function record(act){
  if(!personal())return;
  if(act==='amber'&&S.lights&&!S.amberOff&&S.lesson==='lamp')S.lesson='done'
 }
 function changed(act,before){
  if(!before)return;
  if(act==='amber'&&guiding('lamp')&&S.lights&&!S.amberOff)fold();
  else paint()
 }
 function sipped(){
  if(guiding('tea')){bookmark('done');fold()}
 }
 return {ready,paint,guiding,record,changed,sipped,start,toggle,get quiet(){return quiet}}
})();
