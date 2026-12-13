// The severed link behind the post office. World coordinates give the deck
// parallax against the distant skyline as the player walks along the window.
// Collapse the static survey, down to the hanging rods, into one draw.
{
 const works=new T.Group();
 let state=77419;
 const dice=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const concrete=0x717775,beam=0x414746,corroded=0x635144,steelwork=0x41494a,
       rub=0x202527,windowTint=0x233035,tarnish=0x796d55;
 // Two decks have slid off their bearings. Terraced core, crumbled asphalt
 // edges and randomly pulled lengths of exposed reinforcement at the cut.
 function approach(side,x,y,z,tilt){
  // Both approaches recede behind the station and the post office annex.
  const span=group(works,x,y,z,side<0?-.29:.184);
  span.rotation.order='YXZ';span.rotation.z=tilt;
  const block=(u,v,w,a,b,c,m,r)=>box(span,side*u,v,w,a,b,c,m,r);
  block(14.8,-.221,0,28.74,.43,6.9,concrete);
  block(14.96,-.006,0,28.92,.083,6.89,beam);
  for(const off of [-2.75,-1.49,0,1.49,2.75]){
   const start=dice()*.55;
   block(14.53+start,-.85,off,28.9,.88,.32,beam);
   block(14.53+start,-1.22,off,28.93,.16,.67,steelwork);
   if(dice()<.57)block(-.28,-1.37,off,1.41,.14,.32,corroded).rotation.z=side*.43
  }
  for(let i=0;i<23;i++){
   const t=-3.3+i*.3,u=dice()*.72;
   block(u,-.235,t,1.24,.28+dice()*.19,.32,concrete).rotation.z=.37*(dice()-.5);
   if(i%2===0)tube(span,[[side*u,-.176,t],[side*(u-.91),-.26,t+.06],
    [side*(u-1.45),-.46-dice()*.66,t-.06],[side*(u-1.54-dice()),-1.1-dice()*1.24,t+.18]],.027,corroded,7)
  }
  for(const edge of [-3.33,3.33]){
   for(let j=0;j<12;j++){
    const at=1.69+j*2.41;
    if(j!==1||side===1)block(at,.186,edge,2.38,.31,.26,concrete);
    if(j===0&&side<0)continue;
    block(at,.495,edge,.086,.93,.089,steelwork);
    if(j>0||side>0)block(at+.088,.88,edge,2.45,.106,.096,steelwork)
   }
   tube(span,[[side*1.23,.89,edge],[0,.75,edge+.11],[-side*1.15,.23,edge+.27],[-side*1.54,-.18,edge+.23]],.048,steelwork,9)
  }
  for(const at of [5.94,20.85]){
   // Piers stay vertical under the displaced girder.
   const pier=group(span,side*at,-1.36,0);pier.rotation.z=-tilt;
   box(pier,0,-.47,0,1.41,.92,7.41,concrete,.065);
   for(const dz of [-1.95,1.95]){
    box(pier,0,-8.6,dz,1.24,15.66,1.48,concrete,.058);
    box(pier,0,-1.52,dz,1.31,1.3,1.51,beam,.08);
    rod(pier,[0,-.77,dz*1.78],[0,-2.81,dz],.293,concrete,6)
   }
  }
  return span
 }
 const west=approach(-1,-3.3,-1.54,-30.7,-.177);
 const east=approach(1,3.08,.12,-32,.071);
 // The last shuttle rests at an angle across the eastbound lane. Its glazing
 // is missing in two bays; through the openings one can see the far rails.
 const bus=group(east,4.4,.044,-.31,.17);
 const shell=0x9b9888;
 box(bus,0,.72,0,7.44,.97,2.23,shell,.11);
 box(bus,0,.912,0,7.47,.301,2.25,0x844c37,.03);
 box(bus,0,2.466,0,7.5,.28,2.286,shell,.112);
 box(bus,.42,2.684,0,2.67,.22,1.56,0x727776,.057);
 for(const side of [-1,1]){
  for(const at of [-2.29,2.29]){
   cyl(bus,at,.409,side*1.069,.429,.267,rub,.429,13,Q);
   cyl(bus,at,.409,side*1.22,.212,.058,steelwork,.214,11,Q)
  }
  for(let i=0;i<7;i++){
   const x=-3.62+1.203*i;
   box(bus,x,1.785,side*1.054,.126,1.33,.14,shell);
   if(i<6&&i!==2&&(i!==4||side===-1))box(bus,x+.607,1.781,side*1.042,1.15,1.25,.052,windowTint);
   if(i>0&&i<6)box(bus,x+.34,1.394,side*.69,.13,.52,.61,steelwork,.042)
  }
  box(bus,side*3.64,1.73,0,.053,1.31,2.08,windowTint);
  box(bus,side*3.745,.524,0,.09,.193,2.31,steelwork);
  box(bus,-3.78,.79,side*.831,.059,.15,.31,tarnish);
  box(bus,0,1.24,side*1.085,7.27,.086,.11,rub)
  box(bus,0,2.02,side*1.08,7.28,.052,.066,steelwork);
  box(bus,-3.72,1.034,side*.98,.31,1.98,.12,beam).rotation.x=-.031;
  rod(bus,[-3.6,1.99,side*1.11],[-3.89,1.92,side*1.39],.037,steelwork,6);
  box(bus,-3.91,1.79,side*1.4,.089,.334,.17,beam)
 }
 box(bus,-3.73,2.249,0,.068,.266,2.11,steelwork);
 box(bus,-3.771,2.217,0,.029,.097,.89,tarnish);
 box(bus,-3.692,1.645,0,.069,1.09,.064,beam);
 // A door left open on the windward side.
 const leaf=group(bus,-3.39,1.335,1.13,-.95);
 box(leaf,.389,0,0,.817,2.07,.089,beam);
 box(leaf,.389,.36,.051,.68,1.08,.039,windowTint);
 box(leaf,.389,-.59,.055,.71,.65,.032,shell);
 for(const i of [1,2,3])box(bus,1.272,.603+i*.099,1.139,1.62,.054,.025,beam);
 // Bent lamp standard by the open joint, cable hanging under gravity.
 const pole=group(east,11.75,.047,3.11);
 pole.rotation.z=.135;
 tube(pole,[[0,0,0],[0,2.84,0],[-.62,4.35,0],[-1.31,4.71,0],[-2.63,4.71,0]],.081,steelwork,21);
 box(pole,-2.56,4.59,0,1.19,.251,.48,beam,.086).rotation.z=.19;
 tube(pole,[[-2.39,4.53,0],[-1.98,3.41,.22],[-2.34,2.56,.37],[-2.63,2.01,.35]],.029,rub,17);
 const van=group(west,-4.79,.42,.43,-.28);
 box(van,0,.18,0,4.18,.739,1.78,0x505951,.13);
 box(van,.11,.88,0,2.94,.754,1.65,windowTint,.17);
 box(van,.26,1.3,0,2.78,.148,1.69,concrete,.052);
 for(const x of [-1.41,1.41])cyl(van,x,-.059,0,.36,1.87,rub,.36,11,Q);
 works.updateMatrixWorld(true);
 const parts=[];
 works.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
  g.applyMatrix4(o.matrixWorld);g.deleteAttribute('uv');
  const colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 });
 const roadMat=new T.ShaderMaterial({vertexColors:true,uniforms:waveHit,
  vertexShader:`varying vec3 n,wp,base;
   void main(){
    wp=position;n=normal;base=color;
    gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
   }`,
  fragmentShader:environmentCode+`
   varying vec3 n,wp,base;
   void main(){
    vec3 N=normalize(n);
    vec2 uv=vec2(wp.x+.39*wp.z,wp.y);
    float streak=wn(uv*vec2(6.2,.47))*.69+.31*wn(uv*12.);
    float sky=smoothstep(-.39,.92,N.y+.17*(streak-.48));
    float exposure=(.47+.39*sky+.12*N.x+.11*streak)*(1.-.48*rain);
    vec3 c=base*exposure*(.58+.67*streak);
    float snow=max(squall.w,.88*shelterFront.w);
    c=mix(c,vec3(.53,.606,.654)*(.63+.37*streak),snow*smoothstep(.41,.89,sky));
    float roadFog=wn(vec2(uv.x*.17+windClock*.36,wp.y*.51+.99))-.5;
    float height=1.-smoothstep(-5.,1.72,wp.y+1.54*roadFog);
    float sweep=wp.x*.093-shelterFront.y+.66;
    float curtain=shelterFront.x*exp(-sweep*sweep)*(.57+.31*roadFog);
    float distanceFog=.057+.21*smoothstep(26.,48.,-wp.z)+.64*height+.095*roadFog;
    vec3 air=ambientFog()*(.73+.19*roadFog);
    air=mix(air,vec3(.117,.072,.047),cinder*.71+pall.z*.42);
    vec3 shaded=noct(c)+arc*(.08+.48*sky);
    gl_FragColor=vec4(mix(shaded,air,clamp(distanceFog+curtain,.07,1.)),1.);
   }`
 });
 const crossing=new T.Mesh(mergeGeometries(parts,false),roadMat);far.add(crossing);
 animators.push(()=>{crossing.visible=S.site===0&&!S.travel&&!S.detour&&!flight.active})
}
