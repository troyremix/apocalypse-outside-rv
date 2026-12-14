// Thin adapter binding pure ESM module (src/systems/side-stories.mjs) into awake() scope.
const {coveRoutes,coveBase,coveRestore,coveCount}=sideStoriesMod;
const coveHere=()=>sideStoriesMod.coveHere(S);
const coveCan=c=>sideStoriesMod.coveCan(S,c,{flight,tour,here});
const coveDone=c=>sideStoriesMod.coveDone(S,c);
const coveAct=(a,arg,check)=>sideStoriesMod.coveAct(S,a,arg,check,{flight,tour,here,spend,gain});
function coveWork(action,arg=''){
 const check=(ok,text)=>{if(!ok)throw Error(text)};
 const [message,sound]=coveAct(action,arg,check);
 logLine(message);updateRoad();
 if(action==='build'&&fieldTrial&&!storedTrip)fieldTrial.built('build',S.site===1?'dock':'unit');
 return {message,sound}
}
