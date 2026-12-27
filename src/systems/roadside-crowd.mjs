// In a lay-by there is only a narrow tongue of roadway below the window.
// The two files turn back on the open side, clear of the roadside shelter.
// Positive s is always away from the landmark. Coordinates in metres.
const tau=2*Math.PI;
export const inspectionX=1.437;
export const corner=2.063;
export const rail=-9.58;
export const extent=19.79;
export const apron=-1.947;
export const lip=-5.173;
export const deckY=-.378;
export const width=12.439;
export const farRail=-9.179;
export const face=-2.884;
// Recess for the N09 hull, the ropes and the tide gauge. Leave it open
// whether the lightship is home or still moored beyond the cranes.
export const wharfBack=-5.102;
export const wharfEdge=.906;
export function wharfShift(side){return .952+side*2.852}
const cycle=a=>a-Math.floor(a);
const ease=a=>a*a*(3-2*a);
// At weight transfer the heel squeezes the water out to either side.
// Dry metal stays audible through a thin film. Saturate well below the knee.
export function heelWater(depth){
 return ease(Math.min(1,Math.max(0,(depth-.001)/.094)))
}
const wrap=a=>a>Math.PI?a-tau:a< -Math.PI?a+tau:a;

export function track(out,i,side,time){
 const lane=i%2,k=(i-4)>>1;
 // At a stop the two files keep to the same side of the glass. At the
 // main camps the road is wider and splits around the inspection light.
 const hub=side===0,bank=hub?(lane?1:-1):side;
 const pivot=hub?3.831:5.426,centre=hub?-6.141:-6.059,end=hub?9.261:15.86;
 const count=hub?16:20,leg=end-pivot;
 const place=hub?(k*3)%16:(k*6)%20+(k>=10?1:0);
 const r=hub?2.081:lane?1.279:2.723,arc=Math.PI*r,length=2*(leg+arc);
 const speed=lane?.419:.383;
 const metres=speed*time+.169*Math.sin(time*.296+lane)+.058*Math.sin(time*.616+i*1.72);
 const along=cycle((place+.129+lane*.617)/count+metres/length)*length;
 let s,z,heading;
 if(along<leg){
  s=end-along;z=centre-r;heading=-Math.PI*.5
 }else if(along<leg+arc){
  const a=(along-leg)/r;
  s=pivot-r*Math.sin(a);z=centre-r*Math.cos(a);heading=a-Math.PI*.5
 }else if(along<2*leg+arc){
  s=pivot+(along-leg-arc);z=centre+r;heading=Math.PI*.5
 }else{
  // The reverse bend is lost in the fog beyond the far end of the island.
  // Keep it continuous even when the viewer turns to look along the rail.
  const a=(along-2*leg-arc)/r;
  s=end+r*Math.sin(a);z=centre+r*Math.cos(a);heading=Math.PI*.5+a
 }
 out.x=bank*s;out.z=z;out.yaw=bank*heading;
 return out
}

// A foot stays on one patch of steel from weight transfer to toe-off.
// Across the bend, interpolate between two world-space heel strikes,
// never between two local offsets on a translating skeleton.
function heel(p,i,side,t,width){
 track(p,i,side,t);
 p.x+=width*Math.cos(p.yaw);
 p.z-=width*Math.sin(p.yaw)
}
export function foot(out,pose,i,side,t,hz,phase,sign,size){
 const period=tau/hz,u=cycle(t/period+phase/tau+(sign===1?.5:0));
 const plant=t+(.25-u)*period,width=.127*sign*size;
 heel(out,i,side,plant,width);
 let x=out.x,z=out.z,yaw=out.yaw;
 out.lift=0;
 if(u>.5){
  const v=2*u-1,k=ease(v);
  heel(out,i,side,plant+period,width);
  x+=k*(out.x-x);z+=k*(out.z-z);yaw+=k*wrap(out.yaw-yaw);
  out.lift=Math.sin(v*Math.PI)**2
 }
 const c=Math.cos(pose.yaw),s=Math.sin(pose.yaw),dx=x-pose.x,dz=z-pose.z;
 out.x=(dx*c-dz*s)/size;out.z=(dx*s+dz*c)/size;
 out.yaw=wrap(yaw-pose.yaw)+sign*.079;
 out.y=.068+.116*out.lift;
 return out
}
