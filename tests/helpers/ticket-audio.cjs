'use strict';
// A wind sweep can pass through the same rounded frequency. The sheet
// makes two adjacent, tuned band-pass contacts on the outside of the pane.
module.exports=p=>p.addInitScript(()=>{
 const connect=AudioNode.prototype.connect;
 let lower=-2;
 window.paperContacts=[];
 AudioNode.prototype.connect=function(...args){
  if(this instanceof BiquadFilterNode&&this.type==='bandpass'&&args[0] instanceof GainNode){
   const t=this.context.currentTime,q=Math.round(100*this.Q.value),hz=this.frequency.value;
   if(hz===483&&q===92)lower=t;
   if(hz===1647&&q===163&&t-lower<.1)window.paperContacts.push(t)
  }
  return connect.apply(this,args)
 }
});
