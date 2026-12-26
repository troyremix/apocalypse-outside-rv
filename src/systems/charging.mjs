// Pure ES Module: fictional onboard multi-port USB-C charging model.
// Device capacities and power curves are tuned for play; zero implicit globals.
import {powerFloors} from './workshop.mjs';
export const usbFloors=Object.freeze([0,...powerFloors]);
export const usbHubs={
 mini:{id:'mini',name:'方糖 65',watts:65,ports:[65,30],price:16},
 desk:{id:'desk',name:'砾岩 140',watts:140,ports:[140,100,30],price:34},
 tower:{id:'tower',name:'极核 200',watts:200,ports:[140,100,65,35,20],price:50}
};
export const usbCables={
 soft:{id:'soft',name:'柔韧短线',watts:30,price:2},
 braid:{id:'braid',name:'编织快充线',watts:100,price:4},
 pro:{id:'pro',name:'数显满速线',watts:240,price:6}
};
export const usbDevices={
 mac:{id:'mac',name:'便携工作本',watts:140,wh:100},
 ipad:{id:'ipad',name:'手写平板',watts:35,wh:32},
 iphone:{id:'iphone',name:'随身手机',watts:30,wh:18},
 buds:{id:'buds',name:'降噪耳塞',watts:5,wh:2},
 max:{id:'max',name:'监听耳机',watts:10,wh:3}
};
export const usbUnit=25*3600; // One whole point of coach energy buys 25 Wh, metered in watt-seconds.

export function usbEmptyPort(){return {device:'',cable:'',limit:0}}

const validWall=src=>typeof src==='string'&&src.length<96000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(src);
export function usbRestore(raw){
 const u={hub:'',wallpaper:validWall(raw?.wallpaper)?raw.wallpaper:'',owned:[],cables:{soft:0,braid:0,pro:0},links:[],priority:'',paused:false,floor:0,
  battery:{mac:16,ipad:42,iphone:28,buds:61,max:34},progress:{mac:0,ipad:0,iphone:0,buds:0,max:0},reserve:0,carry:0};
 if(raw==null)return u;
 const valid=q=>{if(!q)throw Error('充电站存档无效，请检查设备、接线或电量记录。')};
 const integer=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 const known=(catalog,key)=>typeof key==='string'&&Object.hasOwn(catalog,key);
 valid(Array.isArray(raw.owned)&&raw.owned.length<=3&&raw.owned.every(id=>known(usbHubs,id))&&new Set(raw.owned).size===raw.owned.length);
 u.owned=raw.owned.slice();
 valid(u.owned.length?u.owned.includes(raw.hub):raw.hub==='');
 u.hub=raw.hub;
 for(const key of Object.keys(usbCables)){
  const count=raw.cables?.[key],gift=key==='soft'?u.owned.length:0;
  valid(integer(count,5+gift)&&count>=gift);
  u.cables[key]=count
 }
 for(const d of Object.values(usbDevices)){
  const n=raw.battery?.[d.id],part=raw.progress?.[d.id]??0;
  valid(integer(n,100)&&integer(part,n===100?0:d.wh*36-1));
  u.battery[d.id]=n;u.progress[d.id]=part
 }
 const ports=usbHubs[u.hub]?.ports||[],available={...u.cables},connected=new Set();
 valid(Array.isArray(raw.links)&&raw.links.length===ports.length);
 for(let i=0;i<ports.length;i++){
  const {device,cable,limit}=raw.links[i]||{};
  valid(integer(limit,ports[i]));
  if(device!==''||cable!==''){
   valid(known(usbDevices,device)&&!connected.has(device)&&known(usbCables,cable)&&available[cable]>0);
   available[cable]--;connected.add(device)
  }
  u.links.push({device,cable,limit})
 }
 valid(raw.priority===''||connected.has(raw.priority));
 valid(typeof raw.paused==='boolean'&&integer(raw.reserve,usbUnit-1));
 if(Object.hasOwn(raw,'floor')){
  valid(usbFloors.includes(raw.floor));
  u.floor=raw.floor
 }
 const carry=raw.carry??0;
 valid(Number.isFinite(carry)&&carry>=0&&carry<1);
 u.priority=raw.priority;u.paused=raw.paused;u.reserve=raw.reserve;u.carry=carry;
 return u
}

// The whole-point floor only limits *new* USB purchases. The reserve is
// already paid for in watt-seconds, even if heating used up the last point.
function usbBudget(S){
 return Math.max(0,S.bag.energy-S.usb.floor)*usbUnit+S.usb.reserve
}
export function usbMeter(S){
 const u=S.usb,hub=usbHubs[u.hub]||null;
 if(!hub)return {hub:null,total:0,ports:[]};
 const live=!u.paused&&usbBudget(S)>0;
 const stopped=u.paused?'已暂停':u.floor?'留电待机':'车电不足';
 const ports=u.links.map((link,i)=>{
  const {device,cable,limit}=link,d=usbDevices[device],percent=u.battery[device]||0;
  if(!d||percent===100||!live){
   const reason=!d?'空闲':percent===100?'已充满':stopped;
   return {...link,percent,watts:0,reason}
  }
  let watts=d.watts,reason='设备上限';
  if(percent>=90){watts=Math.max(1,Math.floor(watts*(percent>=95?.15:.35)));reason='涓流充电'}
  if(hub.ports[i]<watts){watts=hub.ports[i];reason='端口上限'}
  if(usbCables[cable].watts<watts){watts=usbCables[cable].watts;reason='线材上限'}
  if(limit&&limit<watts){watts=limit;reason='手动限额'}
  return {...link,percent,watts,reason}
 });
 // Max-min fairness. Give a pinned device its request, then return unused shares
 // from low-power loads to the remaining ports. The physical port order stays put.
 const first=ports.find(p=>p.device&&p.device===u.priority);
 let left=hub.watts-(first?.watts||0);
 const queue=ports.filter(p=>p!==first&&p.watts).sort((a,b)=>a.watts-b.watts);
 for(let i=0;i<queue.length;i++){
  const p=queue[i],share=Math.floor(left/(queue.length-i));
  if(p.watts>share){p.watts=share;p.reason=first?.watts?'优先分配':'多口分流'}
  left-=p.watts
 }
 const total=hub.watts-left;
 const status=u.paused?'已暂停':total?(S.bag.energy<=u.floor?'使用余量':'随行动充电'):
  !ports.some(p=>p.device)?'待接线':ports.every(p=>!p.device||p.percent===100)?'已充满':stopped;
 return {hub,total,ports,status}
}

export function usbAction(S,arg,check,{discount,spend,wallpaper}){
 const u=S.usb,hub=usbHubs[u.hub],reply=(line,tone='power')=>({line,tone});
 const invalid='无法识别这项充电操作。';
 check(typeof arg==='string',invalid);
 const parts=arg.split(':'),[op,key,a,b]=parts;
 const d=usbDevices[key],known=(catalog,k)=>Object.hasOwn(catalog,k);
 const equip=id=>{
  u.hub=id;u.links=usbHubs[id].ports.map(usbEmptyPort);u.priority=''
 };
 if(op==='buy'&&parts.length===2){
  if(known(usbHubs,key)){
   const item=usbHubs[key];
   check(!u.owned.includes(key),'已经有这台充电器了。');
   spend({cash:discount(item.price)});
   u.owned.push(key);u.cables.soft++;equip(key);
   return reply('已装好'+item.name+'，随附一根柔韧短线。点「一键配线」即可开始。')
  }
  check(known(usbCables,key),invalid);
  check(u.cables[key]<5+(key==='soft'?u.owned.length:0),'这种线已经足够接满五个口。');
  const cable=usbCables[key];
  spend({cash:discount(cable.price)});u.cables[key]++;
  return reply('收好一根'+cable.name+' · '+cable.watts+' W。')
 }
 if(op==='equip'&&parts.length===2){
  check(u.owned.includes(key),'请先购置这台充电器。');
  check(u.hub!==key,'正在使用这台充电器。');
  equip(key);return reply('换上'+usbHubs[key].name+'，原来的线已收好。')
 }
 if(op==='use'&&parts.length===2){
  check(known(usbDevices,key),invalid);
  const used=Math.min(20,u.battery[key]);
  check(used>0,'电量不足，先充一会儿。');
  if(key==='iphone'){
   check(validWall(wallpaper),'没有拍到画面，未消耗电量。');
   u.wallpaper=wallpaper
  }
  const activity={mac:'整理了一段沿途录像',ipad:'翻看了几页地图',iphone:'窗景已设为手机壁纸，点缩略图查看',buds:'听了一期播客',max:'听完一张唱片'};
  u.battery[key]-=used;
  return reply(activity[key]+'，'+d.name+' 电量 −'+used+'%。')
 }
 check(hub,'请先购置充电器。');
 if(op==='floor'&&parts.length===2){
  const n=Number(key);
  check(usbFloors.includes(n)&&key===String(n),'请选择可用的快充留电档位。');
  u.floor=n;
  return reply(n?'快充将给房车留 '+n+' 点电。已付的余量可以继续用。':'已关闭快充留电。')
 }
 if(arg==='pause'){
  u.paused=!u.paused;
  return reply(u.paused?'已暂停所有端口，不再消耗车电。':usbMeter(S).status==='留电待机'?'已解除暂停，车电高于 '+u.floor+' 后继续充电。':'已解除暂停。')
 }
 if(op==='priority'&&parts.length===2){
  check(key===''||u.links.some(p=>p.device===key),'先把这台设备接上。');
  u.priority=key;return reply(key?'优先为 '+d.name+' 供电。':'已恢复自动均分。')
 }
 if(arg==='auto'){
  const cables=Object.values(usbCables).sort((x,y)=>y.watts-x.watts).flatMap(c=>Array(u.cables[c.id]).fill(c.id));
  const rank=id=>u.battery[id]===100?0:usbDevices[id].watts;
  const devices=Object.keys(usbDevices).sort((x,y)=>rank(y)-rank(x));
  const count=Math.min(cables.length,hub.ports.length);
  const chosen=devices.slice(0,count);
  // Preserve a pinned load without giving a small headset the fastest cable.
  if(count&&u.priority&&rank(u.priority)&&!chosen.includes(u.priority))chosen[count-1]=u.priority;
  u.links=hub.ports.map((_,i)=>chosen[i]?{device:chosen[i],cable:cables[i],limit:0}:usbEmptyPort());
  if(!u.links.some(p=>p.device===u.priority))u.priority='';
  return reply('已连接 '+count+' 台，端口限额恢复自动。'+(count<hub.ports.length?'多接一台需要再添一根线。':''),'usbIn')
 }
 check(/^[0-4]$/.test(key)&&u.links[key],'请选择可用端口。');
 const p=u.links[key];
 if(op==='link'&&parts.length===4){
  check(known(usbDevices,a)&&known(usbCables,b),invalid);
  check(!u.links.some(q=>q!==p&&q.device===a),'这台设备已接在其他端口，请先拔线。');
  check(u.links.filter(q=>q!==p&&q.cable===b).length<u.cables[b],'没有空闲的'+usbCables[b].name+'，请先拔线或添购。');
  if(p.device!==a&&u.priority===p.device)u.priority='';
  p.device=a;p.cable=b;
  return reply(usbDevices[a].name+' 已接入 C'+(+key+1)+'。','usbIn')
 }
 if(op==='unlink'&&parts.length===2){
  check(p.device,'这个端口还没有接线。');
  if(p.device===u.priority)u.priority='';
  u.links[key]=usbEmptyPort();return reply('已拔线，剩余功率自动分配。','usbOut')
 }
 if(op==='limit'&&parts.length===3){
  check(/^(0|[1-9]\d{0,2})$/.test(a)&&+a<=hub.ports[key],'超过端口额定功率。');
  p.limit=+a;return reply(+a?'此端口最多输出 '+a+' W。':'已恢复自动功率。')
 }
 throw Error(invalid)
}

export function usbAdvance(S,seconds){
 const u=S.usb;
 if(!u.hub||u.paused||!Number.isFinite(seconds)||seconds<=0)return false;
 let meter=usbMeter(S);
 if(!meter.total)return false;
 // Integrate through the next taper / full event, never loop over a long trip
 // one frame at a time. Keep fractional seconds and unused prepaid energy.
 const elapsed=seconds+u.carry;
 let time=Math.floor(elapsed);
 u.carry=elapsed-time;
 while(time>0&&meter.total){
  const available=usbBudget(S);
  let step=Math.min(time,Math.max(1,Math.floor(available/meter.total)));
  for(const {device,watts,percent} of meter.ports)if(watts){
   const target=percent<90?90:percent<95?95:100;
   const toTarget=(target-percent)*usbDevices[device].wh*36-u.progress[device];
   step=Math.min(step,Math.ceil(toTarget/watts))
  }
  let used=0,share=0;
  for(const {device,watts,percent} of meter.ports)if(watts){
   const unit=usbDevices[device].wh*36;
   // If the battery runs dry within the last second, split even that remainder.
   const budget=Math.min(available,step*meter.total);
   const allocated=Math.floor((share+watts)*budget/meter.total)-Math.floor(share*budget/meter.total);
   share+=watts;
   const delivered=Math.min(allocated,(100-percent)*unit-u.progress[device]);
   const sum=u.progress[device]+delivered;
   u.battery[device]+=Math.floor(sum/unit);
   u.progress[device]=sum%unit;
   used+=delivered
  }
  const cost=Math.max(0,Math.ceil((used-u.reserve)/usbUnit));
  S.bag.energy-=cost;u.reserve+=cost*usbUnit-used;
  time-=step;
  meter=usbMeter(S)
 }
 if(!meter.total)u.carry=0;
 return true
}
