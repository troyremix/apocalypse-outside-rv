// Pure ES Module: settlement landmarks, valley save restoration, weather stage controls and snow signal lamp.
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
const smoothstep=(x,a,b)=>{if(x<=a)return 0;if(x>=b)return 1;const t=(x-a)/(b-a);return t*t*(3-2*t)};

export const landmarks=[
 {name:'旧邮局的红箱',tag:'松岭邮局',call:'白姨',clue:'断桥左边有一座旧邮局，楼顶的灯会连闪三次。白姨说，红箱上的地址是寄给七号车的。',find:'一套密封材料和一张没剪过的车票。背面写着“白鸟湾，靠窗”。',part:'密封材料',keepsake:'白鸟湾车票',work:'邻楼备用电源',price:{wire:2,energy:6},pay:{cloth:3,wire:2},reply:'“这边又能烧水了。” 白姨把电热壶靠在窗台上。楼里有几扇窗，也像你这里一样暖。',effect:'对楼的灯逐层亮起。'},
 {name:'灯船的密封箱',tag:'北港灯船',call:'阿川',clue:'探照灯下面拴着一只密封箱。船员要重接引航灯，可他已经离不开舵台。',find:'箱子里有一卷旧线圈和一枚刻着船号的铜牌。',part:'引航线圈',keepsake:'北港铜船牌',work:'港湾引航灯',price:{steel:2,energy:6},pay:{steel:4,wire:1},reply:'“灯亮了。” 阿川没再多说，你听到很轻的汽笛声，接着是孩子们在数一盏又一盏的浮灯。',effect:'航道上亮起两排浮灯。'},
 {name:'机组旁的工具箱',tag:'枞林机房',call:'林工',clue:'水坝检修梯的尽头，备用继电器还在工具箱里。林工想让夜班的人能看清回去的路。',find:'一只继电器和一枚老水电站的纪念徽章。',part:'继电器',keepsake:'枞林徽章',work:'林间供电支线',price:{wire:2,steel:1},pay:{wire:4,steel:1},reply:'“你看见山腰了吗？” 灯火顺着坝顶一直延伸到松林。今晚，守夜人可以沿着亮处回家。',effect:'坝顶的检修灯依次点亮。'}
];

export const snowNames=['初雪','横风','白障','风隙','雪霁'];
export const snowStops=[112,479,886,1318,1632];
export const snowText=['细雪从窗框的背风面落下来。','逆风卷起路上的积雪，先遮住远处的楼。','风把雪打成了一堵墙。留意雪后那盏微弱的灯。','风变轻了，边角的霜还没化。','屋顶积了一层白，远处又能看到路了。'];
export const rainNames=['风起','雨幕','峰值','雨歇','余波'];

export * as watch from './storm-watch.mjs';
export function blankPlace(){return {marked:false,found:false,restored:false,trace:'',salvage:'',backlog:[],settled:[],duty:[],display:false}}

// The three original desk slots remain the exchange anchors. Only the first
// two objects can have centimetre offsets and 15 degree turns from their slot.
export const zeroDesk=()=>[[0,0,0],[0,0,0]];
export function deskPoint(n,[dx,dz,turn]){
 return [.482+(n-1)*.151+dx*.01,-1.514+dz*.01,-.09-turn*Math.PI/12]
}
export function deskFits(layout,poses){
 const placed=[];
 for(let id=0;id<layout.length;id++){
  const slot=layout[id],pose=id<2?poses[id]:[0,0,0];
  if(!slot||slot>3){if(pose.some(x=>x!==0))return false;continue}
  const [x,z,angle]=deskPoint(slot,pose);
  // Project the footprint, including the camera lens and overhanging covers.
  const [a,b]=id===0?[.067,.052]:id===1?[.063,.053]:[.066,.05];
  const c=Math.cos(angle),s=Math.sin(angle);
  const radius=(dx,dz)=>a*Math.abs(dx*c-dz*s)+b*Math.abs(dx*s+dz*c);
  if(x-radius(1,0)<.37||x+radius(1,0)>.87||z-radius(0,1)<-1.61||z+radius(0,1)>-1.42)return false;
  if(Math.hypot(x-.356,z+1.628)<.169)return false; // Signal lamp.
  const axes=[[c,-s],[s,c]];
  for(const item of placed){
   const clear=([u,v])=>Math.abs((x-item.x)*u+(z-item.z)*v)>=radius(u,v)+item.radius(u,v)+.001;
   if(!axes.some(clear)&&!item.axes.some(clear))return false
  }
  placed.push({x,z,radius,axes})
 }
 return true
}
export function restoreDesk(layout,raw){
 const valid=Array.isArray(raw)&&raw.length===2&&raw.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isInteger)&&p[2]>=0&&p[2]<24);
 return valid&&deskFits(layout,raw)?raw.map(p=>p.slice()):zeroDesk()
}

// Millimetres in the winter table's frame. Keep the mat and the mug clear
// even when they are empty. The lamp shade only reaches the tall pepper mill.
export const defaultDining=()=>({lamp:[-576,-1156],tray:[-364,-1154]});
export function diningBlock(plan){
 const pair=p=>Array.isArray(p)&&p.length===2&&Number.isSafeInteger(p[0])&&Number.isSafeInteger(p[1]);
 if(!plan||Array.isArray(plan)||Object.keys(plan).length!==2||!pair(plan.lamp)||!pair(plan.tray))return '无法识别餐桌布置。';
 const {lamp:[x,z],tray:[a,b]}=plan;
 // Rounded tabletop, window frame and a little space for fingers.
 if(Math.abs(x)>585||z< -1190||z> -843||Math.abs(a)>576||b< -1180||b> -907)return '再往桌内挪一点。';
 const near=(u,v,w,d,r)=>Math.hypot(Math.max(0,Math.abs(u)-w),Math.max(0,Math.abs(v)-d))<r;
 function occupied(cx,cz,w,d){
  return near(x-cx,z-cz,w,d,85)||(Math.abs(a-cx)<w+92&&Math.abs(b-cz)<d+149)
 }
 if(occupied(0,-1046,260,191))return '这里要留给餐盘。';
 if(occupied(-452,-903,104,82))return '这里放着餐巾。';
 if(near(a-367,b+936,87,144,98)||Math.hypot(x-367,z+936)<177||
    occupied(452,-936,33,24))return '给杯垫和杯柄留些空隙。';
 // The right hand approaches the handle from the aisle before lifting the mug.
 if((x>390&&z> -1080)||(a>0&&b> -1140))return '这里要留给端杯的手。';
 if(near(x-a,z-b,87,144,85)||Math.hypot(x-a+10,z-b+65)<178)return '灯和调味瓶靠得太近了。';
 return ''
}
export function restoreDining(raw){
 if(raw===undefined)return defaultDining();
 const why=diningBlock(raw);
 if(why)throw Error('无法恢复餐桌布置。'+why);
 return {lamp:raw.lamp.slice(),tray:raw.tray.slice()}
}

export function freshValley({roadDefaults,coveBase,resumeCards}){
 return {...roadDefaults(),cove:coveBase(),table:resumeCards(),beacons:0,snowTime:0,wayLamp:false,wayLit:false,wayReply:0,shadeBack:false,weatherWatch:false,deck:false,expanded:false,crop:0,interior:0,furniture:0,decorOwned:1,furnOwned:1,places:[blankPlace(),blankPlace(),blankPlace()],express:false,sips:0,framePlace:0,layout:[1,2,4,5,7,8],deskPose:zeroDesk(),diningLayout:defaultDining(),demister:false,defog:false,shower:0,skyHold:false,sunRun:false,sunMin:900}
}

export function restoreValley(out,raw,ev,{verifyStops,coveRestore}){
 if(raw.catRoam!==undefined&&typeof raw.catRoam!=='boolean')throw Error('无法识别小满的安置方式。');
 const flag=x=>x===true;
 const kinds=a=>[...new Set((Array.isArray(a)?a:[]).filter(ev))].slice(0,8);
 out.places=landmarks.map((_,i)=>{
  const src=raw.places?.[i]||{},p=blankPlace();
  p.found=flag(src.found);p.marked=p.found||flag(src.marked);
  p.display=p.found&&flag(src.display);p.restored=p.found&&flag(src.restored);
  p.trace=ev(src.trace)?src.trace:i===out.site&&ev(raw.aftermath)?raw.aftermath:'';
  p.settled=kinds(src.settled);
  if(src.duty!==undefined){
   p.duty=kinds(src.duty);
   if(!Array.isArray(src.duty)||p.duty.length!==src.duty.length||p.duty.length&&p.settled.length!==8)
    throw Error('无法识别当地的预警轮次。')
  }
  if(p.settled.includes('storm')&&flag(src.guide))p.guide=true;
  if(p.settled.includes('flood')&&flag(src.floatLamp))p.floatLamp=true;
  const waiting=kinds([src.salvage,...kinds(src.backlog)]).filter(k=>p.settled.includes(k));
  p.salvage=waiting.shift()||'';p.backlog=waiting;
  return p
 });
 if(raw.event?.renewed!==undefined){
  if(raw.event.renewed!==true||!out.event||here(out).duty[0]!==out.event.kind)throw Error('预警与驻地轮次不符。');
  out.event.renewed=true
 }
 out.aftermath=out.places[out.site].trace;
 if(out.event?.kind==='flood'&&[1,2].includes(raw.event.haul))out.event.haul=raw.event.haul;
 out.demister=out.places[0].found&&flag(raw.demister);out.defog=out.demister&&flag(raw.defog);
 out.furnOwned=(out.furnOwned&7)|1;out.decorOwned=(out.decorOwned&15)|1;
 out.interior=out.interior<=3&&out.decorOwned&(1<<out.interior)?out.interior:0;
 out.furniture=out.furniture<=2&&out.furnOwned&(1<<out.furniture)?out.furniture:0;
 out.expanded=out.deck&&out.expanded;out.crop=out.deck?clamp(out.crop,0,4):0;
 out.express=flag(raw.express);out.skyHold=flag(raw.skyHold);
 out.snowTime=out.wet?0:clamp(out.snowTime,0,1800);
 if(out.snowTime)out.weatherWatch=out.snowTime<1800;
 out.wayReply=out.wayLamp?clamp(out.wayReply,0,3):0;
 out.wayLit=out.wayLamp&&out.wayLit;
 out.shadeBack=!!(out.shadeBack&&out.event&&out.places[out.site].settled.includes(out.event.kind)&&out.gear.includes('shutter')&&!out.blinds);
 out.sips=Number.isInteger(raw.sips)?clamp(raw.sips,0,4):0;
 out.shower=Number.isInteger(raw.shower)?clamp(raw.shower,0,1799):0;
 out.sunRun=flag(raw.sunRun);out.sunMin=Number.isInteger(raw.sunMin)?clamp(raw.sunMin,0,1439):out.hour*60;
 if(Array.isArray(raw.layout)&&raw.layout.length===6&&raw.layout.every((x,i,a)=>Number.isInteger(x)&&x>=0&&x<=9&&(!x||a.indexOf(x)===i)))out.layout=raw.layout.slice();
 else out.layout=[1,2,4,5,7,8];
 out.deskPose=restoreDesk(out.layout,raw.deskPose);
 out.diningLayout=restoreDining(raw.diningLayout);
 let showing=false;for(const p of out.places){if(p.display&&showing)p.display=false;showing=showing||p.display}
 out.framePlace=Number.isInteger(raw.framePlace)&&raw.framePlace>=0&&raw.framePlace<3?raw.framePlace:0;
 out.beacons&=7;verifyStops(out);coveRestore(out);
 return out
}

export function here(S){return S.places[S.site]}

// A missed lamp comes home with the drone. No per-frame progress, deadline
// or duplicate cargo award, and older recovered crates count as well.
export function hasFloatLamp(place){
 return place.settled.includes('flood')&&(place.floatLamp===true||
   (place.salvage!=='flood'&&!place.backlog.includes('flood')))
}

export function salvageGoods(k){
 return ({infection:{cloth:4,food:2,water:3},virus:{wire:4,steel:2,cash:14},radiation:{fuel:2,steel:4,wire:3},storm:{wire:3,cash:16},horde:{cloth:2,food:2},flood:{steel:4,food:4,fuel:2,cash:16},ice:{cloth:3,wire:2},ash:{wire:2,steel:3}})[k]||{}
}

export function incidentRepeat(S){return !S.vigil&&!!S.event&&!S.event.renewed&&here(S).settled.includes(S.event.kind)}
export function localSignal(s){
 const p=here(s);
 return p.settled.length<8||p.duty.length>0
}

export function worldAct(S,verb,arg,check,{spend,gain,frameSites}){
 const at=here(S),x=landmarks[S.site];
 switch(verb){
 case 'routeLength':S.express=!S.express;return ['已选择'+(S.express?'快速迁营':'沿途观景'),'latch'];
 case 'mark':
  check(!at.found&&!at.marked,'位置已存入航图');at.marked=true;
  return ['已标记 · '+x.name+'，在无人机里选择金色目标。','signal'];
 case 'keep':{
  const place=S.places[+arg];check(place?.found,'请先带回纪念物');
  const was=place.display;for(const p of S.places)p.display=false;place.display=!was;
  return [(was?'收好':'摆到窗前 · ')+landmarks[+arg].keepsake,'letter']
 }
 case 'shiftframe':{
  const display=S.places.findIndex(p=>p.display);check(display>=0,'先选一件纪念物放在窗前');
  const next=arg===''?(S.framePlace+1)%3:+arg;
  check(Number.isInteger(next)&&next>=0&&next<3,'请先选个摆放位置');
  S.framePlace=next;
  return [landmarks[display].keepsake+'移到了'+frameSites[next][0]+'。','latch']
 }
 case 'mistkit':
  check(S.places[0].found,'还需要旧邮局的密封材料');check(!S.demister,'除雾条已安装');
  S.demister=true;S.defog=true;return ['密封条卡进了窗框。水雾正从下面一点点化开。','power'];
 case 'misttoggle':
  check(S.demister,'请先安装除雾条');S.defog=!S.defog;return [S.defog?'除雾条开始加热。':'除雾已关，水汽会慢慢回来。','latch'];
 case 'restore':
  check(at.found&&!at.restored,'需要找回本站货箱。已修好的支线无需再次修复。');
  spend(x.price);at.restored=true;gain({rep:2,cash:20});
  return [x.work+'接通 · '+x.effect+' 收到 20 路票、2 声望。','broadcast'];
 case 'rainstep':
  check(!S.event,'险情中，窗景随预警变化。');S.wet=true;S.snowTime=0;
  if(arg==='play'){S.weatherWatch=false;S.skyHold=false;return ['雨势开始自然变化。','latch']}
  if(arg==='hold'){S.skyHold=!S.skyHold;if(!S.skyHold)S.weatherWatch=false;return [S.skyHold?'留在此刻的雨里。':'雨势恢复变化。','latch']}
  check(Number.isInteger(+arg)&&+arg>=0&&+arg<5,'未找到此天气');S.skyHold=true;S.shower=[62,498,916,1315,1650][+arg];
  return ['雨势已停在「'+rainNames[+arg]+'」。','latch'];
 case 'sunset':
  if(arg==='auto'){S.sunRun=!S.sunRun;if(S.sunRun)S.sunMin=S.hour*60;return [S.sunRun?'开始看一整天的天光。':'已恢复旅程时间。','latch']}
  return ['','latch'];
 }
}

export function snowStage(n){return n<260?0:n<674?1:n<1120?2:n<1470?3:4}
export function snowStation(S){return !S.detour&&S.site===0&&!S.event&&!S.travel}

export function snowAct(S,verb,arg,check,{spend}){
 if(verb==='snowstep'){
  check(!S.event,'先安顿眼前的预警，再继续观雪。');
  if(arg==='end'){S.wet=false;S.skyHold=S.weatherWatch=false;S.snowTime=0;return ['回到平常的雪天。','latch']}
  if(arg==='hold'){
   check(S.snowTime&&!S.wet,'先从初雪开始。');
   S.skyHold=!S.skyHold;
   return [S.skyHold?'雪势停在这一刻。':'雪势继续变化。','latch']
  }
  const start=arg==='start';
  check(start||/^[0-4]$/.test(String(arg)),'未找到雪势。');
  S.wet=false;S.skyHold=!start;S.weatherWatch=true;S.snowTime=start?1:snowStops[+arg];
  return [start?'山口开始落雪。':'停在「'+snowNames[+arg]+'」。','latch']
 }
 if(verb==='snowLamp'){
  check(!S.wayLamp,'信号灯已经装好了。');
  spend({steel:1,wire:1});S.wayLamp=true;S.wayLit=true;
  return ['黄铜信号灯装好了。短、长、短，回一盏灯给松岭夜班。','craft']
 }
 check(S.wayLamp,'先用 1 金属和 1 元件做一盏信号灯。');
 if(verb==='snowSwitch'){
  S.wayLit=!S.wayLit;
  return [S.wayLit?'信号灯亮了。':'已熄灭信号灯。','latch']
 }
 check(snowStation(S),'到松岭隘口安静驻车时可以回灯。');
 check(!S.blinds,'先升起百叶，让他们看见车灯。');
 if(arg==='again'){
  check(S.wayReply===3,'请先完成一次回灯。');
  return ['夜班车沿原路驶来。重温不消耗物资。','latch']
 }
 check(S.wayReply<3,'末班缆车已经到站。');
 check(arg==='short'||arg==='long','选短灯或长灯。');
 const need=S.wayReply===1?'long':'short';
 check(need===arg,'对面还在等一个'+(need==='short'?'短':'长')+'灯。已收到的信号会保留。');
 S.wayLit=true;S.wayReply++;
 return [[null,'第一盏灯应了。再送一个长灯。','第二盏亮了。最后一个短灯。','松岭夜班收到回灯。缆车从右侧驶来。'][S.wayReply],S.wayReply===3?'signal':'latch']
}

export function rainIndex(value){return value<270?0:value<680?1:value<1130?2:value<1480?3:4}
// The window seat catches daylight. A winter duvet stays comfortable earlier
// in the evening. Use the actual sky clock, never a temporary preview's light.
export function warmSpot(s,dusk){
 if(!s.catRoam||!s.catHome||s.catSpot>=2)return s.catSpot;
 const quilt=s.gear.includes('quilt');
 const shade=s.blinds||s.drape>=70&&s.wet;
 return shade||dayLook(s,()=>dusk(s.hour))>=(quilt?.32:.55)?1:0
}
export function isDayView(S){return S.sunRun&&!S.travel}
export function dayLook(S,dusk){
 if(!isDayView(S))return dusk();
 const u=S.sunMin/60;
 return 1-smoothstep(u,4,8)+smoothstep(u,17,21)
}
