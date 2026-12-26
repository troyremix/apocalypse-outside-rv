// Fixed lenses are part of the album format. Preserve their order and
// framing so a future trip can use the same camera as its first print.
// [name, x, y, z, yaw, pitch, vertical field of view]. Always 16:9.
export const frames=[
 ['窗边的家',1.402,1.448,.735,.365,-.14,62],
 ['窗外',-.066,1.25,-.496,.015,-.047,56],
 ['厨房',.441,1.441,-.785,3.131,-.153,69],
 ['过道',-3.183,1.452,.018,-1.52,-.137,68]
];
// Even a full six-shot camera roll and a phone wallpaper need room in
// the 3 MB portable save. Never evict another photo to make a print.
export const limit=8,bytes=110000;
const fields=['frame','day','hour','place','weather','gear','food','water','note','anchor','src'];
const int=(n,high)=>Number.isSafeInteger(n)&&n>=0&&n<=high;
const words=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u001f\u007f]/.test(s);
export const picture=src=>typeof src==='string'&&src.length<=bytes&&/^data:image\/(webp;base64,UklGR|jpeg;base64,\/9j\/)[A-Za-z0-9+/]+={0,2}$/.test(src);
export function restore(raw){
 if(raw===undefined)return [];
 const reject=()=>{throw Error('无法识别「我们的家」相片，已保留原始旅程。')};
 if(!Array.isArray(raw)||raw.length>limit)reject();
 const anchors=new Set(),used=new Set();
 for(const p of raw){
  if(!p||typeof p!=='object'||Array.isArray(p)||Object.keys(p).some(k=>!fields.includes(k))||
   !int(p.frame,frames.length-1)||!int(p.day,1e8)||p.day<1||!int(p.hour,23)||
   !words(p.place,48)||!words(p.weather,80)||!words(p.note,40)||
   !int(p.gear,1e6)||!int(p.food,1e8)||!int(p.water,1e8)||typeof p.anchor!=='boolean'||!picture(p.src))reject();
  if(p.anchor){if(anchors.has(p.frame))reject();anchors.add(p.frame)}
  used.add(p.frame)
 }
 if(anchors.size!==used.size)reject();
 return raw.map(p=>({...p}))
}
export function title(text){
 return Array.from(String(text).replace(/[\u0000-\u001f\u007f]/g,' ').trim()).reduce((s,c)=>s.length+c.length<=40?s+c:s,'')
}
export function stamp(s,frame,place,weather){
 return {frame,place,weather,day:s.day,hour:s.hour,gear:s.gear.length,
  food:s.bag.food,water:s.bag.water,note:'',anchor:false}
}
// A pure edit makes a failed storage write fully reversible. An anchor
// belongs to one lens only, independent of the active parking place.
export function edit(rows,change,value,at){
 if(change==='keep'){
  if(rows.length>=limit)throw Error('八张相纸都用完了。可先导出，再自行选择取下哪一张。');
  if(rows.some(p=>p.src===value.src&&p.frame===value.frame&&p.day===value.day&&p.hour===value.hour))throw Error('这张照片已经收好了。');
  return restore([{...value,anchor:!rows.some(p=>p.frame===value.frame)},...rows])
 }
 const item=rows[at];
 if(!item||!int(at,limit-1))throw Error('先选一张已收藏的照片。');
 if(change==='pin')return rows.map((p,i)=>p.frame!==item.frame?p:{...p,anchor:i===at});
 if(change==='caption')return rows.map((p,i)=>i===at?{...p,note:title(value)}:p);
 if(change==='remove'){
  const rest=rows.filter((_,i)=>i!==at);
  if(!item.anchor)return rest;
  const next=rest.findLastIndex(p=>p.frame===item.frame);
  return rest.map((p,i)=>i===next?{...p,anchor:true}:p)
 }
 throw Error('相片未改动。')
}
