// Hard journeys keep their own forecast in the portable slot. This clock has
// no wall time, frame delta, or reference to another save.
import {clock} from './drinks.mjs';
const events=['storm','ice','flood','horde','ash','virus','radiation','infection'];
export const tieDown={steel:1},patch={steel:1,wire:1};
export const warningHours=12,responseHours=6;
// One of each hazard per block of eight. A regional drive or reload cannot
// reroll the next one. After the opening storm, vary the order by journey.
function draw(seed,position){
 let r=(seed+Math.imul(76183,position+1))>>>0;
 r=Math.imul(r^(r>>>16),2246822519);
 r=Math.imul(r^(r>>>13),3266489917);
 return (r^(r>>>16))>>>0
}
function series(seed,block){
 const order=events.slice();
 const low=block?0:1;
 for(let i=7;i>low;i--){
  const j=low+draw(seed,block*11+i)%(i-low+1);
  [order[i],order[j]]=[order[j],order[i]]
 }
 return order
}
export function forecast(v){
 const n=v.steps,block=Math.floor(n/8),order=series(v.seed,block);
 if(block&&order[0]===series(v.seed,block-1)[7])[order[1],order[0]]=[order[0],order[1]];
 const level=!n?0:draw(v.seed+47,n)%3;
 return {kind:order[n%8],level,need:[6,10,14][level],force:['强','猛烈','极端'][level]}
}
export function start(s,seed=Math.floor(Math.random()*1e8)){
 if(s.vigil)throw Error('这已经是一段硬核旅程。');
 if(s.shadeBack)s.blinds=true;
 s.event=null;s.shadeBack=false;s.quiet=false;s.queue=[];s.weatherWatch=false;
 for(const p of s.places)p.duty=[];
 s.vigil={seed,steps:0,due:clock(s)+72,ready:false,fault:'',failures:0};
 return s
}
export function restore(s,raw){
 const v=raw.vigil,e=raw.event;
 const reject=()=>{throw Error('无法识别硬核旅程的预警与抢修记录。')};
 if(v==null){
  if(e?.arrival!==undefined)reject();
  s.vigil=null;return
 }
 if(typeof v!=='object'||Array.isArray(v))reject();
 const {seed,steps,due,ready,fault,failures}=v;
 const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 if(Object.keys(v).length!==6||!integer(seed,1e8-1)||!integer(steps,1e8)||!integer(due,24e8+120)||
    typeof ready!=='boolean'||!integer(failures,steps)||fault!==''&&(!events.includes(fault)||!failures))reject();
 const now=clock(s);
 if(s.quiet||s.places.some(p=>p.duty.length)||due>now+120||ready&&due-now>warningHours)reject();
 if(now<due){
  if(e!=null||s.event)reject()
 }else{
  if(!s.event||s.event.renewed||s.event.kind!==forecast(v).kind||
     !integer(e.arrival,now)||e.arrival<due||e.arrival>due+7||now-e.arrival>=responseHours)reject();
  s.event.arrival=e.arrival
 }
 s.vigil={seed,steps,due,ready,fault,failures}
}
export function remaining(s){return s.vigil.due-clock(s)}
export function warned(s){return !!s.vigil&&!s.event&&remaining(s)<=warningHours}
export function windowLeft(s){return s.event.arrival+responseHours-clock(s)}
export function protection(s,armor,device){
 const f=forecast(s.vigil),score=armor+(device?5:0)+(s.blinds?2:0);
 return {...f,score,safe:s.vigil.ready||score>=f.need}
}
export function next(s,failed){
 const v=s.vigil;
 // This counter is nested, unlike the ordinary journey counters. Fail
 // inside the current edit so a deadline cannot consume a meal or a repair.
 if(v.steps>=1e8)throw Error('硬核险情轮次已达存档上限，本次操作已撤回。');
 if(failed){v.fault=s.event.kind;v.failures++}
 v.ready=false;v.steps++;
 // Six-hour offsets move later events through dawn, daylight and night.
 v.due+=72+6*(draw(v.seed+59,v.steps)%9);
 s.event=null
}
// Skip-to-time buttons stop at each forecast boundary. They can span a
// full day, unlike cooking, travel, sleep or ordinary work.
export function stopAfter(s,h){
 if(!s.vigil||s.event)return h;
 const left=remaining(s);
 return Math.min(h,left>warningHours?left-warningHours:left)
}
