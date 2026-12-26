// The saved bag is the only inventory. Keep a recipe within reach, then
// assign every other portion to one real shelf or the insulated bottom bin.
// Preferences outlive a folded winter room, but never hide stock in it.
export const foods=['food','water','green'];
export const slots={
 cold:{food:12,water:12,green:8},dry:{food:10,water:0,green:0},
 winter:{food:22,water:20,green:6},bulk:{food:Infinity,water:Infinity,green:Infinity}
};
export function choices(raw){
 const result={food:'mix',water:'mix',green:'mix'};
 if(raw===undefined)return result;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('无法识别食品收纳。');
 for(const [key,place] of Object.entries(raw)){
  if(!foods.includes(key)||typeof place!=='string'||place!=='mix'&&(!Object.hasOwn(slots,place)||!slots[place][key]))
   throw Error('无法识别食品存放位置。');
  result[key]=place
 }
 return result
}
export function arrange(bag,bins,winter=false,serving=false){
 const map={cold:{},dry:{},winter:{},bulk:{},drawer:{}};
 for(const k of foods){
  let n=bag[k];
  for(const a in map)map[a][k]=0;
  // A pulled-out serving drawer borrows up to two portions. They return
  // as soon as the drawer is pushed back, including during a transfer.
  if(serving)n-=(map.drawer[k]=Math.min(2,n));
  n-=(map.cold[k]=Math.min(n,k==='food'?2:k==='water'?1:0));
  const priority=bins?.[k];
  function fill(where,count){
   const add=Math.min(n,count,slots[where][k]-map[where][k]);
   map[where][k]+=add;n-=add
  }
  if(priority&&priority!=='mix'&&(priority!=='winter'||winter))fill(priority,n);
  // Bound the work even for very large legacy stores. Only open shelves
  // are filled individually, sealed reserves are counted by the case.
  while(n>0){
   const old=n;
   if(winter)fill('winter',1);
   fill('cold',1);fill('dry',1);
   if(n===old)break
  }
  map.bulk[k]+=n
 }
 return map
}
