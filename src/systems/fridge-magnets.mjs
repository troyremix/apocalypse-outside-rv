// Millimetres from the centre of the closed door, in its local XY plane.
// Never renumber home pieces 9–11. The array index of a road keepsake
// is its find bit, independent of its door ID. 101+ count from the OLDEST
// print: new exposures prepend to the album without dislodging a magnet.
export const home=[9,10,11],road=[1,2,3,4,5,6,7,8,12,13,14,15];
export const stop=id=>road.indexOf(id)+1;
const stock=[
 null,[202,96,6],[139,139,69.5],[230,93,5],[171,127,4],
 [107,154,28],[131,131,65.5],[175,102,6],[158,127,9],
 [181,109,24],[130,130,65],[148,116,34],[136,136,68],[154,92,6],[109,109,54.5],[72,138,5]
];
export const isPhoto=id=>Number.isInteger(id)&&id>100&&id<=108;
export const size=id=>isPhoto(id)?[277,201,2]:stock[id];
export const photo=(s,id)=>isPhoto(id)?s.homePrints[s.homePrints.length-(id-100)]:null;
export const photoId=(s,index)=>100+s.homePrints.length-index;
export function earned(s,id){
 if(!Number.isInteger(id))return false;
 if(id===9)return true;
 if(id===10)return s.gear.includes('light');
 if(id===11)return s.cooked>0;
 if(isPhoto(id))return !!photo(s,id);
 const n=stop(id);return n>0&&!!(s.finds&(1<<(n-1)))
}
export function detach(list,id){
 if(!isPhoto(id))throw Error('无法找到相纸。');
 return list.filter(p=>p.id!==id).map(p=>p.id>id?{...p,id:p.id-1}:p)
}
const torad=Math.PI/180;
function rect(p,wh=size(p.id)){
 const a=p.r*torad,u=Math.cos(a),v=Math.sin(a);
 return {x:p.x,y:p.y,axes:[[u,v],[-v,u]],w:wh[0]/2,h:wh[1]/2}
}
const fixed=[
 [rect({x:-503,y:0,r:0},[85,752]),'给把手留一点空隙。'],
 [rect({x:-47,y:198,r:3.33},[243,309]),'这里要看库存单。'],
 [rect({x:406,y:483,r:0},[244,129]),'避开右上角的铭牌。']
];
const span=(a,x,y)=>a.w*Math.abs(a.axes[0][0]*x+a.axes[0][1]*y)+a.h*Math.abs(a.axes[1][0]*x+a.axes[1][1]*y);
function overlap(a,b){
 // Separating axes for both rotated rectangles, including a finger gap.
 for(const [x,y] of [...a.axes,...b.axes]){
  if(Math.abs((a.x-b.x)*x+(a.y-b.y)*y)>=span(a,x,y)+span(b,x,y)+8)return false
 }
 return true
}
export function contains(p,x,y,extra=0){
 const a=rect(p),[u,v]=a.axes[0],dx=x-a.x,dy=y-a.y;
 return Math.abs(dx*u+dy*v)<=a.w+extra&&Math.abs(dy*u-dx*v)<=a.h+extra
}
export function issue(list,p){
 if(!p||!Number.isSafeInteger(p.id)||!size(p.id)||![p.x,p.y,p.r].every(Number.isSafeInteger)||Math.abs(p.r)>18)return '这件纪念物无法摆放。';
 const a=rect(p);
 if(Math.abs(a.x)+span(a,1,0)>568||Math.abs(a.y)+span(a,0,1)>612)return '移到铜边以内。';
 for(const [barrier,reason] of fixed)if(overlap(a,barrier))return reason;
 for(const b of list)if(b.id!==p.id&&overlap(a,rect(b)))return '这里已贴了别的纪念物。';
 return ''
}
export function restore(s,raw){
 if(raw===undefined)return [];
 const reject=()=>{throw Error('无法识别冰箱门上的收藏，原旅程已保留。')};
 if(!Array.isArray(raw)||raw.length>home.length+road.length+8)reject();
 const list=[];
 for(const p of raw){
  if(!p||!earned(s,p.id)||Object.keys(p).some(k=>!['id','x','y','r'].includes(k))||
   list.some(b=>b.id===p.id)||issue(list,p))reject();
  list.push({id:p.id,x:p.x,y:p.y,r:p.r})
 }
 return list
}
// Prefer loosely grouped positions over a rigid grid. Existing items never
// move automatically, even if the player has filled most of the door.
const preferred={
 1:[-328,312,2],2:[491,327,-4],3:[-324,53,-1],4:[184,43,1],
 5:[-502,-486,4],6:[487,169,4],7:[326,-106,-3],8:[320,-498,2],
 9:[-336,174,3],10:[386,28,-3],11:[-181,534,3],12:[488,-487,-5],13:[-330,-564,0],14:[493,-110,-2],15:[-416,-324,0],101:[263,224,-5],
 102:[69,-151,-4],103:[-270,-121,4],104:[389,-301,5],105:[-223,-409,-4],
 106:[89,-449,4],107:[64,472,-3],108:[-405,505,2]
};
export function suggest(list,id){
 if(!Number.isInteger(id)||!size(id))return null;
 for(const [x,y,r] of [preferred[id],...Object.values(preferred)]){
  const p={id,x,y,r};if(!issue(list,p))return p
 }
 for(let y=554;y>=-563;y-=16)for(let x=-510;x<=510;x+=16){
  const p={id,x,y,r:0};if(!issue(list,p))return p
 }
 return null
}
