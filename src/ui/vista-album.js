// On the scene sampler route the title never resolves a real journey.
// Each choice starts with an empty, in-memory vehicle. Reuse the 3D scene
// for successive window shots, but never inherit an unrelated mode.
const vistaAlbum=(()=>{
 const panel=$('vistaPanel'),choices=$('vistaChoices'),switcher=$('previewWarning');
 const list=[
  ['rail','枞林断轨','枞林 · 41 号列车',2,0,()=>alpineView('rail')],
  ['wind','外海风场','北港 · 检修浮标',1,10,()=>stopView(0)],
  ['ember','余烬林场','枞林 · 消防车短波台',2,11,()=>stopView(0)],
  ['garden','雾港花房','北港 · 银杏穹顶',1,12,()=>stopView(0)],
  ['bay','沉船湾','北港 · 春望号',1,0,()=>lostFerry('whole')],
  ['wheel','雪封游乐园','松岭 · 检票铃',0,9,()=>stopView(0)],
  ['stage','松岭剧场','松岭 · 琴声与车灯',0,0,()=>playhouse('house')],
  ['bridge','断桥巴士','松岭 · 山口旧路',0,0,()=>passView('road')]
 ];
 let selected,day=1,hour=12,first,original;
 function prepare(row){
  const [,name,,site,detour]=row,trip=newRoad();
  Object.assign(trip,{site,detour,day,hour,sunMin:hour*60,quiet:true,weatherWatch:true,skyHold:true,
   prologue:true,visit:7,stops:detour?1<<(detour-1):0,wet:detour===12,shower:detour===12?247:531});
  // Starting supplies, not completion flags. The player still fits the part,
  // takes the keepsake, and can try the other routes from the road map.
  Object.assign(trip.bag,{steel:24,wire:20,cloth:20,fuel:32,food:18,water:16});
  if(row[0]==='bay')Object.assign(trip.rig,{owned:1,equipped:1,beam:hour===22?2:0});
  trip.agenda=dayRecord(trip);
  trip.log=['第 '+day+' 天　临时驻车 · '+name];
  selected=row;original=S=trip;
  alignRoad();wet=rain?1:0;level=lit?1:0;
  switcher.textContent='临时试玩　·　换景 / 换日期';
  switcher.hidden=false;switcher.classList.add('vistaSwitch')
 }
 function start(){
  switcher.onclick=()=>{
   if(inMotion||S.travel||leavingTrip||document.querySelector('dialog[open]'))return;
   release();terminal=true;$('vistaResume').hidden=false;
   panel.showModal();panel.querySelector('[data-place="'+selected[0]+'"]').focus()
  };
  selected[5]()
 }
 function close(){
  panel.close();
  if(!first){terminal=false;clear();canvas.focus()}
 }
 function enter(row){
  if(first){
   panel.close();prepare(row);const ready=first;first=null;ready();return
  }
  // Complex actions keep their own timers. Tear down the document for those
  // transitions. An ordinary desk-to-desk comparison only changes the view.
  if(S!==original||player!=='desk'||storedTrip||fieldTrial||S.event||citySky||flight.active||journey.active||tour.active||
    S.turn||rigPreview||fridge||living.busy||snowDistrict.performing()||strandedLiner.moving()||benchmark.active){
   history.replaceState(null,'','#scenes/'+row[0]+'/'+day+'/'+hour);
   leavingTrip=true;location.reload();return
  }
  close();prepare(row);stopShot=null;updateRoad();shuffle();start()
 }
 function refresh(){
  for(const b of panel.querySelectorAll('[data-day]'))b.setAttribute('aria-pressed',String(+b.dataset.day===day));
  for(const b of panel.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',String(+b.dataset.hour===hour))
 }
 function boot(){
  sceneTrial=previewEntry=true;
  for(const [index,row] of list.entries()){
   const el=document.createElement('button');
   el.dataset.place=row[0];el.style.setProperty('--spot',(index%4*100/3)+'% '+(index<4?0:100)+'%');
   el.innerHTML='<i aria-hidden="true"></i><strong>'+row[1]+'</strong><small>'+row[2]+'</small>';
   el.onclick=()=>enter(row);choices.appendChild(el)
  }
  $('vistaOptions').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.day)day=+b.dataset.day;
   if(b.dataset.hour)hour=+b.dataset.hour;
   refresh()
  };
  $('vistaBack').onclick=$('bootReturn').onclick;
  $('vistaResume').onclick=close;
  panel.oncancel=e=>{e.preventDefault();if(first)$('vistaBack').click();else close()};
  const [,key,d,h]=location.hash.split('/');
  const row=list.find(r=>r[0]===key);
  if(row&&[1,29,64,100].includes(+d)&&[12,18,22].includes(+h)){
   day=+d;hour=+h;refresh();history.replaceState(null,'','#scenes');prepare(row);return
  }
  $('homeScreen').hidden=false;$('homeScreen').classList.add('vistaBackdrop');
  panel.showModal();choices.firstElementChild.focus({preventScroll:true});
  return new Promise(resolve=>{first=()=>{$('homeScreen').hidden=true;resolve()}})
 }
 return {boot,start}
})();
