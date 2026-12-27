// Pure ES Module: freight terminal automation, work-hour progression and warehouse controls.
// Inventory lives exclusively in S.bag; hours never represent prepaid materials.
// The mixed local pallet replaces the duplicate regional crate. Its
// first sample calibrates ONE route permanently. It isn't an inventory.
export const freight=[
 {name:'松岭绒毡卷',key:'cloth',goods:{cloth:6,food:2},stock:'织物'},
 {name:'北港船用梁',key:'steel',goods:{steel:6,fuel:2},stock:'金属'},
 {name:'枞林铜线盘',key:'wire',goods:{wire:6,steel:2},stock:'元件'}
];
export const crates=[['food',4],['wire',3],['fuel',2],['cloth',4],['steel',4],['water',4],['cash',19]];
export function receipt(raw,stores){
 if(raw==null)return null;
 const insist=ok=>{if(!ok)throw Error('无法识别无人机返航单。')};
 insist(typeof raw==='object'&&!Array.isArray(raw));
 const out={};
 for(const [key,limit] of Object.entries({site:2,day:1e8,hour:23,runs:2,batches:2})){
  insist(Number.isSafeInteger(raw[key])&&raw[key]>=0&&raw[key]<=limit);out[key]=raw[key]
 }
 for(const flag of ['landmark','salvage','sample','first']){
  insist(typeof raw[flag]==='boolean');out[flag]=raw[flag]
 }
 for(const key of ['load','net']){
  const obj=raw[key];insist(obj&&typeof obj==='object'&&!Array.isArray(obj));
  out[key]={};
  for(const [k,n] of Object.entries(obj)){
   insist(Object.hasOwn(stores,k)&&Number.isSafeInteger(n)&&Math.abs(n)<=1e8&&(key!=='load'||n>0));
   out[key][k]=n
  }
 }
 insist(Object.keys(raw).every(k=>Object.hasOwn(out,k)));
 insist(out.day&&(!out.first||out.sample));
 return out
}
export const powerFloors=Object.freeze([12,24,36]);
export const tenderPrice=Object.freeze({steel:2,wire:1});
export const targets=Object.freeze([0,6,12,24]);
const freshTargets=()=>({cloth:0,wire:0,steel:0,water:0,food:0,green:6});
export function newWorks(){
 return {route:0,mill:0,airTime:[0,0,0],shopTime:[0,0,0,0],reserve:12,floor:2,trips:0,batches:0,guard:true,top:freshTargets(),tender:false,tend:0,baskets:0}
}

export function readWorks(raw){
 const w=newWorks(),src=raw&&typeof raw==='object'?raw:{};
 const natural=(n,m=1e8)=>Number.isSafeInteger(n)&&n>=0&&n<=m?n:0;
 w.route=natural(src.route,3);w.mill=natural(src.mill,4);
 if(powerFloors.includes(src.reserve))w.reserve=src.reserve;
 if([0,2,4].includes(src.floor))w.floor=src.floor;
 w.airTime=[4,5,6].map((t,i)=>natural(src.airTime?.[i],t-1));
 w.shopTime=[3,3,2,2].map((t,i)=>natural(src.shopTime?.[i],t-1));
 w.trips=natural(src.trips);w.batches=natural(src.batches);
 w.guard=src.guard!==false;
 w.tender=src.tender===true;
 w.tend=w.tender?natural(src.tend,2):0;
 w.baskets=natural(src.baskets);
 for(const k of Object.keys(w.top))if(targets.includes(src.top?.[k]))w.top[k]=src.top[k];
 return w
}

export function worksOrders(S){
 // The value of a finished batch never exceeds its input's purchase price.
 // The reserve is only a floor for automatic spending.
 const air=[
  {title:'松岭邮线',hours:4,cost:{energy:3},yield:{cloth:2},bonus:{food:1},desc:'邮局屋顶'},
  {title:'北港渡线',hours:5,cost:{energy:3},yield:{steel:2},bonus:{water:1},desc:'灯船甲板'},
  {title:'枞林山线',hours:6,cost:{energy:3},yield:{wire:2},bonus:{steel:1},desc:'水坝机房'}
 ];
 air.forEach((a,i)=>{
  a.open=!!(S.visit&(1<<i));a.restored=!!S.places?.[i]?.restored;
  a.sample=!!(S.freight&(1<<i));
  if(a.sample)a.yield[freight[i].key]++;
  if(a.restored)Object.assign(a.yield,a.bonus)
 });
 return {route:air,mill:[
  {title:'压制接头',hours:3,cost:{steel:2,energy:3},yield:{wire:1}},
  {title:'拆解旧件',hours:3,cost:{wire:2,energy:2},yield:{steel:2}},
  {title:'烘干蔬菜',hours:2,cost:{green:1,energy:2},yield:{food:2}},
  {title:'纤维集露',hours:2,cost:{cloth:1,energy:2},yield:{water:2}}
 ]}
}

// A soft target stops new batches. Never split an indivisible harvest
// or discard the bonus from a flight. The first yield is its primary item.
export function worksBlock(S,job,{has,stores,kit}){
 const w=S.works;
 if(!job)return '未排班';
 if(job.open===false)return '到访后开放';
 if(job.open&&S.vigil&&(S.event||S.vigil.fault))return S.event?'险情中停飞':'按 X 抢修外接供电';
 if(!has('bench'))return '需工作台';
 const primary=Object.keys(job.yield)[0],target=w.top[primary];
 if(target&&S.bag[primary]>=target)return stores[primary]+'已够 '+target;
 for(const [k,n] of Object.entries(job.cost)){
  const base=k==='energy'?w.reserve:w.floor,part=w.guard&&kit?.[k]||0;
  if(part>base&&S.bag[k]<part+n)return '改装留 '+part+' '+stores[k];
  const low=base+n;
  if(!(S.bag[k]>=low))return '需备足 '+low+' '+stores[k]
 }
 for(const [k,n] of Object.entries(job.yield))if(S.bag[k]>1e8-n)return '货架已满';
 return ''
}

// One basket is worth fifteen food units at the shop and the dryer
// (one green can become two food). A new packet can't change a mature crop.
export const plantings=[
 {name:'家常混种',goods:{green:6,food:3}},
 {name:'奶油生菜',goods:{green:7,food:1}},
 {name:'樱桃番茄',goods:{green:4,food:7}}
];
export function cropYield(s){return plantings[s.cropKind||0].goods}
export function reseed(s){s.crop=0;s.cropKind=s.nextCrop||0}
export function sow(s,arg){
 if(!s.deck||!['0','1','2'].includes(arg))throw Error('先在侧舱备好水培槽，再选种子。');
 s.nextCrop=Number(arg);
 if(!s.crop)s.cropKind=s.nextCrop;
 const next=plantings[s.nextCrop];
 return {line:(s.crop?'下茬改种':'已换上')+next.name+'，每篮收 '+next.goods.green+' 鲜蔬、'+next.goods.food+' 食材。',tone:'seedPacket'}
}
// The deck is optional. In combined mode use its ripe crop first, saving
// water in the window trough. Cut at most one basket per active action.
export function basket(S,ctx){
 const w=S.works,deck=w.tend===2&&S.deck&&S.expanded&&S.crop===4;
 const job=deck?{title:'温室采收',cost:{energy:1},yield:cropYield(S)}:
  {title:'窗台采收',cost:{water:1,energy:1},yield:{green:5,food:2}};
 const block=!w.tend?'已停机':!ctx.has('garden')?'需水培架':worksBlock(S,job,ctx)||
  (!deck&&S.grow<3?'生长中 '+S.grow+' / 3':'');
 return {job,block,deck}
}
export function worksAdvance(S,hours,work,ctx){
 const {has,spend,gain,joinGoods,logLine}=ctx;
 const w=S.works;
 if(!w||(!w.route&&!w.mill&&!w.tend)||!has('bench')||!(work>0)||!Number.isSafeInteger(hours)||hours<1||hours>24)return;
 const orders=worksOrders(S),results=[];
 // An hour of active work advances both lines. Take the drone's delivery
 // first, then reevaluate the workshop against the newly updated inventory.
 function tick(key,elapsed,counter){
  const index=w[key]-1,job=orders[key][index];
  if(!job||worksBlock(S,job,ctx))return;
  if(++elapsed[index]<job.hours)return;
  elapsed[index]=0;
  spend(job.cost);gain(job.yield);
  w[counter]=Math.min(1e8,w[counter]+1);
  results.push(job.title+' · '+joinGoods(job.yield))
 }
 for(let i=0;i<hours;i++){
  tick('route',w.airTime,'trips');
  tick('mill',w.shopTime,'batches')
 }
 if(w.tend){
  const {job,block,deck}=basket(S,ctx);
  if(!block){
   spend(job.cost);gain(job.yield);
   if(deck)reseed(S);else S.grow=0;
   w.baskets=Math.min(1e8,w.baskets+1);
   results.push(job.title+' · '+joinGoods(job.yield))
  }
 }
 if(results.length)logLine('仓库收货　'+results.join('　／　'))
}

export function worksAct(S,verb,arg,ctx){
 const {offers,stores,has,regions,transact,setFocus}=ctx;
 const w=S.works;
 const reply=(line,tone='power')=>({tone,line,effect:''});
 const requireValue=(x,message='仓单无效。')=>{if(!x)throw Error(message)};
 const ref=String(arg);
 if(verb==='ws_focus'||verb==='ws_buy'||verb==='ws_sell'){
  requireValue(Object.hasOwn(offers,ref)||verb==='ws_focus'&&ref==='energy');
  if(verb==='ws_focus'){setFocus(ref);return reply('选择了'+stores[ref]+'货架。选中其他货格可查看单价和用途。','phone')}
  return transact(verb==='ws_buy'?'stock':'sell',ref)
 }
 if(verb==='ws_charge')return transact('power','');
 if(verb==='ws_stop'){
  w.route=w.mill=w.tend=0;
  return reply('航线、车间和采收器已停机。工时保留，原料留在仓库。')
 }
 if(verb==='ws_guard'){
  requireValue(ref==='0'||ref==='1');
  w.guard=ref==='1';
  return reply(w.guard?'自动加工会先留足当前改装清单。':'清单保护已关闭，仍会保留通用底数。')
 }
 if(verb==='ws_target'){
  const [k,n]=ref.split('/'),limit=Number(n);
  requireValue(Object.hasOwn(w.top,k)&&targets.includes(limit)&&ref===k+'/'+limit);
  w.top[k]=limit;
  return reply(stores[k]+(limit?'达到 '+limit+' 后暂停，取用后按需补货。':'按整批连续补货。'))
 }
 if(verb==='ws_fit'){
  requireValue(!w.tender,'采收器已经装好了。');
  requireValue(has('bench')&&has('garden'),'先装好折叠工作台和窗台水培架。');
  ctx.spend(tenderPrice);w.tender=true;
  return reply('采收器已接入水培架。拨下铜柄就能开机。','craft')
 }
 if(verb==='ws_meals'){
  requireValue(w.tender&&has('bench')&&has('garden'),'先安装窗台采收器。');
  requireValue(!w.mill||w.mill===3,'车间有其他排班。请先确认是否要停机。');
  w.tend=w.tend||1;w.mill=3;
  Object.assign(w.top,{green:6,food:6,water:12});
  return reply('两餐补给已排好。劳作时自动收菜、烘干。做什么菜由你决定。','valve')
 }
 if(verb==='ws_tend'){
  requireValue(w.tender&&has('bench')&&has('garden'),'先安装窗台采收器。');
  requireValue(ref==='0'||ref==='1'||ref==='2'&&S.deck);
  w.tend=Number(ref);
  return reply(w.tend?'下次劳作收菜，满篮或缺料会自动暂停。':'已切换为手动收菜。','valve')
 }
 if(verb==='ws_power'||verb==='ws_floor'){
  const power=verb==='ws_power',value=Number(ref);
  requireValue((power?powerFloors:[0,2,4]).includes(value)&&ref===String(value));
  w[power?'reserve':'floor']=value;
  return reply((power?'自动作业至少保留 '+value+' 电量':'加工后每种原料至少余 '+value+' 份')+'。手动取用不受限制。')
 }
 requireValue(verb==='ws_route'||verb==='ws_mill');
 const air=verb==='ws_route',key=air?'route':'mill',orders=worksOrders(S)[key],index=Number(ref);
 requireValue(Number.isInteger(index)&&index>=0&&index<=orders.length&&String(index)===ref);
 if(index===0){
  w[key]=0;return reply((air?'无人机已停飞':'车间已停机')+'。再次启动时从原进度继续。')
 }
 const job=orders[index-1];
 requireValue(has('bench'),'先在「建造」中装好折叠工作台。');
 requireValue(job.open!==false,'先到访'+regions[index-1]?.[0]+'再开启航线。');
 w[key]=index;
 const reason=worksBlock(S,job,ctx);
 return reply(job.title+(reason?'已排班。'+reason+'，条件合适会自动继续。':air?'已起飞。返航时扣除电量。':'已启动。完成一批时才会取用材料。'),air?'launch':'craft')
}
