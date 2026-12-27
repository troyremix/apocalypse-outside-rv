// Pure ES Module: modular RV exterior/interior modifications, lighting mood & dimmer, and fabric decoupling.
// Zero implicit globals; legacy saves without `rig` smoothly upgrade via rigRestore().
export * as bay from './snow-bay.mjs';
export * as provisions from './pantry-layout.mjs';
export * as craftBay from './craft-bay.mjs';
export {localSupplies} from './goal-supplies.mjs';
export const rigCatalog=[
 {
  id:'searchlight',bit:1,group:'exterior',name:'车顶电动探照灯',
  tip:'装在大窗外檐上方。按 F2 或在改装台开关，可在雪夜扫射或定焦照亮窗外废墟。',
  cash:46,parts:{steel:2,wire:2},armor:1,cozy:0
 },
 {
  id:'visor',bit:2,group:'exterior',name:'防爆遮雨檐与外窗装甲网',
  tip:'大窗外框加装重装遮雨眉檐与护网支架，抵御横风暴雨并强化车体防护。',
  cash:52,parts:{steel:4,wire:1},armor:2,cozy:0
 },
 {
  id:'rack',bit:4,group:'exterior',name:'顶置远征行李架',
  tip:'车顶前檐伸出防滚架、备用油桶与长波天线轮廓，强化越野末日气场。',
  cash:42,parts:{steel:3,cloth:1},armor:1,cozy:0
 },
 {
  id:'bullbar',bit:8,group:'exterior',name:'前舱防撞杠与琥珀雾灯',
  tip:'驾驶室风挡前可见重型防撞护杠与双雾灯，穿越风雪与险情更从容。',
  cash:58,parts:{steel:4,wire:2},armor:2,cozy:0
 },
 {
  id:'fairy',bit:16,group:'interior',name:'全景窗暖光串灯',
  tip:'沿客厅全景窗与卧室靠窗上檐垂挂暖黄爱迪生小灯珠，随车厢氛围联动。',
  cash:28,parts:{wire:2,cloth:1},armor:0,cozy:2
 },
 {
  id:'ivy',bit:32,group:'interior',name:'悬吊常春藤与黄铜风铃',
  tip:'全景窗角垂落绿植藤蔓与轻晃的黄铜风铃，为末日避风港增添生机。',
  cash:24,parts:{green:2,cloth:1},armor:0,cozy:2
 },
 {
  id:'dashglow',bit:64,group:'interior',name:'驾驶舱与窗沿氛围灯带',
  tip:'在仪表台下方与大窗台沿嵌入柔和暗藏灯带，随灯光色温实时变色。',
  cash:30,parts:{wire:2,steel:1},armor:0,cozy:1
 },
 {
  id:'skyloft',bit:128,group:'space',name:'车顶 360° 落地玻璃星空舱',
  tip:'在车顶加建四面全落地玻璃 + 玻璃穹顶的二层观景阁楼，含暖火小壁炉、观星软榻与黄铜望远镜。按 5 登舱。',
  cash:88,parts:{steel:5,wire:3,cloth:2},armor:1,cozy:4
 },
 {
  id:'rearveranda',bit:256,group:'space',name:'车尾悬挑落地玻璃书房阳台',
  tip:'从卧室后舱走道向外悬挑 270° 全落地玻璃 + 玻璃天顶书房，配手冲咖啡台、黑胶唱机与临崖阅读扶手椅。按 6 直达。',
  cash:78,parts:{steel:4,wire:2,cloth:2},armor:1,cozy:4
 },
 {
  id:'bedskylight',bit:512,group:'space',name:'卧室全景玻璃天窗穹顶',
  tip:'在卧室床铺正上方加装内嵌暖光槽的全景夹胶玻璃天窗与电动星空遮光帘，躺下抬头即可仰望风雪与极光。',
  cash:54,parts:{steel:3,wire:2,cloth:1},armor:0,cozy:3
 },
 {
  id:'winterroom',bit:1024,group:'space',name:'二层冬储舱',
  tip:'在驾驶室上方加建 9.6 ㎡。沿窗备餐，看架上还够炖几锅汤。可独立安装，与星空舱同时装车后走廊自动连通。',
  cash:48,parts:{steel:3,wire:1,cloth:2},armor:0,cozy:2
 },
 {
  id:'winterseat',bit:2048,requires:'winterroom',group:'space',name:'冬储舱 · 窗边餐座',
  tip:'在二层落地窗前加一张胡桃木餐桌、皮革卡座和黄铜餐灯。坐下按 J 做饭或享用，能把楼下的餐点一起带来。',
  cash:32,parts:{steel:1,wire:1,cloth:2},armor:0,cozy:2
 },
 {
  id:'snowbay',bit:4096,requires:'skyloft',group:'space',name:'二层听雪舱 · 胡桃木摇椅',
  tip:'从星空舱侧面再伸出 7.8 ㎡。留作空舱，或按 Z 把随舱的摇椅摆在窗前。整舱免费拆装，保留布置。',
  cash:54,parts:{steel:3,wire:2,cloth:2},armor:0,cozy:2
 },
 {
  id:'craftbay',bit:8192,requires:'skyloft',group:'space',name:'二层工坊侧舱',
  tip:'驻车时展开 9.6 ㎡ 的窗边工坊。工作台接入建造，材料柜共用全车库存，按 Z 调换两边的位置。',
  cash:68,parts:{steel:4,wire:2,cloth:2},armor:0,cozy:1
 }
];

export const rigMoods=[
 ['暖琥珀','经典旅居暖光'],
 ['炉火橙红','深冬壁炉微醺'],
 ['极夜战术蓝','低干扰守夜观景'],
 ['营地暖绿','复古野营灯色温']
];

export const rigDims=['明亮','柔和','守夜微光'];
// Only preferences are saved. The temporary lighting and shading at the
// bedside never replace the real rig, shutter protection or travel clock.
export function bedPreferences(raw){
 if(raw===undefined)return {lights:true,mood:0,dim:2,blinds:false,shade:false};
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||Object.keys(raw).length!==5||
    !['lights','blinds','shade'].every(k=>typeof raw[k]==='boolean')||
    !Number.isInteger(raw.mood)||!rigMoods[raw.mood]||!Number.isInteger(raw.dim)||!rigDims[raw.dim])
  throw Error('无法识别床边灯光和遮光设置。');
 const {lights,mood,dim,blinds,shade}=raw;
 return {lights,mood,dim,blinds,shade}
}
export const rigFabrics=['跟随木饰面','栗棕格纹','雾蓝亚麻','冷杉绿绒'];
// Drop the handle into the fork only after the scoop clears the bucket.
// Mutate the reusable scene transform, also sampled by the clearance test.
export function ladlePose(cup,phase,ease){
 const take=ease(.126,.651,phase)-ease(2.22,2.878,phase);
 const dip=ease(.48,.87,phase)-ease(.94,1.43,phase);
 const tip=ease(1.44,1.98,phase)-ease(2.04,2.39,phase);
 const up=ease(0,.25,phase)-ease(2.78,3.18,phase);
 cup.position.set(.42-.316*take,.733+.131*up-.329*dip-.114*take+.034*tip,.592-.632*take);
 cup.rotation.set(.49*dip+.04*take,-.54*take,1.48*tip-.41*dip,'YXZ');
 return tip
}
// Local left edge of the central aisle. The moving circle has a 22.2 cm
// radius, including the overhang of the pail shelf and the stone footstep.
export function terraceEdge(theme,z){
 if(theme===0)return -.539; // outward reach of the carriage grip
 if(theme===1)return -.548; // slate slab ends 77 cm left of centre
 if(theme!==2)return -.633;
 const dz=Math.max(0,.975-z,z-2.325);
 return Math.max(-.59+.222,Math.abs(z-2.092)<.375?-.5675+.222:-Infinity,
  dz<.222?-.39+Math.sqrt(.222**2-dz**2):-Infinity)
}
export const terraceThemes=[
 ['水培玻璃温室','原装水培菜架 + 鲜蔬采收 + 暖座茶几'],
 ['雪夜壁炉茶室','落地铸铁暖火壁炉 + 柴火架 + 围炉低茶台'],
 ['观雪暖雾汤屋','下沉雪松木热雾汤池 + 暖石边台，可泡汤观雪']
];
export const RIG_ALL_MASK=(1<<rigCatalog.length)-1;

export function rigRestore(raw){
 const r=raw&&typeof raw==='object'?raw:{};
 for(const field of ['owned','equipped']){
  if(Object.hasOwn(r,field)&&(!Number.isSafeInteger(r[field])||r[field]<0||r[field]>RIG_ALL_MASK))
   throw Error('无法识别这份存档的改装数据，请使用更新的版本。')
 }
 const owned=r.owned??0;
 if(((owned&8192)&&!(owned&128))||((r.equipped&8192)&&!(owned&8192)))
  throw Error('工坊侧舱与星空舱的改装记录不符。');
 if(((owned&4096)&&!(owned&128))||((r.equipped&4096)&&!(owned&4096)))
  throw Error('听雪舱与星空舱的改装记录不符。');
 const equipped=Number.isSafeInteger(r.equipped)&&r.equipped>=0?(r.equipped&owned):0;
 const beam=Number.isSafeInteger(r.beam)&&r.beam>=0&&r.beam<=2?(owned&1?r.beam:0):0;
 const mood=Number.isSafeInteger(r.mood)&&r.mood>=0&&r.mood<rigMoods.length?r.mood:0;
 const dim=Number.isSafeInteger(r.dim)&&r.dim>=0&&r.dim<rigDims.length?r.dim:0;
 const fabric=Number.isSafeInteger(r.fabric)&&r.fabric>=-1&&r.fabric<=2?r.fabric:-1;
 const terraceTheme=Number.isSafeInteger(r.terraceTheme)&&r.terraceTheme>=0&&r.terraceTheme<terraceThemes.length?r.terraceTheme:0;
 return {owned,equipped,beam,mood,dim,fabric,terraceTheme}
}

export function rigById(id){
 return rigCatalog.find(m=>m.id===id)||null
}

export function rigHas(rig,id){
 const m=rigById(id);
 return !!(m&&((rig?.equipped||0)&m.bit)&&(!m.requires||rigHas(rig,m.requires)))
}

export function rigOwned(rig,id){
 const m=rigById(id);
 return !!(m&&((rig?.owned||0)&m.bit))
}

// The winter pantry fits the existing light roof rack. The cantilevered
// library and full-height loft share one load path through the coach. Using
// ownership, not installation, includes older and currently folded builds.
export const chassis={cash:108,parts:{steel:9,wire:5,cloth:4}};
export const carriesFrame=rig=>rigOwned(rig,'skyloft')||rigOwned(rig,'rearveranda');
export function mountQuote(rig,m){
 const first=(m.id==='skyloft'||m.id==='rearveranda')&&!carriesFrame(rig);
 if(!first)return m;
 const parts={...m.parts};
 for(const [k,n] of Object.entries(chassis.parts))parts[k]=(parts[k]||0)+n;
 return {...m,parts,cash:m.cash+chassis.cash,frame:true}
}
export function upperFloor(rig){
 const rooms=['winterroom','skyloft','snowbay','craftbay'];
 const size=[96,107,78,96];
 const active=rooms.filter(id=>rigHas(rig,id));
 const area=active.reduce((n,id)=>n+size[rooms.indexOf(id)],0);
 return {active,area:area/10,frame:carriesFrame(rig)}
}
// Quotes only. Actual acquisition stays in rigAct; a stored child keeps
// its own switch when its parent is reinstalled.
export function rigPlan(s,discount){
 const item=rigById(s.rigGoal);
 if(!item)return null;
 const steps=item.requires?[rigById(item.requires),item]:[item];
 const parts={},missing={};let cash=0,next=null;
 for(const part of steps){
  const m=mountQuote(s.rig,part);
  if(!(s.rig.equipped&m.bit))next??=m;
  if(rigOwned(s.rig,m.id))continue;
  cash+=discount(m.cash);
  for(const [k,n] of Object.entries(m.parts))parts[k]=(parts[k]||0)+n
 }
 for(const [k,n] of Object.entries(parts))if(n>s.bag[k])missing[k]=n-s.bag[k];
 return {item,next,parts,missing,cash}
}

export function rigStats(rig){
 let armor=0,cozy=0;
 for(const m of rigCatalog){
  if(rigHas(rig,m.id)){armor+=m.armor;cozy+=m.cozy}
 }
 return {armor,cozy}
}

// Price the missing units of each supply at the current shop's pack rate.
// Round up once per product so splitting an order never beats the shop.
export const stockTargets=[4,7,10];
export function winterMenu(pantry){
 const items={},devices=new Set(),names=[];let energy=0;
 for(const k of ['stew','pie']){
  const [name,cost,,,device]=pantry[k];
  names.push(name);if(device)devices.add(device);
  for(const [key,n] of Object.entries(cost)){
   if(key==='energy')energy+=n;
   else items[key]=(items[key]||0)+n
  }
 }
 return {items,devices:[...devices],energy,names}
}
export function stockQuote(bag,target,greens,{offers,recipe,discount,menu}){
 const pair=target==='menu';
 if((pair?(!menu||greens):!stockTargets.includes(target))||typeof greens!=='boolean')throw Error('请选择补货数量。');
 const goods={};let cash=0;
 for(const k of ['food','water','green']){
  const [size,price]=offers[k];
  const n=pair?Math.max(0,(menu.items[k]||0)-bag[k]):k==='green'?(greens?size:0):Math.max(0,target*recipe[k]-bag[k]);
  if(n){goods[k]=n;cash+=Math.ceil(n*discount(price)/size)}
 }
 return {goods,cash}
}
// The display capacity of a shelf is separate from the maximum quantity
// of each resource that can be read from a portable trip.
export function stockLimit(bag,goods){
 for(const [k,n] of Object.entries(goods)){
  const room=1e8-bag[k];
  if(n<=room)continue;
  const name={food:'食材',water:'净水',green:'鲜蔬'}[k];
  return name+(room?'还可存 '+room+' 份':'已满')+'，本单有 '+n+' 份。'+(k==='green'?'可以取消整箱加购。':'请先腾出位置。')
 }
 return ''
}
export function stockOrder(S,order,rates){
 if(!rigHas(S.rig,'winterroom'))throw Error('请先安装冬储舱。');
 const {goods,cash}=stockQuote(S.bag,order.target,order.greens,rates);
 if(!cash)throw Error('现有库存已经足够。');
 if(order.cash!==cash||order.goods&&['food','water','green'].some(k=>order.goods[k]!==goods[k]))throw Error('库存有变化，请重新确认。');
 const limit=stockLimit(S.bag,goods);
 if(limit)throw Error(limit);
 if(cash>S.bag.cash)throw Error('路票不足。');
 S.bag.cash-=cash;
 for(const [k,n] of Object.entries(goods))S.bag[k]+=n;
 return {goods,cash}
}

export function rigAct(S,arg,check,{discount,spend}){
 if(!S.rig)S.rig=rigRestore();
 const [cmd,val]=String(arg||'').split(':');
 if(cmd==='buy'||cmd==='craft'){
  const m=rigById(val);
  check(m,'未找到这个改装件。');
  if(m.requires)check(rigHas(S.rig,m.requires),m.requires==='skyloft'?'请先装上星空舱。':'请先装上冬储舱。');
  check(!(S.rig.owned&m.bit),'已经拥有这项改装。');
  const bill=mountQuote(S.rig,m);
  if(cmd==='buy')spend({cash:discount(bill.cash)});
  else spend(bill.parts);
  S.rig.owned|=m.bit;
  S.rig.equipped|=m.bit;
  if(m.id==='searchlight'&&!S.rig.beam)S.rig.beam=1;
  return [(bill.frame?'共用承重架已锁紧。':'')+m.name+'已安装完成。',bill.frame?'chassisLock':'build']
 }
 if(cmd==='toggle'){
  const m=rigById(val);
  check(m,'未找到这个改装件。');
  check(S.rig.owned&m.bit,'请先安装这项改装。');
  if(m.requires)check(rigHas(S.rig,m.requires),'请先装回'+(m.requires==='skyloft'?'星空舱':'冬储舱')+'。');
  S.rig.equipped^=m.bit;
  const on=!!(S.rig.equipped&m.bit);
  if(m.id==='searchlight'&&!on)S.rig.beam=0;
  return [on?m.name+'已装上车身。':m.name+'已临时卸下收纳。','latch']
 }
 if(cmd==='beam'){
  check((S.rig.owned&1)&&(S.rig.equipped&1),'请先安装并启用车顶电动探照灯。');
  const next=val!==undefined&&val!==''?+val:(S.rig.beam+1)%3;
  check(Number.isInteger(next)&&next>=0&&next<=2,'探照灯挡位无效。');
  S.rig.beam=next;
  return ['车顶探照灯已切至：'+['关闭','慢速扫射废墟','定焦照亮前方'][next]+'。','switch']
 }
 if(cmd==='mood'){
  const idx=+val;
  check(Number.isInteger(idx)&&idx>=0&&idx<rigMoods.length,'灯光氛围无效。');
  S.rig.mood=idx;
  return ['车厢灯色已切换为「'+rigMoods[idx][0]+'」。','switch']
 }
 if(cmd==='dim'){
  const idx=+val;
  check(Number.isInteger(idx)&&idx>=0&&idx<rigDims.length,'亮度挡位无效。');
  S.rig.dim=idx;
  return ['车厢亮度已调为「'+rigDims[idx]+'」。','switch']
 }
 if(cmd==='fabric'){
  const idx=+val;
  check(Number.isInteger(idx)&&idx>=-1&&idx<=2,'布艺搭配无效。');
  S.rig.fabric=idx;
  return ['车厢织物搭配已设为「'+rigFabrics[idx+1]+'」。','plant']
 }
 if(cmd==='terrace'){
  const idx=+val;
  check(S.deck,'请先在「起居」中安装观景温室侧舱。');
  check(Number.isInteger(idx)&&idx>=0&&idx<terraceThemes.length,'侧舱空间主题无效。');
  S.rig.terraceTheme=idx;
  return ['侧舱落地玻璃房已改造为「'+terraceThemes[idx][0]+'」。','craft']
 }
 throw Error('未知改装操作')
}
