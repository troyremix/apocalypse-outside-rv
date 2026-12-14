function coveNote(){
 const c=coveHere(),v=S.cove;
 let response='';
 if(c){
  const full=coveDone(c),built=v[c.art],ready=here().restored;
  const progress=coveCount(v[c.task]);
  const line=full?c.reward:built?progress===3?c.ready:c.orders:ready?c.begin+'<br>材料　'+funds(c.cost):c.clue+'<br>'+c.begin;
  const op=!ready?'':S.event?navTo('查看预警','danger'):built?prime(full?'重温这一晚':'去窗前', 'coveView'):prime('安装'+c.build,'coveBuild');
  response=rowBox(full?'tick':'radio',c.title+'　/　'+(full?'已完成':built?progress+' / 3':ready?'可安装':'来信'),line,op);
 }
 if(v.home||v.town)response+=rowBox('camera','带回车里的灯火','在大窗右边的木架上，也可以直接点击使用。',
   btn('走近木架','coveShelf')+(v.home?btn('轻敲船钟','coveBell'):'')+(v.town?btn(v.lantern?'熄灭雪屋':'点亮雪屋','coveLamp'):''));
 if(!fieldTrial&&!S.event)response+=rowBox('map','独立参观　/　灯火归途','从装好设备的车里开始。参观进度独立，按 Y 回到原旅程。',btn('松岭雪夜','winterVisit')+btn('北港归航','coveSample',1)+btn('枞林长夜','coveSample',2)+btn('白鸟湾晴空','whitebirdVisit'));
 return response
}
function coveStory(){
 let out=subhead('窗边来信　/　灯火归途');
 for(const c of coveRoutes.slice(1)){
  const ready=c===coveHere();
  out+=rowBox(coveDone(c)?'tick':'letter',c.title,coveDone(c)?c.mail.replace('\n','<br>'):S.cove[c.art]?c.orders:c.begin,
   ready?navTo('窗边手记','window'):navTo('去'+c.site,'map'))
 }
 return out
}
function installCove(){
 try{
  const {message,sound}=coveWork('build');coveSound(sound);sayRoad(message)
 }catch(e){sayRoad(e.message,true)}
}
function previewCove(n){
 if(![1,2].includes(n)||S.travel||tour.active||flight.active||fieldTrial||S.event||inMotion)return;
 if(!storedTrip){viewGuest(n);return}
 if(terminal)closeModal();release();fridge=false;fridgeStep=null;
 S.site=n;S.detour=0;S.aftermath=here().trace;S.wet=n===1;S.snowTime=0;S.sunRun=false;S.shower=516;S.skyHold=true;S.weatherWatch=false;
 S.blinds=false;S.hour=n===1?18:19;
 Object.assign(here(),{found:true,marked:true,restored:true});S.cove[coveRoutes[n].art]=true;
 player='desk';place(destinations.desk);updateRoad();coveView.open()
}