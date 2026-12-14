// Thin adapter binding pure ESM module (src/systems/day-plan.mjs) into awake() scope.
const {dayTopic,dayRecord,dayHours,dayPeriod}=dayPlanMod;
const dayPlanCtx=()=>({here,landmarks,regions,tripCost,pantry,blueprints,discount,has,targets,job,messages,loot,excursions,joinGoods,lay,permit,recovered});
const nextStation=()=>dayPlanMod.nextStation(S);
const plansForDay=(a,p,x,r,trip)=>dayPlanMod.plansForDay(S,a,p,x,r,trip,dayPlanCtx());
const dailyOutline=()=>dayPlanMod.dailyOutline(S,dayPlanCtx());
