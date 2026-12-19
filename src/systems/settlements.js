// Thin adapter binding pure ESM module (src/systems/settlements.mjs) into awake() scope.
const {landmarks,blankPlace,hasFloatLamp,salvageGoods,snowNames,snowStops,snowText,rainNames,rainIndex}=settlementsMod;
const freshValley=()=>settlementsMod.freshValley({roadDefaults,coveBase,resumeCards});
const restoreValley=(out,raw,ev)=>settlementsMod.restoreValley(out,raw,ev,{verifyStops,coveRestore});
const here=()=>settlementsMod.here(S);
const incidentRepeat=()=>settlementsMod.incidentRepeat(S);
const worldAct=(verb,arg,check)=>settlementsMod.worldAct(S,verb,arg,check,{spend,gain,frameSites:typeof frameSites==='undefined'?null:frameSites});
const snowStage=(n=S.snowTime)=>settlementsMod.snowStage(n);
const snowStation=()=>settlementsMod.snowStation(S);
const snowAct=(verb,arg,check)=>settlementsMod.snowAct(S,verb,arg,check,{spend});
const isDayView=()=>settlementsMod.isDayView(S);
const dayLook=()=>citySky?dusk(citySky.hour):settlementsMod.dayLook(S,dusk);
