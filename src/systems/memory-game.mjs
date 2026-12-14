// Pure ES Module: six-pair card save validation. No elapsed timer, pending reward or shared globals.
export const cardNames={snow:'雪花',moon:'月亮',rain:'雨',leaf:'树叶',cup:'热茶',peak:'山峰'};

export function resumeCards(r){
 const empty={order:[],solved:0,up:0},order=r?.order;
 if(!Array.isArray(order)||order.length!==12||!Object.keys(cardNames).every(k=>order.filter(v=>v===k).length===2))return empty;
 const mask=Number.isInteger(r.solved)&&r.solved>=0&&r.solved<4096?r.solved:0;
 let solved=0;
 for(const k of Object.keys(cardNames)){
  const pair=(1<<order.indexOf(k))|(1<<order.lastIndexOf(k));
  if((mask&pair)===pair)solved|=pair
 }
 const up=Number.isInteger(r.up)&&r.up>0&&r.up<=12&&!(solved&(1<<(r.up-1)))?r.up:0;
 return {order:order.slice(),solved,up}
}
