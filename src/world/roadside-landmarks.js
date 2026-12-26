// Eight optional pull-offs. Geometry is built only on first arrival. The
// interactive object and the guide's sight line use the same world anchor.
function buildScenery(pack,glowMap,stencil,hull,reflection){
 const cache=new Map(),sides=[-1,1];
 const dark=0x2e3436,alloy=0x666e70,moss=0x465e55,rust=0x914e36,ink=0x20282a,
       ash=0x918b7d,canvas=0xc2bca5,ochre=0xbf8444,rubber=0x1d1f20,walnut=0x755742;
 const amber=0xffbf74,aqua=0x8bcfbe,red=0xff5c31;
 function create(n){
  const [X,Y,Z]=turnouts[n-1].aim;
  const root=group(far,X,Y,Z,Math.atan2(-X,-Z));
  const floor=-1.15-Y;
  const fixed=group(root),art=group(root),prises=group(root),lit=[],updates=[];
  const focus={id:n,point:V(X,Y,Z)};
  // The flood shader and the rescue hull use this same world-space surface.
  // Probe the footprint in local axes, so the low side dips into a passing wave.
  function ride(body,keel){
   const c=Math.cos(root.rotation.y),s=Math.sin(root.rotation.y);
   return (t,sea)=>{
    const tide=horizon.tide.value,gust=gustForce();
    const h=(x,z)=>floatLine.height(X+c*x+s*z,Z-s*x+c*z,t,tide,gust,0,0);
    const a=h(-.46,0),b=h(.46,0),f=h(0,.36),k=h(0,-.36);
    const y=sea+(a+b+f+k+2*h(0,0))/6;
    body.position.y=y+keel-Y;
    body.rotation.set(Math.atan2(k-f,.72)*.68,0,Math.atan2(b-a,.92)*.74);
    focus.point.set(X,y+keel,Z)
   }
  }
  let seed=47154+n*803;
  const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const signal=(g,x,y,z,R=.057,tint=amber,on=1,off=.42,phase=0)=>{
   const mount=group(g,x,y,z),m=basic(tint);
   ball(mount,0,0,0,R,R*1.056,R,m,10);
   const light=new T.SpriteMaterial({map:glowMap,color:tint,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
   const halo=new T.Sprite(light);halo.position.set(0,0,R*.85);halo.scale.setScalar(18*R);mount.add(halo);
   const lamp={m,light,tint,on,off,phase,mount,voltage:1};
   lit.push(lamp);return lamp
  };
  const bolt=(g,x,y,z,R=.027,c=ash)=>cyl(g,x,y,z,R,.052,c,R,7,Q);
  function railing(g,x,y,z,L,rot=0){
   const fence=group(g,x,y,z,rot),count=Math.ceil(L/1.73);
   for(let j=0;j<=count;j++){
    cyl(fence,j*L/count,.511,0,.038,1.052,alloy,.037,7);
    box(fence,j*L/count,.055,0,.148,.091,.132,dark)
   }
   for(let h of [.53,1.02])rod(fence,[0,h,0],[L,h,0],.043,dark,8);
   pack(fence)
  }
  function stripes(g,x,y,z,L,H,angle=0){
   const bar=group(g,x,y,z);bar.rotation.z=angle;
   box(bar,0,0,0,L,H,.128,canvas,.015);
   for(let i=-L*.5+H*.42;i<L*.5-H*.37;i+=H*.97)
    box(bar,i,0,.068,H*.43,H*1.028,.031,rust).rotation.z=-.39;
   for(let j of sides)bolt(bar,j*(L*.5-.091),0,.086);
   pack(bar);return bar
  }
  function railLamp(g,x,y,z,k=1){
   const p=group(g,x,y,z);p.scale.setScalar(k);
   cyl(p,0,1.871,0,.067,3.87,alloy,.044,9);
   cyl(p,0,.38,0,.165,.78,dark,.121,9);
   tube(p,[[0,3.78,0],[0,4.023,0],[.218,4.181,0],[1.38,4.22,0]],.044,alloy,12);
   box(p,1.36,4.168,0,.686,.132,.323,dark,.034);
   box(p,1.36,4.086,0,.532,.041,.278,canvas);
   signal(p,1.36,4.024,0,.077,amber,.81,.45);pack(p);return p
  }
  function bollard(g,x,y,z){
   cyl(g,x,y+.356,z,.077,.739,ochre,.073,12);
   for(let i=0;i<2;i++)cyl(g,x,y+.47+i*.14,z,.082,.058,canvas,.082,12);
   cyl(g,x,y+.05,z,.135,.095,dark,.13,12)
  }
  function pedestal(g,w,h,z,top=0){
   const b=floor-.08;
   box(g,0,(top+b)*.5,z,w,top-b,h,alloy,.047);
   box(g,0,top,z,w+.12,.093,h+.126,ash);
   for(let i=-w*.438;i<w*.459;i+=1.245)box(g,i,(top+b)*.5,z+h*.5,.117,top-b,.091,dark)
  }
  function awning(g,x,y,z,w,d,base,coat){
   for(const a of sides)for(const j of sides){
    box(g,x+a*w*.44,(y+base)*.5,z+j*d*.39,.123,y-base,.122,coat);
    rod(g,[x+a*w*.44,y-.535,z+j*d*.39],[x+a*(w*.44-.52),y,z+j*d*.39],.032,coat,7)
   }
   box(g,x,y,z,w,.116,d,coat);
   for(let i=0;i<w/.29;i++)box(g,x-w*.5+.071+i*.29,y+.077,z,.039,.053,d,alloy);
   for(let j of sides)box(g,x,y-.03,z+j*d*.5,w,.183,.092,coat)
  }
  function trunk(g,x,y,z,w,c){
   box(g,x,y,z,w,.598,.544,c,.058,2);box(g,x,y+.252,z,w+.063,.163,.593,c,.035);
   box(g,x,y+.179,z,w+.07,.034,.594,rubber);
   for(let i of sides){
    box(g,x+i*w*.362,y+.149,z+.311,.081,.164,.043,alloy,.011);
    bolt(g,x+i*w*.362,y+.171,z+.343,.017);
    box(g,x+i*(w*.5+.024),y+.04,z,.054,.101,.283,alloy,.019)
   }
  }
  function ringBuoy(g,x,y,z){
   ring(g,x,y,z,.316,.085,0xb75334,0,0,tau,30);
   for(let j=0;j<4;j++){
    ring(g,x,y,z,.316,.089,canvas,0,0,.356,5).rotation.z=j*Q-.177;
    const u=j*Q+.176,v=u+Q-.352,w=(u+v)*.5;
    tube(g,[[x+.354*Math.cos(u),y+.354*Math.sin(u),z],[x+.44*Math.cos(w),y+.44*Math.sin(w)-.04,z+.016],[x+.354*Math.cos(v),y+.354*Math.sin(v),z]],.013,ash,9)
   }
  }
  // A fixed enamel water staff can be read even when the structure behind it lists.
  function gauge(x,y,z){
   cyl(fixed,x,y+.094,z,.082,4.052,rust,.074,12);
   box(fixed,x,y+.803,z+.126,.231,2.313,.086,canvas,.009);
   for(let j=-3;j<20;j++){
    box(fixed,x-.114+(j%5?.053:.104),y+j*.1,z+.174,j%5?.104:.208,.039,.014,j<10?ink:rust);
    if(!(j%5))box(fixed,x-.094,y+j*.1+.052,z+.174,.038,.079,.014,j<10?ink:rust)
   }
   cyl(fixed,x,y+2.094,z,.124,.114,alloy,.129,12)
  }
  if(n===1){
   // Only the top of a subway stairwell still clears the waves.
   const rails=[],posts=[],dots=V();
   const metro=group(root,-2.24,-.645,-1.753,.117);
   for(let j of sides){
    const x=j*1.79;
    box(metro,x,-.61,-.42,.215,1.73,4.36,ash);box(metro,x,.261,-.42,.266,.12,4.41,alloy);
    cyl(metro,x,1.515,-1.616,.094,3.13,moss,.079,12);
    for(let k=0;k<5;k++)cyl(metro,x,.586,-2.32+k*.898,.036,.71,moss,.032,8);
    rod(metro,[x,.934,-2.398],[x,.934,1.343],.055,moss,9);
    rails.push(signal(metro,x,.976,1.27,.081,aqua,1,.09));
    // Track canopy, bolted shoes and a broken rib on the rear side.
    rod(metro,[x,2.16,-1.616],[x,2.92,-2.742],.052,alloy,8);
    rod(metro,[x,2.94,-1.616],[x,2.94,-5.06],.077,moss,8);
    cyl(metro,x,.83,-4.969,.079,4.32,moss,.067,10);
    for(const h of [2.32,2.9])bolt(metro,x,h,-1.413,.045)
   }
   box(metro,0,2.636,-1.619,3.934,.847,.23,moss,.038);
   const lastTrain=stencil(metro,0,2.64,-1.494,3.71,.702,'白 鸟 湾    /    末 班 车','#204039');
   box(metro,0,3.106,-1.613,4.127,.114,.433,alloy);
   for(let j=0;j<4;j++)box(metro,-1.352+j*.81,-.086,.817,.312,.89,.314,alloy,.049);
   for(let j=0;j<7;j++){
    const z=-1.81-j*.507,top=3.36-.038*j;
    tube(metro,[[-1.95,2.998,z],[-.89,top-.036,z],[0,top,z],[1.14,top-.127,z],[1.918,2.97,z]],.042,alloy,16);
    for(const side of sides){
     if(j===4&&side===1||side<0&&j>4)continue;
     box(metro,.95*side,(3.018+top)*.5,z,1.973,.034,.488,j%2?moss:0x394b49).rotation.z=-side*(top-2.981)*.53
    }
   }
   box(metro,-1.782,1.486,-1.492,.374,.56,.093,alloy,.018);
   ringBuoy(metro,-1.782,1.519,-1.317);
   tube(metro,[[-1.811,2.218,-1.55],[-1.25,1.963,-1.58],[-.76,2.124,-1.54],[-.222,1.413,-1.489],[-.173,1.072,-1.396]],.015,rubber,20);
   for(const x of [-1.21,1.21]){
    box(metro,x,3.127,-1.287,.44,.057,.31,dark,.014);
    signal(metro,x,3.036,-1.214,.06,amber,.68,0)
   }
   pack(metro);
   const lamp=railLamp(fixed,3.85,-2.1,-6.54,1.32);
   gauge(1.298,-.66,-2.24);
   for(let j=0;j<3;j++){
    const buoy=group(root,2.014+j*2,.127-j*.12,-1.21-j*2,.18*j);
    buoy.rotation.z=-.23+j*.18;
    cyl(buoy,0,-.68,0,.064,3.56,dark,.06,9);
    box(buoy,0,.605,0,.453,1.25,.38,ink,.058);
    for(let v=0;v<3;v++){
     const y=.992-v*.383;
     cyl(buoy,0,y,.212,.147,.111,dark,.15,14,Q);
     // Visors keep the exposed lens distinct from the black traffic head.
     box(buoy,0,y+.145,.296,.283,.035,.182,dark,.012);
     if(!v)posts.push({buoy,lens:signal(buoy,0,y,.273,.099,red,.68,.51,j+.12)})
    }
    pack(buoy)
   }
   const suitcase=group(prises,0,-.054,0,-.159);
   box(suitcase,0,0,0,1.232,.792,.451,0x975333,.092,3);
   box(suitcase,0,0,.116,1.245,.804,.045,walnut,.016);
   for(let j of sides){
    box(suitcase,j*.369,0,0,.083,.808,.465,0x4e3024,.011);
    box(suitcase,j*.367,.264,.242,.105,.123,.036,ochre,.011);
    for(let k of sides)box(suitcase,j*.561,k*.345,.202,.121,.119,.068,ochre,.025)
   }
   tube(suitcase,[[-.168,.398,0],[-.157,.536,0],[.167,.536,0],[.183,.398,0]],.033,walnut,11);
   stencil(suitcase,.08,.063,.239,.342,.177,'07 / BAY','#e0c193','#593c2a');
   for(let j=0;j<5;j++)box(suitcase,0,-.455,-.452+j*.221,1.598,.164,.206,walnut,.018);
   pack(suitcase,.21);
   const moveCase=ride(prises,.507);
   updates.push((t,done,sea)=>{
    const {loss,sag,lean}=layAge;
    metro.position.y=-.645-.736*sag;metro.rotation.z=-.326*lean;
    lamp.rotation.z=.207*lean;
    for(let j=0;j<posts.length;j++){
     const {buoy,lens}=posts[j],amount=T.MathUtils.smoothstep(sag,j*.14,.7+.15*j);
     buoy.position.y=.127-j*.12-.658*amount;
     buoy.rotation.z=-.23+j*.18-amount*(1.27-.036*j);
     lens.voltage=1-T.MathUtils.smoothstep(loss,j*.31,.36+j*.31)
    }
    for(const l of rails)l.voltage=T.MathUtils.smoothstep(l.mount.getWorldPosition(dots).y-sea,.013,.189);
    lastTrain.value=done?.61:0;
    prises.visible=!done;
    hull.set(X,Z,root.rotation.y+suitcase.rotation.y,done?0:-1);
    if(done)metro.localToWorld(focus.point.set(0,2.634,-1.436));
    else moveCase(t,sea);
    reflection.set(focus.point.x,focus.point.y,focus.point.z,done?-.78:0)
   })
  }else if(n===2){
   // Frosted road-maintenance trailer, cooler wedged under a fallen boom.
   const flat=group(root,0,-.493,-.329,-.068);
   box(flat,0,-.122,0,3.56,.28,1.83,dark,.042);
   box(flat,0,.042,0,3.674,.097,1.871,alloy);
   for(let j of sides){
    for(let k of sides){
     const x=j*1.167;
     cyl(flat,x,-.722,k*.874,.536,.332,rubber,.529,22,Q);
     cyl(flat,x,-.722,k*1.06,.317,.086,alloy,.303,14,Q);
     for(let v=0;v<6;v++)bolt(flat,x+.169*Math.sin(v*tau/6),-.722+.169*Math.cos(v*tau/6),k*1.116,.034)
    }
    box(flat,j*1.727,.569,0,.091,1.07,1.81,alloy);
    box(flat,1.16*j,-.386,0,.194,.393,1.71,ink);
    rod(flat,[1.17*j,-.652,.87],[1.17*j,-.652,-.87],.131,dark,10);
    ball(flat,1.162*j,-1.287,1.043,.889,.207,.431,0xbdc6c9,16);
    for(let i=0;i<4;i++)ball(flat,1.176*j-.437+r()*.842,-1.217,1.039+r()*.219,.237+r()*.23,.144+r()*.127,.164+r()*.12,0xd8dee0,10);
    box(flat,j*1.502,-.148,.962,.246,.164,.089,rust);
    signal(flat,j*1.502,-.12,1.056,.054,red,.21,.69,1.23)
   }
   stripes(flat,0,-.135,.957,2.024,.211);
   box(flat,0,.602,-.863,3.53,1.067,.096,dark);
   for(let j=0;j<4;j++)box(flat,0,.178+j*.254,-.798,3.52,.036,.062,alloy);
   pack(flat);
   trunk(prises,0,-.056,0,1.256,0x245e99);
   box(prises,0,.242,0,1.346,.151,.661,0xe4e3d9,.035);bolt(prises,0,-.095,.3,.071,canvas);
   const boom=stripes(root,.185,.697,.36,4.25,.333,-.201);
   box(fixed,-1.662,.304,.355,.186,1.449,.307,ochre);
   for(let j=-3;j<=3;j++){
    const x=j*3.08+1.371;
    stripes(root,x,-.617,-3.284,2.936,.344,.062*Math.cos(j));
    for(let k of sides)box(fixed,x+k*1.18,-1.194,-3.283,.147,1.494,.191,alloy)
   }
   for(let j=0;j<14;j++){
    const x=(r()-.5)*19;ball(fixed,x,floor+.05,-2.22-r()*3.51,.72+r()*2.47,.23+r()*.589,1.25,0xbec9cf,10)
   }
   railLamp(fixed,-6,floor,-3.54);cyl(fixed,3.484,-.26,-2.93,.091,3.83,alloy,.091,10);
   stencil(fixed,3.484,1.515,-2.83,2.89,.81,'北  线   /   72','#354d56');
   updates.push((t,done)=>{prises.visible=!done;boom.rotation.z=done?.415:-.201;boom.position.y=done?1.782:.697})
  }else if(n===3){
   // A tapered fabric windsock articulates in six sections. Approach lights
   // wake in sequence on the runway when the receiver comes back online.
   cyl(fixed,0,-.713,0,.083,3.963,alloy,.074,12);
   cyl(fixed,0,floor+.22,0,.357,.441,dark,.211,12);
   box(art,0,0,0,.955,1.149,.466,moss,.061,2);
   box(art,0,.005,.241,.845,.972,.041,alloy,.023);
   for(let j=0;j<6;j++)box(art,-.086,-.311+.061*j,.266,.492,.028,.027,dark);
   stencil(art,0,.307,.268,.67,.228,'RWY  16 L');
   signal(root,.275,.015,.287,.061,aqua,.94,.02);
   for(let j of sides)bolt(art,j*.352,.395,.265);
   const sock=group(root,.049,1.179,0);
   ring(art,.025,1.179,0,.414,.024,alloy,0,Q);
   for(let j of sides)rod(art,[.04,1.179+j*.405,0],[-.349,1.178,.01],.018,alloy);
   const sections=[];
   let parent=sock;
   for(let j=0;j<7;j++){
    const link=group(parent,j?.417:0,0,0);
    cyl(link,.213,0,0,.411-j*.046,.444,j%2?canvas:0xb25437,.365-j*.046,18,0,-Q);
    pack(link);sections.push(link);parent=link
   }
   for(let j of sides)for(let k=0;k<13;k++){
    const x=-j*4.832+4.708-.707*k,z=-4.517-k*2.47;
    box(fixed,x,floor+.17,z,.24,.566,.236,alloy);
    box(fixed,x,floor+.006,z,.587,.123,.587,ink);
    signal(root,x,floor+.521,z,.092,k>9?red:amber,.964,0,-k-1);
    if(j>0)box(fixed,x+4.817,floor+.021,z,.17,.03,1.297,canvas)
   }
   for(let i=0;i<2;i++)bollard(fixed,(i*2-1)*.914,floor,.35);
   let epoch=-1;
   updates.push((t,done)=>{
    if(!done)epoch=-1;else if(epoch<0)epoch=t;
    for(const l of lit)if(l.phase<0)l.on=smooth(t-epoch,.081*(-l.phase));
    sock.rotation.y=-.248+.236*Math.sin(t*.93);
    sections.forEach((b,i)=>{b.rotation.z=.151*Math.sin(t*4.27-i*.974)-.051-(i?.004:.134*(1-gustForce()));b.rotation.y=.064*Math.cos(t*3.55-i*.931)})
   })
  }else if(n===4){
   pedestal(fixed,6.842,3.293,-.92,-1.308);
   railing(root,-3.14,-1.264,-1.89,6.281);
   for(let j of sides)railing(root,3.148*j,-1.264,.648,2.531,Q);
   const scope=group(root,0,.016,0,-.528);
   cyl(fixed,0,-.885,0,.142,.801,alloy,.108);
   cyl(fixed,0,-1.175,0,.351,.141,dark,.304);
   cyl(fixed,0,-.479,0,.212,.183,moss,.211);
   for(let i of sides){
    box(scope,i*.398,-.186,0,.101,.656,.194,alloy,.032);
    cyl(scope,i*.461,0,0,.148,.064,ochre,.139,16,0,Q);
    cyl(scope,i*.153,0,.136,.164,.777,moss,.128,18,Q);
    cyl(scope,i*.153,0,.524,.129,.117,ink,.128,16,Q);
    cyl(scope,i*.153,0,.592,.083,.049,0x648388,.069,16,Q);
    ring(scope,i*.153,0,.608,.107,.018,alloy)
   }
   box(scope,0,.038,-.14,.694,.487,.592,moss,.104,3);
   stencil(scope,0,.196,.193,.427,.133,'VISTA   04','#7e704f');
   pack(scope);
   box(fixed,1.652,-.618,0,.089,1.364,.087,alloy);
   stencil(fixed,1.652,.092,.057,1.677,.578,'云 顶   2 804 m','#5a5340');
   for(let i=0;i<15;i++){
    const x=(r()-.5)*18;
    ball(fixed,x,floor-.774,-3.52-r()*5.39,1.41+r(),.91+r()*1.62,2.545,0x5e615c,8)
   }
   for(let j=-3;j<=3;j++)signal(root,j*.922,-.226,-1.9,.054,amber,.88,.04);
   updates.push((t,done)=>{scope.rotation.y=done?.493:-.528;scope.rotation.x=done?.149:-.055})
  }

  else if(n===5){
   // A moored bell buoy, with a second much taller shore beacon.
   const float=group(root),buoy=group(float);
   cyl(buoy,0,-.742,0,.412,.489,moss,.741,22);
   cyl(buoy,0,-.454,0,.749,.123,dark,.76,22);
   cyl(buoy,0,-.351,0,.714,.154,0x3c7f66,.555,24);
   ring(buoy,0,-.302,0,.564,.025,alloy,Q);
   for(let j=0;j<4;j++){
    const a=j*Q+.568,x=Math.sin(a),z=Math.cos(a);
    rod(buoy,[x*.414,-.272,z*.414],[x*.247,.687,z*.247],.045,moss,8);
    rod(buoy,[x*.394,-.271,z*.394],[z*.236,.687,-x*.236],.018,alloy,6)
   }
   cyl(buoy,0,.705,0,.379,.073,moss,.323,18);
   cyl(buoy,0,1.017,0,.326,.156,moss,.134,18);
   cyl(buoy,0,1.378,0,.028,.639,alloy,.024,8);
   box(buoy,0,.187,.37,.578,.39,.061,canvas,.02);
   stencil(buoy,0,.187,.415,.53,.253,'207','#2d5348');
   const beaconLamp=signal(float,0,.836,0,.147,0x81d0b0,1,.19,.62);
   for(let j=0;j<4;j++){
    const u=j*Q+.813;
    cyl(buoy,.237*Math.cos(u),.864,.237*Math.sin(u),.013,.303,alloy,.013,6)
   }
   ring(buoy,0,1.69,0,.136,.023,moss);pack(buoy);
   const light=group(root,4.619,-1.23,-6.845,-.113);
   cyl(light,0,.147,0,1.69,1.452,alloy,1.43,14);
   cyl(light,0,2.215,0,1.124,3.321,canvas,.721,18);
   for(let k=0;k<2;k++)cyl(light,0,1.693+k*1.209,0,1.057-k*.145,.489,moss,.996-k*.145,18);
   cyl(light,0,3.88,0,1.06,.18,moss,1.098,20);
   cyl(light,0,5.154,0,.836,.524,moss,.128,18);
   for(let j=0;j<10;j++){
    const a=tau*j/10;rod(light,[.659*Math.sin(a),3.941,.659*Math.cos(a)],[.659*Math.sin(a),4.932,.659*Math.cos(a)],.048,dark,7)
   }
   ring(light,0,4.837,0,.708,.058,alloy,Q);
   const optic=signal(light,0,4.372,0,.323,0x80efbd,.875,.51,.517);
   for(let j=0;j<16;j++){
    const a=tau*j/16;
    rod(light,[.987*Math.sin(a),3.923,.987*Math.cos(a)],[.987*Math.sin(a),4.352,.987*Math.cos(a)],.019,alloy,7)
   }
   ring(light,0,4.352,0,.987,.024,alloy,Q);
   tube(light,[[-.236,3.79,.836],[-.186,3.63,.85],[.155,3.26,.928],[.043,3.214,.94],[.348,2.991,.872]],.021,dark,11);
   pack(light);
   // The landward piles stay put. The seaward half of the old pool terrace
   // rolls into the water with its ladder, painted tiles and deck chair.
   const terrace=group(root,-4.692,-.246,-3.446,.153);
   const tiles=[0x426d72,0x597e7e,0x657f7b,0xa49f86,0x8d937e];
   box(terrace,0,-.19,0,5.36,.256,2.62,0x706f64,.034);
   for(let j=0;j<25;j++){
    const x=-2.592+j*.216;
    if(j!==19)box(terrace,x,-.036,1.222,.211,.094,.292,tiles[3+(j%2)],.011);
    if(![6,18,19,20,24].includes(j))box(terrace,x,-.166,1.312,.214,.162,.042,tiles[~~(r()*3)]);
    box(terrace,x,-.031,-.096,.205,.075,2.357,j%3?walnut:0x6a4e39,.01)
   }
   for(const z of [-.918,.914]){
    box(terrace,0,-.438,z,5.68,.244,.295,walnut,.021);
    for(const x of [-2.38,-.39,1.981]){
     cyl(terrace,x,-1.873,z,.147,3.11,walnut,.159,11);
     cyl(terrace,x,-.594,z,.171,.12,rust,.164,13);
     for(let j=0;j<3;j++)ring(terrace,x,-.713-.045*j,z,.166,.02,ash,Q,0,tau,15)
    }
    rod(terrace,[-2.361,-1.024,z],[-.366,-.419,z],.068,walnut,7)
   }
   for(const x of [1.633,2.206]){
    cyl(terrace,x,.014,1.104,.101,.068,ash,.084,11);
    tube(terrace,[[x,0,1.104],[x,.52,1.104],[x,.704,1.167],[x,.786,1.4],[x,.684,1.593],[x,.327,1.608],[x,-1.766,1.608]],.035,alloy,30)
   }
   for(let j=0;j<6;j++)box(terrace,1.92,-.032-j*.271,1.604,.637,.047,.134,ash,.016);
   for(let j=0;j<7;j++){
    const x=-2.34+j*.608;
    if(j===5)continue;
    cyl(terrace,x,.518,-1.114,.027,1.071,canvas,.024,8)
   }
   for(const y of [.31,.66,1.029]){
    rod(terrace,[-2.34,y,-1.114],[.092,y,-1.114],.022,ash,8);
    tube(terrace,[[.092,y,-1.114],[.613,y*.74,-1.01],[1.031,y*.38,-1.313],[1.42,y*.183,-1.52]],.021,alloy,10)
   }
   // Painted slats on a reclining frame with two small wheels.
   for(const z of [-.42,.316]){
    rod(terrace,[-.461,.423,z],[1.55,.309,z],.039,alloy,10);
    rod(terrace,[-.324,.024,z],[.286,.391,z],.036,alloy,10);
    rod(terrace,[1.168,.058,z],[.82,.351,z],.034,alloy,10);
    cyl(terrace,1.168,.109,z,.107,.056,rubber,.104,12,Q);
    rod(terrace,[.895,.35,z],[1.416,.962,z],.04,alloy,10);
    rod(terrace,[1.426,.332,z],[1.21,.732,z],.029,alloy,8)
   }
   for(let j=0;j<18;j++){
    const up=Math.max(0,j-11),x=-.38+.111*(j-up)+.084*up;
    box(terrace,x,.446-.006*(j-up)+up*.098,-.052,.105,.049,.729,j%3?canvas:0x8f6a52,.012).rotation.z=up?.855:-.051
   }
   pack(terrace,.183);
   const guard=group(root,-6.595,-.281,-2.328,.28);
   cyl(guard,0,.03,0,.094,4.16,moss,.087,11);
   box(guard,0,1.727,.153,1.634,.539,.134,canvas,.027);
   stencil(guard,0,1.73,.231,1.54,.464,'POOL   /   1.5 m','#376464');
   box(guard,0,1.271,.059,.096,.173,.338,alloy);
   ringBuoy(guard,0,1.012,.198);pack(guard);
   gauge(-1.265,-.92,-3.814);
   for(let j=0;j<6;j++)cyl(fixed,-7.57-j*1.334,-1.043,-3.26-j*.712,.157,2.538+r()*.637,walnut,.163,10);
   const moveBuoy=ride(float,.742);
   updates.push((t,done,sea)=>{
    const {sag,lean}=layAge;
    terrace.position.y=-.246-.871*sag;
    terrace.rotation.z=-.317*lean;
    light.position.y=-1.23-.321*sag;
    light.rotation.z=-.186*lean;
    optic.voltage=done?1:1-lean*.946;
    moveBuoy(t,sea);
    hull.set(X,Z,0,1);
    reflection.set(X,focus.point.y+.836,Z,beaconLamp.light.opacity);
    float.rotation.z+=.053+.061*Math.sin(1.371*t)
   })
  }else if(n===6){
   // Rest-stop awning, warm little cardboard den, bent roof and a visitor.
   const shelter=group(root,-.57,0,-.62);
   awning(shelter,0,1.624,0,4.97,2.624,floor,moss);
   box(shelter,0,.164,-1.065,4.46,2.827,.091,dark);
   for(let j=0;j<16;j++)box(shelter,-2.016+j*.267,.062,-1.001,.245,2.75,.032,walnut);
   box(shelter,0,1.472,1.217,4.721,.372,.182,moss);
   stencil(shelter,0,1.469,1.318,3.974,.341,'杉 林 服 务 区    /    REST    07');
   for(let j=-2;j<=2;j++)signal(shelter,j*.882,1.23,1.134,.044,amber,.53,.77);
   box(shelter,-1.409,-.175,-.491,1.044,2.521,1.078,0x823f30,.067);
   box(shelter,-1.409,.183,.047,.876,1.453,.045,ink);
   for(let k=0;k<4;k++){
    box(shelter,-1.409,.494-k*.211,.087,.814,.04,.137,ash);
    for(let i=0;i<5;i++)cyl(shelter,-1.732+i*.152,.58-k*.211,.105,.052,.136,i%2?ochre:canvas,.043,8)
   }
   stencil(shelter,-1.408,-.423,.082,.711,.215,'COFFEE','#683a30');
   pack(shelter);
   box(fixed,0,-.436,-.18,1.794,.135,1.217,walnut,.018);
   for(let i of sides)for(let j of sides)box(fixed,i*.782,-.927,j*.435-.187,.097,1.052,.122,dark);
   box(art,0,.045,-.303,1.083,.78,.726,walnut,.042);
   box(art,0,.012,.064,.873,.624,.046,ink,.047);
   box(art,0,.495,-.228,1.269,.091,.994,ochre,.012);
   box(art,0,-.328,.057,1.186,.124,.451,0x866d58,.048);
   for(let i=0;i<7;i++)ball(art,-.363+i*.127,-.261,.127,.134,.062,.222,0x957859,9);
   stencil(art,0,.393,.074,.683,.149,'XIAOMAN','#6e4e36');
   const ginger=0xad724a,cream=0xd8b893;
   const cat=group(prises,0,-.161,.138),head=group(cat,-.097,.255,.042);
   ball(cat,.094,.019,0,.247,.173,.153,ginger,20);
   ball(cat,-.037,.118,.03,.159,.171,.113,cream,18);
   tube(cat,[[.275,.038,0],[.331,.018,.093],[.303,-.069,.192],[.199,-.086,.254],[.058,-.079,.234]],.041,ginger,14);
   for(let j of sides){
    ball(cat,-.065+j*.072,-.071,.139,.053,.053,.078,cream,11);
    cyl(head,j*.108,.099,0,.082,.193,ginger,.006,6,0,-j*.248);
    ball(head,j*.062,.004,.144,.019,.023,.016,ink,9);
    ball(head,j*.031,-.063,.133,.052,.044,.043,cream,10)
   }
   ball(head,0,0,0,.167,.149,.153,ginger,18);
   ball(head,0,-.036,.179,.015,.011,.009,0x5c3a35,8);
   pack(cat,.017);pack(head,.014);
   signal(root,.384,.593,.042,.072,amber,.151,.829);
   updates.push((t,done)=>{prises.visible=!done;head.rotation.y=.266*Math.sin(.721*t);head.rotation.z=.105*Math.sin(1.41*t);cat.scale.y=.995+.022*Math.sin(3.31*t)})
  }else if(n===7){
   // Decayed, fluted picture house ticket booth and a removable film case.
   box(fixed,0,-.583,-1.222,3.068,3.324,1.654,0x504843,.083);
   box(fixed,0,.284,-.387,2.733,1.689,.067,0x242628);
   for(let j of sides){
    for(let i=0;i<5;i++){
     const x=j*(1.222+.076*i);
     cyl(fixed,x,-.395,-.269,.044,3.686,i%2?ochre:walnut,.047,9);
     cyl(fixed,x,1.362,-.269,.07,.239,ash,.076,9)
    }
    box(fixed,j*.824,.34,-.296,.061,1.678,.076,ochre);
   }
   for(let i=0;i<19;i++)box(fixed,-1.091+.121*i,-1.186,-.307,.055,1.962,.123,walnut,.013);
   box(fixed,0,-.473,-.082,3.243,.157,1.063,ochre,.04);
   box(fixed,0,1.836,-.479,4.902,.946,2.574,0x673d36,.091);
   for(let i of sides){
    box(fixed,0,1.849+i*.459,-.446,5.049,.117,2.66,ochre,.028);
    for(let j=0;j<18;j++)signal(root,(j-8.5)*.262,1.853+i*.393,.857,.042,amber,.813,j%4?.039:.424)
   }
   stencil(root,0,1.849,.849,4.607,.67,'午 夜 场   /   CINEMA','#392d2c','#eed296');
   for(let j of sides){
    const panel=group(root,j*3.65,-.096,-2.061,-.387*j);
    box(panel,0,-.117,0,2.337,4.782,.247,dark);
    box(panel,0,0,.14,2.037,2.975,.073,rust);
    ring(panel,0,.268,.21,.706,.034,ochre);
    for(let l=0;l<5;l++)rod(panel,[-.813,-.973+.142*l,.213],[.813,.076+.142*l,.213],.017,ash);
    stencil(panel,0,-1.127,.203,1.907,.414,j>0?'SILENT':'LUNA','#542e24');
    pack(panel)
   }
   box(prises,0,-.083,0,1.148,.661,.434,moss,.045);
   for(let j of sides){
    cyl(prises,j*.267,.232,.238,.268,.128,alloy,.267,28,Q);
    for(let k=0;k<5;k++){
     const a=k*tau/5;
     cyl(prises,j*.269+.157*Math.cos(a),.232+.157*Math.sin(a),.303,.071,.029,ink,.073,12,Q)
    }
    ring(prises,j*.267,.232,.311,.248,.016,ochre);bolt(prises,.267*j,.232,.324,.046)
   }
   stencil(prises,0,-.171,.231,.68,.18,'35 mm','#24332f');
   signal(root,0,.607,-.214,.151,amber,.762,.064);
   updates.push((t,done)=>{prises.visible=!done})
  }else{
   // Canvas recovery camp with an independent emergency circuit.
   const tent=(x,z,s)=>{
    const g=group(root,x,floor,z,.066*x);
    g.scale.setScalar(s);
    box(g,0,1.017,-1.52,4.69,2.12,3.283,0x767568);
    box(g,0,.918,.153,1.768,1.946,.067,dark);
    const gable=new T.Shape();
    gable.moveTo(-2.368,2.007);gable.lineTo(2.368,2.007);gable.lineTo(0,2.961);gable.closePath();
    mesh(g,new T.ShapeGeometry(gable),0x757565,0,0,.125);
    for(let j of sides){
     box(g,j*1.162,2.466,-1.473,2.611,.114,3.781,0x888472).rotation.z=-j*.379;
     rod(g,[0,2.933,.271],[2.388*j,1.996,.271],.041,alloy);
     rod(g,[j*2.369,.049,.126],[j*2.369,2.041,.126],.038,alloy);
     rod(g,[j*2.361,2.039,.148],[j*3.072,.021,1.186],.018,alloy);
     box(g,j*1.534,1.222,.174,.943,.67,.058,ink);
     for(let i=-1;i<=1;i++)box(g,j*1.532+i*.286,1.218,.212,.018,.693,.032,ash)
    }
    box(g,0,2.378,.183,.733,.714,.076,canvas);
    box(g,0,2.378,.222,.429,.138,.037,rust);box(g,0,2.378,.231,.138,.437,.034,rust);
    signal(g,-1.206,1.81,.307,.066,amber,.983,.025);pack(g)
   };
   tent(-1.511,-3.527,1.12);tent(4.31,-5.071,1.021);tent(8.542,-8.615,.84);
   cyl(fixed,0,-1.36,0,.069,2.597,alloy,.06,10);
   box(fixed,0,-.668,0,.556,.838,.37,moss,.03);
   stencil(fixed,0,-.612,.204,.461,.187,'R 07');
   cyl(art,0,-.211,0,.313,.103,dark,.314,16);
   cyl(art,0,.3,0,.311,.119,dark,.283,16);
   for(let i=0;i<6;i++)rod(art,[.264*Math.sin(i*tau/6),-.211,.264*Math.cos(i*tau/6)],[.264*Math.sin(i*tau/6),.29,.264*Math.cos(i*tau/6)],.019,alloy);
   signal(root,0,.036,0,.196,amber,1,.24,.693);
   for(let i=-2;i<3;i++){
    const x=i*2.673;
    box(fixed,x,floor+.489,.845,2.531,.913,.56,ash,.037);
    stripes(root,x,floor+.816,1.126,2.452,.225);
    bollard(fixed,x+1.255,floor,1.231)
   }
   box(fixed,-2.15,-.964,-.3,.087,2.72,.117,alloy);
   stencil(fixed,-2.149,.032,-.19,2.37,.731,'救 援 站    /    07','#774939','#dfdbc8');
   for(let j of sides)tube(fixed,[[0,-.428,-.078],[j*.64,-.931,-1.284],[j*1.08,-.448,-2.643],[j*1.33,-.368,-3.245]],.019,dark,17)
  }
  for(const g of [fixed,art,prises])if(g.children.some(o=>o.isMesh))pack(g);
  function smooth(t,d){return T.MathUtils.smoothstep(t,d,d+.31)}
  const state={root,focus,step(t,sea){
   const done=recovered(n);
   for(const fn of updates)fn(t,done,sea);
   for(const l of lit){
    const wave=l.phase>0?.45+.55*Math.sin(t*3.21+l.phase):1;
    const power=l.voltage*(done?l.on:l.off)*(done?.948:wave)*(.72+.28*skyNight());
    l.m.color.setHex(l.tint).multiplyScalar(.028+3.57*power);l.light.opacity=.854*power
   }
  }};
  return state
 }
 let previous=null;
 return (t,sea)=>{
  const n=layAge.id;
  hull.w=reflection.w=0;
  if(previous&&(!n||cache.get(n)!==previous)){previous.root.visible=false;previous=null}
  if(!n){stopFocus=null;return}
  if(!cache.has(n))cache.set(n,create(n));
  previous=cache.get(n);previous.root.visible=true;previous.step(t,sea);stopFocus=previous.focus
 }
}
