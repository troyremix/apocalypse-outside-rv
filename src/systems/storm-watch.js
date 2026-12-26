// In-cabin bus. Only a paid action reaches tickVigil. Looking out, real
// time, audio, weather clocks and browser lifecycle cannot modify this state.
const watchRun=settlementsMod.watch;
function watchRating(){
 const kind=watchRun.forecast(S.vigil).kind;
 return watchRun.protection(S,armor(),has(distress[kind][2]))
}
function watchBlocked(){
 if(S.event)return '险情中，先留在车内。按 X 应对。';
 if(S.vigil?.fault)return '外接母线已断开。按 X 抢修后再出发。';
 return ''
}
function watchPay(way){
 if(way!=='device'&&!watchRating().safe)return {};
 const first=!here().settled.includes(S.event.kind);
 return {cash:way==='aid'?26:way==='device'?12:6,...(first?{rep:way==='wait'?1:2}:{})}
}
function settleVigil(way,automatic=false){
 const at=here(),event=S.event,k=event.kind,story=distress[k];
 const failed=way!=='device'&&!watchRating().safe,first=!at.settled.includes(k);
 const receipt=watchPay(way);
 if(way==='device'&&!has(story[2]))throw Error('需要'+story[7]);
 if(way==='aid'&&failed)throw Error('先确保车外设备安全，再留下补给。');
 spend(incidentCost(way));gain(receipt);
 if(!failed){
  if(first){
   at.settled.push(k);
   if(!at.salvage)at.salvage=k;else at.backlog.push(k)
  }
  if(k==='storm'&&way==='device'){at.guide=true;S.blinds=true}
  if(k==='flood'&&(way==='device'||event.haul===2))at.floatLamp=true;
  S.rescues++
 }
 S.aftermath=at.trace=k;
 watchRun.next(S,failed);
 const note=(automatic?'六小时已过，':'')+story[0]+'结束。'+(failed?
  '外接母线跳闸，车辆和屋里的东西都在。按 X 抢修。':
  '外接设备平安。'+(first?'多了一处灾后回收点。':'')+joinGoods(receipt));
 logLine(note);
 // A missed deadline uses the hours already spent. Never recurse through
 // passTime, double charge the action or take another swing at production.
 if(!automatic)passTime(2,4,false);
 return {line:note,tone:failed?'relayOut':'safe'}
}
function tickVigil(before){
 if(S.event){
  if(watchRun.windowLeft(S)<=0)settleVigil('wait',true);
  return
 }
 const v=S.vigil,left=watchRun.remaining(S),k=watchRun.forecast(v).kind;
 if(before<v.due-watchRun.warningHours&&left<=watchRun.warningHours)
  logLine('提前预警 · '+distress[k][0]+'，预计 '+String(v.due%24).padStart(2,'0')+':00'+' 到来。按 X 查看。');
 if(left>0)return;
 S.event={kind:k,arrival:drinkMod.clock(S)};
 S.seen[k]=Math.min(1e8,(S.seen[k]||0)+1);
 logLine(distress[k][0]+'已经抵达。行动六小时后自动按当前防护结算，停留不计时。')
}
function watchService(verb,arg,check){
 const v=S.vigil;
 check(v,'仅在硬核旅程中使用。');
 let line,tone;
 if(verb==='tieDown'){
  check(!arg&&watchRun.warned(S)&&!v.ready,'仅在预警期间加固本次外接设备。');
  spend(watchRun.tieDown);v.ready=true;tone='relayIn';
  line='固定好外接设备，已经能抵御本次险情。'
 }else{
  check(v.fault&&!S.event,'当前无需抢修，或仍在险情中。');
  check(arg==='patch'||arg==='hand','请选择抢修方法。');
  const patch=arg==='patch';
  if(patch)spend(watchRun.patch);
  // Trips remain offline until the job is finished, even for the last hour.
  passTime(patch?2:6,0,false);
  v.fault='';tone='relayIn';
  line=(patch?'换好接头，用时 2 小时。':'手动整修旧接头，用时 6 小时。')+'外接供电恢复，可以出发。'
 }
 logLine(line);return {line,tone}
}
