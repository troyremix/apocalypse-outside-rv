// Reuse the material and the actual hanging cloth. Its width runs around
// the armrest when stored, and across the two knees when pulled in.
function makeRockerThrow(chair,cloth,wool,trim){
 const {position:p,uv,color}=cloth.attributes;
 const parked=p.array.slice(),over=new Float32Array(p.array.length);
 const tint=color.array.slice(),shades=new Float32Array(tint.length);
 const smooth=T.MathUtils.smoothstep,bell=x=>Math.exp(-x*x);
 const live=mesh(chair,cloth,wool,0,0,0);
 live.frustumCulled=false;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),a=uv.getY(i)*2-1,side=Math.abs(a);
  const pleat=a+.043*Math.sin(8*u+3*a)+.031*Math.sin(12*a-3*u);
  const knees=bell((pleat-.46)/.32)+.94*bell((pleat+.43)/.31);
  const lip=smooth(u,.5,.76);
  const roll=(clamp(u,.59,.78)-.59)*Q/.19;
  const fold=Math.sin(21*pleat+2.5*u)+.43*Math.sin(46*a+4*Math.cos(5*u+2*a));
  const valley=.096*smooth(side,.70,1);
  const ridge=.043*knees*(.69+.31*lip);
  const sag=.011*fold*(1-.46*knees)-.023*bell(pleat*6);
  const edge=.008*bell((side-.956)*52)+.009*bell((u-.031)*59);
  const hem=.009*Math.sin(8*u+4*a)+.004*Math.sin(4*u-14*a);
  const x=(.268-.026*smooth(side,.72,1))*a+hem*.54+.004*fold*lip;
  const ripple=.021*bell((u-.32-.086*Math.sin(3.4*a)-.04*a)*20)
    -.009*bell((u-.367-.086*Math.sin(3.4*a)-.04*a)*22);
  const y=Math.max(.503-.21*lip,.601+ridge+edge-valley+(sag-.012*u)*(1-.7*lip)
   -.104*(1-Math.cos(roll))-.91*Math.max(0,u-.78)+.012*lip*Math.cos(6*a)+ripple);
  const z=-.060+.83*Math.min(.59,u)+.104*Math.sin(roll)
   +.7*lip*sag+.02*knees*lip-.017*side+.008*Math.cos(10*a);
  over.set([x,y,z],i*3);
  const weft=Math.abs(u-.48);
  const stripe=weft<.015?.67:weft>.026&&weft<.045?.8:1;
  const shade=(.78+.13*knees+.069*fold-.36*side**6)*(1-.24*smooth(u,.73,1))*stripe;
  const binding=side>.97||u<.017||u>.986;
  shades.set(binding?[.55,.385,.248]:[shade,shade,shade],i*3)
 }
 batch(trim);chair.add(trim);
 // Keep the fringe on the far edge, below the tray and clear of the floor.
 const knots=new T.Group();
 for(let j=0;j<=34;j++){
  const i=3*(cloth.parameters.widthSegments+Math.round(j/34*cloth.parameters.heightSegments)*(cloth.parameters.widthSegments+1));
  const [x,y,z]=over.subarray(i,i+3);
  tube(knots,[[x,y,z],[x+.002,y-.012,z+.002],[x+.005*Math.sin(12*j),y-.035-.007*Math.cos(6.5*j),z+.004]],.0018,taupe,4)
 }
 batch(knots);chair.add(knots);knots.visible=false;
 let at=0;
 function pose(n){
  if(n===at)return;
  at=n;trim.visible=n===0;knots.visible=n===1;
  // Lift off the rail before drawing the leading edge across the lap.
  // Hold long folds above the leather until they clear the armrest.
  for(let i=0;i<p.count;i++){
   const j=i*3,u=uv.getX(i),a=uv.getY(i);
   const w=smooth(n,.025+.14*(1-a),.9+.10*u);
   const across=smooth(w,.16,.83),forward=smooth(w,.25,1);
   const x=lerp(parked[j],over[j],across);
   const z=lerp(parked[j+2],over[j+2],forward);
   const lift=smooth(w,0,.25)*(1-smooth(w,.33,1));
   let y=lerp(lerp(parked[j+1],over[j+1],w),.778+.042*a+.018*Math.sin(7*u+6*a),lift);
   if(x<-.25&&w<.92)y=Math.max(y,.747*smooth(w,.04,.21)*(1-smooth(x,-.265,-.25)));
   // Keep the leading fold under the hinged surface.
   y=Math.min(y,.985-.306*smooth(z,.26,.386)*smooth(x,-.115,-.015));
   p.setXYZ(i,x,y,z);
   for(let k=0;k<3;k++)color.array[j+k]=lerp(tint[j+k],shades[j+k],w)
  }
  p.needsUpdate=color.needsUpdate=true;cloth.computeVertexNormals();
  if(n===0||n===1)renderer.shadowMap.needsUpdate=true
 }
 return {pose}
}
