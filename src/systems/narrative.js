// Thin adapter binding pure ESM module (src/systems/narrative.mjs) into awake() scope.
const {relayStories,relayDone,relayCompleteCount,relayStatus,whitebirdUnlocked}=narrativeMod;
const relayAct=(verb,arg,check)=>narrativeMod.relayAct(S,verb,arg,check,{spend,gain,passTime,joinGoods});
