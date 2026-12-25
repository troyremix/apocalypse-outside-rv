// World X/Z in centimetres, then quarter turns from the long window.
// Keep the same swept footprint for validation, the editor and walking.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
export const windowSeat=[135,295,0],sideSeat=[135,295,3];
function size(turn,pad=0){return turn%2?[68+pad,43+pad]:[43+pad,68+pad]}
export function bounds([x,z,turn],pad=0){
 const [w,d]=size(turn,pad);
 return [(x-w)/100,(x+w)/100,(z-d)/100,(z+d)/100]
}
export function valid(place){
 if(!Array.isArray(place)||place.length!==3||!place.every(Number.isSafeInteger))return false;
 const [x,z,turn]=place;
 if(x%5||z%5||turn<0||turn>3)return false;
 const [cx,cz]=fit(place);
 return x===cx&&z===cz
}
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
export function fit([x,z,turn]){
 const [w,d]=size(turn);
 const ceil=n=>Math.ceil(n/5)*5,floor=n=>Math.floor(n/5)*5;
 return [clamp(x,ceil(52+w),floor(220-w)),clamp(z,ceil(157+d),floor(402-d)),turn]
}
export function turnRight([x,z,t]){
 return fit([x,z,(t+3)%4])
}
export function blocked(place,x,z){
 if(!place)return false;
 const [l,r,b,f]=bounds(place,22);
 return x>l&&x<r&&z>b&&z<f
}
// A null result delegates to the loft's original floor. A step cannot cross
// the divider from either side except through the opening at X=-.43..+.63.
export function walk(place,px,pz,x,z){
 const inDoor=x>=-.19&&x<=.39;
 if(pz<=1.13){
  if(z<=1.13||!inDoor)return null
 }else if(pz<1.73){
  x=clamp(x,-.19,.39);
  if(z<=1.13)return null
 }else if(!inDoor)z=Math.max(z,1.73);
 x=clamp(x,-.27,2.07);z=clamp(z,1.13,3.87);
 if(place){
  const [l,r,b,f]=bounds(place,22);
  if(pz>b&&pz<f){
   if(px<=l)x=Math.min(x,l);
   if(px>=r)x=Math.max(x,r)
  }
  if(x>l&&x<r){
   if(pz<=b)z=Math.min(z,b);
   if(pz>=f)z=Math.max(z,f)
  }
  // A slide along the near edge must not sneak behind the door jamb.
  if(z<1.73&&z>1.13)x=clamp(x,-.19,.39)
 }
 return [x,z]
}
