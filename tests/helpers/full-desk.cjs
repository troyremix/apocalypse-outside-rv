'use strict';
module.exports=(seed,wide=true)=>{
 const s={...structuredClone(seed),gear:['bench','power','frame','shutter','phone','charger','photo','light','plant','books',...(wide?['computer']:[])],
  prologue:true,weatherWatch:true,agenda:{...seed.agenda,day:18},hour:21,sunMin:1260,wet:false,quiet:true,skyHold:true,snowTime:930,day:18,
  lights:true,readLow:false,amberOff:false,paneEcho:false,demister:true,defog:true,blinds:false,wayLamp:false,
  framePlace:0,beacons:7,event:null,photos:[],dish:'',charging:true};
 Object.assign(s.places[0],{marked:true,found:true,display:true});
 return s
}
