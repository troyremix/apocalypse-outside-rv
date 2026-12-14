// Thin adapter binding pure ESM module (src/systems/charging.mjs) into awake() scope.
const {usbHubs,usbCables,usbDevices,usbUnit,usbEmptyPort,usbRestore}=chargingMod;
const usbMeter=()=>chargingMod.usbMeter(S);
const usbAction=(arg,check)=>chargingMod.usbAction(S,arg,check,{discount,spend});
const usbAdvance=seconds=>chargingMod.usbAdvance(S,seconds);
