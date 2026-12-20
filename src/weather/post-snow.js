// A natural passage through the clearing, never a timer tied to the camera.
// Checkpoint at the crack. A loaded front at or past this point is already bare.
const postBreak=1336;
function postSnow(roofs,cap,air){
 const rim=group(roofs,-10.1,.59,-19.6,.113),smooth=T.MathUtils.smoothstep;
 let seed=717;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const heights=Array.from({length:cap.count},(_,i)=>cap.getY(i));
 const count=11,drift=new T.Object3D();
 const ice=new RoundedBoxGeometry(1,1,1,2,.31),pos=ice.attributes.position;
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
  pos.setY(i,y+.081*Math.sin(14*x-5*z)+.046*Math.cos(14*z+6*y))
 }
 ice.computeVertexNormals();
 const snow=new T.MeshStandardMaterial({color:0xd8e3eb,roughness:.98,emissive:0x151c21});
 const slabs=new T.InstancedMesh(ice,snow,count);
 slabs.frustumCulled=false;rim.add(slabs);
 let edge=-.85;
 const pieces=Array.from({length:count},(_,i)=>{
  const width=[.52,.18,.2,.46,.26,.15,.63,.22,.21,.54,.29][i];
  edge+=width;
  return {x:edge-width*.5,width,z:.751+.067*random(),size:.12+random()*.159,
   release:.496+.023*i+.215*random(),turn:random()*4.4-2.2,skid:random()*.35-.13}
 });
 // Flecks along the broken edge and finer, backlit powder from the impact.
 // Fixed particle data. Only advance the shader clock during the slide.
 const dust=new T.BufferGeometry(),points=[],params=[];
 for(let i=0;i<260;i++){
  const p=pieces[i%count],early=i%3===0,cloud=!early&&i%4===0;
  points.push(p.x+(random()-.5)*p.width,early?-.064:-1.97,p.z+(early?.147:.29));
  params.push(p.release+(early?random()*.28:.612+random()*.22),random(),random(),cloud?1+random():random()*.86)
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(points,3));
 dust.setAttribute('fall',new T.Float32BufferAttribute(params,4));
 const age={value:0},mist=new T.Points(dust,new T.ShaderMaterial({
  uniforms:{age,night:horizon.night,surfacePx},transparent:true,depthWrite:false,
  vertexShader:`
   uniform float age,night;uniform vec2 surfacePx;attribute vec4 fall;
   varying vec4 tint;
   void main(){
    float t=max(0.,age-fall.x),cloud=step(1.,fall.w),seed=fall.y;
    bool chip=position.y>-1.;float u=t/(chip?.69:mix(.29+.55*seed,1.1+seed,cloud));
    vec3 p=position;
    p.x+=(fall.z-.43)*t*1.81+.61*t*t;
    p.z+=t*(.12+.83*seed);
    p.y+=chip?-t*(.16+4.9*t):mix(t*(1.65+2.12*seed-4.9*t),(.52+seed*.7)*(1.-exp(-2.91*t))-.15*t*t,cloud);
    vec4 clip=projectionMatrix*modelViewMatrix*vec4(p,1.);
    float px=.5*surfacePx.y*projectionMatrix[1][1]/clip.w;
    gl_Position=clip;
    gl_PointSize=max(1.,px*mix(.023+.076*fall.w,(.15+.74*t)*fall.w,cloud));
    float a=smoothstep(0.,.068,t)*(1.-smoothstep(.28,1.,u));
    float lamp=exp(-2.3*abs(p.x-2.*floor(.5+p.x*.5)))*smoothstep(-1.9,-.4,p.y);
    tint=vec4(mix(vec3(.87,.922,1.),vec3(.19,.244,.34),night)+lamp*vec3(.44,.29,.096),a*mix(.89,.31,cloud));
   }`,
  fragmentShader:`varying vec4 tint;void main(){
   vec2 q=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(q,q));
   gl_FragColor=vec4(tint.rgb,tint.a*a*a);
  }`
 }));
 mist.frustumCulled=false;mist.renderOrder=4;rim.add(mist);
 let owner=null,last=-1,falling=false,bare=false,elapsed=-1,lastDepth=-1;
 function strip(value){
  if(value===bare)return;
  bare=value;
  for(let i=0;i<cap.count;i++){
   const x=cap.getX(i);
   cap.setY(i,bare&&x>-.85&&x<2.82?0:heights[i])
  }
  cap.needsUpdate=true
 }
 return ()=>{
  const n=S.snowTime;
  if(owner!==S||n<last||!n){falling=false;owner=S;last=n}
  if(last===postBreak-1&&n===postBreak&&!S.skyHold&&snowStation()){
   falling=true;elapsed=-1;saveRoad()
  }
  last=n;
  const t=falling?(n+snowFrac-postBreak)*.1:n>=postBreak?4:0;
  if(t>=4)falling=false;
  const visible=!!n&&snowStation()&&!citySky&&!tour.active&&!S.wet;
  rim.visible=visible;
  strip(visible&&t>.74);
  if(!visible)return;
  if(falling&&elapsed<1.23&&t>=1.23)ambientSound('snowLedge');
  mist.visible=t>.44&&t<3.93;age.value=t;
  const depth=air.value.w;
  snow.emissive.setScalar(.083-.071*skyNight());
  if(t===elapsed&&Math.abs(depth-lastDepth)<.002)return;
  elapsed=t;lastDepth=depth;
  for(let i=0;i<count;i++){
   const p=pieces[i],u=Math.max(0,t-p.release),bow=smooth(t,p.release-.55,p.release);
   const drop=Math.min(.626,u),land=Math.max(0,u-.626),settle=smooth(land,0,.23);
   const sway=.022*bow*Math.sin(13*Math.min(t,p.release)+i*.44);
   // Slide off the sign, free-fall to the steel landing at y=-2.054,
   // then crumble and spread against the rail instead of falling through it.
   const y=-.061+.086*depth-.071*bow+sway-.19*drop-4.905*drop*drop;
   drift.position.set(p.x+p.skid*drop,p.release>t?y:lerp(y,-2.054+p.size*.32,settle),p.z+.119*bow+.276*drop);
   drift.rotation.set(.27*bow+drop*2.9+p.turn*drop,drop*p.turn*.41,drop*p.turn*.44);
   drift.rotation.x=lerp(drift.rotation.x,pi,settle);drift.rotation.z*=1-settle;
   const stretch=p.width+.037+.063*settle;
   drift.scale.set(stretch,p.size*depth*(1-.34*settle),.207+.38*p.width+settle*.15);
   drift.updateMatrix();slabs.setMatrixAt(i,drift.matrix)
  }
  slabs.instanceMatrix.needsUpdate=true
 }
}
