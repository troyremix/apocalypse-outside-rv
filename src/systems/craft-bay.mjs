// Metres in the same world frame as the loft. Swap the bench and rack by
// reflecting their centres about the room's X = .50 centreline.
const layouts=[0,1].map(side=>Object.freeze({
 bench:Object.freeze([side?1.105:-.105,-3.55]),
 rack:Object.freeze([side?-.54:1.54,-3.55])
}));
export function layout(side){return layouts[side]}
export function restore(value,rig){
 if(value===undefined||value===0)return 0;
 if(value!==1||!(rig?.owned&8192))throw Error('无法识别工坊侧舱布置。');
 return 1
}

const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
// Return null for the loft's existing floor, including both neighbouring
// rooms. The opening at Z = -1.45 spans X = .03..1.07 before body clearance.
export function walk(side,px,pz,x,z){
 const door=x>=.27&&x<=.83;
 if(pz>=-1.13){
  if(z>=-1.13||!door)return null
 }else if(pz> -1.73){
  if(z>=-1.13)return null;
  x=clamp(x,.27,.83)
 }else if(!door)z=Math.min(z,-1.73);
 x=clamp(x,-1.03,2.03);
 // With 22 cm clearance the padded furniture overlaps by 3.5 cm and
 // fills the back wall. The bench projects 5 cm beyond the rack. Stop
 // lateral motion on that lip before sliding along the front faces.
 const [bx,bz]=layout(side).bench;
 const edge=bx+(side?-.98:.98),front=bz+.55;
 if(pz<front){
  if(side&&px<=edge)x=Math.min(x,edge);
  if(!side&&px>=edge)x=Math.max(x,edge)
 }
 const bench=side?x>edge:x<edge;
 return [x,clamp(z,bench?front:bz+.50,-1.13)]
}
