// Salt water over the two steel approaches. All distances in metres.
// The dry shoulder and all three permanent camps retain their own material.
const tidalWalk=(()=>{
 const {apron,corner,extent,lip,rail,face,deckY}=dayPlanMod.crowd;
 // The toe plate and the inclined joint sit above the main deck. The
 // sentinel keeps open water opaque, also in the cut-out behind the rail.
 const shore=`
  uniform float tidalSide;
  float steelAt(vec2 q){
   float x=q.x*tidalSide;
   if(abs(x)<1.457&&q.y>=-4.11&&q.y<=-2.138)
    return ${deckY}+.166*clamp((q.y+4.11)/.46,0.,1.);
   if(x>=${apron}&&x<=${extent}&&q.y<=${face}&&q.y>=(x<${corner}?${lip}:${rail}))
    return ${deckY};
   return -10.;
  }
 `;
 // Work out the depth from the rasterised wave. Recomputing the whole
 // wave here would reveal its coarser silhouette in economy graphics.
 const water=`
   if(tidalSide!=0.&&p.y<.08){
    float depth=p.y-steelAt(p.xz);
    if(depth<.285){
     float edge=depth+.006*(pores-.5);
     float cover=smoothstep(.0,.218,edge);
     float lens=smoothstep(.0,.031,edge);
     float film=lens*(.13+.41*fr+.11*f);
     waterAlpha*=mix(film,1.,cover);
     float lace=(1.-smoothstep(.0,.047,abs(edge-.023)))*smoothstep(.49,.86,.71*f+.46*pores);
     result+=noct(vec3(.19,.235,.24))*lace;
    }
   }
 `;
 // The stamped ribs are 17 mm across. Fade their contrast before the
 // pattern becomes sub-pixel. The zinc wears off first at the crests.
 const steel=`
  uniform vec3 movingBeam;
  varying vec3 world,norm,base,local;
  vec2 lug(vec2 p){
   float span=max(fwidth(p.x),fwidth(p.y));
   p*=vec2(8.,16.);
   vec2 f=fract(p)-.5;
   float dir=mod(floor(p.x)+floor(p.y),2.)*2.-1.;
   float t=f.y+dir*.89*f.x;
   float r=length(vec2(t,max(abs(f.x)-.216,0.)*2.));
   float k=.068+span*8.;
   float ridge=(1.-smoothstep(.135-k,.15+k,r))*(1.-smoothstep(.012,.026,span));
   return vec2(ridge,ridge*clamp(t*6.,-1.,1.));
  }
  void main(){
   vec3 eye=cameraPosition-world;
   float d=length(eye);
   vec3 N=normalize(norm),V=eye/d;
   vec2 p=world.xz,uv=p+world.y*vec2(.318,1.53);
   float pit=wn(uv*124.);
   float grime=wn(uv*vec2(21.32,13.64))*.58+pit*.42;
   float stain=wn(uv*vec2(1.31,2.7))*.57+wn(uv*vec2(8.3,.72))*.43;
   float drip=wn(uv*vec2(57.,3.19))*.56+grime*.44;
   float h=seaLevel+displacement(p);
   // Leave a salt edge behind successive little crests. Sample the
   // previous crests in world space; the lip must stay put when panning.
   float trace=max(h,max(prior(p,.41),max(prior(p,.92),prior(p,1.43))));
   float datum=world.y+(.51-grime)*.037+(stain-.48)*.058;
   float soak=1.-smoothstep(.0,.086,datum-trace);
   float wet=1.-smoothstep(.0,.068,datum-h);
   float brine=(1.-smoothstep(.0,.032,abs(datum-trace-.05)))*(.24+.76*drip);
   float face=smoothstep(.84,.997,N.y);
   float deck=face*(1.-smoothstep(-.20,-.16,world.y));
   vec2 stamp=lug(local.xz)*deck*(1.-smoothstep(.16,.275,base.r));
   float seam=1.-smoothstep(.003,.015+min(.03,fwidth(uv.y)),abs(fract((uv.y+2.884)/1.12+.5)-.5));
   float tarnish=smoothstep(.62,.816,.45*stain+.55*drip+.138*brine+.12*seam*deck);
   vec3 zinc=base*(.47+.43*grime+.39*stain);
   zinc=mix(zinc,vec3(.144,.054,.018)*(.32+grime),tarnish);
   zinc=mix(zinc,vec3(.277,.302,.297),brine*.36);
   zinc*=1.-.38*soak-.23*wet;
   zinc*=1.-.57*seam*deck;
   zinc*=1.+.47*stamp.x+.74*stamp.y;
   // The top of the guard rail collects a little frozen spray. The
   // wheel track below stays scoured even when it is snowing.
   float frost=face*smoothstep(-.18,.12,world.y)*smoothstep(.31,.76,grime)*(1.-wet);
   zinc=mix(zinc,vec3(.315,.356,.369),.66*frost);
   vec3 sun=normalize(vec3(-.46,.91,-.71));
   vec3 tint=zinc*(.31+.34*max(0.,N.y)+.45*max(0.,dot(N,sun)));
   N=normalize(N+vec3(grime-.5,0.,pit-.5)*(.19-.098*wet)+vec3(.074,0.,.16)*stamp.y);
   float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
   vec3 reflection=reflect(-V,N);
   tint+=vec3(.09,.115,.129)*rim*(.24+.4*soak+.75*wet);
   tint+=vec3(.159,.17,.176)*wet*pow(max(0.,dot(sun,reflection)),33.);
   vec3 lamp=vec3(movingBeam.z,1.426,-4.767)-world;
   vec3 L=normalize(lamp);
   float pool=1./(1.+.29*dot(lamp,lamp));
   float glint=pow(max(0.,dot(L,reflection)),23.+135.*wet);
   float follow=exp(-.76*pow(abs(world.x-movingBeam.x),2.));
   vec3 col=noct(tint);
   col+=vec3(.212,.294,.367)*pool*(.29+.54*movingBeam.y*follow)*(.042+zinc+.91*glint*(.24+wet));
   float low=smoothstep(2.7,13.4,d);
   vec2 wind=world.xy*vec2(.68,2.6)+vec2(time*1.7,world.z*.25);
   float mist=.59*wn(wind)+.41*wn(wind*2.84);
   col=mix(col,noct(vec3(.187,.221,.252)*(.62+.63*mist)),(.07+.154*mist)+.704*low);
   gl_FragColor=vec4(col,1.);
  }`;
 // A strike stays behind at the point of contact. It is independent of
 // the broader wake following each person through knee-deep water.
 function init(parent,deck,uniforms,params){
  const mesh=deck.children[0],dry=mesh.material;
  const shared={...uniforms,movingBeam:rescueLight};
  const salt=new T.ShaderMaterial({
   uniforms:shared,vertexColors:true,vertexShader:dry.vertexShader,
   fragmentShader:params+`
    float prior(vec2 p,float lag){
     float t=time-lag;
     float datum=seaLevel+.078*(sin(.66*t)-sin(.66*time));
     return datum+shortWaves(p,t)-lag*.013;
    }
   `+steel
  });
  const count=24,ring=new T.PlaneGeometry(1.236,1.236,9,9).rotateX(-Q);
  const drops=Array.from({length:18},(_,i)=>new T.PlaneGeometry(2,2).translate(0,0,i+2));
  const quad=mergeGeometries([ring,...drops],false);
  const spray=new T.ShaderMaterial({
   uniforms:shared,transparent:true,depthWrite:false,
   vertexShader:params+`
    varying vec2 xy,world;
    varying float t,amplitude,water,drop;
    void main(){
     t=time-instanceMatrix[0].w;
     amplitude=instanceMatrix[1].w;
     drop=0.;
     if(position.z>1.){
      // Eject a few separate beads from the outside edge of the sole.
      // Each little arc starts at the level of this crest on impact.
      xy=position.xy;
      vec2 seed=vec2(position.z,instanceMatrix[3].x);
      float a=position.z*2.4+1.12*wh(seed);
      vec2 dir=vec2(cos(a),sin(a));
      float rise=(.63+.94*wh(seed+1.19))*(.54+.46*amplitude);
      float speed=.192+.75*wh(seed-1.34);
      float height=t*(rise-4.905*t);
      vec2 local=dir*(.069+t*speed)+vec2(.0,.057+.25*speed*t);
      world=(instanceMatrix*vec4(local.x,0.,local.y,1.)).xz;
      vec2 start=instanceMatrix[3].xz;
      float initial=seaLevel+.078*(sin(.66*(time-t))-sin(.66*time))+shortWaves(start,time-t);
      float y=initial+height;
      water=y-max(seaLevel+displacement(world),${deckY});
      vec4 eye=modelViewMatrix*vec4(world.x,y,world.y,1.);
      vec3 velocity=mat3(modelViewMatrix)*mat3(instanceMatrix)*vec3(dir.x*speed,rise-9.81*t,(dir.y+.25)*speed);
      float size=.0017+.0034*wh(seed+.31);
      vec2 axis=velocity.xy/max(.057,length(velocity.xy));
      eye.xy+=size*(axis*xy.y+vec2(-axis.y,axis.x)*xy.x)+.0052*velocity.xy*xy.y;
      drop=.41+.57*wh(seed+.708);
      gl_Position=t>.36?vec4(2.,2.,2.,1.):projectionMatrix*eye;
      return;
     }
     vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
     xy=position.xz;world=p.xz;
     p.y=seaLevel+displacement(world);
     water=p.y-(${deckY});
     p.y+=.011;
     gl_Position=t>1.13?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:params+`
    varying vec2 xy,world;
    varying float t,amplitude,water,drop;
    void main(){
     if(drop>0.){
      float edge=1.-smoothstep(.24,1.,length(xy));
      vec3 sun=noct(vec3(.587,.635,.672))+night*vec3(.087,.105,.132);
      gl_FragColor=vec4(sun,edge*amplitude*drop*smoothstep(0.,.024,water));
      return;
     }
     float age=clamp(t/1.13,0.,1.);
     float grit=wn(world*56.71);
     float run=wn(13.8*world+vec2(-1.71,.24)*time);
     vec2 q=xy-vec2(.0,.054+.077*age);
     float r=length(q*vec2(1.13,.89))+.073*(run-.5)+.018*(grit-.5);
     float wave=.089+.408*age*(1.42-.42*age);
     float x=r-wave;
     float ridge=exp(-71.*abs(x))+.49*exp(-66.*abs(x+.063));
     float hollows=exp(-20.*abs(x+.042));
     float w=wave*.64;
     float speck=smoothstep(.62,.831,.74*grit+.41*run)*exp(-15.*abs(r-w));
     float broken=smoothstep(.32,.77,.65*run+.48*grit);
     float bubbles=ridge*(.084+.89*broken)+speck*(1.-age)*.69;
     float mask=amplitude*(1.-age)*smoothstep(.001,.035,water);
     mask*=1.-smoothstep(.413,.561,r);
     vec3 col=mix(vec3(.009,.022,.029),vec3(.33,.405,.437),bubbles/(hollows*.47+bubbles+.001));
     gl_FragColor=vec4(noct(col)+night*bubbles*vec3(.025,.035,.056),mask*min(.57,.52*hollows+bubbles));
    }`
  });
  const marks=new T.InstancedMesh(quad,spray,count);
  marks.frustumCulled=false;marks.renderOrder=2;marks.visible=false;marks.count=0;
  marks.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(marks);
  const pose=new T.Matrix4();
  let cursor=0,last=-1e4;
  function set(side,t){
   if(side!==uniforms.tidalSide.value){
    uniforms.tidalSide.value=side;
    mesh.material=side?salt:dry;
    cursor=marks.count=0;last=-1e4
   }
   marks.visible=!!side&&t-last<1.13
  }
  function plant(x,z,yaw,t){
   const {seaLevel,windNow,tide,washCenter,burst}=uniforms;
   const depth=seaLevel.value+floatLine.height(x,z,t,tide.value,windNow.value,washCenter.value,burst.value)-deckY;
   const wet=dayPlanMod.crowd.heelWater(depth);
   if(wet>0&&Math.abs(x)<9.5&&depth<.42){
    pose.makeRotationY(yaw).setPosition(x,0,z);
    pose.elements[3]=t;
    pose.elements[7]=Math.sqrt(wet)*(1-T.MathUtils.smoothstep(depth,.154,.42));
    marks.setMatrixAt(cursor,pose);
    cursor=(cursor+1)%count;marks.count=Math.min(count,marks.count+1);
    marks.instanceMatrix.needsUpdate=marks.visible=true;last=t
   }
   return wet
  }
  // Salt and dry deck share a mesh at runtime. A non-rendered proxy lets
  // Three compile both materials without moving or recolouring the deck.
  const saltProxy=new T.Mesh(mesh.geometry,salt);
  return {set,plant,marks,saltProxy}
 }
 return {shore,water,init}
})();
