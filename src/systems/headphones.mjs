// Browser-only listening choices. A fit changes the acoustic path after the
// user's volume controls, independently of scene, shutter and radio state.
export const earProfiles={
 off:{wind:1,bass:0,treble:0,cabin:0,near:0},
 max:{
  open:{wind:.96,bass:-2,treble:.32,cabin:-1.6,near:.94},
  hush:{wind:.45,bass:-17,treble:-5.8,cabin:-14,near:.94}
 },
 buds:{
  open:{wind:.92,bass:-3.4,treble:.53,cabin:-2.8,near:.81},
  hush:{wind:.55,bass:-13,treble:-4.4,cabin:-11,near:.81}
 }
};

// A short, repeatable listening comparison. Each sound goes through its own
// live bus. Generate only the requested clip, never a new voice for each drop.
export function listeningClip(id,rate){
 if(!['roof','wood','keys'].includes(id)||!Number.isInteger(rate)||rate<8000||rate>384000)
  throw Error('无效的试听片段。');
 const length=3.6,tau=Math.PI*2,data=new Float32Array(Math.ceil(length*rate));
 const count=(sec)=>Math.min(data.length,Math.floor(sec*rate));
 let seed=3917;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
 if(id==='roof'){
  // A passing sheet of rain, then a few drops that strike the roof seam.
  let water=0;
  const k=1-Math.exp(-tau*3900/rate);
  for(let i=0;i<data.length;i++){
   const n=noise();water+=k*(n-water);
   data[i]=water*(.014+.036*Math.sin(1.25*i/rate)**2)
  }
  for(let n=0;n<65;n++){
   const offset=count(.06+3.31*(n+.31*noise())/65);
   const freq=tau*(1370+690*noise()),v=.018+.011*noise()+(n%11===1?.074:0);
   for(let i=offset;i<Math.min(data.length,offset+count(.21));i++){
    const t=(i-offset)/rate;
    data[i]+=v*(.8*noise()*Math.exp(-149*t)+Math.sin(freq*t)*Math.exp(-75*t)+
     .43*Math.sin(tau*494*t)*Math.exp(-36*t))*(1-Math.exp(-2800*t))
   }
  }
 }else if(id==='wood'){
  // Low cabinet resonance and the small after-knock of a brass catch.
  for(let i=0;i<data.length;i++){
   const t=i/rate,p=tau*t;
   data[i]=(.033+.01*Math.cos(p*.42))*(Math.sin(p*83)+.71*Math.sin(p*124)+.28*Math.sin(p*249))
  }
  for(const [at,vol] of [[.38,1],[.61,.34],[1.82,.78],[2.79,.62],[2.97,.24]]){
   for(let i=count(at);i<count(at+.58);i++){
    const t=(i-count(at))/rate,p=tau*t;
    data[i]+=vol*(1-Math.exp(-806*t))*(.106*Math.sin(p*128)*Math.exp(-13*t)+
     .052*Math.sin(p*222)*Math.exp(-19*t)+.04*noise()*Math.exp(-119*t))
   }
  }
 }else{
  // A sparse felt-key figure, with a paired string and a soft hammer.
  for(const [start,hz,v] of [[.08,146.83,.81],[.3,220,.74],[.61,369.99,.54],[1,493.88,.5],
   [1.56,164.81,.77],[1.84,246.94,.66],[2.23,369.99,.52],[2.67,329.63,.44]]){
   const a=count(start);
   for(let i=a;i<data.length;i++){
    const t=(i-a)/rate,p=hz*tau*t;
    data[i]+=.093*v*(1-Math.exp(-159*t))*Math.exp(-2.2*t)*(.76*Math.sin(p)+.24*Math.sin(p*1.002)+
     (.31*Math.sin(2.001*p)+.19*Math.sin(3.007*p)+.12*Math.sin(5.02*p))*Math.exp(-4*t)+
     .056*noise()*Math.exp(-91*t))
   }
  }
 }
 for(let i=0;i<data.length;i++)data[i]*=Math.min(1,i/(rate*.105),(data.length-1-i)/(rate*.207));
 return data
}
