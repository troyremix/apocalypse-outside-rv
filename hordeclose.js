// Additional geometry on the closest evacuees uses the existing skinning atlas.
const rescueLight={value:new T.Vector2()};
const rescueSweep=(()=>{
 const smooth=T.MathUtils.smoothstep;
 // A broad, slowly panning inspection lamp on a folded tripod behind the queue.
 // Time is local to this event. No flashing or independent interval timers.
 function beam(t,active,low){
  const phase=1.12*t-2.51;
  const x=.26+1.82*Math.sin(phase);
  const level=active?smooth(t,.24,1.42)*(.28+.64*Math.pow(Math.cos(phase),2))*(low?.32:1):0;
  rescueLight.value.set(x,level)
 }
 function install(deck,procession,map,pack){
  const x=.582,z=-4.767,y=1.426,steel=0x3e433f;
  for(let j=0;j<3;j++){
   const a=j*tau/3;
   rod(deck,[x+.412*Math.cos(a),-.37,z+.412*Math.sin(a)],[x,.38,z],.023,steel,7)
  }
  cyl(deck,x,.81,z,.028,1.07,steel,.024,9);
  const head=group(procession,x,y,z);
  box(head,0,0,0,.386,.207,.218,0x4d514d);
  box(head,0,0,.11,.362,.181,.028,0x262c2a);
  for(let i=0;i<7;i++)box(head,-.159+.053*i,.108,0,.012,.021,.18,steel);
  for(let i=-2;i<=2;i++)box(head,.062*i,0,.145,.006,.161,.012,steel);
  box(head,0,0,.145,.34,.007,.012,steel);
  pack(head);
  const face=basic(0xc4d8dc);
  box(head,0,0,.128,.321,.136,.011,face);
  const halo=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true,
   color:0xbdd9e8,blending:T.AdditiveBlending}));
  halo.scale.set(3.6,2.42,1);halo.position.set(0,0,.155);head.add(halo);
  return ()=>{
   const power=rescueLight.value.y;
   head.rotation.y=Math.atan2(rescueLight.value.x-x,2.36);
   head.rotation.z=-.11;
   face.color.setRGB(.22+power*1.07,.27+power*1.29,.32+power*1.56);
   halo.material.opacity=power*.68
  }
 }
 // Ridges of a dented search crew helmet. The lamp housing and torn
 // chin strap are part of joint 2 and move with the actual skull.
 function helmet(loft,strand,shape){
  const paint=0xb38448,trim=0x302e27,band=0xc6bfa1;
  loft([[.141,.093,.117],[.148,.116,.139,.009],[.155,.115,.142,.009],[.163,.1,.118],
   [.18,.099,.115],[.196,.097,.114],[.217,.092,.105],[.24,.078,.09],[.253,.058,.068],[.259,.014,.023],[.26,.001,.002]],
   paint,42,(v,s,c,a,j)=>{
    v.y+=.014*s+.009*c;
    const dent=.004*Math.sin(a*7+j*.26)*Math.max(0,-s);
    v.x+=dent*s;v.z+=dent*c;
    return [j<2?trim:j===5?band:paint,.82+.18*Math.sin(a*8.7)]
   });
  for(const s of [-1,1]){
   strand([[s*.021,.207,.107,.004],[s*.021,.25,.075,.008],[s*.021,.262,0,.007],[s*.021,.237,-.086,.006],[s*.021,.203,-.109,.001]],paint);
   shape(.101*s,.142,.021,.013,.016,.012,trim);
  }
  shape(0,.195,.116,.043,.019,.033,trim,13);
  shape(0,.195,.132,.027,.008,.021,0x948b77,12);
  strand([[-.098,.148,.021,.007],[-.102,.06,.054,.005],[-.083,-.01,.074,.006],[-.088,-.024,.078,.002]],trim);
  shape(-.087,-.012,.077,.008,.005,.011,0x989182)
 }
 function coat(style,loft,strand,shape){
  const shell=style?0x34464a:0xb36336,web=0x33322d,trim=style?0x677778:0xd1c490;
  // The tape sits proud of the folded shell. It shares the same folds
  // across adjacent rows so it stays sewn into the vest during a reach.
  const profile=[[.179,.171,.127],[.212,.18,.134],[.256,.185,.137],[.301,.192,.147],
   [.312,.193,.149],[.346,.197,.15],[.354,.199,.151],[.401,.209,.148],[.451,.221,.137],[.481,.185,.117],[.501,.112,.093]];
  loft(profile,shell,40,(q,s,c,a,j)=>{
   const fold=.006*Math.cos(10*a+q.y*27)+.003*Math.sin(21*a+q.y*33);
   q.x+=fold*s;q.z+=fold*c;q.y+=.006*Math.sin(5*a+.35*j);
   const gap=c>.79&&Math.abs(s)<.16+.57*(q.y-.16);
   if(gap)q.z-=.044;
   return [gap?web:j===4||j===5?trim:shell,.9+fold*24]
  });
  for(const s of [-1,1]){
   strand([[s*.038,.175,.124,.006],[s*.046,.29,.147,.01],[s*.086,.414,.143,.016],[s*.088,.511,.083,.011]],web);
   strand([[s*.089,.499,.086,.007],[s*.074,.44,.14,.006],[s*.029,.341,.164,.005],[.021,.272,.162,.004]],trim)
  }
  if(!style){
   // Small laminated service pass, with a dark frame, image and two rules.
   const bar=(x1,x2,y,z,r,c)=>strand([[x1,y,z,r],[x2,y-.005,z,r]],c,7);
   bar(-.024,.066,.237,.163,.034,web);
   bar(-.021,.063,.237,.17,.031,0xbcb397);
   shape(.004,.238,.201,.014,.004,.017,0x505353);
   for(const y of [.25,.24,.23])bar(.028,.057,y,.202,.002,web)
  }
 }
 function sleeve(loft){
  loft([[-.208,.084,.086],[-.191,.084,.085],[-.178,.085,.086],[-.145,.088,.092],[-.14,.088,.09],[-.126,.088,.091]],
   0xa96a38,22,(q,x,c,t,i)=>[i===2||i===3?0xd6c79b:0x9c5730,.86+.19*Math.sin(t*7)])
 }
 const shade=`
   vec2 beamVec=world.xy-vec2(movingBeam.x,1.28);
   float beamFall=exp(-dot(beamVec,beamVec)*1.51)*movingBeam.y;
   float inFront=smoothstep(-5.3,-3.12,world.z);
   vec3 forward=normalize(vec3(.582,1.426,-4.767)-world);
   float edge=max(.0,dot(N,forward));
   vec3 search=vec3(.56,.694,.77)*beamFall*inFront;
   col+=search*(.028+edge*.123+.23*rim)*(.45+.84*rainStreak);
   // Pale sewn tape takes the warm reflected reading lamp and the colder edge.
   float tape=smoothstep(.305,.456,tint.g)*warm;
   col+=tape*(search*.36+vec3(.21,.176,.123)*lampsOn)*(.41+grime*.81);
   col+=vec3(.134,.084,.043)*warm*lampsOn*max(.0,tint.r-1.3*tint.b);
  `;
 return {beam,install,helmet,coat,sleeve,shade}
})();
