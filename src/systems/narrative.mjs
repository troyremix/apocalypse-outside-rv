// Pure ES Module: three-act cross-station neighbor relay story & Whitebird Bay finale state.
// Zero implicit globals; save-compatible with legacy saves via bitmask `errands` (0..7) and `whitebird` boolean.
export const relayStories=[
 {
  id:0,
  title:'旧床单与孩子的灯',
  route:'松岭 → 北港',
  site:1,
  needSiteName:'北港码头',
  cost:{cloth:1},
  reward:{cash:24,rep:2},
  hook:'松岭对楼亮灯后，白姨裁好了一包干布和姜茶，托你下次开去北港时捎给灯船上的阿川和六个孩子。',
  action:'送去北港灯船 · 1 织物',
  reply:'“够给六个孩子各缝一条干睡袋了。” 阿川把小满画的「有轮子的家」装进了旧木框，挂在了你车厢沙发旁的墙上。',
  unlockNote:'挂画「有轮子的家」已装进车厢。'
 },
 {
  id:1,
  title:'海港报时与山腰值班簿',
  route:'北港 → 枞林',
  site:2,
  needSiteName:'枞林水电站',
  cost:{wire:1},
  reward:{cash:28,rep:2},
  hook:'北港引航灯恢复后，阿川抄下了海事台的报时频段，托你带一份备用接头给枞林机房的林工。',
  action:'送去枞林机房 · 1 元件',
  reply:'林工把报时频率工整抄在值班簿第一页。旧收音机里第一次传出山外的海浪与汽笛，他说原来山的另一边真的还有人在守夜。',
  unlockNote:'枞林机房与北港海事台恢复了报时联络。'
 },
 {
  id:2,
  title:'白鸟湾的旧路标',
  route:'三站合频 → 白鸟湾',
  site:-1,
  needSiteName:'任意主驻地',
  cost:{},
  reward:{cash:32,rep:3},
  hook:'三处驻地的灯火重新连起来后，林工从旧水文志里翻出一页被雪浸黄的路图——上面标着“白鸟湾，靠窗”车票真正的终点。',
  action:'静听三站合频并记下坐标',
  reply:'“松岭旧车票上的白鸟湾，就在山腹隧道另一侧的海湾。” 三座中继站全部在线后，你随时可以开着 07 号房车穿过风雪，去看看那片放晴的海。',
  unlockNote:'终局路标已记入航图。'
 }
];

export function relayDone(S,index){
 return !!((S.errands||0)&(1<<index))
}

export function relayCompleteCount(S){
 const m=S.errands||0;
 return (m&1)+(m>>1&1)+(m>>2&1)
}

export function relayStatus(S,index){
 const story=relayStories[index];
 if(!story)return {done:false,ready:false,reason:'未找到此剧情'};
 if(relayDone(S,index))return {done:true,ready:false,reason:'已完成'};
 if(S.event)return {done:false,ready:false,reason:'先安顿当前险情'};
 if(S.detour)return {done:false,ready:false,reason:'先返回主驻地'};
 if(index===0){
  if(!S.places[0]?.restored)return {done:false,ready:false,reason:'先在松岭接通邻楼备用电源'};
  if(S.site!==1)return {done:false,ready:false,reason:'开往北港码头后可交付'};
  return {done:false,ready:true,reason:''}
 }
 if(index===1){
  if(!S.places[1]?.restored)return {done:false,ready:false,reason:'先在北港点亮港湾引航灯'};
  if(S.site!==2)return {done:false,ready:false,reason:'开往枞林水电站后可交付'};
  return {done:false,ready:true,reason:''}
 }
 if(!S.places.every(p=>p.restored))return {done:false,ready:false,reason:'先让松岭、北港、枞林三处地标全部亮灯'};
 if(((S.errands||0)&3)!==3)return {done:false,ready:false,reason:'先完成前两段跨站捎信'};
 return {done:false,ready:true,reason:''}
}

export function whitebirdUnlocked(S){
 return S.linked===7
}

export function relayAct(S,verb,arg,check,{spend,gain,passTime,joinGoods}){
 if(verb==='errand'){
  const i=+arg;
  check(Number.isInteger(i)&&i>=0&&i<relayStories.length,'未找到这段捎信任务。');
  const story=relayStories[i],st=relayStatus(S,i);
  check(!st.done,'这段捎信已经完成了。');
  check(st.ready,st.reason);
  if(Object.keys(story.cost).length)spend(story.cost);
  S.errands=(S.errands||0)|(1<<i);
  gain(story.reward);
  passTime(1,2,false);
  return [story.title+' · '+story.reply+' 收到 '+joinGoods(story.reward)+'。','broadcast','']
 }
 if(verb==='whitebird'){
  check(whitebirdUnlocked(S),'先接通松岭、北港、枞林三座中继站。');
  const first=!S.whitebird;
  S.whitebird=true;
  return [first?'07 号房车穿过山腹隧道，第一次停在了放晴的白鸟湾海边。':'再次开往白鸟湾，海面依旧温柔。','broadcast','']
 }
 throw Error('未知叙事操作')
}
