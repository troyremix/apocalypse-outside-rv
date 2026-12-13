// Emergency tableaux use the outdoor project's weathering pass and a
// separate light group. Only the active incident (or its last remnant) draws.
const cordonLight={value:new T.Vector4()};
function cordonPhase(out,type,age,low){
 const ease=T.MathUtils.smoothstep;
 if(type==='infection'){
  const group=.5+.5*Math.cos(2.67*age-.453);
  // Two slow sweeps of the rotating lamps, then a dark interval.
  const power=group*group*(.73+.26*Math.cos(1.335*age));
  return out.set(ease(age,0,.73)*(low?.26:1)*power,0,ease(age,1.26,4.69),0)
 }
 if(type==='radiation'){
  const phase=age%16.7;
  const bank=ease(phase,2.18,7.26)*(1-ease(phase,8.56,14.86));
  return out.set(0,bank,0,1-2*ease(phase,2.41,9.12)+2*ease(phase,14.86,16.7))
 }
 return out.set(0,0,0,0)
}
function buildWatch(pack,glowMap,stencil){
 const both=[-1,1],types=['infection','virus','radiation'];
 const carbon=0x282c2c,tyre=0x202222,steel=0x62676a,alloy=0x929590,
       glass=0x243338,chalk=0xe0ddd1,putty=0x908b7f,ruby=0xab4231,
       leaf=0x54615b,brass=0xb0824b,ash=0x77685c,rust=0x784739;
 const amber=0xffb760,white=0xffdfae;
 const stages=new Map();
 function district(type){
  const scene=group(far),main=group(scene),detail=group(main),after=group(scene),lights=[],cloths=[];
  const near=group(far),motions=[];
  const state=cordonLight.value;
  const lit=(g,x,y,z,size,tint,before,settled,shape=null)=>{
   const light=group(g,x,y,z),m=basic(tint);
   if(shape)box(light,0,0,0,...shape,m);else ball(light,0,0,0,size,size,size,m,10);
   const halo=new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:tint});
   const s=new T.Sprite(halo);s.scale.setScalar(Math.max(size*19,.35));s.position.z=size*.75;light.add(s);
   lights.push({m,halo,tint,before,settled});
  };
  const pane=(g,x,y,z,w,h,angle=0,power=.965)=>{
   const frame=group(g,x,y,z,angle);
   lit(frame,0,0,.008,.116,amber,.004,power,[w,h,.018]);
   const cross=group(frame);
   for(let j of both){
    box(cross,0,j*h/2,.021,w+.04,.045,.046,carbon);
    box(cross,j*w/2,0,.021,.045,h,.046,carbon)
   }
   box(cross,.139*w,0,.026,.038,h,.062,carbon);box(cross,0,h*.183,.026,w,.042,.06,carbon);
   pack(cross)
  };
  function platform(g,x,z,w,d){
   const p=group(g,x,0,z);
   box(p,0,-.228,0,w,.453,d,steel,.029);
   box(p,0,-.251,d/2,w+.027,.091,.078,darkSteel);
   const len=Math.max(2,Math.ceil(w/2.53));
   for(let i=0;i<len;i++){
    const u=(i-(len-1)*.5)*(w/len);
    box(p,u,-1.974,d/2-.586,.324,3.511,.349,ash);
    for(let j of both)rod(p,[u,-1.681,d/2-.541],[u+j*.97,-.411,d/2-.646],.081,steel);
    box(p,u,-.124,d/2+.031,.227,.078,.035,brass)
   }
   for(let j of both)box(p,0,.008,j*(d/2-.38),w,.014,.096,putty);
   pack(p,.253)
  }
  const darkSteel=0x404444;
  function wheels(g,l,w,dy=.416){
   const ao=group(g,0,-g.position.y+.015,0);
   const shadow=basic(0x0a1014,{map:glowMap,transparent:true,opacity:.835,depthWrite:false});
   surface(ao,0,0,0,6.1,l*3.78,shadow,0,-Q);
   for(let i of both){
    cyl(g,0,dy,l*i,.137,w*2.028,carbon,.137,12,0,Q);
    for(let j of both){
     const x=w*j,z=i*l;
     surface(ao,x,.004,z,1.841,2.221,shadow,0,-Q);
     cyl(g,x,dy,z,dy,.336,tyre,dy,28,0,Q);
     cyl(g,x+j*.167,dy,z,.234,.048,alloy,.238,20,0,Q);
     cyl(g,x+j*.192,dy,z,.175,.052,darkSteel,.172,18,0,Q);
     cyl(g,x+j*.218,dy,z,.075,.047,alloy,.076,10,0,Q);
     for(let k=0;k<6;k++){
      const a=tau*k/6;cyl(g,x+j*.224,dy+.138*Math.sin(a),z+.138*Math.cos(a),.022,.036,putty,.023,7,0,Q)
     }
     ring(g,x+j*.181,dy,z,dy*.766,.018,carbon,0,Q,tau,28);
     ring(g,x+j*.182,dy,z,dy*1.086,.049,darkSteel,0,Q,pi,21)
    }
   }
  }
  function front(g,L,w,high,bus){
   const h=high+(bus?.139:0);
   box(g,0,h,L,2*w-.184,bus?1.27:.784,.076,carbon,.054);
   for(let i of both){
    box(g,i*(w*.5-.039),h,L+.029,w-.145,bus?1.184:.711,.038,glass,.042);
    rod(g,[i*(w-.17),h-.236,L+.058],[.056*i,h-.068,L+.058],.014,carbon,6);
    rod(g,[i*(w-.036),h+.211,L-.063],[i*(w+.306),h+.335,L+.072],.022,steel,7);
    box(g,i*(w+.223),h+.112,L+.088,.161,.393,.134,carbon,.043,2);
    box(g,i*(w+.227),h+.112,L+.157,.124,.352,.023,alloy,.017);
    const end=bus?L:L+.355;
    const lamps=group(g,i*(w-.236),.906,end+.073);
    box(g,i*(w-.236),.906,end+.071,.399,.23,.149,carbon,.039);
    lit(lamps,0,0,.086,.079,white,bus?.017:.463,bus?.411:.16,[.293,.113,.034]);
    box(g,i*(w-.075),.909,end+.166,.069,.112,.043,brass,.019)
   }
   if(!bus)L+=.355;
   box(g,0,.59,L+.061,2*w+.035,.234,.281,carbon,.049);
   box(g,0,.622,L+.218,2*w-.139,.036,.047,alloy);
   box(g,0,.494,L+.039,2*w-.156,.064,.243,steel);
   box(g,0,.93,L+.058,1.15,.356,.132,carbon,.046);
   for(let j=0;j<5;j++)box(g,0,.798+.059*j,L+.131,1.078,.018,.022,steel);
   stencil(g,0,.587,L+.24,.501,.139,bus?'N   017':'R   106','#c4b694','#3d372d')
  }
  function tape(g,x,y,z,len,h,clr){
   // A double-sided segmented ribbon, flexing between its tied endpoints.
   const cloth=group(g,x,y,z);
   const map=canvasMap(1024,64,(c,w,H)=>{
    c.fillStyle='#d6c9a4';c.fillRect(0,0,w,H);
    c.fillStyle=clr;
    for(let i=0;i<18;i++){
     c.beginPath();c.moveTo(i*62-39,64);c.lineTo(i*62-4,0);c.lineTo(i*62+27,0);c.lineTo(i*62-8,64);c.fill()
    }
    c.fillStyle='#593a2833';for(let i=0;i<1170;i++)c.fillRect((i*187)%w,(i*i*431)%H,2,6)
   });
   const geo=new T.PlaneGeometry(len,h,27,1);
   mesh(cloth,geo,new T.MeshStandardMaterial({map,roughness:.74,side:T.DoubleSide}),0,0,0);
   cloths.push({geo,len,h,ox:x})
  }
  function cordon(x,z,w,num=4){
   const post=group(detail,x,0,z),span=w/num;
   for(let i=0;i<=num;i++){
    const px=i*span-w/2;
    cyl(post,px,.567,0,.046,1.143,brass,.046,9);
    cyl(post,px,.074,0,.209,.146,tyre,.145,12);
    cyl(post,px,1.143,0,.072,.092,carbon,.075,8);
    for(let y of [.479,.796])cyl(post,px,y,0,.049,.101,chalk,.048,8);
    if(i<num)tape(post,px+span/2,1.033,0,span,.135,'#883c2f')
   }
   pack(post)
  }
  function tent(g,x,z,s,turn,restore){
   const shelter=group(g,x,0,z,turn);shelter.scale.setScalar(s);
   const cloth=0xa19881;
   box(shelter,0,.913,-1.743,4.27,1.84,3.57,cloth);
   const cover=new T.Shape();cover.moveTo(-2.19,1.76);cover.lineTo(2.19,1.76);cover.lineTo(0,2.8);cover.closePath();
   mesh(shelter,new T.ShapeGeometry(cover),cloth,0,0,.03);
   for(let j of both){
    box(shelter,1.064*j,2.288,-1.732,2.49,.089,3.884,cloth).rotation.z=-.429*j;
    rod(shelter,[2.15*j,.04,.027],[2.15*j,1.798,.03],.037,steel,7);
    rod(shelter,[2.17*j,1.813,.142],[0,2.827,.142],.032,chalk,7);
    rod(shelter,[2.132*j,1.787,.131],[2.686*j,.013,1.142],.016,putty,6);
    for(let l=0;l<5;l++)box(shelter,j*(.92+.243*l),.88,.057,.028,1.74,.03,ash);
    pane(shelter,1.375*j,1.102,.077,.899,.604,0,restore?.831:.413);
    box(shelter,j*.711,.86,.073,.162,1.832,.108,leaf)
   }
   box(shelter,0,.87,.059,1.333,1.79,.052,carbon);
   lit(shelter,0,1.181,.104,.172,amber,.044,.625,[1.227,1.133,.026]);
   for(let i of both)box(shelter,i*.438,.863,.167,.465,1.779,.048,cloth).rotation.z=.16*i;
   box(shelter,0,2.125,.063,.689,.656,.06,chalk);
   box(shelter,0,2.124,.102,.449,.128,.032,ruby);box(shelter,0,2.124,.108,.119,.44,.041,ruby);
   for(let j=0;j<7;j++)box(shelter,-1.916+j*.643,.187,.128,.076,.379,.082,alloy);
   pack(shelter)
  }
  // The close props sit on the outer edge of the RV's shoulder. They stay
  // in world metres while the valley, harbour and detours change scale.
  function plate(parent,x,y,z,hazard){
   const mount=group(parent,x,y,z),size=hazard?.736:.547;
   mount.rotation.z=hazard?-.132:.034;
   box(mount,0,0,0,size+.014,size+.014,.037,darkSteel,.023);
   box(mount,0,0,.024,size,size,.023,ash,.015);
   for(const a of both)for(const b of both)cyl(mount,a*size*.441,b*size*.442,.045,.013,.026,steel,.013,6,Q);
   pack(mount);
   const paint=canvasMap(512,512,c=>{
    c.fillStyle=hazard?'#c49c51':'#d9d2bc';c.fillRect(0,0,512,512);
    c.translate(256,256);c.strokeStyle=c.fillStyle=hazard?'#302922':'#84291f';
    c.lineWidth=11;c.strokeRect(-238,-238,476,476);
    const disc=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
    if(hazard){
     disc(0,0,32);c.rotate(pi);
     for(let j=0;j<3;j++){
      c.beginPath();c.arc(0,0,198,0,pi/3);c.arc(0,0,54,pi/3,0,true);c.closePath();c.fill();
      c.rotate(tau/3)
     }
    }else{
     // Offset circles produce the three open lobes of the worn notice.
     c.beginPath();c.arc(0,0,92,0,tau);c.lineWidth=27;c.stroke();
     for(let j=0;j<3;j++){
      c.beginPath();c.arc(0,-93,105,0,tau);c.arc(0,-127,76,0,tau);
      c.fill('evenodd');c.rotate(tau/3)
     }
     c.fillStyle='#d9d2bc';disc(0,0,26);
     for(let j=0;j<3;j++){c.fillRect(-7,-216,14,80);c.fillRect(-6,-68,12,56);c.rotate(tau/3)}
    }
    for(let i=1;i<4700;i++){
     const a=Math.sin(725*i)*250,b=Math.sin(216.1*i)*250;
     c.fillStyle=i%3?'#231c1544':'#e8dec52e';c.fillRect(a,b,2,1+(i%5)*(Math.abs(a)>219?4:1))
    }
   });
   const enamel=new T.MeshStandardMaterial({map:paint,roughness:.53,metalness:.19,emissiveMap:paint,emissive:0x443322});
   surface(mount,0,0,.037,size*.985,size*.985,enamel);
   motions.push(()=>enamel.emissive.setRGB(.094+.454*state.x,.069+.054*state.x,.047))
   return mount
  }
  function isolationGate(){
   const post=group(near,-1.15,0,-4.034,-.082),base=group(post);
   const lamp=x=>.199+state.x*x;
   // Motor cabinet, rain hood, hinge shaft, counterweight and receiving fork.
   box(base,0,.122,0,.452,1.856,.469,darkSteel,.034);
   box(base,0,.721,.015,.491,.743,.53,0x863f32,.037);
   box(base,0,1.108,.012,.539,.085,.591,steel,.022);
   for(let i=0;i<5;i++)box(base,0,.571+i*.044,.292,.331,.023,.027,carbon);
   for(const j of both){
    cyl(base,j*.156,1.421,-.087,.037,.693,alloy,.037,9);
    box(base,j*.159,.961,.298,.046,.173,.041,alloy,.009);
    cyl(base,3.04,1.12,j*.128,.033,.285,steel,.031,9)
   }
   cyl(base,3.04,.16,0,.091,1.75,steel,.074,12);
   box(base,3.04,.983,0,.188,.081,.358,tyre,.016);
   cyl(base,0,1.835,-.061,.105,.153,steel,.067,12);
   lit(post,0,1.951,-.061,.091,0xf47b46,()=>lamp(.994),0,[.141,.151,.139]);
   box(base,0,2.04,-.061,.178,.032,.172,carbon,.009);
   pack(base);
   plate(post,0,1.493,.022,false);
   const pivot=group(post,0,1.111,-.024);
   box(pivot,1.336,0,0,3.766,.174,.105,putty,.012);
   box(pivot,-.412,0,0,.397,.325,.166,steel,.031);
   for(let j=0;j<9;j++)box(pivot,.309+j*.328,0,.056,.15,.177,.017,ruby).rotation.z=-.35;
   for(const j of both)rod(pivot,[.311,j*.086,0],[3.186,j*.086,0],.011,alloy,6);
   cyl(pivot,0,0,.072,.127,.196,steel,.122,16,Q);
   cyl(pivot,0,0,.182,.071,.049,alloy,.073,8,Q);
   pack(pivot);
   for(const x of [.604,1.603,2.592])lit(pivot,x,0,.084,.032,0xd36445,()=>lamp(.49),0,[.074,.04,.02]);
   motions.push(t=>{
    const stop=Math.max(0,t-4.69);
    pivot.rotation.z=1.066*(1-state.z)+.032*Math.exp(-5*stop)*Math.abs(Math.sin(stop*12.61))
   })
  }
  if(type==='infection'){
   platform(main,-.5,0,14.42,8.16);
   const rescue=group(main,-.168,-.013,.224,.825);
   box(rescue,0,.674,0,2.13,.43,5.62,carbon,.075);
   box(rescue,0,1.516,-.874,2.29,2.194,3.824,chalk,.083,2);
   box(rescue,0,2.657,-.89,2.319,.153,3.79,chalk,.055,2);
   box(rescue,0,1.302,1.787,2.033,1.66,1.74,chalk,.096,2);
   box(rescue,0,.858,2.684,2.03,.782,.666,chalk,.087,2);
   box(rescue,0,2.172,1.828,2.094,.164,1.784,chalk,.062);
   for(let i of both){
    box(rescue,i*1.146,1.192,-.885,.03,.219,3.753,ruby);
    box(rescue,i*1.146,1.378,-.887,.029,.047,3.74,ruby);
    box(rescue,i*1.032,1.662,1.849,.035,.647,1.252,glass,.017);
    box(rescue,i*1.041,1.61,1.319,.041,.759,.061,carbon);
    box(rescue,i*1.033,1.174,1.477,.053,.051,.211,carbon);
    box(rescue,i*1.15,1.954,-.365,.041,.227,.82,ruby);
    box(rescue,i*1.152,1.954,-.365,.041,.825,.225,ruby);
    box(rescue,i*1.155,1.998,-1.742,.034,.532,1.056,carbon,.012);
    for(let l=0;l<4;l++)box(rescue,i*1.183,1.835+l*.114,-1.74,.018,.024,1.009,alloy);
    box(rescue,i*1.156,2.551,-.867,.031,.064,3.594,ruby);
    for(let j=0;j<4;j++)box(rescue,i*1.15,.713,-2.575+j*.937,.037,.195,.086,steel);
    lit(rescue,i*.592,2.379,2.216,.132,i<0?0xff5938:0x80b8d7,()=>i<0?.155+.791*state.x:.221+.235*state.x,0,[.51,.144,.218]);
    lit(rescue,i*1.118,2.707,-2.532,.083,0xff663e,()=>.154+.46*state.x,0)
   }
   box(rescue,0,2.291,2.205,1.799,.089,.206,carbon);
   box(rescue,0,2.779,-1.612,1.248,.155,1.116,steel,.037);
   for(let j=0;j<6;j++)box(rescue,0,2.878,-1.918+j*.127,1.021,.036,.052,carbon);
   wheels(rescue,1.734,1.009,.426);front(rescue,2.666,1.022,1.67,false);
   stencil(rescue,-1.178,.906,-1.339,1.471,.263,'急 救   106','#cccabe','#733021',-Q);
   pack(rescue,.091);
   tent(main,-4.664,-.081,.842,.167,false);
   tent(main,4.351,-.348,.848,-.117,false);
   lit(main,4.35,1.686,-.206,.075,amber,t=>.395+.143*Math.cos(t*1.844),0);
   cordon(-.2,3.497,11.976,5);isolationGate();
   for(let i of both){
    box(detail,4.286+i*.817,.806,2.95,.083,1.61,.088,darkSteel);
    lit(main,4.286+i*.817,1.637,2.951,.063,amber,.574,0)
   }
   box(detail,4.286,1.124,2.941,2.17,.794,.131,alloy);
   stencil(main,4.286,1.124,3.014,2.086,.72,'临 时 隔 离 线','#76362e','#dfd2b4');
   platform(after,0,-1.23,6.88,6.48);tent(after,-.269,.062,1.047,.18,true);
   stencil(after,-.269,1.81,.251,1.943,.278,'值 班 中','#4e6556');
  }
  if(type==='virus'){
   // Steel suspension, a mid-century two-door coach and the public address
   // array. The last passenger's luggage is still tied to the luggage rack.
   const coach=group(scene,-.541,-.014,-.51,1.024);
   const steelBlue=0x56696b;
   platform(main,-.57,-.57,13.97,8.64);
   platform(after,-.541,-.558,10.748,7.321);
   box(coach,0,.615,0,2.413,.482,8.347,carbon,.119,2);
   box(coach,0,1.742,0,2.435,2.339,8.314,steelBlue,.112,2);
   box(coach,0,2.174,.023,2.502,1.263,8.031,carbon,.047);
   box(coach,0,2.947,-.064,2.525,.286,8.367,putty,.092,2);
   box(coach,0,2.87,4.168,2.292,.303,.079,0x23282a);
   stencil(coach,0,2.868,4.213,1.904,.282,'疏 散 线    017','#332f2c','#ead2a0');
   for(let side of both){
    const x=side*1.235;
    for(let i=0;i<7;i++){
     const z=-3.47+i*1.101;
     pane(coach,x+side*.021,2.187,z,.994,.933,side*Q,.52+.217*Math.sin(i*4.97));
     box(coach,x+side*.032,2.146,z-.526,.047,1.164,.069,putty)
    }
    for(let i=0;i<10;i++)box(coach,x,1.026,-3.483+i*.759,.061,.491,.037,carbon);
    for(let y of [.726,1.373,1.515,2.796])box(coach,x,y,-.045,.098,.048,8.147,y===.726?darkSteel:brass);
    box(coach,x,1.489,3.32,.059,2.239,.934,putty);
    box(coach,x+side*.081,1.573,3.32,.035,2.197,.89,carbon);
    for(let j of both)box(coach,x+side*.116,1.769,3.317+j*.213,.041,1.632,.356,glass);
    for(let k=0;k<5;k++)box(coach,x+side*.137,.675+.049*k,3.32,.028,.023,.785,alloy);
    for(let j=0;j<6;j++)box(coach,x+side*.027,.861+j*.069,-3.39,.045,.029,1.007,carbon);
    for(let h of [3.193,3.412])rod(coach,[.88*side,h,-3.65],[.88*side,h,1.746],.031,alloy,8);
    for(let l=0;l<6;l++)box(coach,.88*side,3.257,-3.65+l*1.077,.033,.373,.036,steel);
    lit(coach,x+side*.041,2.947,3.973,.066,amber,.063,.677);
   }
   for(let i=0;i<6;i++){
    const luggage=box(coach,.194*Math.cos(i),3.33+.027*i,-3.141+.756*i,1.228,.49+.051*i,.611,i%2?ash:rust,.059,2);
    luggage.rotation.y=.034*Math.sin(i);
    tube(coach,[[-1.01,3.1,-3.154+.756*i],[-.571,3.712+.041*i,-3.144+.756*i],[.47,3.71+.041*i,-3.138+.756*i],[1.011,3.106,-3.127+.756*i]],.024,tyre,11)
   }
   wheels(coach,2.381,1.183,.486);front(coach,4.171,1.229,1.964,true);
   pack(coach,.073);
   for(let k=0;k<2;k++){
    const x=k?4.685:-5.567,z=k?-1.477:.926;
    cyl(detail,x,2.531,z,.1,5.24,alloy,.084,12);
    cyl(detail,x,.464,z,.238,.925,steel,.17,11);
    for(let i of both){
     const horn=group(main,x+.253*i,4.339+.148*i,z,.811*i);
     horn.rotation.x=.178;
     cyl(horn,0,0,.274,.117,.59,ash,.336,20,Q);
     cyl(horn,0,0,.572,.315,.043,carbon,.313,20,Q);
     ring(horn,0,0,.596,.347,.029,alloy);
     cyl(horn,0,0,.569,.081,.157,alloy,.094,16,Q);
     box(horn,0,0,-.131,.23,.245,.263,steel,.056);
     pack(horn)
    }
    box(detail,x,2.328,z,.608,.931,.36,leaf,.047);
    stencil(main,x,2.331,z+.193,.526,.233,'FM  07');
    tube(detail,[[x,2.772,z],[x+.404,2.978,z],[x+.163,3.46,z],[x,4.12,z]],.019,carbon,16);
    lit(main,x,5.171,z,.089,amber,.117,.014)
   }
   tube(detail,[[-5.56,4.951,.926],[-3.11,4.445,.375],[.711,4.037,-.539],[4.685,4.959,-1.477]],.018,carbon,22);
   tube(detail,[[-5.56,4.861,.926],[-3.12,4.08,.373],[-2.874,2.442,.191],[-2.667,1.54,.286]],.024,carbon,22);
   cordon(-.755,3.164,7.614,3);
  }
  function downwind(){
   const station=group(near,1.213,0,-4.316,-.184),pole=group(station);
   cyl(pole,0,.818,0,.061,3.355,steel,.044,14);
   cyl(pole,0,.173,0,.106,1.927,rust,.098,14);
   for(const h of [.931,1.821,2.047,2.364])cyl(pole,0,h,0,.078,.076,darkSteel,.08,12);
   for(const h of [1.112,1.637])box(pole,0,h,.031,.686,.049,.091,steel);
   for(const u of both)rod(pole,[u*.48,-.482,0],[0,.8,0],.037,steel,9);
   for(const z of [-.21,.21])rod(pole,[0,2.274,0],[-.293,2.274,z],.012,steel,6);
   ring(pole,-.293,2.274,0,.21,.017,steel,0,Q,tau,30);
   box(pole,0,2.495,0,.16,.051,.173,darkSteel,.009);
   lit(station,0,2.567,0,.066,amber,()=>.43*(1-.91*state.y),0);
   pack(pole,.26);
   const sign=plate(station,0,1.374,.113,true);
   // The mouth is fixed to its ring. Propagate a travelling wave down
   // the tapered canvas, with a frayed edge and a hole in the last seam.
   const N=36,M=22,indices=[],colors=[],positions=[],rings=[];
   for(let j=0;j<=N;j++){
    const v=j/N;
    const pigment=new T.Color(Math.floor(v*5)%2?0xb7ac92:0x88442b);
    for(let i=0;i<M;i++){
     const a=tau*i/M,idx=j*M+i,next=j*M+(i+1)%M;
     const f=.76+.224*Math.sin(a*6+v*4)+.12*Math.sin(21*i+5.69*j);
     const fray=j===N?.18*(.51+.49*Math.sin(i*22.7)):0;
     colors.push(pigment.r*f,pigment.g*f,pigment.b*f);
     positions.push(0,0,0);rings.push([v,Math.sin(a),Math.cos(a),f,fray]);
     if(j&&!(j>31&&i>16&&i<21))indices.push(idx-M,idx,next,next,next-M,idx-M)
    }
   }
   const shell=new T.BufferGeometry(),p=new T.Float32BufferAttribute(positions,3);
   p.setUsage(T.DynamicDrawUsage);shell.setAttribute('position',p);shell.setIndex(indices);
   shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   shell.boundingSphere=new T.Sphere(V(-1,0,0),1.62);
   mesh(station,shell,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92}),-.293,2.274,0);
   motions.push(t=>{
    const force=.38*gustForce()+.62*state.y;
    // Modulate phase, never the product of gust and elapsed time.
    // Otherwise a long stay makes the cloth whip faster.
    const phase=4.66*t+.51*Math.sin(1.36*t)+.69*force;
    sign.rotation.z=-.132+force*.058*Math.sin(9*t+.57*Math.cos(4*t));
    for(let i=0;i<rings.length;i++){
     const [v,u,w,f,fray]=rings[i],q=9.7*v-phase;
     const r=(.21-v*.133)*(1+v*(f-.85)*.48);
     const x=-(1.61+.182*force)*v-fray;
     const y=-(.613-.51*force)*v*v+v*(.092*Math.sin(q)+.041*Math.sin(2*q+.19));
     const z=v*(.217*Math.cos(q*.71)+.076*Math.sin(q*1.26));
     p.setXYZ(i,x,y+r*u,z+r*w)
    }
    p.needsUpdate=true;shell.computeVertexNormals()
   });
   // Separate dust sheets hide the cooling towers before they obscure the
   // sign itself. The front crosses the glass from right to left.
   const veil=new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,
    uniforms:{...horizon,wall:cordonLight,t:tm},vertexShader:geomV,
    fragmentShader:skyParams+`varying vec3 wp;uniform vec4 wall;uniform float t;
    void main(){
     vec2 wind=wp.xy*vec2(.59,1.38)+vec2(t*1.28,wp.z*.18+t*.21);
     float bank=wn(wind)*.53+wn(wind*2.42+t*.24)*.28+wn(wind*6.08-t*.451)*.133+wn(wind*13.43)*.057;
     float stripe=wn(wp.xy*vec2(3.46,35.)+vec2(t*9.65,t*.57));
     float swept=smoothstep(-2.,1.76,wp.x-wall.w*6.1+bank*3.6);
     float closeSheet=step(-3.12,wp.z);
     float dust=(.12+wall.y*(.32+swept*.51))*(.421+.88*bank);
     dust*=1.-.62*closeSheet;
     dust+=closeSheet*.52*smoothstep(.72,.92,stripe)*wall.y;
     vec3 c=vec3(.122,.081,.048)+vec3(.135,.106,.076)*bank*bank;
     gl_FragColor=vec4(noct(c),min(.94,dust)*(1.-smoothstep(8.,12.,abs(wp.x))));
    }`
   });
   for(const z of [-7.67,-2.551]){
    const o=surface(near,0,1.22,z,24,13,veil);
    o.renderOrder=z< -3?2:3
   }
  }
  if(type==='radiation'){
   // Hyperboloid profiles with open throats, ribbed skins, concrete piers
   // and two service catwalks. Dust colour is supplied by the weather pass.
   function condenser(x,z,scale){
    const g=group(main,x,0,z);g.scale.setScalar(scale);
    const shell=[[3.88,.844],[3.904,1.01],[3.82,1.481],[3.52,2.127],[3.02,3.187],[2.657,4.216],[2.373,5.282],[2.216,6.661],[2.247,7.723],[2.421,8.683],[2.702,9.493]];
    lathe(g,0,0,0,[...shell,[2.722,9.673],[2.467,9.673],[2.39,9.493],[2.069,7.613]],0x857e71,44);
    cyl(g,0,7.56,0,2.071,.044,tyre,2.071,43);
    cyl(g,0,-.76,0,4.115,1.793,darkSteel,4.119,40);
    for(let i=0;i<28;i++){
     const p=tau*i/28,u=Math.sin(p),v=Math.cos(p),a=tau*(i+1)/28;
     rod(g,[u*4,.091,v*4],[Math.sin(a)*3.766,1.26,Math.cos(a)*3.766],.083,alloy,7);
     rod(g,[u*3.982,.081,v*3.982],[u*3.794,1.18,v*3.794],.059,steel,7);
     if(i%2===0){
      tube(g,shell.map(([R,y])=>[u*(R+.013),y,v*(R+.013)]),.023,steel,15);
      rod(g,[u*2.684,9.597,v*2.684],[u*2.684,9.941,v*2.684],.021,alloy,6)
     }
    }
    for(let j of [0,4,8,10])ring(g,0,shell[j][1],0,shell[j][0]+.024,.047,j===4?rust:steel,Q);
    ring(g,0,9.951,0,2.68,.028,steel,Q);
    for(let j of both)lit(g,j*2.183,9.787,1.371,.121,0xff895d,t=>.095+.067*Math.cos(.75*t+j),.01);
    stencil(g,0,3.966,2.797,1.086,.651,'0'+(x>1?3:2),'#706956','#ddd0ae');
    pack(g,.291)
   }
   condenser(-4.418,-1.714,.938);condenser(3.77,-4.907,.716);downwind();
   platform(main,-.09,1.033,18.056,7.677);
   box(detail,-.961,1.603,2.412,7.461,3.24,3.279,ash,.068);
   for(let k=0;k<7;k++){
    box(detail,-4.192+k*1.076,1.537,4.056,.946,2.948,.052,steel);
    box(detail,-4.192+k*1.076,2.632,4.094,.831,.537,.069,glass);
    for(let l=0;l<4;l++)box(detail,-4.192+k*1.076,1.544+.176*l,4.127,.631,.069,.069,darkSteel)
   }
   stencil(main,-.963,.857,4.147,2.772,.691,'冷 却 站    02','#645747');
   for(let i=0;i<3;i++){
    const x=2.477+i*.886;
    tube(detail,[[x,.143,3.867],[x,3.34+i*.366,3.867],[x-.662,4.121+i*.355,3.489],[x-2.71,4.121+i*.355,2.71],[x-3.471,2.188,2.09]],.146,steel,24);
    for(let j=0;j<5;j++)cyl(detail,x,.371+.622*j,3.869,.189,.114,rust,.188,12)
   }
   const tower=group(scene,6.838,0,.467);
   for(let j=0;j<10;j++)for(let i=0;i<3;i++){
    const p=(k,n)=>[Math.sin(tau*k/3)*(.977-.069*n),n*1.011,Math.cos(tau*k/3)*(.977-.069*n)];
    const col=j%2?alloy:rust;
    rod(tower,p(i,j),p(i,j+1),.047,col,8);
    rod(tower,p(i,j),p(i+1,j+1),.032,col,6);
    rod(tower,p(i,j),p(i+1,j),.032,steel,6)
   }
   cyl(tower,0,10.685,0,.036,1.271,steel,.023,10);
   for(let i=0;i<3;i++){
    const y=5.941+i*1.54;
    cyl(tower,0,y,0,.737,.122,alloy,.737,20);
    rod(tower,[-1.06,y+.454,0],[1.119,y+.454,0],.032,steel);
    box(tower,(i%2?-.871:.928),y+.572,0,.152,.728,.111,chalk)
   }
   lit(tower,0,11.367,0,.167,0xff8044,t=>.096+.441*Math.pow(.5+.5*Math.sin(.822*t),8),.957);
   for(let j of both)lit(tower,j*.633,5.994,.413,.086,amber,.043,.886);
   pack(tower);
   platform(after,6.84,0,3.09,2.75);
  }
  if(detail.children.some(o=>o.isMesh))pack(detail);
  let last='';
  return {scene,near,step(t,resolved,age){
   near.visible=!resolved;
   if(!resolved)for(const sync of motions)sync(age);
   const key=S.site+'-'+(S.detour||0)+'-'+resolved;
   if(key!==last){
    last=key;main.visible=!resolved;after.visible=resolved;
    const sign=typeof lay==='function'&&lay()?.aim[0]<0?1:-1;
    if(resolved){
     const scale=type==='radiation'?.481:.538;
     scene.scale.setScalar(scale);scene.rotation.y=-.153;
     scene.position.set(type==='radiation'?6.82:8.03,-.782,-14.697)
    }else if(type==='radiation'){
     scene.scale.setScalar(1.268);scene.rotation.y=-sign*.138;
     scene.position.set(1.48*sign,-.995,-31.77)
    }else{
     const pier=S.site===1,scale=S.detour?.71:pier?.757:.96;
     scene.scale.setScalar(scale);scene.rotation.y=-sign*.178;
     scene.position.set((S.detour?5.264:pier?3.989:.665)*sign,-.413,S.detour?-9.22:pier?-8.86:-12.27)
    }
   }
   for(const {m,halo,tint,before,settled} of lights){
    const a=(resolved?settled:typeof before==='function'?before(t):before)*(.773+.227*skyNight());
    m.color.setHex(tint).multiplyScalar(.041+a*3.396);halo.opacity=a*.837
   }
   if(!resolved)for(const {geo,len,h,ox} of cloths){
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let i=0;i<p.count;i++){
     const u=uv.getX(i),v=uv.getY(i),edge=Math.sin(pi*u);
     const wind=Math.cos(u*8.77+ox+t*3.864)*(.06+.092*gustForce());
     p.setY(i,(v-.5)*h-edge*(.147+.047*Math.cos(t*3.13+u*8.+ox)));
     p.setZ(i,edge*wind+.034*(v-.5)*Math.sin(11*u+ox+3.1*t))
    }
    p.needsUpdate=true
   }
  }}
 }
 let previous=null,key=null,age=0;
 animators.push((t,dt)=>{
  const resolved=!S.event&&!S.detour,kind=resolved?here().trace:S.event?.kind;
  if(key!==S.event){key=S.event;age=0}
  if(!inMotion)age+=dt;
  const hide=S.travel||flight.active||tour.active;
  cordonPhase(cordonLight.value,!hide&&!resolved?kind:'',age,tour.lowFlash);
  if(previous&&(hide||stages.get(kind)!==previous)){previous.scene.visible=previous.near.visible=false;previous=null}
  if(hide)return;
  if(!types.includes(kind))return;
  if(!stages.has(kind))stages.set(kind,district(kind));
  previous=stages.get(kind);previous.scene.visible=true;previous.step(t,resolved,age)
 })
}
