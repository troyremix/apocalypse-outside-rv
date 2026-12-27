// Thin adapter binding pure ESM module (src/systems/side-stories.mjs) into awake() scope.
const {coveRoutes,coveBase,coveRestore,coveCount}=sideStoriesMod;
const coveHere=()=>sideStoriesMod.coveHere(S);
const coveCan=c=>sideStoriesMod.coveCan(S,c,{flight,tour,here});
const coveDone=c=>sideStoriesMod.coveDone(S,c);
const coveAct=(a,arg,check)=>sideStoriesMod.coveAct(S,a,arg,check,{flight,tour,here,spend,gain,stores});
function coveWork(action,arg=''){
 const check=(ok,text)=>{if(!ok)throw Error(text)};
 const before=!storedTrip&&!fieldTrial?{bag:{...S.bag},cove:{...S.cove},log:S.log.slice(),agenda:S.agenda}:null;
 const [message,sound]=coveAct(action,arg,check);
 logLine(message);syncRoadAgenda();
 if(before&&!saveRoad()){
  // Both drivers keep references to the cove while the dial remains open.
  Object.assign(S.cove,before.cove);Object.assign(S.bag,before.bag);
  S.agenda=before.agenda;S.log=before.log;
  throw Error(roadConflict?'其他页面已更改存档。本次操作已撤回，请先导出备份。':'未能保存，物资和进度已恢复。清出空间后可重试。')
 }
 refreshRoad(false);
 if(action==='build'&&fieldTrial&&!storedTrip)fieldTrial.built('build',S.site===1?'dock':'unit');
 return {message,sound}
}
