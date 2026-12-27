// Pure ES Module: daily agenda topic selection, save normalization and outline planning.
// A day's theme is stable while you work; inventory and payments remain authoritative in the game.
export * as album from './home-prints.mjs';
export * as magnets from './fridge-magnets.mjs';
export * as pier from './harbour-days.mjs';
export * as crowd from './roadside-crowd.mjs';
export * as roadside from './layby-days.mjs';
export * as alpine from './alpine-days.mjs';
export function dayTopic(s){
 const owned=id=>s.gear.includes(id);
 if(s.detour)return 'layby';
 if(!s.places[s.site].restored)return 'lights';
 if(!owned('filter'))return 'workshop';
 if(!owned('phone')||!s.mail)return 'mail';
 if(!owned('shutter')||!s.vigil&&!s.places[s.site].settled.includes('storm'))return 'storm';
 if(!(s.linked&(1<<s.site)))return 'relay';
 if(s.places.some(p=>!p.restored)||s.linked!==7)return 'travel';
 return 'supply'
}

export function dayRecord(s,previous){
 // Only small, validated counters go in a save. Never restore UI, rewards or commands.
 const sameDay=previous?.day===s.day,samePlace=sameDay&&previous.site===s.site&&previous.detour===s.detour;
 const topic=previous?.topic;
 const valid=s.detour?topic==='layby':['lights','workshop','mail','storm','relay','travel','supply'].includes(topic);
 const count=k=>sameDay&&Number.isInteger(previous[k])&&previous[k]>=0&&previous[k]<=s[k]?previous[k]:s[k];
 return {day:s.day,site:s.site,detour:s.detour,topic:samePlace&&valid?topic:dayTopic(s),
  jobs:count('jobs'),mail:count('mail'),haul:count('haul'),ate:sameDay&&previous.ate===true}
}

// Regional wear belongs to the journey calendar. This also gives old trips
// the same landscape without storing meshes or mutating the weather clock.
// The sheltering side of the abandoned bus fills long after general
// snowfall on the road has reached its limit. Metres in bus coordinates.
const driftCrest=[[-2.65,-.03],[-1.9,.38],[-1.2,.82],[-.6,1.42],[.55,1.77],[1.8,1.87],[2.3,1.82],[2.95,1.66],[3.7,.89],[4.55,-.03]];
export function busDrift(day,a,b,out){
 const u=-2.65+7.2*a;
 let j=1;
 while(j<driftCrest.length-1&&u>driftCrest[j][0])j++;
 const [x0,h0]=driftCrest[j-1],[x1,h1]=driftCrest[j];
 const crest=h0+(h1-h0)*(u-x0)/(x1-x0);
 const ridge=1.14+.025*Math.sin(2.2*u),edge=b<0?-.55:(2.61+Math.sin(.17)*u)/Math.cos(.17);
 const t=Math.max(0,day-24),load=.42*Math.min(1,t/8)+.58*Math.min(1,t/76);
 const grain=.029*Math.sin(3.83*u+b*.42)+.017*Math.sin(10.76*u-2.97*b);
 out.set(u,-.03+(crest+.03+grain)*load*(1-Math.abs(b)**1.62),ridge+(edge-ridge)*Math.abs(b))
}
export function passWinter(day){
 const span=(a,b)=>Math.min(1,Math.max(0,(day-a)/(b-a)));
 const snow=.49*span(1,3)+.33*span(3,9)+.18*span(9,24);
 const outage=.29*span(1,3)+.52*span(3,7)+.19*span(7,15);
 const road=.39*span(3,5)+.61*span(5,10),hotel=span(6,14);
 const note=day>=86?'雪从后面半扇破窗灌进了巴士，车门还向外敞着。':
  day>=59?'雪爬到了巴士的窗沿。断桥下面看不见路了。':
  day>=32?'车轮埋住了。风还在往巴士的红腰线旁堆雪。':
  day>=14?'旅馆的外梯只剩上端挂在墙上。积雪越过了断桥的护栏。':
  day>=7?'桥灯全灭了。旧旅馆的外梯正在向下倾斜。':
  day>=4?'桥头的灯杆歪了，积雪盖住了路沿。':
  day>=2?'护栏边的雪又厚了一层。旧旅馆少了几扇亮窗。':
  '断桥上还停着一辆巴士。天黑后，桥边和旧旅馆里还能看到灯光。';
 return {snow,outage,road,hotel,note}
}
export function dayHours(h){return String(h).padStart(2,'0')+':00'}

export function dayPeriod(h){return h<6||h>=22?'深夜':h<10?'早晨':h<12?'上午':h<14?'中午':h<18?'午后':h<20?'傍晚':'夜晚'}

export function nextStation(S){
 const other=[(S.site+1)%3,(S.site+2)%3];
 return other.find(i=>!S.places[i].restored)??other.find(i=>!(S.linked&(1<<i)))??other[0]
}

export function plansForDay(S,a,p,x,r,trip,ctx){
 const {blueprints,discount,has,targets,job,messages,loot,excursions,joinGoods,regions,lay,permit,recovered}=ctx;
 const build=(id,why,need='')=>{
  const b=blueprints[id],price=discount(b.price);
  return {key:id,name:(b.parts?'装好':'购置')+b.title,why,done:has(id),cost:b.parts||{cash:price},reward:b.tip,
   need:need||b.pre,action:[b.parts?'制造并安装':'购买并安装',b.parts?'build':'buy',id],buy:b.parts?price:0}
 };
 const milestone=i=>{
  const [name,text,ok,goods]=targets()[i];
  return {key:'claim',name:'领取「'+name+'」',done:S.claimed.includes(i),why:text+'就可以领取这份一次性里程奖励，拿到的元件能用来组装净水器。',
   need:ok?'':'bench',reward:joinGoods(goods),action:['领取里程奖励','claim',i]}
 };
 const j=job(),paid=S.jobs>a.jobs,read=S.mail>a.mail;
 const order={key:'job',name:paid?'已交付互助物资':j[0],done:paid,why:r[6]+'捎来委托。'+j[1]+' 提高声望能收到更多来信。',
  cost:j[2],reward:'路票 +'+(j[3]+2*S.tier)+'，声望 +2',hours:1,action:['交付这份委托','job']};
 if(paid){order.why='今天已交付 '+(S.jobs-a.jobs)+' 份委托。路票和声望已入账，详情见旅记。';order.reward=''}
 const m=messages[read?S.mail-1:S.mail];
 const mail={key:'read',name:read?'已签收邻居来信':m?'签收'+m[0]:'来信已读完',done:read||!m,
  why:m?m[1]:'六封来信和附件都已收到。',need:'phone',reward:m?'附件 · '+joinGoods(m[2]):'',action:['签收附件','phone']};
 const hunt={key:'collect',name:'补足今日物资',done:S.haul>a.haul,why:'为交付和晚餐补货。快速回收可以提前看到收获，手动飞行可自己选箱子。'};
 const supply=()=>{
  if(hunt.done)return {...hunt,name:'已带回补给',why:'今天已回收 '+(S.haul-a.haul)+' 次。收入和物资可在旅记查看。'};
  const keys=Object.keys(j[2]),key=keys.find(k=>S.bag[k]<j[2][k])||keys[0];
  const i=({steel:0,wire:1,food:2,water:2,fuel:3,cloth:0,green:3})[key];
  if(key==='green')hunt.why='沿途没有鲜蔬。旧车站能带回路票，去商队换鲜蔬，或到起居页收获水培架。';
  return {...hunt,cost:{energy:8},hours:2,reward:joinGoods(loot(i)),action:['搜寻'+excursions[i][1],'gather',i],outside:true}
 };
 switch(a.topic){
 case 'lights':return {title:['点亮对楼的窗','给北港灯船指路','让山路重见灯火'][S.site],scene:'drive',tasks:[
  {key:'mark',name:'标记'+x.name,done:p.marked||p.found,why:x.clue,reward:'在无人机航图上标出目标。带回'+x.part+'后，就能接通'+x.work+'。',action:['标记到航图','mark']},
  {key:'fly',name:'取回'+x.name,done:p.found,why:'放飞后点「'+['旧邮局 · 红箱','灯船 · 密封箱','机组 · 工具箱'][S.site]+'」，等显示「已入舱」再返航。空手不扣电，普通货箱不能代替它。',
   cost:{energy:6},reward:joinGoods(x.pay)+'，另有'+x.part+'和'+x.keepsake+'。',hours:2,outside:true,action:['放飞无人机','drone']},
  {key:'restore',name:'接通'+x.work,done:p.restored,why:x.call+'正在等'+x.part+'。接通后，回到窗边看看。',need:'fly',cost:x.price,reward:x.effect+' 路票 +20，声望 +2。',action:['接通电源','restore']}
 ]};
 case 'workshop':return {title:'让房车自己补充净水',scene:'equipment',tasks:[
  build('bench','先装工具台，才有地方组装净水器。净水可以留给晚饭和邻居。'),milestone(0),
  build('filter','以后每次推进旅程时间都能补水，省下反复去超市的车电。')
 ]};
 case 'mail':return {title:'接通沿途的邻居',scene:'equipment',tasks:[
  build('phone','这是接收补给的卫星手机，和桌面上用来快充的设备分开。第一封来信附带燃料和食材。'),order,mail
 ]};
 case 'storm':return {title:'给落地窗加一道防线',scene:'reinforcement',tasks:[
  build('frame','夹层玻璃能减少车损，也是安装风暴百叶的底座。'),build('shutter','有了百叶，就能在超级风暴里为中继站供电，保住车况。'),
  S.vigil?{key:'storm',name:'看一眼电台',done:!!S.vigil.ready||has('shutter'),why:'按 X 查看下一场险情。预警期间可以给车外设备加一道固定扣。',reward:'保住行车和无人机供电。',action:['查看预报','tab','danger']}:
  {key:'storm',name:'守住风暴中的灯',done:p.settled.includes('storm'),why:'准备好再追踪风暴。按 X 查看应对方式，风暴百叶可以让你选择用车电支援。',
   reward:'装好百叶后用 8 电量支援，路票 +12、声望 +2，点亮引路灯。',action:['去窗边看风暴','warn','storm']}
 ]};
 case 'relay':return {title:'把'+r[5]+'接回广播网',scene:'apocalypse',tasks:[
  S.bag.rep>=3?{key:'job',name:'声望已达 3',why:'沿途的居民已经愿意让你接入广播网。',done:true}:order,
  build('relay','需要 3 声望。装一次就可以在三处驻地连接电台。'),
  {key:'link',name:'接通'+r[5],done:!!(S.linked&(1<<S.site)),need:'relay',why:'把波形调到 96% 以上，或选择辅助校准。三站接通后能听见最后的广播。',
   cost:{wire:3,steel:2,energy:8},hours:2,reward:'路票 +44，声望 +3，收到'+r[6]+'的回信。',action:['前往调谐','tab','tune']}
 ]};
 case 'layby':{
  const n=S.detour,t=lay();
  return {title:'在'+t.name+'留一份纪念',scene:'drive',tasks:[
   {key:'kit',name:'装配'+t.gear,done:permit(n),why:t.clue,cost:t.price,reward:'可以从车里操作'+t.object+'。',action:['装配设备','layKit',n]},
   {key:'find',name:'带回'+t.piece,done:recovered(n),need:'kit',why:t.clue,reward:joinGoods(t.prize),action:['收下纪念物','layFind',n]},
   {key:'return',name:'返回'+r[0],outside:true,why:'回到主驻地，继续当地的修复和生活。',hours:1,reward:'不耗燃料，按驻地进度安排接下来的行动。',action:['返回驻地','layby',0]}
  ]}
 }
 case 'travel':{
  const dest=nextStation(S),fuel=trip.fuel;
  return {title:'沿公路前往'+regions[dest][0],scene:'drive',tasks:[
   {key:'fuel',name:'备好 '+fuel+' 份燃料',done:S.bag.fuel>=fuel,why:'带足这一段路的燃料就能出发。',cost:{fuel},reward:'可以出发。'},
   {key:'energy',name:'预留 12 电量',done:S.bag.energy>=12,why:'把电留给下一站的无人机和修复工作。',cost:{energy:12},reward:'抵达就能出动。'},
   {key:'go',name:'开往'+regions[dest][0],outside:true,why:regions[dest][1],hours:4,cost:trip,reward:'抵达后切换到当地行程。',action:['开车出发','go',dest]}
  ]}
 }
 default:return {title:'给沿途邻居补给',scene:'equipment',tasks:[supply(),order,mail]}
 }
}

// A preference is independent of the day's expedition record. An old trip
// already following a landmark keeps its itinerary unless the player switches.
export function cabinDay(s){
 if(s.detour||s.site!==0||s.dayView==='route')return null;
 const p=s.places[0];
 if(!s.dayView&&(p.marked||p.found||p.restored))return null;
 const lamp=s.gear.includes('light'),ate=s.agenda.ate,boxed=!!s.boxedDish;
 const night=s.hour>=19||s.hour<6,morning=s.hour>=6&&s.hour<11;
 const breakfast=morning&&boxed&&s.boxedDay!==s.day;
 const title=breakfast?'醒来就有早餐':s.day===1&&!lamp?(night?'今晚，想怎样安顿自己的家？':'今天，想怎样安顿自己的家？'):
  night?(lamp&&!s.amberOff&&s.lights?'窗边还亮着一盏灯':'在车里过一夜'):morning?'早安，松岭':'今天，留在车里';
 const rows=[
  ['lamp',lamp?'窗边的琥珀灯':'装一盏暖灯',lamp],
  ['window','捧杯看窗外',false],
  ['breakfast',boxed?'冰箱里的餐盒':'留一份早餐',boxed],
  ['meal',s.dish?'桌上的热饭':ate?'再做一餐':'做一顿热饭',ate&&!s.dish],
  ['bed',night?'调一盏夜灯':'床边看雪',false]
 ];
 const focus=s.dish?3:breakfast?2:!ate&&s.hour>=17&&s.hour<23?3:
  !lamp&&!ate&&s.hour>=6&&s.hour<22?0:ate&&!boxed?2:night?4:1;
 return {title,rows,focus,night,breakfast}
}

export function dailyOutline(S,ctx){
 const {here,landmarks,regions,tripCost,pantry}=ctx;
 const a=S.agenda,p=here(),x=landmarks[S.site],r=regions[S.site],trip=tripCost();
 const first=plansForDay(S,a,p,x,r,trip,ctx);
 const ready=S.dish||S.boxedDish,dish=pantry[ready||'stew'];
 const meal={key:'meal',name:a.ate?'今天已用餐':S.dish?'享用'+dish[0]:S.boxedDish?'取出'+dish[0]:'做一顿热饭',done:a.ate,
  why:S.dish?'已经摆到窗边，吃完才会恢复体力。':S.boxedDish?'冰箱里还有一份现成的。端上桌不耗时，也可以继续留着。':'留出一份晚餐。吃饱、休息好，快速回收能多带回 5 路票。',
  cost:ready?{}:dish[1],reward:'用餐后饱腹 +'+dish[2]+'、精力 +'+dish[3]+'，最高 100。',hours:ready?0:1,
  action:S.dish?['享用'+dish[0],'eat']:S.boxedDish?['取出'+dish[0],'unpackMeal']:['煮山野炖汤','cook','stew']};
 const tonight=S.hour<8?'今天':'明天';
 const rest={key:'rest',name:'在窗边过夜',why:'可以留在车里看雪，也能继续外出。等到天亮会保留物资和工程进度。',
  reward:tonight+' 08:00，精力 +20，最高 100。不会扣食材。',cost:{},
  hours:(8-S.hour+24)%24||24,action:['等到'+tonight+' 08:00','linger','day']};
 const tasks=[...first.tasks,meal,rest];
 tasks.forEach((t,i)=>{t.at=[8,10,14,18,22][i]});
 const todo=tasks.findIndex(t=>!t.done);
 const focus=S.dish&&!meal.done?3:S.hour<6||S.hour>=22?4:S.hour>=18&&!meal.done?3:todo;
 const night=S.hour<6||S.hour>=19,local=['songling','northport','firhill'][S.site];
 const cover=!S.detour&&night?local+'-night':a.topic==='lights'?local:first.scene;
 return {...first,tasks,todo,focus,cover}
}
