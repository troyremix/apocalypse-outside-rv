// Thin adapter binding pure ESM rv-mods.mjs into awake() scope with live preview support.
const {rigCatalog,rigMoods,rigDims,rigFabrics,terraceThemes,RIG_ALL_MASK,rigRestore,rigById,rigHas,rigOwned,rigStats,rigAct}=rvModsMod;
const winterRates=()=>({offers,recipe:pantry.stew[1],discount,menu:rvModsMod.winterMenu(pantry)});
let rigPreview=null,previewOwner=null;
function activeRig(){
 if(previewOwner!==S)rigPreview=null;
 return rigPreview||S.rig
}
// Scoped to one person lying in one trip. A different trip or viewpoint
// drops the overlay; no snapshot of the rest of the vehicle is restored.
let bedLook=null;
function bedView(){
 if(!bedLook)return null;
 if(bedLook.owner!==S||player!=='bed'||S.travel||rigPreview){bedLook=null;return null}
 return bedLook.preset
}
// Price each part and the optional table once. Both UI and orders rebuild
// this quote from live stock, never from a cached button or a preview.
function buildList(){
 const plan=rvModsMod.rigPlan(S,discount);
 if(!plan)return null;
 const {item,next,parts}=plan,stored=next&&rigOwned(S.rig,next.id);
 const bench=item.id==='craftbay'&&!has('bench')&&(!stored||!rigOwned(S.rig,item.id))?blueprints.bench:null;
 const kit={...parts},short={};
 if(bench)for(const [k,n] of Object.entries(bench.parts))kit[k]=(kit[k]||0)+n;
 for(const [k,n] of Object.entries(kit))if(n>S.bag[k])short[k]=n-S.bag[k];
 const quote=rvModsMod.localSupplies(short,S.bag,excursions.map((_,i)=>loot(i)),offers,discount,powerMax());
 return {...plan,stored,bench,kit,missing:short,quote}
}
function prepareModules(action,id,check){
 check(id&&id===S.rigGoal&&!rigPreview,'目标已改变，请重新查看备料清单。');
 const plan=buildList(),q=plan?.quote;
 check(q&&q.orders.length,'材料已配齐。');
 if(action==='kitOrder'){
  spend({cash:q.cash});
  const goods=Object.fromEntries(q.orders.map(o=>[o.key,o.count]));
  gain(goods);
  const line='整包补齐 · '+joinGoods(goods)+' · 路票 −'+q.cash;
  logLine(line);return {line,tone:'buy'}
 }
 check(!S.event,'请先安顿险情。');
 // Batch at most three ordinary actions. Each step advances exactly the same
 // clock, meal bonuses, events and production as pressing the single button.
 const limit=Math.min(3,q.runs+q.cranks),start=S.haul;
 check(limit>0,'请直接补齐余下材料。');
 let steps=0;
 const onAir=watchRun.warned(S);
 while(steps<limit&&!S.event&&(onAir||!watchRun.warned(S))){
  const quote=buildList().quote,source=quote.picks.findIndex(n=>n>0);
  if(source<0)break;
  if(S.bag.energy<8)transact('power');
  else transact('gather',source);
  // Capture the day's starting haul at the midnight boundary, not after
  // the final leg. Saving still happens once, outside the batch.
  syncRoadAgenda();
  steps++
 }
 const trips=S.haul-start;
 const summary='用去 '+2*steps+' 小时 · 回收 '+trips+' 趟'+(steps===trips?'':' · 发电 '+(steps-trips)+' 次');
 return {line:summary+(S.event?'。遇到险情，后续行动已停止。':!onAir&&watchRun.warned(S)?'。收到预警，已暂停。':'。'),tone:'buy'}
}
function rigAction(arg,check){
 return rigAct(S,arg,check,{discount,spend})
}
