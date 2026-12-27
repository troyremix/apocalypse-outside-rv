// Road log. All economic changes pass through the same transactions used by the field guide.
const stores={steel:'金属',wire:'元件',cloth:'织物',food:'食材',water:'净水',green:'鲜蔬',fuel:'燃料',cash:'路票',energy:'电量',rep:'声望'};
const regions=[
 ['松岭隘口','高架上最后一段干燥的路。旧公寓的窗里，偶尔还有人点亮蜡烛。','松岭邮局','织物','cloth','山脊电台','白姨','我把旧床单裁成了小旗。等有车经过，就在楼顶挥一挥。'],
 ['北港码头','潮水越过防波堤。海事台仍在替远方的船报时。','九号货场','金属','steel','港口灯船','阿川','船上有六个新来的孩子，总爱数亮着灯的窗子。今晚又多了一扇。'],
 ['枞林水电站','高压线穿过层层松林，山腹中传来沉静的低鸣。','检修车库','元件','wire','林间机房','林工','值班室的旧收音机修好了。你们说话的时候，我知道山的另一边还有人。']
];
const beacons={
 infection:[1,'隔离线呼叫器',{wire:3,steel:2,cloth:1},'同步救援站的车灯和帐篷呼叫灯。'],
 virus:[2,'失联广播转发台',{wire:4,steel:2},'让失联的疏散车收到居民留言。'],
 radiation:[4,'辐尘指示器',{wire:3,steel:3},'让旧厂的疏散信标重新上线。']
};
const distress={
 horde:['过境尸群','丧尸沿匝道走来，鞋底擦着护栏。对讲机里有人在等它们走远。','brace','封闭侧门，送出绕行信号',{cloth:3,food:3,cash:18},'脚步声散在山坡下。末班接驳车已经安全到站。','安静等待','侧门加固'],
 storm:['超级风暴','气压骤降。闪电从山口横切过去，远处中继站的电池亮起红灯。','shutter','降下百叶，转供应急电',{wire:4,cash:25},'雷声退到了山背面，墙上的灯始终亮着。','停靠避风','风暴百叶'],
 flood:['洪峰过境','水已经漫过下层匝道。漂来的密封货箱正在靠近车身。','seal','放下浮索，回收漂流箱',{steel:4,food:4,fuel:2,cash:16},'积水沿旧河道退去，车内的地毯依然干燥。','等水位回落','水密底舱'],
 ice:['冻雨封城','风裹着细冰拍在侧窗上。旧城区供暖中断，有人通过电台征集保温材料。','heater','启动蓄热，开放补给柜',{cloth:4,wire:2,cash:20},'雾从窗边散开。隔壁避难所传来烧水壶的哨音。','盖好毯子','蓄热地暖'],
 ash:['灰烬天幕','灰云爬上屋顶，风里有燃尽的纸屑。车外的光变成了暗淡的铜色。','air','切换内循环，放出采样机',{wire:3,steel:3,cash:22},'最后一点灰落在车顶。厨房里只闻得到烤面包的香味。','等待放晴','空气滤芯'],
 infection:['感染隔离线','雨中有一辆救护车停在路障后。帐篷的灯闪了两下，里面有人在呼叫。','infection','接通帐篷的呼叫灯',{},'灯光连成一片。帐篷外，接应的车停了下来。','听着雨声等候','隔离线呼叫器'],
 virus:['病毒静默区','浓雾吞没了街道。那辆疏散巴士已经停了很久，车顶的广播却还在重复一小段旋律。','virus','为疏散车转发留言',{},'喇叭里传来一声“听到了”。巴士亮起了一排小灯。','在车里等雾散','失联广播转发台'],
 radiation:['辐射尘暴','旧工业区的尘墙正从天边卷来。冷却塔逐渐消失，铁塔上最后一盏指示灯也暗了。','radiation','为旧厂接续失联信标',{},'尘雾淡去，铁塔的信标又亮了起来。','留在窗边','辐尘指示器']
};
const blueprints={};
function plan(id,title,cat,tip,price,parts,pre='',shield=0,cozy=0,standing=0){
 blueprints[id]={id,title,cat,tip,price,parts,pre,shield,cozy,standing}
}
plan('bench','折叠工作台','工坊','展开工具抽屉，解锁车体工程与电器。',44,{steel:3,wire:1});
plan('power','储能电源','工坊','电量上限升至 160，安装时充满。',76,{steel:4,wire:4},'bench');
plan('solar','折叠太阳能板','工坊','每次推进至白昼额外发电 9。',95,{steel:4,wire:5},'power');
plan('filter','净水器','工坊','每次行动过滤 1 份净水，可在仓库设定补水目标。',49,{steel:2,wire:2,cloth:1},'bench');
plan('garden','窗台水培架','工坊','三次行动成熟，可收获鲜蔬。',74,{steel:3,wire:3},'filter',0,2);
plan('cargo','无人机扩容箱','工坊','每趟飞行可带回 5 箱，快速回收额外获得 2 件主产物。',79,{steel:5,cloth:2,wire:2},'bench');
plan('engine','节油动力组','工坊','迁营燃料减半，电机返充 16。',102,{steel:6,wire:3},'bench');
plan('frame','夹层全景玻璃','加固','减轻内雾和积霜，窗下旋钮可听雪或隔音。降低灾变车损。',39,{steel:3,cloth:1},'',2);
plan('brace','侧门加固','加固','门内加装支撑杆。尸群经过时可以安全发送信号。',49,{steel:3,wire:1},'',2);
plan('shutter','风暴百叶','加固','按 V 开合，隔绝风声。风暴中可为中继站供电。',80,{steel:5,wire:2,cloth:1},'frame',3);
plan('seal','水密底舱','加固','保住底舱的物资，并在洪峰中打捞漂流箱。',82,{steel:5,cloth:3},'bench',3);
plan('heater','蓄热地暖','加固','缓解极寒，睡醒时额外恢复 15 精力。',74,{wire:4,steel:2,cloth:2},'power',2,3);
plan('air','空气滤芯','加固','在灰烬中保持车厢清净，开启采样任务。',60,{cloth:4,wire:2},'bench',2,1);
plan('phone','卫星手机','数码','在车内按 N 联系邻居，查看短信和领取物资。',38,null,'',0,1);
plan('charger','桌面充电座','数码','连接后每次行动给手机充 35%，耗车电 2。',26,{wire:2,steel:1},'phone');
plan('computer','窗边工作站','数码','行情分析使所有采购便宜 20%，每次翻牌首胜报酬翻倍。',126,{wire:7,steel:4},'power',0,3,2);
plan('radio','胡桃木音响','数码','播放原创器乐小曲，打开或关上百叶时仍能听见。',64,{wire:3,steel:1,cloth:1},'',0,3);
plan('photo','电子相框','数码','记录窗景，按 K 拍摄。相册保存最近六张照片。',55,{wire:3,cloth:2},'phone',0,2);
plan('light','琥珀氛围灯','起居','纸罩吊灯和书桌上的琥珀小灯。轻点桌灯，单独开关。',35,{wire:1,steel:1,cloth:1},'',0,2);
plan('oven','嵌入式烤箱','起居','烤黄油面包、蔬菜派和补给干粮。',48,{steel:3,wire:2},'bench',0,2);
plan('plant','常绿盆栽','起居','把一点绿意带进来。',24,null,'',0,2);
plan('books','旅途藏书','起居','六则插画短篇，可躺在床头读。翻页不耗时间。',33,null,'',0,2);
plan('rug','羊毛长毯','起居','在车厢过道铺一层厚实的软毯。',48,{cloth:4},'',0,3);
plan('quilt','雪绒冬被','卧室','躺下可盖冬被。睡醒后不再额外消耗饱腹，解锁被褥配色。',64,{cloth:6},'',0,4);
plan('pillow','羽棉软枕','卧室','小憩恢复量提升 20，解锁织物换色。',26,{cloth:2},'',0,2);
plan('relay','长波中继器','工坊','在三处营地修复民用广播网络，寻找其他亮着灯的窗。',96,{wire:5,steel:4},'bench',0,0,3);
plan('insulate','静音保温层','卧室','休息时多恢复 15 电量。',80,{cloth:5,steel:2},'quilt',1,3);
const pantry={
 stew:['山野炖汤',{food:2,water:1},42,12,'','胡椒的香气从锅盖边钻了出来。'],
 bun:['黄油小面包',{food:2,energy:3},57,22,'oven','刚出炉的面包，掰开时还冒着热气。'],
 salad:['温室沙拉',{green:2,water:1},48,30,'garden','新叶还带着脆嫩的水分。'],
 pie:['奶油蔬菜派',{food:1,green:2,energy:4},90,55,'oven','酥皮层层裂开，盘底还留着一点奶油。'],
 ration:['封装干粮',{food:2,green:1,energy:2},0,0,'oven','寄给了沿途的小站，拿到 26 路票。']
};
const cookware={pan:{steel:2,cloth:1},pair:{food:3,water:2}};
const offers={food:[4,12],water:[4,8],fuel:[2,15],steel:[3,17],wire:[3,22],cloth:[3,14],green:[2,12]};
const excursions=[
 ['仓库','路边仓库',{steel:3,cloth:2,wire:1},'steel'],
 ['修理','电器行',{wire:3,steel:1,cash:5},'wire'],
 ['超市','街角超市',{food:4,water:3,cloth:1},'food'],
 ['中转','旧车站',{fuel:3,cloth:2,cash:8},'fuel']
];
const messages=[
 ['北港 · 灯船','我给船上的孩子讲了你的房车。说到窗子有一面墙那么大，他们说那你一定能看见整片海。',{fuel:2,food:2}],
 ['白姨 · 山脊','把晒干的床单收了，拿来做你的被套。收到就好，不必急着回信。',{cloth:5}],
 ['枞林 · 机房','小机组发了第一度电。这里有些剩下的零件，给你装个夜灯。',{wire:4}],
 ['七号中继台','昨夜雨太大，大家轮流给你留了一盏灯。醒了就来吃点热的。',{food:5,green:1}],
 ['旧货行 · 梁','新到了几卷遮雨布，给这边的车队留了一半，另一半捎给你了。',{cloth:3,steel:3}],
 ['小满 · 4 号船','今天画的画是一座有轮子的家。我把它停在一朵云下面。',{cash:24}]
];
// The desk and the bedside lectern share a single bookmark. The first
// three stories keep the old order for trips saved between chapters.
const roadTales=[
  ['雪线','十八岁那年，我在这条公路上看见有人把一只旧冰箱搬到了路旁。冰箱没有接电，里面是书。','今天我又开到了这里。书架上多了一本地图集，蓝色圆珠笔圈着山顶，旁边写着“能看见海”。'],
  ['轮班','港务局最后一个值班员下班前把灯调暗了一档。他说，雾天里太亮的灯反而看不见。','后来住在港口的人，每晚轮流去擦一遍灯罩。他们把这件事叫作上班。'],
  ['一个人的饭桌','小满问我，为什么一个人要带两把椅子。','我把第二把椅子拉出来，挪到她面前。她坐了上去。锅里的汤刚好够分两碗。'],
  ['雪停了','夜里醒来，听见水槽里有滴答声。以为哪根管子冻裂了，拧亮小灯，赤着脚过去摸。','窗台上，白天捡来的那截松枝暖和过来。枝头最后一点雪，正往搪瓷杯里落。'],
  ['晒被子','一月里难得有太阳。我把被子搭在驾驶座上，挪开遮光板，任那两尺宽的日光慢慢爬过去。','傍晚抱回床上，里面有一块是热的。伸脚找了三回，才找到。'],
  ['试灯','断桥最后一盏路灯灭了。我把餐桌挪到窗边，想省下那一点白天。','入夜以后，玻璃上映出一排小小的黄灯。原来挂在书架上的灯串，从这儿看，恰好接上了对岸的路。']
];
function newRoad(){
 const s={...freshValley(),usb:usbRestore(),rig:rigRestore(),drinks:drinkMod.restore(null,8),works:newWorks(),v:3,aftermath:'',dish:'',day:1,hour:8,sunMin:480,turn:0,site:0,visit:1,bag:{steel:7,wire:5,cloth:5,food:7,water:6,green:0,fuel:5,cash:70,energy:82,rep:0},gear:[],hunger:82,spirit:89,hull:100,battery:80,charging:false,blinds:false,music:false,style:0,grow:0,travel:false,lights:true,readLow:false,wet:false,drink:'热茶',event:null,queue:[],next:3,seen:{},log:['第 1 天　把房车停在松岭。小窗上结了一层细霜。'],rescues:0,haul:0,legs:0,cooked:0,wins:0,claimed:[],mail:0,jobs:0,linked:0,errands:0,whitebird:false,tier:0,read:0,photos:[],wonDay:0,stamp:0,prologue:false,quiet:false,relief:0,fast:false};
 s.reserve=drinkMod.restoreReserve();s.blend=null;s.warmSeat=null;s.comfortMask=0;s.rigGoal='';s.pierTaken=false;s.rocker=null;s.teaTray=0;s.bayCabinet=null;s.boxedDish='';
 s.lesson='';s.dayView='';s.amberOff=false;s.boxedDay=0;s.paneEcho=false;s.braiser=false;s.freight=0;s.lastFlight=null;s.bins=rvModsMod.provisions.choices();
 s.cropKind=0;s.nextCrop=0;s.fireOpen=false;s.bathFlow=0;s.bookLeaf=0;s.bedPreset=rvModsMod.bedPreferences();s.skyShade=false;s.craftSide=0;
 s.vigil=null;s.homePrints=[];s.magnets=[];s.agenda=dayRecord(s);return s
}
const saveKey='weather.rover07.snowlight.v3',legacyKey='weather.rover07.snowlight.v2';
const tripKey=i=>i===0?saveKey:saveKey+'.slot'+i;
let sceneTrial=false;
let previewEntry=false,activeTrip=-1,slotKey='',leavingTrip=false;
const has=id=>Object.hasOwn(beacons,id)?!!(S.beacons&beacons[id][0]):S.gear.includes(id),powerMax=()=>has('power')?160:100,armor=()=>S.gear.reduce((n,k)=>n+blueprints[k].shield,0)+Math.min(6,S.tier)+rigStats(S.rig).armor,comfort=()=>S.gear.reduce((n,k)=>n+blueprints[k].cozy,0)+rigStats(S.rig).cozy+(S.warmSeat?2:0),dusk=(hour=S.hour)=>hour>=21||hour<5?1:hour===20||hour===5?.72:hour===19||hour===6?.43:hour===18||hour===7?.18:0;
function validateRoad(obj){
 const natural=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e8;
 if(!obj||![2,3].includes(obj.v))throw Error('请选择兼容的 07 号房车存档。');
 // Do not let the defaults below silently strip an extension from a newer game.
 const shape=newRoad();
 const known=(value,fields)=>{
  if(value&&typeof value==='object'&&Object.keys(value).some(k=>!Object.hasOwn(fields,k)))throw Error('存档含当前版本不认识的字段。')
 };
 known(obj,{...shape,cupHeat:0,drape:0});
 known(obj.bag,shape.bag);known(obj.works?.top,shape.works.top);
 if(obj.rig!=null){
  if(typeof obj.rig!=='object'||Array.isArray(obj.rig))throw Error('无法识别车辆改装。');
  known(obj.rig,shape.rig)
 }
 const clean=(def,val)=>{
  if(Array.isArray(def))return Array.isArray(val)?val:[];
  if(typeof def==='object'&&def!==null)return Object.fromEntries(Object.entries(def).map(([k,v])=>[k,clean(v,val?.[k])]));
  if(typeof def==='number'&&!natural(val))throw Error('存档数字无效。');
  return typeof val===typeof def?val:def
 };
 const o=clean({...shape,bedPreset:null,usb:null,rig:null,agenda:null,reserve:null},{...freshValley(),cropKind:0,nextCrop:0,bathFlow:0,bookLeaf:natural(obj.read)?obj.read%3:0,freight:0,boxedDay:0,errands:0,whitebird:false,comfortMask:0,teaTray:0,craftSide:0,...obj,cove:coveBase(obj.cove),table:resumeCards(obj.table),works:readWorks(obj.works)});
 if(obj.rigGoal!==undefined&&obj.rigGoal!==''&&!rigById(obj.rigGoal))throw Error('无法识别改装目标。');
 if(obj.pierTaken!==undefined&&typeof obj.pierTaken!=='boolean')throw Error('无法识别北港栈桥回收记录。');
 if(!['','home','route'].includes(o.dayView)||o.boxedDay>o.day)throw Error('无法识别驻车生活记录。');
 if(!['','lamp','tea','meal','served','route','done'].includes(o.lesson))o.lesson='';
 if(!o.boxedDish)o.boxedDay=0;
 if(!o.gear.includes('light'))o.amberOff=false;
 if(!o.gear.includes('frame'))o.paneEcho=false;
 if(obj.braiser!==undefined&&typeof obj.braiser!=='boolean')throw Error('无法识别炖锅记录。');
 o.freight=obj.freight===undefined?0:obj.freight;
 if(!natural(o.freight)||o.freight>7||(o.freight&~o.visit))throw Error('无法识别航线样件。');
 o.lastFlight=workshopMod.receipt(obj.lastFlight,stores);
 o.bins=rvModsMod.provisions.choices(obj.bins);
 o.v=shape.v;
 o.bedPreset=rvModsMod.bedPreferences(obj.bedPreset);
 if(obj.skyShade!==undefined&&typeof obj.skyShade!=='boolean')throw Error('无法识别天窗帘位置。');
 if(o.cropKind>=workshopMod.plantings.length||o.nextCrop>=workshopMod.plantings.length||!o.deck&&(o.cropKind||o.nextCrop))throw Error('无法识别温室种子。');
 if(obj.fireOpen!==undefined&&typeof obj.fireOpen!=='boolean'||o.fireOpen&&!o.deck)throw Error('无法识别茶室风门。');
 if(o.bathFlow>3||o.bathFlow&&!o.deck)throw Error('无法识别汤池循环阀。');
 if(o.bookLeaf>=roadTales.length)throw Error('无法识别藏书书签。');
 if(o.comfortMask>31)throw Error('无法识别车内休息记录。');
 o.usb=usbRestore(obj.usb);
 o.rig=rigRestore(obj.rig);
 o.rocker=rvModsMod.bay.restore(obj.rocker,o.rig);
 o.bayCabinet=rvModsMod.bay.restoreCabinet(obj.bayCabinet,o.rig,o.rocker);
 o.craftSide=rvModsMod.craftBay.restore(obj.craftSide,o.rig);
 o.teaTray=rvModsMod.bay.restoreTray(obj.teaTray,o.rig);
 o.drinks=drinkMod.restore(obj.drinks,drinkMod.clock(o));
 o.reserve=drinkMod.restoreReserve(obj.reserve);o.blend=drinkMod.restoreBlend(obj.blend);
 // Prepaid heat is counted in journey hours. Never restore a future cycle
 // longer than the one that could have been bought before saving.
 const seat=obj.warmSeat,now=drinkMod.clock(o);
 o.warmSeat=seat&&Number.isInteger(seat.style)&&seat.style>=0&&seat.style<3?
  {style:seat.style,until:Number.isSafeInteger(seat.until)&&seat.until>now&&seat.until<=now+2?seat.until:0}:null;
 if(o.site>2||o.hour>23||o.style>2||o.day<1||o.battery>100||o.grow>3||o.hull>100||o.spirit>100||o.hunger>100||o.linked>7||o.errands>7||o.mail>messages.length||o.gear.some(k=>typeof k!=='string'||!Object.hasOwn(blueprints,k))||new Set(o.gear).size!==o.gear.length)throw Error('存档数据超出范围。');
 const ev=k=>typeof k==='string'&&Object.hasOwn(distress,k);
 known(obj.seen,distress);
 const checkKind=k=>{
  if(typeof k==='string'&&k&&!ev(k))throw Error('存档含当前版本不认识的险情。')
 };
 checkKind(obj.event?.kind);checkKind(obj.aftermath);
 for(const k of o.queue)checkKind(k);
 if(Array.isArray(obj.places))for(const place of obj.places){
  checkKind(place?.trace);checkKind(place?.salvage);
  for(const list of [place?.settled,place?.backlog])if(Array.isArray(list))list.forEach(checkKind)
 }
 o.event=obj.event&&ev(obj.event.kind)?{kind:obj.event.kind}:null;
 if(obj.cupHeat===1||obj.cupHeat===2)o.cupHeat=obj.cupHeat;
 if(Number.isInteger(obj.drape)&&obj.drape>=0&&obj.drape<=100)o.drape=obj.drape;
 if(o.event?.kind==='ice'&&obj.event.called===true)o.event.called=true;
 if(o.event?.kind==='ash'&&obj.event.notice===true)o.event.notice=true;
 if(o.event?.kind==='virus'&&obj.event.answered===true)o.event.answered=true;
 o.seen=Object.fromEntries(Object.entries(obj.seen||{}).filter(([k,v])=>ev(k)&&natural(v)));
 if(!ev(o.aftermath))o.aftermath='';o.queue=o.queue.filter(ev).slice(0,8);o.claimed=o.claimed.filter(natural);o.log=o.log.filter(x=>typeof x==='string').slice(0,48).map(x=>x.slice(0,210));
 o.homePrints=dayPlanMod.album.restore(obj.homePrints);
 o.photos=o.photos.filter(x=>x&&typeof x.caption==='string'&&typeof x.src==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]{1,280000}$/.test(x.src)).slice(0,6).map(({caption,src})=>({caption:caption.slice(0,90),src}));
 const meals=['','stew','bun','pie','salad'];
 if(Object.hasOwn(obj,'boxedDish')&&!meals.includes(obj.boxedDish))throw Error('无法识别冰箱餐盒中的餐点。');
 if(!meals.includes(o.dish))o.dish='';
 o.travel=false;o.drink=o.drink==='咖啡'?'咖啡':'热茶';restoreValley(o,obj,ev);watchRun.restore(o,obj);o.agenda=dayRecord(o,obj.agenda);
 o.magnets=dayPlanMod.magnets.restore(o,obj.magnets);
 for(const k of ['cove','table','works','usb','reserve'])known(obj[k],o[k]||shape[k]||{});
 for(const k of ['cables','battery','progress'])known(obj.usb?.[k],shape.usb[k]);
 if(Array.isArray(obj.usb?.links))for(const link of obj.usb.links)known(link,{device:0,cable:0,limit:0});
 known(obj.agenda,{...shape.agenda,action:null}); // Never restore a suggested command.
 known(obj.blend,{base:0,milk:0,sips:0,served:0});
 known(obj.warmSeat,{style:0,until:0});
 known(obj.event,{kind:0,called:0,answered:0,notice:0,haul:0,renewed:0,arrival:0});
 if(Array.isArray(obj.places))for(const place of obj.places)known(place,{...shape.places[0],guide:0,floatLamp:0});
 if(Array.isArray(obj.drinks))for(const item of obj.drinks)known(item,{...shape.drinks[0],temp:0});
 if(Array.isArray(obj.photos))for(const item of obj.photos)if(typeof item==='object')known(item,{caption:0,src:0});
 return o
}
let savedOK=true,storedTrip=null,fieldTrial=null,protectedRoad=null;
// A second window may share this file's storage. Keep the last version this
// page actually read or wrote. A stale tab must never save over another trip.
let roadRevision=null,legacyRevision=null,legacyRetired=null,roadConflict=false;
const coachBands=[
 [916,'七号车，听见小狗叫了吗？我们在找它。','“看见了！它躲在你的车轮边。等我把车门打开。”'],
 [1042,'七号车，码头全黑了。你们那边还亮着吗？','“看见你的灯了。小家伙把鼻子贴在玻璃上了。”'],
 [977,'七号车，山路封了。我们今晚就停在这儿，收到吗？','“收到。后排的小狗睡了，我把灯留着。”']
];
function busLocked(i,freq){return Number.isInteger(freq)&&Math.abs(freq-coachBands[i][0])<=2}
function weatherInfo(){return ({infection:['3','CORDON'],virus:['−7','SILENCE'],radiation:['8','FALLOUT'],horde:['−32','OUTBREAK'],ice:['−45','ICE STORM'],ash:['9','ASH FALL'],storm:['4','CYCLONE'],flood:['4','HIGH WATER']})[S.event?.kind]||(rain?['4','HEAVY RAIN']:['−32','SNOWFALL'])}
function loadRoad(expected){
 let item=null;
 try{
  roadRevision=item=localStorage.getItem(slotKey);
  if(activeTrip===0&&item===null){
   legacyRetired=localStorage.getItem(saveKey+'.retired');
   if(!legacyRetired)legacyRevision=item=localStorage.getItem(legacyKey)
  }
  // Do not migrate, touch or enter a different body between selection and startup.
  if(expected!==undefined&&item!==expected)return null;
  if(item!==null){
   const trip=validateRoad(JSON.parse(item));
   // Copy on first open, even if the player makes no moves. Never write v2.
   if(!previewEntry&&roadRevision===null)writeRoad(JSON.stringify(trip));
   return trip
  }
 }catch{if(expected!==undefined)return null;savedOK=false;protectedRoad=item}
 return newRoad()
}
var S;
// A long roll dominates both JSON encoding and the synchronous transfer
// to browser storage. Keep one ordinary JSON document per slot. Escape the
// small non-ASCII parts for the browser's one-byte string path, and reuse
// a roll only while every caption, print detail and source still matches.
const packedRolls=new WeakMap();
const latinJSON=value=>JSON.stringify(value).replace(/[^\x00-\x7f]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
function packedRoll(rows){
 const prior=packedRolls.get(rows),details=JSON.stringify(rows.map(({src,...rest})=>rest));
 if(prior&&prior.details===details&&rows.every((p,i)=>p.src===prior.images[i]))return prior.json;
 const json=latinJSON(rows);
 packedRolls.set(rows,{details,images:rows.map(p=>p.src),json});return json
}
function roadSnapshot(forStorage=false){
 // The player can look out during a task without changing the shutter setting.
 const state={...S,blinds:!!(S.blinds||coveView.originalShade),travel:false};
 if(!forStorage||S.photos.length+S.homePrints.length<3)return JSON.stringify(state);
 const {photos,homePrints,...body}=state;
 return latinJSON(body).slice(0,-1)+',"photos":'+packedRoll(photos)+',"homePrints":'+packedRoll(homePrints)+'}'
}
function checkRoadRevision(){
 if(sceneTrial)return true;
 if(roadConflict)return false;
 try{
  if(localStorage.getItem(slotKey)===roadRevision&&
     (activeTrip!==0||roadRevision!==null||localStorage.getItem(saveKey+'.retired')===legacyRetired&&
      (legacyRetired||localStorage.getItem(legacyKey)===legacyRevision)))return true;
  roadConflict=true
 }catch{}
 savedOK=false;return false
}
function saveRoad(){
 // In the sampler a successful edit ends in memory, including edits made
 // outside the journal, e.g. pinning the keepsake just found at a stop.
 if(sceneTrial&&!storedTrip&&!fieldTrial)return true;
 if(previewEntry||leavingTrip||storedTrip||fieldTrial||protectedRoad!==null||roadConflict)return;
 return writeRoad(roadSnapshot(true))
}
function writeRoad(next){
 try{
  if(!checkRoadRevision())return;
  if(next!==roadRevision){localStorage.setItem(slotKey,next);roadRevision=next;if(typeof journeys!=='undefined')journeys.touch(activeTrip)}
  savedOK=true;return true
 }catch{savedOK=false}
}
function alignRoad(){
 rain=S.event?['flood','storm','infection'].includes(S.event.kind):S.wet;lit=S.lights
}
function activateJourney(id,expected){
 activeTrip=id;slotKey=tripKey(id);
 S=loadRoad(expected);
 if(!S){activeTrip=-1;slotKey='';return false}
 alignRoad();wet=rain?1:0;level=lit?1:0;if(S.fast)high=false;
 return true
}
function logLine(line){S.log.unshift('第 '+S.day+' 天　'+line);S.log.length=Math.min(48,S.log.length)}
function clockLabel(){return '第 '+S.day+' 天　'+('0'+S.hour).slice(-2)+':00'}
const joinGoods=(bag,sep=' · ')=>Object.entries(bag).filter(([k,n])=>n).map(([k,n])=>stores[k]+' '+n).join(sep);
const discount=n=>Math.ceil(n*(has('computer')?.8:1));
function affordable(cost){return Object.entries(cost).every(([k,n])=>n<=S.bag[k])}
function shortOf(cost){return Object.keys(cost).filter(k=>S.bag[k]<cost[k]).map(k=>stores[k]+'差 '+(cost[k]-S.bag[k])).join('、')}
function gain(goods){
 for(let [key,n] of Object.entries(goods))S.bag[key]+=n;S.bag.energy=Math.min(powerMax(),S.bag.energy)
}
function spend(cost){if(!affordable(cost))throw Error(shortOf(cost));for(let k in cost)S.bag[k]-=cost[k]}
function shuffledFront(){
 const kinds=Object.keys(distress);
 for(let i=kinds.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]
 }
 return kinds
}
function scheduleEvent(kind){
 if(S.vigil)throw Error('硬核旅程按电台预报经历险情。按 X 查看。');
 if(S.event)throw Error('先在「险情」中安顿当前的突发事件。');
 const p=here();
 if(kind!==undefined&&!Object.hasOwn(distress,kind))throw Error('请选择一种险情。');
 const renewed=!kind&&p.duty.length>0;
 if(renewed)kind=p.duty[0];
 else if(!kind){
  S.queue=S.queue.filter(k=>!p.settled.includes(k));
  if(!S.queue.length)S.queue=shuffledFront().filter(k=>!p.settled.includes(k));
  if(!S.queue.length)return;
  kind=S.queue.shift()
 }else S.queue=S.queue.filter(k=>k!==kind);
 S.event=renewed?{kind,renewed:true}:{kind};
 if(incidentRepeat())return;
 S.seen[kind]=Math.min(1e8,(S.seen[kind]||0)+1);logLine('收到预警 · '+distress[kind][0])
}
// Keep each perk on its own journey. Preview-only rooms are visual.
const terraceCost={steel:8,wire:4,cloth:4};
const bathRates=['未安装','静水','细流','涌泉'],bathCost={steel:2,wire:2,cloth:1};
function bathRest(){return S.bathFlow>=2?12:8}
const restPerks={coffee:[1,6,'rearveranda'],stove:[2,5,'skyloft'],hearth:[4,5],onsen:[8,8]};
function claimRest(kind){
 const [bit,amount,room]=restPerks[kind];
 if(S.comfortMask&bit||room&&!rigHas(S.rig,room))return false;
 S.comfortMask|=bit;
 S.spirit=Math.min(100,S.spirit+(kind==='onsen'?bathRest():amount));
 return true
}
function cabinRest(kind){
 const old=S.spirit,mask=S.comfortMask;
 if(!claimRest(kind))return false;
 if(!storedTrip&&!fieldTrial&&!saveRoad()){
  S.comfortMask=mask;S.spirit=old;return null
 }
 // The bath updates its use prompt every frame. Spirit is shown when the
 // journal opens. Do not rebuild the entire HUD as the ladle leaves the rim.
 if(kind!=='onsen')ui();
 return true
}
function passTime(h=2,work=7,allow=true,driving=false){
 const before=drinkMod.clock(S);
 drinkMod.advance(S,h);
 S.turn++;S.comfortMask=0;S.hour+=h;S.day+=Math.floor(S.hour/24);S.hour%=24;
 if(S.warmSeat&&S.warmSeat.until<=drinkMod.clock(S))S.warmSeat.until=0;
 S.hunger=Math.max(0,S.hunger-(work?Math.ceil(h*2.4):0));S.spirit=Math.max(0,S.spirit-work);
 if(has('filter')&&S.bag.water<(S.works.top.water||1e8))gain({water:1});
 if(!driving&&work>0&&S.site===2&&S.cove.town&&!S.detour)gain({energy:4});
 if(S.deck&&S.expanded&&work>0)S.crop=Math.min(4,S.crop+1);
 if(has('garden'))S.grow=Math.min(3,S.grow+1);
 if(has('solar')&&dusk()<.5)gain({energy:9});
 if(S.charging&&S.battery<100&&has('charger')&&S.bag.energy>=2){S.bag.energy-=2;S.battery=Math.min(100,S.battery+35)}
 usbAdvance(h*3600);
 worksAdvance(h,work);
 if(S.vigil)tickVigil(before);
 else if(allow&&!S.quiet&&!S.skyHold&&!S.weatherWatch&&!S.event&&settlementsMod.localSignal(S)&&S.turn>=S.next)scheduleEvent();
}
function job(){
 const idx=(S.site+S.jobs)%6;
 return [
 ['灯船的晚餐','今天有十七个人上船，还有人带着一只很小的狗。',{food:3,water:1},30],
 ['留一条干毯子','雨把仓库泡透了，求一些能裁成小块的织物。',{cloth:3},29],
 ['把信号接回来','旧天线又停了。差最后几只接头。',{wire:2,steel:1},33],
 ['摆渡船','想趁天亮再接一趟人。',{fuel:2},28],
 ['分一点绿色','孩子们还没见过今年的新叶。',{green:2},32],
 ['修好站台','等车的人需要一块遮雨的屋顶。',{steel:3},29]
 ][idx]
}
function meals(){return S.hunger>=32&&S.spirit>=28}
function loot(i){
 let add={...excursions[i][2]},k=regions[S.site][4];
 add[k]=(add[k]||0)+1;
 if(has('cargo'))add[excursions[i][3]]+=2;
 if(meals())add.cash=(add.cash||0)+5;
 return add
}
function needFor(it){
 if(it.pre&&!has(it.pre))return '先安装'+blueprints[it.pre].title;
 if(it.standing>S.bag.rep)return '需要 '+it.standing+' 声望';
 return ''
}
function tripCost(){return {fuel:(has('engine')||S.site===1&&S.cove.home)?1:2}}
function lossFor(way){
 let k=S.event?.kind;
 if(S.vigil||!k||way==='device'||incidentRepeat())return 0;
 return Math.max(0,(way==='aid'?9:12)-Math.floor(armor()*.75)-(has(distress[k][2])?5:0)-(S.blinds?2:0))
}
function rankCost(){let r=S.tier;return {steel:5+Math.floor(r/2),wire:3+Math.floor(r/3),cash:22+r*4}}
function incidentCost(way){return incidentRepeat()?{}:way==='aid'?{food:2,water:1}:way==='device'?{energy:8}:{}}
const guideCost={wire:1,energy:6};
const warmerCost={steel:1,wire:1};
const passengerCost={cloth:2,steel:1,wire:1};
const throwNames=['栗棕格','雾蓝灰','燕麦白'];
const seatHours=()=>Math.max(0,(S.warmSeat?.until||0)-drinkMod.clock(S));
const drapeCost={cloth:2,steel:1};
// Compute heat after reserving the selected response cost, before the
// two-hour advance can run solar, village supply, automation or charging.
function incidentHeating(way){
 if(S.vigil||incidentRepeat()||S.hull-lossFor(way)>=55)return {cost:0,note:''};
 const left=S.bag.energy-(incidentCost(way).energy||0);
 if(left<0)return {cost:0,note:'设备电量不足，补电后再核算供暖'};
 const cost=Math.min(6,left);
 return {cost,note:cost===6?'备用供暖耗电 6':cost>0?'备用供暖用完余电 '+cost:'储能已空，备用供暖未启动'}
}
function incidentPay(way){
 if(S.vigil&&S.event)return watchPay(way);
 if(incidentRepeat())return {};
 if(S.event?.renewed)return {cash:way==='aid'?26:way==='device'?12:6};
 return way==='aid'?{cash:26,rep:2}:way==='device'?{cash:12,rep:2}:{cash:6,rep:1}
}
function targets(){
 return [
 ['第一把工具','安装折叠工作台',has('bench'),{wire:2,cash:12},'shop'],
 ['翻找旧城','带回第一批补给',S.haul>=1,{fuel:2,food:2},'map'],
 ['屋里的灯','度过第一次险情',S.rescues>=1,{cash:20,rep:1},'danger'],
 ['陌生人的来信','完成一次互助委托',S.jobs>=1,{cloth:4,cash:16},'trade'],
 ['好梦','舒适达到 8',comfort()>=8,{cash:35,green:4},'shop'],
 ['三处灯火','到访全部 3 个驻地',S.visit===7,{wire:5,steel:5},'map'],
 ['一桌热菜','亲手完成 5 次烹饪',S.cooked>=5,{food:6,cash:36},'home'],
 ['风雨之外','防护达到 10',armor()>=10,{steel:5,wire:5},'shop'],
 ['这里还有人','修复所有 3 座中继站',S.linked===7,{rep:8,cash:100},'map'],
 ['见证者','经历任意 5 种险情',Object.keys(S.seen).length>=5,{cash:78,cloth:6},'danger'],
 ['灯塔旅店','装齐基础 '+Object.keys(blueprints).length+' 项升级',S.gear.length===Object.keys(blueprints).length,{cash:150,rep:12},'shop'],
 ['窗边来电','让三处驻地的地标重新亮灯',S.places.every(p=>p.restored),{rep:8,cash:80},'window'],
 ['屋檐下','在房车里开辟观景温室',S.deck,{green:8,cloth:2},'home'],
 ['巡夜人','安顿过八种不同险情',new Set(S.places.flatMap(p=>p.settled)).size>=8,{wire:6,cash:80},'danger'],
 ['八张明信片','找齐最初八处停车点的旅途珍藏',(S.finds&255)===255,{rep:10,cash:150},'map']
 ]
}
// A single sealed kit on the lower deck. It is independent of both the
// recurring cargo route and the ordered queue of disaster recoveries.
const pierKit={steel:3,wire:2,cloth:2};
function transact(verb,arg){
 let tone='craft',line='',effect='';const check=(q,no)=>{if(!q)throw Error(no)};
 const fed=(a,b)=>{S.hunger=Math.min(100,S.hunger+a);S.spirit=Math.min(100,S.spirit+b)};
 if(verb==='tieDown'||verb==='busFix')return watchService(verb,arg,check);
 if(S.vigil){
  check(verb!=='quiet'&&verb!=='nextRound','硬核预警随旅程时钟运行，停留不计时。');
  if(['go','layby','drone','cargo','gather','kitRuns','whitebird','pierFlight','pierRecover'].includes(verb)){
   const reason=watchBlocked();check(!reason,reason)
  }
 }
 if(verb==='storeFirst'){
  const [k,place]=String(arg).split(':');
  check(!rigPreview,'请先退出试住。');
  check(place!=='winter'||rigHas(S.rig,'winterroom'),'请先装上冬储舱。');
  S.bins=k==='reset'?rvModsMod.provisions.choices():rvModsMod.provisions.choices({...S.bins,[k]:place});
  return {line:'已重新理货，库存总数不变。',tone:'caseMove'}
 }
 if(verb==='winterOrder'){
  const order=rvModsMod.stockOrder(S,arg,winterRates());
  line='冬储已上架 · '+joinGoods(order.goods)+' · 用去 '+order.cash+' 路票';
  logLine(line);return {line,tone:'buy',effect:''}
 }
 if(verb==='kitOrder'||verb==='kitRuns')return prepareModules(verb,arg,check);
 if(verb==='rig'){
  const [line,tone]=rigAction(arg,check);
  if(String(arg).startsWith('buy:')||String(arg).startsWith('craft:'))logLine(line);
  return {tone,line,effect:''}
 }
 if(['errand','whitebird'].includes(verb)){
  const [line,tone,effect]=relayAct(verb,arg,check);
  if(line)logLine(line);return {tone,line,effect}
 }
 if(['snowstep','snowLamp','snowSwitch','snowSignal'].includes(verb)){
  const [line,tone]=snowAct(verb,arg,check);
  if(verb==='snowLamp'||verb==='snowSignal'&&arg!=='again'&&S.wayReply===3)logLine(line);
  return {line,tone,effect:''}
 }
 if(['mark','restore','keep','shiftframe','mistkit','misttoggle','routeLength','sunset','rainstep'].includes(verb)){
  const result=worldAct(verb,arg,check);
  if(['mark','restore','mistkit'].includes(verb))logLine(result[0]);
  return {line:result[0],tone:result[1],effect:''}
 }
 if(verb.startsWith('ws_'))return worksAct(verb,arg);
 if(verb==='usb'){
  if(arg==='boost'){
   const meter=usbMeter();
   check(meter.total>0,meter.status==='留电待机'?'快充正在留电，补电或调低留电档位后继续。':'先接好设备并开启充电。');
   usbAdvance(600);
   if(usbMeter().status==='留电待机')return {tone:'power',line:'已付余量用完，快充已停。车电高于 '+S.usb.floor+' 后自动继续。'}
   return {tone:'power',line:'已模拟充电 10 分钟，按实际充入量结算车电。'}
  }
  const result=usbAction(arg,check);
  if(arg.startsWith('buy:'))logLine(result.line);
  return result
 }
 if(['layby','layKit','layFind'].includes(verb))return takeBranch(verb,arg,check);
 switch(verb){
  case 'replyBus':
   check(S.event?.kind==='virus'&&!S.travel,'等疏散车的广播再次传来。');
   check(!S.event.answered,'司机已经收到回话了。');
   check(busLocked(S.site,arg),'再把指针往亮处拨一点。');
   S.event.answered=true;
   return {effect:'replyBus',tone:'busReply',line:coachBands[S.site][2]}
  case 'readAsh':
   check(S.event?.kind==='ash'&&!S.travel&&!S.blinds,'先升起百叶，再看看窗上的车单。');
   S.event.notice=true;
   return {effect:'busNote',tone:'letter',line:''}
  case 'hangDrape':
   check(S.drape===undefined,'听雨帘已经装好了。');
   check(!incidentRepeat(),'离开预警回放后再制作听雨帘。');
   spend(drapeCost);S.drape=74;
   line='挂好听雨帘。左右拖动帘边，或按 1 换个开度。';
   tone='craft';effect='curtain';break
  case 'drawDrape':{
   check(S.drape!==undefined,'可以在起居页缝制一对听雨帘。');
   check(/^(?:0|[1-9]\d?|100)$/.test(String(arg))&&['number','string'].includes(typeof arg),'帘子拉不到这个位置。');
   const moved=Math.abs(Number(arg)-S.drape);
   S.drape=Number(arg);
   return {line:'',tone:moved?'clothTrack':'',effect:'curtain'}
  }
  case 'heatCall':
   check(S.event?.kind==='ice'&&!S.travel&&!S.detour&&!S.blinds,'请在主驻地升起百叶，等候换热站的呼叫。');
   check(!S.event.called,'站里已经收到呼叫了。');
   S.event.called=true;
   return {effect:'heatCall',tone:'signal',line:'值班室应答了。留意风机上的冰和右边的窗灯。'}
  case 'seatFit':
   check(!S.warmSeat,'副驾已经装好了。');
   check(!incidentRepeat(),'离开预警回放后再装暖席。');
   spend(passengerCost);
   S.warmSeat={style:0,until:0};
   line='副驾暖席装好了，舒适 +2。按 T 喝一口，点旋钮给盖毯加热。';break
  case 'seatStyle':
   check(S.warmSeat,'请先装好副驾暖席。');
   S.warmSeat.style=(S.warmSeat.style+1)%throwNames.length;
   return {line:'换上'+throwNames[S.warmSeat.style]+'羊毛毯。',tone:'clothTrack'}
  case 'seatHeat':{
   check(S.warmSeat,'请先装好副驾暖席。');
   check(!incidentRepeat(),'离开预警回放后再加热。');
   check(!seatHours(),'盖毯还暖着，无需再次加热。');
   spend({energy:1});
   S.warmSeat.until=drinkMod.clock(S)+2;
   const before=S.spirit;fed(0,6);
   return {line:'盖毯开始升温，2 小时后自动关闭。'+(S.spirit>before?'精力 +'+(S.spirit-before):''),tone:'latch'}
  }
  case 'warmBuild':
   check(!S.cupHeat,'暖杯座已经安装在书桌上。');
   spend(warmerCost);S.cupHeat=2;
   line='装好黄铜暖杯座，旋钮亮了。点杯座右侧的旋钮开关保温。';
   tone='craft';effect='warmSeat';break
  case 'warmToggle':
   check(S.cupHeat,'请先在起居页装好暖杯座。');
   S.cupHeat=3-S.cupHeat;
   return {line:S.cupHeat===2?'暖杯座开启。':'保温已关，杯座的余温会慢慢散去。',tone:'latch',effect:'warmSeat'}
  case 'relight':{
   const place=here();
   check(!S.detour&&!S.event&&!S.travel&&place.settled.includes('storm'),'先安顿这里的超级风暴，再回到主驻地。');
   check(!place.guide,'引路灯已经接通。');
   spend(guideCost);place.guide=true;
   line=regions[S.site][0]+'的三盏引路灯已接通。沿路的人能看见回去的方向了。';
   tone='signal';effect='roadLamps';break
  }
  case 'floodLine':{
   check(!S.travel&&S.event?.kind==='flood'&&!S.blinds,'请先回到能看见洪水的窗边。');
   const n=S.event.haul||0;
   check(n<2&&arg===(n?'reel':'cast'),'浮索已经到位。');
   S.event.haul=n+1;
   const next=incidentRepeat()?'重温结束时恢复原来的物资。':'处理完预警，浮灯会挂在窗边。';
   return {effect:'floatLine',tone:'',line:n?'正在收索。'+next:'浮索已放出。再点一次漂流箱就能收索，不必赶时间。'}
  }
  case 'beacon':{
   const item=beacons[arg];check(item&&!has(arg),'设备已安装');check(has('bench'),'请先造折叠工作台');spend(item[2]);S.beacons|=item[0];
   line='已安装'+item[1]+'。'+item[3];break}
  case 'extend':check(!S.deck,'观景温室已装好');check(has('bench'),'先造折叠工作台');spend(terraceCost);S.deck=true;S.crop=1;line='侧舱已装好，按 U 打开玻璃温室。';break;
  case 'fireAir':{
   check(S.deck&&S.expanded&&S.rig.terraceTheme===1,'先展开雪夜壁炉茶室。');
   check(!arg||arg==='tend','请选择炉门下方的铜柄。');
   S.fireOpen=arg==='tend'||!S.fireOpen;
   const was=S.spirit;
   if(S.fireOpen)claimRest('hearth');
   return {line:S.fireOpen?'风门推开，松木烧旺了。'+(was<S.spirit?'　精力 +'+(S.spirit-was):''):'收小风门，听一会儿余烬的轻响。',tone:'ironDraft'}
  }
  case 'springFit':
   check(S.deck&&S.rig.terraceTheme===2,'先把侧舱改成观雪暖雾汤屋。');
   check(!S.bathFlow,'暖泉循环阀已装好。');
   spend(bathCost);S.bathFlow=2;line='暖泉接上了。进汤池后可以转动黄铜阀，换一换水声。';tone='bathValve';break;
  case 'springTurn':
   check(S.deck&&S.expanded&&S.rig.terraceTheme===2&&S.bathFlow,'先展开汤屋，装好暖泉循环阀。');
   S.bathFlow=S.bathFlow%3+1;
   return {line:'暖泉 · '+bathRates[S.bathFlow]+'　'+(S.bathFlow===1?'只听窗外的风声。':'池水在铜管里循环，不消耗饮用水。'),tone:'bathValve'};
  case 'sow':return workshopMod.sow(S,arg);
  case 'gardenPick':{
   check(S.deck&&S.expanded,'请先展开温室');check(S.crop===4,'还在生长');
   const goods=workshopMod.cropYield(S);
   check(Object.entries(goods).every(([k,n])=>S.bag[k]<=1e8-n),'先给这篮菜留出位置。');
   gain(goods);workshopMod.reseed(S);
   line='收进仓库 · '+joinGoods(goods)+'。已种下'+workshopMod.plantings[S.cropKind].name+'。';tone='plant';break
  }
  case 'build':case 'buy':{
   let it=blueprints[arg];check(!has(arg),'已经安装');check(!needFor(it),needFor(it));
   const buy=verb==='buy',cost=buy?{cash:discount(it.price)}:it.parts;check(cost,'仅可采购');spend(cost);S.gear.push(arg);
   if(arg==='power')S.bag.energy=powerMax();
   if(arg==='charger')S.charging=true;
   if(arg==='garden')S.grow=1;
   if(arg==='frame'||arg==='brace')S.hull=Math.min(100,S.hull+12);
   tone=buy?'buy':'craft';line=(buy?'已送达并安装':'已装配')+' · '+it.title+'　'+it.tip;break}
  case 'stock':{
   const [num,price]=offers[arg];
   check(S.bag[arg]<=1e8-num,'库存已到上限，路票已保留。');
   spend({cash:discount(price)});gain({[arg]:num});line='补给已入库 · '+stores[arg]+' +'+num;tone='buy';break
  }
  case 'sell':{
   const [num,price]=offers[arg],cash=Math.floor(price*.66);
   check(S.bag.cash<=1e8-cash,'路票已到上限，物资已保留。');
   spend({[arg]:num});gain({cash});line='物资转交商队 · 路票 +'+cash;tone='buy';break
  }
  case 'job':{let j=job();spend(j[2]);let award={cash:j[3]+S.tier*2,rep:2};gain(award);S.jobs++;line='委托完成 · '+j[0]+'，收到 '+joinGoods(award);tone='phone';passTime(1,3);break}
  case 'link':{
   let bit=1<<S.site;check(!(S.linked&bit),'这里的中继站已点亮');check(has('relay'),'先组装长波中继器');spend({wire:3,steel:2,energy:8});S.linked|=bit;
   gain({cash:44,rep:3});passTime(2,5);line=regions[S.site][5]+'上线。'+regions[S.site][7];tone='safe';effect=S.linked===7?'ending':'letter';break}
  case 'tier':check(S.linked===7,'先接通三座中继站');spend(rankCost());S.tier++;line='房车升至远行 '+S.tier+' 级。委托报酬永久 +2 路票。';break;
  case 'gather':{
   check(!S.event,'险情结束后才能出发');let pool=loot(+arg);
   spend({energy:8});S.haul++;gain(pool);passTime();line=excursions[+arg][1]+' · 带回 '+joinGoods(pool);tone='buy';break}
  case 'pierFlight':case 'pierRecover':{
   check(S.site===1&&!S.detour,'请先回到北港码头。');
   check(!S.event,'先安顿险情，退潮后再飞。');
   if(verb==='pierFlight'){
    check(arg==='ebb'||arg==='half','请先选择潮位。');
    check(S.pierTaken||S.bag.energy>=6,'带回维修箱需要 6 电量。');
    return {effect:'flight',tide:arg}
   }
   check(arg==='drone'||arg==='auto','请选择回收方式。');
   check(!S.pierTaken,'09 号维修箱已经回到车上。');
   check(Object.entries(pierKit).every(([k,n])=>S.bag[k]<=1e8-n)&&S.haul<1e8&&S.turn<1e8,
    '仓库或旅程记录已到上限。维修箱会留在原处。');
   spend({energy:6});S.pierTaken=true;S.haul++;gain(pierKit);passTime(2,6,false);
   line='北港下层栈桥 · 09 号维修箱已入库。'+joinGoods(pierKit)+'。';
   tone='retrieve';break}
  case 'drone':{
   check(!S.event,'险情结束后才能出发');check(S.bag.energy>=6,'至少需要 6 电量');effect='flight';break}
  case 'cargo':{
   const {goods,expedition,salvage}=arg,at=here(),dest=landmarks[S.site],sample=arg.localBox===true;
   const pallet=workshopMod.freight[S.site],bit=1<<S.site,first=sample&&!(S.freight&bit);
   const loot={};for(const [k,n] of Object.entries(goods||{}))if(Object.hasOwn(stores,k)&&Number.isSafeInteger(n)&&n>0)loot[k]=n;
   const special=!!expedition&&!at.found,salvaged=salvage&&at.salvage;
   check(sample||special||salvaged||Object.keys(loot).length,'空舱返航。');
   const load=bag=>{for(const [k,n] of Object.entries(bag))loot[k]=(loot[k]||0)+n};
   if(sample)load(pallet.goods);
   if(special)load(dest.pay);
   if(salvaged)load(salvageGoods(salvaged));
   check(Object.entries(loot).every(([k,n])=>S.bag[k]<=1e8-n)&&S.haul<1e8&&S.turn<1e8,'仓库或旅程记录已满，货物仍留在原地。');
   const before={...S.bag},runs=S.works.trips,batches=S.works.batches;
   spend({energy:6});S.haul++;
   if(first)S.freight|=bit;
   if(special){at.found=at.marked=true;logLine(dest.name+' · '+dest.find)}
   if(salvaged)at.salvage=at.backlog.shift()||'';
   gain(loot);passTime(2,6,false);
   const net={};
   for(const k in before)if(S.bag[k]!==before[k])net[k]=S.bag[k]-before[k];
   S.lastFlight={site:S.site,day:S.day,hour:S.hour,load:loot,net,landmark:special,salvage:!!salvaged,sample,first,runs:S.works.trips-runs,batches:S.works.batches-batches};
   line=(first?pallet.name+'已留样，自动航线每趟额外带回 1 '+pallet.stock+'。':'')+(special?'找到了'+dest.keepsake+'，放在冰箱下方的回收舱。按 Q 开箱。':'')+(salvaged?'灾后物资归舱。':'')+(salvaged==='flood'&&!at.floatLamp?'浮灯已挂在窗前。':'')+'收到 '+joinGoods(loot);
   tone=first?'freightLatch':special?'signal':'buy';break}
  case 'go':{
   check(!S.event,'请先安顿当前险情');check(+arg!==S.site,'已在该营地');spend(tripCost());
   S.detour=0;S.site=+arg;S.snowTime=0;S.weatherWatch=false;S.aftermath=here().trace;S.skyHold=false;S.shower=405;S.visit|=1<<S.site;S.legs++;if(has('engine'))gain({energy:16});passTime(4,9,false,true);S.wet=S.site===1;line='驶抵'+regions[S.site][0]+'。'+regions[S.site][1];effect='travel';tone='drive';break}
  case 'packMeal':case 'unpackMeal':{
   // Move the finished dish. No recipe debit, cooking credit or meal bonus.
   const pack=verb==='packMeal',src=pack?'dish':'boxedDish',dst=pack?'boxedDish':'dish';
   check(S[src],pack?'桌上还没有做好的餐点。':'餐盒已经空了。');
   check(!S[dst],pack?'餐盒里已有一餐，先取出再收。':'桌上还有一餐，先享用再取出。');
   const name=pantry[S[src]][0];
   S[dst]=S[src];S[src]='';S.boxedDay=pack?S.day:0;
   return pack?{tone:'latch',effect:'boxed',line:name+'已收入冰箱。明天再吃也可以。'}:
    {tone:'cupDown',effect:'unboxed',line:name+'已上桌，按 J 享用。'}
  }
  case 'braiser':{
   check(!S.braiser,'厚底锅已装好。');spend(cookware.pan);S.braiser=true;
   line='装好珐琅厚底锅，可以一次炖两餐。';tone='potCover';break
  }
  case 'cook':{
   if(arg==='twoStews'){
    check(S.braiser,'先装上珐琅厚底锅。');
    check(!S.dish&&!S.boxedDish,'两餐要留出餐桌和冰箱餐盒。');
    spend(cookware.pair);S.cooked++;passTime(1,1);
    S.dish=S.boxedDish='stew';S.boxedDay=S.day;
    line='山野炖汤已上桌，另一份已装入冰箱餐盒。';tone='food';effect='serve';break
   }
   let [name,cost,a,b,req,desc]=pantry[arg];check(!req||has(req),'需要'+blueprints[req]?.title);
   check(arg==='ration'||!S.dish,S.boxedDish?'桌上和餐盒里各有一份，先吃完桌上的吧。':'窗边还有一份餐点，先吃完或收入餐盒吧。');
   spend(cost);S.cooked++;passTime(1,1);
   if(arg==='ration'){gain({cash:26});line=name+' · '+desc}
   else {S.dish=arg;effect='serve';line=name+'已摆到窗边。按 J 享用。'}
   tone='food';break}
  case 'eat':{
   check(S.dish,'厨房还没开火。打开手册的「起居」页可以做饭。');
   const [name,,a,b,,desc]=pantry[S.dish],{hunger,spirit}=S;
   fed(a,b);S.agenda.ate=true;
   const change=(value,before)=>value===before?'已满':' +'+(value-before);
   line=name+' · '+desc+' 饱腹'+change(S.hunger,hunger)+'，精力'+change(S.spirit,spirit);
   S.dish='';tone='food';break}
  case 'dayView':
   check(arg==='home'||arg==='route','请选择驻车生活或沿途行程。');
   S.dayView=arg;return {tone:'latch',line:arg==='home'?'回到自己的安排，随时可以换。':'已切换到沿途行程，随时可以回家。'};
  case 'paneEcho':
   if(!has('frame'))throw Error('先安装夹层全景玻璃。');
   S.paneEcho=!S.paneEcho;
   return {tone:'windowCatch',line:(S.paneEcho?'听雪 · 让一点风雪声穿过窗框。':'隔音 · 压紧内衬，风声远了。')+(S.blinds?' 百叶升起后更明显。':'')};
  case 'amber':
   check(has('light'),'先装好琥珀氛围灯。');
   S.amberOff=!S.amberOff;
   return {tone:'amberTap',line:S.amberOff?'关掉了桌边的小灯。':S.lights?'琥珀灯亮了。':'桌灯开关已打开，按 L 恢复车内照明。'};
  case 'until':{
   const target=+arg;
   check([10,14,18,22].includes(target)&&target>S.hour,'已过这个时间，可以随时继续。');
   const span=watchRun.stopAfter(S,target-S.hour);
   passTime(span,0,false);
   line='在窗边待到 '+dayHours(S.hour)+'。'+(S.hour!==target?'电台有新消息，暂停跳时。':'');tone='safe';break
  }
  case 'linger':{
   const waitFor=arg==='night'?21:8,hours=(waitFor-S.hour+24)%24||24;
   const span=watchRun.stopAfter(S,hours);
   passTime(span,0,false);fed(0,Math.ceil(20*span/hours));line=span<hours?'电台有新消息，停在 '+clockLabel()+'。':arg==='night'?'天色慢慢暗下来。窗边的灯刚好照亮桌面。':'天亮了。隔着玻璃看见新的一天。';effect='window';tone='safe';break}
  case 'snack':spend({food:1});fed(20,3);tone='food';line='打开一罐水果。饱腹 +20，精力 +3。';break;
  case 'nap':case 'sleep':{
   let full=verb==='sleep',h=full?8:2;passTime(h,0);if(!has('quilt'))S.hunger=Math.max(0,S.hunger-h);
   fed(0,(full?90:26)+(has('pillow')?20:0)+(has('heater')?15:0)+Math.floor(comfort()/2));
   gain({energy:(full?38:12)+(has('insulate')?15:0)});
   line=full?'睡了整整八小时。暖气还在低声响。':'在沙发上小睡了一会儿。';tone='safe';effect=full?'bed':'sofa';break}
  case 'plant':check(has('garden')&&S.grow===3,'还在生长');spend({water:1});S.grow=0;gain({green:5,food:2});tone='plant';line='收下新叶再播一茬 · 鲜蔬 +5，食材 +2';break;
  case 'power':gain({energy:36});passTime(2,5);tone='power';line='收起手摇发电机。当前电量 '+S.bag.energy+'。';break;
  case 'repair':check(S.hull<100,'车况完好');spend({steel:1});S.hull=Math.min(100,S.hull+36);line='检查密封条，更换护板。车况 '+S.hull+'%。';break;
  case 'relief':check(S.bag.food<2||S.bag.water<1||S.bag.energy<8||S.hull<50,'应急补给留待储备不足时使用');passTime(2,0);gain({food:3,water:2,energy:16,steel:1});S.hull=Math.min(100,S.hull+16);S.relief++;line='沿途互助箱送来了基础补给。';tone='safe';break;
  case 'nextRound':{
   check(!S.event&&!settlementsMod.localSignal(S)&&!S.travel,'等本地这一轮结束后再开启。');
   here().duty=shuffledFront();S.next=S.turn+3;S.quiet=false;
   line=regions[S.site][0]+'再次值守。三次耗时行动后可能收到第一场预警。停留不计时。';tone='incoming';break
  }
  case 'warn':scheduleEvent(arg);line=distress[arg][0]+' · '+distress[arg][1];tone='alert';effect='window';break;
  case 'respond':{
   check(S.event,'暂时没有险情');
   check(['wait','device','aid'].includes(arg),'请选择应对方式。');
   if(S.vigil)return settleVigil(arg);
   if(incidentRepeat()){
    if(S.shadeBack)S.blinds=true;S.shadeBack=false;
    S.event=null;line='预警回放已结束。物资、时间和车况均未改变。';tone='safe';return {line,tone,effect}
   }
   let k=S.event.kind,story=distress[k],loss=lossFor(arg),reward=incidentPay(arg),heat=incidentHeating(arg);
   if(arg==='device')check(has(story[2]),'需要'+story[7]);
   spend(incidentCost(arg));if(arg==='device'&&k==='storm')S.blinds=true;gain(reward);let real=Math.max(0,Math.min(loss,S.hull-35));S.hull=Math.max(35,S.hull-loss);
   S.bag.energy-=heat.cost;
   const at=here(),again=!!S.event.renewed;
   if(again)at.duty.shift();else at.settled.push(k);
   at.trace=k;
   if(k==='storm'&&arg==='device')at.guide=true;
   if(k==='flood'&&(arg==='device'||S.event.haul===2))at.floatLamp=true;
   if(!again){if(!at.salvage)at.salvage=k;else at.backlog.push(k)}
   S.rescues++;S.aftermath=k;S.event=null;passTime(2,4,false);S.next=S.turn+4+Math.floor(Math.random()*3);tone='safe';
   line=story[5]+(k==='flood'?(at.floatLamp?' 取下的浮灯挂在窗前。':' 无人机能带回箱上的浮灯。'):'')+(again?' 本轮已安顿 '+(8-at.duty.length)+' / 8 场。':' 新增一处灾后回收点。')+joinGoods(reward)+(real>0?'，车况 −'+real:'，车体无损')+(heat.note?'。'+heat.note:'');
   if(!settlementsMod.localSignal(S))line+='。本地这一轮已结束。想再经历一轮，按 X 开启。';break}
  case 'claim':{let i=+arg,[name,,ok,bonus]=targets()[i];check(ok&&!S.claimed.includes(i),'暂不可领取');S.claimed.push(i);gain(bonus);tone='safe';line=name+' · '+joinGoods(bonus);break}
  case 'phone':{check(has('phone'),'请先购买卫星手机');check(S.battery>=15,'请先给手机充电');check(S.mail<messages.length&&S.mail<=S.bag.rep,'新邮件还在路上');const m=messages[S.mail++];S.battery-=15;gain(m[2]);tone='phone';line=m[0]+' 捎来了 '+joinGoods(m[2]);break}
  case 'charge':check(has('phone'),'请先购买手机');if(has('charger')){S.charging=!S.charging;line=S.charging?'已接通桌面充电座。':'已移开充电器。'}else{check(S.battery<100,'电量已满');spend({energy:8});S.battery=Math.min(100,S.battery+25);line='用行车电源临时充电 +25%'}tone='power';break;
  case 'style':check(has('quilt')||has('pillow'),'先添置寝具');check(['0','1','2'].includes(String(arg)),'请重新选择配色。');S.style=+arg;line='换上'+['栗棕','雾蓝','冷杉绿'][S.style]+'色织物。';tone='plant';break;
  case 'music':check(has('radio'),'请先添置胡桃木音响');S.music=!S.music;line=S.music?'音响开启。':'音响关闭。';tone='phone';break;
  case 'blinds':check(has('shutter'),'在「建造」里装好风暴百叶就能开合了。');S.shadeBack=false;S.blinds=!S.blinds;return {line:S.blinds?'放下百叶，风声轻了。':'升起百叶，望向窗外。',tone:'shutter',effect};
  case 'read':{
   check(has('books'),'请先购买藏书');
   check(arg==null||arg===''||arg==='back','请选择上一页或下一页。');
   const forward=arg!=='back',n=roadTales.length;
   S.bookLeaf=(S.bookLeaf+n+(forward?1:-1))%n;
   const fresh=forward&&!(S.comfortMask&16);
   if(forward)S.read=Math.min(1e8,S.read+1);
   if(fresh){S.comfortMask|=16;fed(0,11)}
   return {line:'翻到《'+roadTales[S.bookLeaf][0]+'》'+(fresh?' · 精力 +11':''),tone:'leafTurn'}
  }
  case 'quiet':S.quiet=!S.quiet;line=S.quiet?'已暂停各地的随机险情。随时可以看窗外。':'恢复各地未结束的轮次。';if(!S.quiet){S.next=S.turn+3;if(S.skyHold||S.weatherWatch)line='随机险情已开启，结束观景后生效。'}tone='safe';break;
  case 'match':S.wins++;if(S.wonDay!==S.day){S.wonDay=S.day;let n=has('computer')?24:12;gain({cash:n});line='今日翻牌首胜 · 路票 +'+n}else line='又完成了一盘。明天还有首胜奖励。';tone='safe';break;
  default:throw Error('未知操作')
 }
 if(line&&verb!=='warn')logLine(line);return {tone,line,effect}
}
