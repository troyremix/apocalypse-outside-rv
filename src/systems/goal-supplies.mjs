// A quote only. Missing quantities already exclude the player's inventory.
// Stock purchases use whole packs; the computer discount rounds per pack.
const materials=['steel','wire','cloth'];
export function localSupplies(missing,bag,loot,offers,discount,energyCap){
 const orders=[];
 let cash=0,greenCash=0;
 for(const key of [...materials,'green']){
  if(!missing[key])continue;
  const [size,price]=offers[key],packs=Math.ceil(missing[key]/size);
  const cost=packs*discount(price);
  orders.push({key,packs,count:packs*size,cash:cost});
  cash+=cost;
  if(key==='green')greenCash=cost
 }
 // The heaviest empty kit with an initial frame needs 21/11/8. Seven
 // warehouses and two repair shops cover that even without local items. The
 // supermarket never beats the warehouse on any of these materials.
 const needCash=Math.max(0,greenCash-bag.cash);
 for(let runs=0;runs<=9;runs++){
  // Prefer fewer station detours, then warehouses before repair shops.
  for(let station=0;station<=runs;station++)for(let repair=0;repair<=runs-station;repair++){
   const tickets=8*station+5*repair; // An early meal bonus may expire en route.
   if(tickets<needCash)continue;
   const warehouse=runs-station-repair,goods={};
   for(const key of materials)if(missing[key]){
    goods[key]=warehouse*(loot[0][key]||0)+repair*(loot[1][key]||0)+station*(loot[3][key]||0)
   }
   if(materials.some(key=>goods[key]<missing[key]))continue;
   if(tickets)goods.cash=tickets;
   let charge=bag.energy,cranks=0;
   for(let i=0;i<runs;i++){
    if(charge<8){charge=Math.min(energyCap,charge+36);cranks++}
    charge-=8
   }
   return {picks:[warehouse,repair,0,station],runs,cranks,hours:2*(runs+cranks),energy:8*runs,
    goods,orders,cash,greenCash}
  }
 }
 throw Error('这份需求超过了当前改装清单的范围。')
}
