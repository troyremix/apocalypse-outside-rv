// World X/Z in centimetres, then quarter turns from the long window.
// Keep the same swept footprint for validation, the editor and walking.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const windowSeat=[135,295,0],sideSeat=[135,295,3];
function size(turn,pad=0){return turn%2?[68+pad,43+pad]:[43+pad,68+pad]}
export function bounds([x,z,turn],pad=0){
 const [w,d]=size(turn,pad);
 return [(x-w)/100,(x+w)/100,(z-d)/100,(z+d)/100]
}
function onGrid(place,adjust){
 if(!Array.isArray(place)||place.length!==3)return false;
 const [x,z,turn]=place;
 if(!Number.isSafeInteger(x)||!Number.isSafeInteger(z)||!Number.isSafeInteger(turn))return false;
 if(x%5||z%5||turn<0||turn>3)return false;
 const [cx,cz]=adjust(place);
 return x===cx&&z===cz
}
export function valid(place){return onGrid(place,fit)}
export function restore(place,rig){
 if(place==null)return null;
 if(!(rig.owned&4096)||!valid(place))throw Error('无法识别听雪舱摇椅位置。');
 return [...place]
}
// The tray belongs to the chair, including when it is in storage.
export const trayCost=Object.freeze({steel:2,cloth:1});
export function restoreTray(value,rig){
 if(value===undefined||value===0)return 0;
 if((value!==1&&value!==2)||!(rig.owned&4096))throw Error('无法识别听雪舱折叠茶桌。');
 return value
}
export function snap(x,z,turn){
 return [5*Math.round(x*20),5*Math.round(z*20),turn]
}
function fitRoom([x,z,turn],[w,d]){
 const ceil=n=>Math.ceil(n/5)*5,floor=n=>Math.floor(n/5)*5;
 return [clamp(x,ceil(52+w),floor(220-w)),clamp(z,ceil(157+d),floor(402-d)),turn]
}
export function fit(p){return fitRoom(p,size(p[2]))}
export function turnRight([x,z,t]){
 return fit([x,z,(t+3)%4])
}
export function blocked(place,x,z){
 if(!place)return false;
 const [l,r,b,f]=bounds(place,22);
 return x>l&&x<r&&z>b&&z<f
}

// null predates the cabinet or still needs crafting. [] owns one in storage.
export const cabinetCost=Object.freeze({steel:2,wire:1});
// The single winter berth uses the same world coordinates as the bay. Only
// this exact orientation and position fit between the window and the booth.
export const winterCabinet=Object.freeze([-180,-105,0]);
export function inWinter(p){
 return Array.isArray(p)&&p.length===3&&winterCabinet.every((v,i)=>p[i]===v)
}
function cabinetSize(t,pad=0){return t%2?[18+pad,32+pad]:[32+pad,18+pad]}
export function cabinetBounds([x,z,t],pad=0){
 const [w,d]=cabinetSize(t,pad);
 return [(x-w)/100,(x+w)/100,(z-d)/100,(z+d)/100]
}
export function fitCabinet(p){return fitRoom(p,cabinetSize(p[2]))}
export function cabinetBlocked(p,x,z){
 if(!p?.length)return false;
 const [l,r,b,f]=cabinetBounds(p,22);
 return x>l&&x<r&&z>b&&z<f
}
// A new layout can wall off a corner without touching the player. Trace a
// path to the left aisle on the edges of the two padded footprints. Only
// checked on layout changes, never during movement. At most 6 x 7 points.
export function canExit(seat,p,x,z){
 if(blocked(seat,x,z)||cabinetBlocked(p,x,z))return false;
 if(!seat||!p?.length||z<1.73||x<=.30)return true;
 const a=bounds(seat,22),b=cabinetBounds(p,22);
 const clear=(u,v)=>![a,b].some(([l,r,n,f])=>u>l&&u<r&&v>n&&v<f);
 const axis=(list,lo,hi)=>[...new Set(list.filter(i=>i>=lo&&i<=hi))].sort((a,b)=>a-b);
 const xs=axis([.12,x,a[0],a[1],b[0],b[1]],.12,2.07);
 const zs=axis([1.73,3.87,z,a[2],a[3],b[2],b[3]],1.73,3.87);
 const todo=[[xs.indexOf(x),zs.indexOf(z)]],seen=new Set();
 while(todo.length){
  const [i,j]=todo.pop(),id=i*zs.length+j;
  if(!i)return true;
  if(seen.has(id))continue;
  seen.add(id);
  for(const [u,v] of [[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){
   if(xs[u]===undefined||zs[v]===undefined||seen.has(u*zs.length+v))continue;
   if(clear((xs[i]+xs[u])/2,(zs[j]+zs[v])/2))todo.push([u,v])
  }
 }
 return false
}
const facing=[[0,1],[1,0],[0,-1],[-1,0]];
export function cabinetConflict(seat,p){
 if(p==null||Array.isArray(p)&&!p.length)return '';
 if(!onGrid(p,fitCabinet))return '请把矮柜放在通道与窗台之间。';
 const [x,z,t]=p,[dx,dz]=facing[t];
 const [l,r,b,f]=cabinetBounds(p);
 if(seat){
  const [left,right,back,front]=bounds(seat);
  const overlaps=(u,v,s,h)=>u<right&&v>left&&s<front&&h>back;
  if(overlaps(l,r,b,f))return '矮柜和摇椅太近，给椅脚留些空间。';
  if(overlaps(l+.14*dx,r+.14*dx,b+.14*dz,f+.14*dz))return '抽屉会碰到摇椅，请换个朝向。';
  // Leave a straight path between the dismount point and the aisle.
  if(l-.22<left-.30&&seat[1]/100>b-.22&&seat[1]/100<f+.22)return '这里要留给摇椅起身。'
 }
 // Centre of a standing player in front of the fully extended drawer.
 const u=(x+56*dx)/100,v=(z+56*dz)/100;
 if(u>2.07||v<1.73||v>3.87||!canExit(seat,p,u,v))return '柜前要留出取物的位置，请移动或转向。';
 return ''
}
export function findCabinet(seat,byWindow=false){
 const row=byWindow?[365,370,360,355]:[190,195,200,205];
 const columns=byWindow?[70,125,185,200]:[125,70,185,200];
 for(const z of row)for(const x of columns){
  const p=[x,z,3];
  if(!cabinetConflict(seat,p))return p
 }
 for(const x of [85,185,135]){
  const p=[x,byWindow?380:175,byWindow?2:0];
  if(!cabinetConflict(seat,p))return p
 }
 return null
}
export function restoreCabinet(value,rig,seat){
 if(value==null)return null;
 if(!(rig.owned&4096)||(inWinter(value)?!(rig.owned&1024):cabinetConflict(seat,value)))
  throw Error('无法识别储物矮柜位置。');
 return [...value]
}
// A null result delegates to the loft's original floor. A step cannot cross
// the divider from either side except through the opening at X=-.43..+.63.
export function walk(place,px,pz,x,z,cabinet=null){
 const inDoor=x>=-.19&&x<=.39;
 if(pz<=1.13){
  if(z<=1.13||!inDoor)return null
 }else if(pz<1.73){
  x=clamp(x,-.19,.39);
  if(z<=1.13)return null
 }else if(!inDoor)z=Math.max(z,1.73);
 x=clamp(x,-.27,2.07);z=clamp(z,1.13,3.87);
 if(place||cabinet?.length){
  // Resolve X against both bodies before sliding along Z. Clamping the
  // second body must not put us back inside the first one at a corner.
  const obstacles=[];
  if(place)obstacles.push(bounds(place,22));
  if(cabinet?.length)obstacles.push(cabinetBounds(cabinet,22));
  for(const [l,r,b,f] of obstacles)if(pz>b&&pz<f){
   if(px<=l)x=Math.min(x,l);
   if(px>=r)x=Math.max(x,r)
  }
  for(const [l,r,b,f] of obstacles)if(x>l&&x<r){
   if(pz<=b)z=Math.min(z,b);
   if(pz>=f)z=Math.max(z,f)
  }
  // A slide along the near edge must not sneak behind the door jamb.
  if(z<1.73&&z>1.13)x=clamp(x,-.19,.39)
 }
 return [x,z]
}
