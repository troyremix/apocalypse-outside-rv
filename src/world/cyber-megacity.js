// Blade Runner 2049 Apocalyptic Megacity — Neo-Lujiazui × Huangpu River × Manhattan Monoliths.
// Desaturated, brutalist, megalophobic scale with multi-stratum volumetric haze, analytic micro-normal
// weathered concrete & curtain-wall shaders, colossal sea-wall, and oil-dark stormy Huangpu River.
var cyberCity=(()=>{
 const root=group(skyScene);
 root.visible=false;
 const modes=[
  ['amber2049','2049 尘雾荒都','厚重琥珀沙尘笼罩滨江巨构，荒废陆家嘴巨塔与金字塔总部隐没在孤寂的橙灰雾墙中。'],
  ['slate2049','2049 铅灰雨幕','铅灰色低云与冷雨压迫江面，粗野主义混凝土与湿润玻璃巨楼刺入雨雾天穹。'],
  ['seawall2049','2049 寒夜海堤','极夜暴雪与远方冷白探照光柱穿透黑雾，巨型海堤与废都轮廓在暗夜中沉默矗立。']
 ];
 let active=false,built=false,modeIdx=0;
 let savedWeather=null;
 const uMode={value:0}; // 0 = amber dust 2049, 1 = slate rain 2049, 2 = dark seawall snow 2049
 const wash=new T.Vector4(0,0,0,0);

 const spinners=[],searchBeams=[],strobes=[],beaconLightRefs=[];
 let barge=null,rainPts=null,riverMat=null,skyMat=null,facadeMat=null,concreteMat=null,roadMat=null;

 function build(){
  if(built)return;built=true;
  let seed=20491006;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dummy=new T.Object3D(),col=new T.Color();

  // ---------------------------------------------------------------------------
  // 1. ROGER DEAKINS / BLADE RUNNER 2049 VOLUMETRIC ATMOSPHERE SKY DOME
  // ---------------------------------------------------------------------------
  skyMat=new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   uniforms:{time:tm,uMode,gale,arc:horizon.arc},
   vertexShader:geomV,
   fragmentShader:`
    uniform float time,uMode,gale,arc;
    varying vec3 wp;
    float ch(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+1.),f.x),f.y);}
    float fbm(vec2 p){return cn(p)*.50+cn(p*2.03+7.1)*.27+cn(p*4.11+19.4)*.15+cn(p*8.27+41.2)*.08;}
    void main(){
     vec3 d=normalize(wp-vec3(0.,1.5,0.));
     float az=atan(d.x,-d.z),alt=asin(clamp(d.y,-1.,1.));
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);

     // Heavy, slow-moving industrial cloud ceiling & particulate dust strata
     vec2 cuv=vec2(az*2.1+time*.011,alt*4.8-time*.007);
     float cl1=fbm(cuv);
     float cl2=fbm(cuv*1.95+vec2(cl1*1.35,-time*.015));
     float clouds=smoothstep(.20,.88,cl1*.55+cl2*.45);

     // Strictly restrained, filmic, desaturated Blade Runner 2049 palettes
     vec3 zenith=mAmber*vec3(.145,.076,.036)+mSlate*vec3(.048,.062,.072)+mNight*vec3(.012,.018,.026);
     vec3 midSky=mAmber*vec3(.385,.202,.092)+mSlate*vec3(.135,.168,.186)+mNight*vec3(.032,.048,.064);
     vec3 horiz=mAmber*vec3(.685,.382,.182)+mSlate*vec3(.245,.292,.312)+mNight*vec3(.078,.108,.134);

     float lowBand=smoothstep(.52,-.04,alt);
     float hBand=exp(-abs(alt-.035)*4.2);
     vec3 c=mix(zenith,midSky,lowBand*(.62+.38*clouds));
     c=mix(c,horiz*(.72+.42*clouds),hBand*.92);

     // Veiled diffused sun/smog scatter glow behind the towering central Lujiazui ruins
     float coreBloom=exp(-pow((az+.06)*.88,2.))*exp(-abs(alt-.13)*4.4)*(.55+.45*clouds);
     c+=mAmber*vec3(.42,.22,.08)*coreBloom;
     c+=mSlate*vec3(.14,.17,.18)*coreBloom;
     c+=mNight*vec3(.08,.13,.17)*coreBloom;

     // Subtle pale volumetric atmospheric shafts cutting downward through dense smog
     float s1=exp(-abs(az+.28-alt*.58)*22.)*smoothstep(-.02,.42,alt)*(1.-smoothstep(.40,.85,alt));
     float s2=exp(-abs(az-.26+alt*.48)*26.)*smoothstep(-.02,.38,alt)*(1.-smoothstep(.36,.80,alt));
     vec3 shaftCol=mAmber*vec3(.88,.56,.30)+mSlate*vec3(.42,.50,.54)+mNight*vec3(.30,.42,.52);
     c+=shaftCol*(s1*.14+s2*.11)*(.75+.25*sin(time*.22+az*3.));

     // Faint distant high-altitude electrical discharge in cloud deck
     float flash=pow(max(0.,sin(time*.23)*sin(time*1.39+1.7)),24.)*.32+arc*.42;
     c+=mix(vec3(.78,.54,.32),vec3(.45,.58,.72),mSlate+mNight)*flash*clouds*smoothstep(0.,.45,alt);

     c=mix(c,horiz*.22,smoothstep(-.01,-.14,alt));
     gl_FragColor=vec4(c,1.);
    }`
  });
  const skyDome=new T.Mesh(new T.SphereGeometry(265,64,40),skyMat);
  skyDome.frustumCulled=false;
  root.add(skyDome);

  // ---------------------------------------------------------------------------
  // 2. HEAVY STORM-DARK HUANGPU RIVER WATER SHADER (FILMIC SILHOUETTE MIRROR)
  // ---------------------------------------------------------------------------
  riverMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode,gale},
   vertexShader:geomV,
   fragmentShader:`
    uniform float time,uMode,gale;
    varying vec3 wp;
    float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1.,0.)),f.x),mix(rh(i+vec2(0.,1.)),rh(i+1.),f.x),f.y);}
    float ripple(vec2 p,float t){
     vec2 id=floor(p),f=fract(p)-.5;
     float h=rh(id),age=fract(t*.78+h);
     float d=length(f-(vec2(rh(id+9.2),rh(id+17.4))-.5)*.45);
     return sin((d-age*.55)*34.)*exp(-d*7.5)*(1.-age)*smoothstep(0.,.08,age);
    }
    void main(){
     vec2 p=wp.xz;
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);

     // Heavy, viscous dark river swell + fine wind-driven capillary chop + rain rings
     float w1=sin(p.x*.22+p.y*.18+time*1.05)*cos(p.y*.36-time*.72);
     float w2=rn(p*vec2(.28,.85)+vec2(time*.26,-time*.14))*2.-1.;
     float w3=rn(p*vec2(1.35,3.1)+vec2(-time*.42,time*.24))*2.-1.;
     float w4=rn(p*vec2(3.8,8.2)+vec2(time*.55,time*.36))*2.-1.;
     float rip=(1.-mNight*.75)*(ripple(p*.46,time)+.55*ripple(p*.84+3.7,time*1.2));
     float sx=(w1*.24+w2*.38+w3*.28+w4*.16+rip*.36);
     float sz=(w2*.34-w3*.28+w4*.16+rip*.32);
     vec3 N=normalize(vec3(sx*.22,1.,sz*.26));
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-clamp(dot(N,V),.03,1.),3.8);

     // Deep oil-dark water reflecting muted Blade Runner sky haze (zero garish neon!)
     vec3 deep=mAmber*vec3(.028,.018,.012)+mSlate*vec3(.014,.020,.024)+mNight*vec3(.006,.010,.015);
     vec3 skyRef=mAmber*vec3(.44,.25,.12)+mSlate*vec3(.16,.20,.22)+mNight*vec3(.048,.072,.092);
     vec3 c=mix(deep,skyRef,fres*.82);

     // Subtle dark monolithic building shadow reflections broken by water ripples
     float distort=sx*4.8+w3*1.8;
     float darkShadow=0.;
     darkShadow+=exp(-pow((p.x+28.+distort)*.09,2.))*.48; // Pearl Tower mass
     darkShadow+=exp(-pow((p.x-20.+distort)*.06,2.))*.55; // Spiral Megatower
     darkShadow+=exp(-pow((p.x-54.+distort)*.07,2.))*.52; // Bottle-Opener Monolith
     darkShadow+=exp(-pow((p.x+74.+distort)*.04,2.))*.62; // Wallace Ziggurat
     c*=1.-darkShadow*smoothstep(-16.,-34.,p.y)*(1.-smoothstep(-110.,-160.,p.y))*.62;

     // Faint, restrained sodium-amber & pale tungsten distant reflections shivering on ripples
     float shimmer=pow(.5+.5*sin(p.y*1.45+time*2.6+w3*5.2+w4*2.2),2.6);
     vec3 warmGlint=mAmber*vec3(.88,.48,.20)+mSlate*vec3(.58,.52,.44)+mNight*vec3(.42,.52,.60);
     float glints=0.;
     glints+=exp(-pow((p.x+28.+distort)*.14,2.))*.52;
     glints+=exp(-pow((p.x-20.+distort)*.11,2.))*.62;
     glints+=exp(-pow((p.x-54.+distort)*.12,2.))*.55;
     glints+=exp(-pow((p.x-3.+distort)*.15,2.))*.42;
     // Bund embankment muted sodium streetlamp reflection
     float nearEdge=exp(-pow((p.y+15.)*.15,2.))*pow(max(0.,sin(p.x*.28+distort*.2)),9.);
     c+=warmGlint*(glints*.42*shimmer+nearEdge*.68)*(.32+.68*fres)*smoothstep(-11.,-16.,p.y);

     // Seamless dense distance haze matching sky horizon
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.000042*d*d),0.,.96);
     vec3 fogCol=mAmber*vec3(.58,.32,.15)+mSlate*vec3(.21,.25,.27)+mNight*vec3(.062,.088,.110);
     gl_FragColor=vec4(mix(c,fogCol,fog),1.);
    }`
  });
  const river=new T.Mesh(new T.PlaneGeometry(520,245),riverMat);
  river.rotation.x=-Q;river.position.set(0,-2.65,-132);
  root.add(river);

  // ---------------------------------------------------------------------------
  // 3. HIGH-CRAFT ARCHITECTURAL MATERIALS: BRUTALIST CONCRETE & CURTAIN-WALL PBR
  //    Uses screen-space micro-normal relief (dFdx/dFdy), formwork seams, vertical water stains,
  //    deep recessed mullions, wet grazing Fresnel specular, and ultra-sparse realistic fenestration.
  // ---------------------------------------------------------------------------
  facadeMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:`
    varying vec3 wp,wNorm,vCol;varying float vSeed;
    void main(){
     #ifdef USE_INSTANCING_COLOR
      vCol=instanceColor;
     #else
      vCol=vec3(.18,.19,.20);
     #endif
     mat4 im=mat4(1.);
     #ifdef USE_INSTANCING
      im=instanceMatrix;
     #endif
     vec4 w=modelMatrix*im*vec4(position,1.);
     wp=w.xyz;
     wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
     vSeed=fract(sin(dot(im[3].xz+vec2(2.3,5.1),vec2(12.9898,78.233)))*43758.5453);
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:`
    uniform float time,uMode;
    varying vec3 wp,wNorm,vCol;varying float vSeed;
    float fh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+1.),f.x),f.y);}
    float fbmF(vec2 p){return fn(p)*.55+fn(p*2.15+5.3)*.30+fn(p*4.6+13.7)*.15;}
    void main(){
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);
     float up=smoothstep(.45,.88,wNorm.y);

     // Triplanar horizontal/vertical architectural coordinates so side & front faces both look razor-sharp
     float hCoord=abs(wNorm.x)>abs(wNorm.z)?wp.z:wp.x;
     vec2 archUV=vec2(hCoord,wp.y);

     // Concrete panel formwork grid, heavy weathered rain-runoff stains & exposed structural megacolumns
     float macroGrime=fbmF(vec2(hCoord*.07+vSeed*7.,wp.y*.035));
     float streaks=fbmF(vec2(hCoord*.55+vSeed*11.,wp.y*.055));
     float megaRib=smoothstep(.08,.18,abs(fract(hCoord*.125)-.5));      // heavy 8m structural steel/concrete piers
     float floorLedge=smoothstep(.09,.22,fract(wp.y*.29));              // 3.45m story concrete slab edges
     float mechFloor=step(.92,fract(wp.y*.045));                        // dark recessed mechanical refuge floors every ~22m

     // Fine human-scale skyscraper curtain-wall glazing grid (makes 180m towers feel TRULY COLOSSAL!)
     vec2 bay=vec2(hCoord*.95,wp.y*.58);
     vec2 bf=fract(bay),bid=floor(bay);
     float inPane=smoothstep(.10,.17,bf.x)*(1.-smoothstep(.83,.90,bf.x))*smoothstep(.16,.24,bf.y)*(1.-smoothstep(.76,.84,bf.y));
     float mullion=1.-.48*smoothstep(.43,.50,1.-abs(bf.x-.5)*2.);
     float paneMask=(1.-up)*(1.-mechFloor)*megaRib*step(4.0,wp.y);

     // Screen-space analytic micro-normal bump for crisp brutalist relief & wet glass specular
     float relief=floorLedge*.45+megaRib*.35-inPane*paneMask*.55+macroGrime*.22;
     vec3 dPx=dFdx(wp),dPy=dFdy(wp);
     float dRx=dFdx(relief),dRy=dFdy(relief);
     vec3 N=normalize(wNorm-(dPx*dRx+dPy*dRy)*.35);

     // Base brutalist basalt-concrete & dark architectural glass color
     vec3 conc=vCol*(.46+.44*macroGrime)*mix(.66,1.06,floorLedge)*(.76+.24*megaRib);
     conc*=1.-smoothstep(.48,.86,streaks)*(1.-up)*.34;
     conc*=1.-.42*mechFloor;
     // Dark tinted reflective curtain-wall glass recessed inside the concrete frame
     vec3 glassCol=vec3(.042,.050,.056)*(.75+.5*macroGrime);
     vec3 albedo=mix(conc,glassCol,inPane*paneMask*.86);

     // Directional overcast/smog skylight + deep crevice ambient occlusion
     vec3 lightDir=normalize(vec3(-.28,.62,-.72));
     float ndl=dot(N,lightDir)*.45+.55;
     float ao=mix(.56,1.,floorLedge)*mix(.72,1.,megaRib)*(1.-.35*mechFloor);
     vec3 lit=albedo*mix(.42,1.24,ndl)*ao;

     // Physically-weighted grazing Fresnel sky reflection (wet concrete & glossy glass bays)
     vec3 V=normalize(cameraPosition-wp);
     float ndv=max(0.,dot(N,V));
     float fres=pow(1.-ndv,3.6);
     vec3 envSky=mAmber*vec3(.64,.36,.17)+mSlate*vec3(.26,.31,.34)+mNight*vec3(.09,.13,.17);
     float roughGlass=mix(.22,.82,inPane*paneMask);
     lit+=envSky*fres*roughGlass*(.52+.32*mSlate);

     // Ultra-sparse, understated Blade Runner 2049 interior life (only ~3.5% of windows dimly lit!)
     vec3 winGlow=vec3(0.);
     if(paneMask>.1){
      float cellR=fh(bid+vec2(vSeed*43.,9.7));
      float rowR=fh(vec2(bid.y,vSeed*23.));
      float wingR=fh(vec2(floor(bid.x*.2),floor(bid.y*.15)+vSeed*5.));
      float alive=step(.915,cellR)*step(.35,rowR)*step(.42,wingR);
      float officeBand=step(.972,rowR)*smoothstep(.35,.48,bf.y)*(1.-smoothstep(.56,.68,bf.y));
      float subtleFlick=.92+.08*sin(time*(.8+fh(bid)*1.6)+vSeed*11.);
      float ceilingGrad=.48+.52*bf.y;
      // Muted filmic tungsten & pale sodium-white (NO tacky pink/cyan neon!)
      vec3 warmTung=vec3(.92,.64,.34);
      vec3 paleFlu=vec3(.76,.80,.78);
      vec3 wCol=mix(warmTung,paleFlu,step(.968,cellR));
      wCol=mix(wCol,vec3(.96,.62,.28),mAmber*.55);
      winGlow=wCol*(inPane*mullion*ceilingGrad*alive*subtleFlick*.88+officeBand*mullion*.36);
     }

     // Subtle snow/ash accumulation on horizontal ledges in Seawall 2049 mode
     lit=mix(lit,vec3(.24,.29,.34)*(.7+.4*macroGrime),up*mNight*.52);

     // Layered Blade Runner 2049 volumetric depth haze + heavy low-river mist + upper cloud-deck swallow!
     float d=length(wp-cameraPosition);
     float distFog=1.-exp(-.000046*d*d);
     float riverMist=exp(-max(0.,wp.y+3.)*.048)*.55*smoothstep(24.,85.,d);
     float cloudSwallow=smoothstep(68.,158.,wp.y)*.82; // colossal tower tops dissolve into the cloud ceiling!
     float fog=clamp(max(distFog+riverMist*.38,cloudSwallow),0.,.97);
     vec3 fogCol=mAmber*vec3(.58,.32,.15)+mSlate*vec3(.21,.25,.27)+mNight*vec3(.062,.088,.110);
     vec3 upperFog=mAmber*vec3(.44,.23,.10)+mSlate*vec3(.15,.19,.21)+mNight*vec3(.036,.054,.070);
     vec3 targetFog=mix(fogCol,upperFog,cloudSwallow);

     vec3 finalCol=mix(lit+winGlow*(1.-fog*.55),targetFog,fog);
     gl_FragColor=vec4(finalCol,1.);
    }`
  });

  // Heavy weathered brutalist cast-concrete & rusted gunmetal shader for hero landmarks, sea-wall & bridge
  concreteMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:`
    varying vec3 wp,wNorm,vCol;
    void main(){
     #ifdef USE_INSTANCING_COLOR
      vCol=instanceColor;
     #else
      vCol=vec3(.22,.23,.24);
     #endif
     mat4 im=mat4(1.);
     #ifdef USE_INSTANCING
      im=instanceMatrix;
     #endif
     vec4 w=modelMatrix*im*vec4(position,1.);
     wp=w.xyz;
     wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:`
    uniform float time,uMode;varying vec3 wp,wNorm,vCol;
    float ch(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float cn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ch(i),ch(i+vec2(1.,0.)),f.x),mix(ch(i+vec2(0.,1.)),ch(i+1.),f.x),f.y);}
    void main(){
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);
     float up=smoothstep(.45,.88,wNorm.y);
     float hc=abs(wNorm.x)>abs(wNorm.z)?wp.z:wp.x;
     float n1=cn(vec2(hc*.18,wp.y*.12));
     float n2=cn(vec2(hc*.95,wp.y*.18));
     float seam=smoothstep(.04,.09,abs(fract(wp.y*.38)-.5))*smoothstep(.03,.08,abs(fract(hc*.22)-.5));
     vec3 base=vCol*(.56+.44*n1)*(.82+.18*seam)*(1.-smoothstep(.52,.9,n2)*(1.-up)*.28);
     float ndl=dot(wNorm,normalize(vec3(-.30,.66,-.68)))*.48+.52;
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-max(0.,dot(wNorm,V)),3.4);
     vec3 envSky=mAmber*vec3(.62,.35,.16)+mSlate*vec3(.26,.31,.34)+mNight*vec3(.09,.13,.17);
     vec3 lit=base*ndl+envSky*fres*.28;
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.000046*d*d)+smoothstep(72.,160.,wp.y)*.75,0.,.96);
     vec3 fogCol=mAmber*vec3(.58,.32,.15)+mSlate*vec3(.21,.25,.27)+mNight*vec3(.062,.088,.110);
     gl_FragColor=vec4(mix(lit,fogCol,fog),1.);
    }`
  });

  // Subtle dim architectural sodium/tungsten beacon trim (NO garish neon!)
  const trimMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:`
    varying vec3 wp,vCol;
    void main(){
     #ifdef USE_INSTANCING_COLOR
      vCol=instanceColor;
     #else
      vCol=vec3(.92,.62,.32);
     #endif
     mat4 im=mat4(1.);
     #ifdef USE_INSTANCING
      im=instanceMatrix;
     #endif
     vec4 w=modelMatrix*im*vec4(position,1.);
     wp=w.xyz;
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:`
    uniform float time,uMode;varying vec3 wp,vCol;
    void main(){
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);
     vec3 c=vCol*(.88+.12*sin(time*1.4+wp.x*.1));
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.000038*d*d),0.,.84);
     vec3 fogCol=mAmber*vec3(.58,.32,.15)+mSlate*vec3(.21,.25,.27)+mNight*vec3(.062,.088,.110);
     gl_FragColor=vec4(mix(c,fogCol,fog),1.);
    }`
  });

  // ---------------------------------------------------------------------------
  // 4. FOREGROUND RUINED BUND WATERFRONT DECK & WET CRACKED ASPHALT
  // ---------------------------------------------------------------------------
  roadMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:geomV,
   fragmentShader:`
    uniform float time,uMode;varying vec3 wp;
    float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+1.),f.x),f.y);}
    void main(){
     vec2 p=wp.xz;
     float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mNight=smoothstep(1.3,2.,uMode);
     float mAmber=1.-max(mSlate,mNight);
     float grain=pn(p*2.1)*.5+pn(p*11.)*.3+pn(p*34.)*.2;
     float puddle=smoothstep(.42,.68,pn(p*.24+2.1)*.65+pn(p*.78)*.35);
     float lane=smoothstep(.08,.03,abs(p.y+5.2))*step(.46,fract(p.x*.22));
     vec3 base=vec3(.032,.034,.036)*(.65+.7*grain)+vec3(.18,.15,.09)*lane*.40;
     // Dust drift in Amber 2049, frost snow in Night 2049
     base=mix(base,vec3(.22,.13,.07)*(.65+.5*grain),mAmber*(1.-puddle*.7)*.38);
     base=mix(base,vec3(.18,.23,.28)*(.70+.4*grain),mNight*(1.-puddle*.65)*.48);
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-clamp(V.y,.05,1.),3.4);
     vec3 skyRef=mAmber*vec3(.52,.28,.13)+mSlate*vec3(.18,.22,.24)+mNight*vec3(.05,.08,.11);
     float lampPool=exp(-pow(sin(p.x*.14)*2.5,2.))*smoothstep(-12.,-3.,p.y);
     vec3 spill=(skyRef*.55+vec3(.78,.48,.22)*lampPool*.32)*(.22+.78*puddle)*(.35+.65*fres);
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.00032*d*d),0.,.94);
     vec3 fogCol=mAmber*vec3(.58,.32,.15)+mSlate*vec3(.21,.25,.27)+mNight*vec3(.062,.088,.110);
     gl_FragColor=vec4(mix(base+spill,fogCol,fog),1.);
    }`
  });
  const deckRoad=new T.Mesh(new T.PlaneGeometry(180,28),roadMat);
  deckRoad.rotation.x=-Q;deckRoad.position.set(0,-1.06,2.2);
  root.add(deckRoad);

  function makeInst(geo,material,list){
   if(!list.length)return null;
   const inst=new T.InstancedMesh(geo,material,list.length);
   for(let i=0;i<list.length;i++){
    const [x,y,z,sx,sy,sz,ry,hex]=list[i];
    dummy.position.set(x,y,z);dummy.rotation.set(0,ry||0,0);dummy.scale.set(sx,sy,sz);
    dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);
    col.setHex(hex);inst.setColorAt(i,col)
   }
   inst.instanceMatrix.needsUpdate=true;
   if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
   inst.frustumCulled=false;root.add(inst);return inst
  }

  const boxGeo=new T.BoxGeometry(1,1,1);
  const cylGeo=new T.CylinderGeometry(.5,.5,1,16);
  const blocks=[],cyls=[],concreteBlocks=[],trims=[];

  // Foreground Bund concrete seawall parapet, rusted steel railings & weathered sodium streetlamps
  const fg=group(root);
  const rustSteel=mat(0x2d2b29,{roughness:.64,metalness:.55});
  const sodiumLamp=basic(0xd99b56);
  concreteBlocks.push([0,-1.22,-11.4,160,1.45,.82,0,0x333436]);
  for(let x=-60;x<=60;x+=3.2){
   if((Math.abs(x+7)<2.5)||(Math.abs(x-19)<2.5))continue;
   box(fg,x,-.18,-11.4,.12,.76,.12,rustSteel);
   box(fg,x+1.6,.14,-11.4,3.2,.08,.09,rustSteel);
   box(fg,x+1.6,-.18,-11.4,3.2,.05,.06,rustSteel)
  }
  for(let i=-4;i<=4;i++){
   const lx=i*16.5-8.5,lz=-10.6;
   if(Math.abs(lx+1)<7)continue;
   const pole=group(fg,lx,-1.05,lz);
   pole.rotation.z=(i%3===0?.05:-.015);
   cyl(pole,0,3.1,0,.10,6.2,rustSteel,.065,10);
   box(pole,0,6.05,.65,.13,.14,1.65,rustSteel);
   box(pole,0,5.94,1.15,.22,.04,.62,sodiumLamp)
  }
  batch(fg);

  // ---------------------------------------------------------------------------
  // 5. COLOSSAL SEPULVEDA-STYLE HUANGPU FLOOD SEA-WALL & MONUMENTAL LANDMARKS
  //    True Blade Runner 2049 megalophobia: giant brutalist structures towering into the fog!
  // ---------------------------------------------------------------------------
  // Massive sloped concrete flood barrier lining the far Lujiazui riverbank (z = -84)
  for(let i=-9;i<=9;i++){
   const sx=i*18,sz=-84;
   concreteBlocks.push([sx,1.2,sz,17.2,8.5,6.5,0,0x2b2d2f]);
   // Giant sloped concrete buttress fins along the sea wall
   concreteBlocks.push([sx-8.5,1.8,sz+3.8,2.6,9.8,3.6,0,0x242628]);
   if(i%3===0)trims.push([sx,5.6,sz+3.4,10.5,.16,.24,0,0xb8763a])
  }

  const heroG=group(root);
  const heroIron=concreteMat;

  // ① WEATHERED RUINED ORIENTAL PEARL BROADCAST MONOLITH (x = -28, z = -102, height 88m!)
  //    Zero garish pink/cyan neon rings! Pure brutalist dark steel, structural ribs & dim warm observatory slits.
  {
   const pearl=group(heroG,-28,-2.6,-102);
   // Monumental brutalist concrete bunker base
   cyl(pearl,0,2.5,0,9.5,5.2,heroIron,7.8,16);
   for(let k=0;k<3;k++){
    const a=k*tau/3+.32;
    rod(pearl,[Math.cos(a)*10.4,0,Math.sin(a)*10.4],[Math.cos(a)*2.5,21.5,Math.sin(a)*2.5],.88,heroIron,10);
    // 3 heavy core elevator shafts rising 62m
    cyl(pearl,Math.cos(a)*1.95,31,Math.sin(a)*1.95,.62,62,heroIron,.62,10)
   }
   // Lower megasphere (y = 22.5, r = 5.6) + dark structural steel equator trusses + subtle dim amber slit
   ball(pearl,0,22.5,0,5.6,5.3,5.6,heroIron,26);
   ring(pearl,0,22.5,0,5.75,.22,heroIron,Q,0,tau,36);
   ring(pearl,0,24.4,0,5.15,.16,heroIron,Q,0,tau,32);
   ring(pearl,0,20.6,0,5.15,.16,heroIron,Q,0,tau,32);
   ring(pearl,0,22.5,0,5.84,.08,basic(0xc98442),Q,0,tau*.68,36);
   // Upper sphere (y = 50, r = 4.0) + damaged steel collar
   ball(pearl,0,50,0,4.0,3.85,4.0,heroIron,24);
   ring(pearl,0,50,0,4.15,.18,heroIron,Q,0,tau,32);
   ring(pearl,0,50,0,4.22,.07,basic(0xb8763a),Q,0,tau*.48,28);
   // Space capsule (y = 63, r = 1.9) + colossal tilted fractured broadcast spire reaching into cloud deck (y = 89)
   cyl(pearl,0,58,0,1.1,9.0,heroIron,.95,12);
   ball(pearl,0,63.2,0,1.9,1.8,1.9,heroIron,18);
   const mast=group(pearl,0,64.8,0);mast.rotation.z=.055;
   cyl(mast,0,12.5,0,.55,25,heroIron,.14,10);
   strobes.push({x:-28+1.35,y:86.8,z:-102,ph:0,col:0xd93a24})
  }

  // ② COLOSSAL SHANGHAI SPIRAL MEGATOOWER (x = +18, z = -118, height 146m — vanishes into the cloud deck!)
  {
   const baseX=18,baseZ=-118,tiers=24;
   for(let i=0;i<tiers;i++){
    const f=i/tiers,h=6.15,y=i*6.05+.5;
    const w=19.5*(1-f*.42),d=17.5*(1-f*.42),ang=f*2.25;
    blocks.push([baseX,y,baseZ,w,h,d,ang,i%4===0?0x25282b:0x1d2023]);
    // Structural steel diagonal corner exoskeleton fins (NOT neon!)
    const rEdge=w*.53;
    concreteBlocks.push([baseX+Math.cos(ang)*rEdge,y,baseZ+Math.sin(ang)*rEdge,.95,h*1.02,.95,ang,0x191b1d]);
    concreteBlocks.push([baseX-Math.cos(ang)*rEdge,y,baseZ-Math.sin(ang)*rEdge,.95,h*1.02,.95,ang,0x191b1d]);
    // Subtle dark-amber mechanical refuge floor rim every 6th tier
    if(i%6===5)trims.push([baseX,y+h*.48,baseZ,w*1.01,.22,d*1.01,ang,0xa86f3b])
   }
   strobes.push({x:baseX,y:146,z:baseZ,ph:1.4,col:0xd93a24})
  }

  // ③ MONUMENTAL BOTTLE-OPENER FINANCIAL MONOLITH (SWFC-inspired, x = +52, z = -112, height 132m!)
  {
   const bx=52,bz=-112;
   for(let i=0;i<14;i++){
    const f=i/14,w=19.2-f*1.8,d=17.0-f*7.2;
    blocks.push([bx,i*6.8+1.5,bz,w,6.9,d,-.16,0x222528]);
   }
   // Giant dramatic sky-aperture portal cutout framing the glowing amber/slate fog behind it (y = 95..120)!
   blocks.push([bx-6.4,108,bz,4.4,26,8.2,-.16,0x1e2124]);
   blocks.push([bx+6.4,108,bz,4.4,26,8.2,-.16,0x1e2124]);
   blocks.push([bx,124,bz,17.2,6.4,8.6,-.16,0x25282c]);
   trims.push([bx,95.4,bz,8.6,.26,8.4,-.16,0xb5763a]);
   strobes.push({x:bx-7.0,y:128.5,z:bz,ph:2.6,col:0xd93a24});
   strobes.push({x:bx+7.0,y:128.5,z:bz,ph:2.6,col:0xd93a24})
  }

  // ④ TITANIC WALLACE / TYRELL ZIGGURAT ARCOLOGY (x = -76, z = -168, 128m wide × 168m tall mountain-monolith!)
  //    Looms in the deep smog like an artificial mountain range — pure Blade Runner 2049 megalophobia!
  {
   const zx=-76,zz=-168;
   for(let k=0;k<9;k++){
    const f=k/8,w=122-f*72,d=108-f*64,y=k*18.2+6.0;
    blocks.push([zx,y,zz,w,18.6,d,.20,k%2?0x222021:0x1b1a1c]);
    // Monumental sloped corner buttresses
    concreteBlocks.push([zx-w*.46,y,zz+d*.46,5.2,19.0,5.2,.20,0x181719]);
    concreteBlocks.push([zx+w*.46,y,zz+d*.46,5.2,19.0,5.2,.20,0x181719]);
    if(k%2===1)trims.push([zx,y+8.6,zz+d*.49,w*.78,.32,.4,.20,0xb37032])
   }
   strobes.push({x:zx,y:172,z:zz,ph:3.8,col:0xd93a24})
  }

  // ⑤ SECOND TITANIC BACKGROUND ARCOLOGY MONOLITH (x = +88, z = -196, 110m wide × 185m tall)
  {
   const ax=88,az=-196;
   for(let k=0;k<6;k++){
    const f=k/5,w=92-f*44,d=82-f*38,y=k*28+11;
    blocks.push([ax,y,az,w,28.5,d,-.14,0x1e2022]);
   }
  }

  // ⑥ MANHATTAN ART-DECO BRUTALIST SPIRE + SEVERED CABLE-STAYED SUSPENSION BRIDGE
  {
   const mx=-52,mz=-104;
   blocks.push([mx,24,mz,18.5,52,17.0,.08,0x26282a]);
   blocks.push([mx,62,mz,13.2,26,12.4,.08,0x2a2c2f]);
   blocks.push([mx,84,mz,8.4,18,8.0,.08,0x2e3033]);
   cyls.push([mx,106,mz,1.1,26,1.1,0,0x34373a]);
   strobes.push({x:mx,y:120,z:mz,ph:4.9,col:0xd93a24});

   // Half-collapsed Cable-Stayed Bridge across right-front Huangpu River (solid piers into water)
   const bridge=group(heroG,82,-2.6,-68,.44);
   for(const px of [-22,22]){
    box(bridge,px,20,-4.0,2.2,44,2.2,heroIron);
    box(bridge,px,20,4.0,2.2,44,2.2,heroIron);
    box(bridge,px,28,0,2.0,2.2,9.2,heroIron);
    box(bridge,px,38,0,2.0,2.0,9.2,heroIron);
    for(let k=1;k<=6;k++){
     for(const sz of [-3.8,3.8]){
      rod(bridge,[px,39-k*1.8,sz],[px-k*3.3,9.2,sz],.08,heroIron,5);
      rod(bridge,[px,39-k*1.8,sz],[px+k*3.3,9.2,sz],.08,heroIron,5)
     }
    }
   }
   box(bridge,-22,9.0,0,38,1.4,8.6,heroIron);
   box(bridge,24,8.2,0,30,1.4,8.6,heroIron).rotation.z=-.07;
   box(bridge,-38,3.2,0,2.8,12,8.0,heroIron);
   box(bridge,37,3.2,0,2.8,12,8.0,heroIron)
  }
  batch(heroG);

  // ---------------------------------------------------------------------------
  // 6. 360° COMPOSITE BRUTALIST MEGACITY CANYON (MULTI-TIER + SKY-BRIDGES)
  // ---------------------------------------------------------------------------
  const cityTones=[0x222528,0x282b2e,0x1e2124,0x2d2c2b,0x1b1e21,0x252424];
  const addBrutalistTower=(x,z,w,h,d,ry)=>{
   const by=-2.6+h*.5,tone=cityTones[Math.floor(rand()*cityTones.length)];
   blocks.push([x,by,z,w,h,d,ry,tone]);
   // Heavy brutalist side wing / vertical elevator core shaft for rich silhouette (no plain boxes!)
   if(rand()<.72){
    const sDir=rand()<.5?1:-1;
    const cw=w*(.32+rand()*.24),ch=h*(.58+rand()*.36),cd=d*(.42+rand()*.28);
    blocks.push([x+Math.cos(ry)*sDir*w*.46,(-2.6+ch*.5),z+Math.sin(ry)*sDir*w*.46,cw,ch,cd,ry,0x1c1e21])
   }
   // Stepped mechanical crown & sloped concrete parapet
   if(rand()<.76){
    const ph=4+rand()*12,pw=w*(.44+rand()*.34),pd=d*(.44+rand()*.34);
    blocks.push([x,by+h*.5+ph*.5,z,pw,ph,pd,ry,0x181a1d]);
    if(rand()<.28)trims.push([x,by+h*.5+ph*.2,z,pw*1.01,.20,pd*1.01,ry,0xb0743a])
   }
   // Tall brutalist roof mast / cooling stack
   if(rand()<.48){
    const sh=6+rand()*18;
    cyls.push([x,by+h*.5+sh*.5,z,.42,sh,.42,0,0x303336]);
    if(h>46)strobes.push({x,y:by+h*.5+sh+.5,z,ph:rand()*6.28,col:0xd93a24})
   }
  };

  // A. Mid-far Lujiazui colossal tower ridge (z = -96 .. -175, heights 42m..135m!)
  for(let i=0;i<68;i++){
   const ang=-1.34+i*(2.68/67)+(rand()-.5)*.035;
   const dist=98+rand()*76;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   if(Math.hypot(x+28,z+102)<16||Math.hypot(x-18,z+118)<22||Math.hypot(x-52,z+112)<22||Math.hypot(x+76,z+168)<52)continue;
   const w=10+rand()*15,d=9.5+rand()*14,h=38+rand()*94;
   addBrutalistTower(x,z,w,h,d,ang*.25+(rand()-.5)*.28);
   // Occasional colossal high-altitude steel sky-bridge spanning between adjacent monoliths
   if(i%7===0&&h>55){
    concreteBlocks.push([x+11,34+rand()*28,z,16,3.2,3.4,ang*.2,0x202225])
   }
  }
  // B. Mid-foreground lower brutalist waterfront ruins behind the sea-wall (z = -88..-96)
  for(let i=0;i<18;i++){
   const x=-96+i*11.2+(rand()-.5)*2.4,z=-90-rand()*6;
   if(Math.abs(x+28)<12||Math.abs(x-18)<14)continue;
   addBrutalistTower(x,z,8.5+rand()*6,14+rand()*18,8+rand()*6,(rand()-.5)*.2)
  }
  // C. Rear Manhattan / Old Bund dense brutalist canyon (behind & flanking RV for Rear Veranda & Sky-Loft!)
  for(let i=0;i<48;i++){
   const ang=.72+rand()*(tau-1.44);
   const dist=30+rand()*68;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   if(z<-14)continue;
   if(Math.abs(x)<17&&z<24)continue;
   const w=9.5+rand()*13,d=9+rand()*12,h=34+rand()*86;
   addBrutalistTower(x,z,w,h,d,(rand()-.5)*.28)
  }

  makeInst(boxGeo,facadeMat,blocks);
  makeInst(boxGeo,concreteMat,concreteBlocks);
  makeInst(cylGeo,concreteMat,cyls);
  makeInst(boxGeo,trimMat,trims);

  // ---------------------------------------------------------------------------
  // 7. MICRO-SCALE DISTANT SPINNERS, VOLUMETRIC FOG SEARCHLIGHTS & DERELICT BARGE
  //    Tiny distant spinner specks dramatically amplify the monumental scale of the towers!
  // ---------------------------------------------------------------------------
  const glowTex=canvasMap(64,64,(c)=>{
   const g=c.createRadialGradient(32,32,1,32,32,30);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.32,'rgba(255,232,204,.68)');g.addColorStop(1,'rgba(255,190,140,0)');
   c.fillStyle=g;c.fillRect(0,0,64,64)
  });
  for(let i=0;i<26;i++){
   const lane=i%3,dir=lane===1?-1:1;
   const g=group(root);
   const head=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xffe4be,transparent:true,opacity:.72,blending:T.AdditiveBlending,depthWrite:false}));
   head.scale.set(.68,.38,1);head.position.set(.35*dir,0,0);g.add(head);
   const tail=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xd8462c,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false}));
   tail.scale.set(1.15,.32,1);tail.position.set(-.55*dir,0,0);g.add(tail);
   spinners.push({
    g,dir,
    x:(rand()-.5)*210,
    y:16+lane*16+(rand()-.5)*7,
    z:-56-lane*22+(rand()-.5)*12,
    spd:5.8+rand()*5.4,ph:rand()*6.28
   })
  }

  // 3 monumental slow-sweeping pale volumetric searchlight shafts piercing the smog
  const beamGeo=new T.ConeGeometry(8.5,110,20,1,true);
  beamGeo.translate(0,55,0);
  const beamCoords=[[-58,10,-116],[18,14,-118],[56,12,-112]];
  for(let i=0;i<beamCoords.length;i++){
   const [bx,by,bz]=beamCoords[i];
   const bm=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{uMode},
    vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform float uMode;varying vec2 vUv;varying vec3 vN,vV;void main(){float mS=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));float mN=smoothstep(1.3,2.,uMode);float mA=1.-max(mS,mN);vec3 c=mA*vec3(1.,.70,.38)+mS*vec3(.68,.76,.80)+mN*vec3(.56,.68,.78);float edge=pow(max(0.,abs(dot(vN,vV))),1.65);float fade=smoothstep(0.,.16,vUv.y)*(1.-smoothstep(.30,1.,vUv.y));gl_FragColor=vec4(c,edge*fade*.16);}'
   });
   const m=new T.Mesh(beamGeo,bm);
   m.position.set(bx,by,bz);root.add(m);
   searchBeams.push({m,ph:i*2.1+.3,spd:.16+i*.04})
  }

  for(const s of strobes){
   const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:s.col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   sp.position.set(s.x,s.y,s.z);sp.scale.set(3.2,3.2,1);
   root.add(sp);beaconLightRefs.push({sp,ph:s.ph})
  }

  // Massive rusted derelict bulk-carrier wreck grounded in the misty mid-Huangpu River (z = -50)
  barge=group(root,-11,-2.35,-50,.15);
  box(barge,0,.8,0,22,2.2,4.8,heroIron,.14);
  box(barge,7.2,2.9,0,4.2,3.2,3.8,heroIron,.08);
  box(barge,-3.4,2.2,0,7.5,1.8,3.4,heroIron,.06);
  box(barge,7.2,5.0,0,.22,2.4,.22,heroIron);
  const bargeSp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xd96828,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  bargeSp.position.set(7.2,6.4,0);bargeSp.scale.set(2.2,2.2,1);barge.add(bargeSp);
  beaconLightRefs.push({sp:bargeSp,ph:2.1});

  // ---------------------------------------------------------------------------
  // 8. ATMOSPHERIC DUST / RAIN / ASH-SNOW PARTICLES (EXCLUDING CABIN & VERANDA)
  // ---------------------------------------------------------------------------
  {
   const n=3800,geo=new T.BufferGeometry(),pts=new Float32Array(n*3),rnd=new Float32Array(n);
   for(let i=0;i<n;i++){
    let x=(rand()-.5)*46,y=rand()*18-2,z=(rand()-.5)*34;
    if(Math.abs(z)<2.3&&x>-6.2&&x<8.4)z=Math.sign(z||-1)*2.6;
    pts.set([x,y,z],i*3);rnd[i]=rand()
   }
   geo.setAttribute('position',new T.BufferAttribute(pts,3));
   geo.setAttribute('aSeed',new T.BufferAttribute(rnd,1));
   const pMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:tm,uMode,gale},
    vertexShader:`
     attribute float aSeed;uniform float time,uMode,gale;varying float vA;varying vec3 vC;
     void main(){
      float mSlate=smoothstep(.35,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
      float mNight=smoothstep(1.3,2.,uMode);
      float mAmber=1.-max(mSlate,mNight);
      float spd=(mAmber*1.9+mSlate*9.2+mNight*2.3)*(0.7+0.6*aSeed);
      vec3 p=position;
      p.y=mod(p.y-time*spd,18.)-2.;
      p.x=mod(p.x+23.-time*(1.5+2.8*gale)*(0.6+0.6*aSeed),46.)-23.;
      float inHull=step(-6.1,p.x)*step(p.x,8.4)*step(-2.15,p.z)*step(p.z,4.9);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=inHull>.5?vec4(5.,5.,5.,1.):projectionMatrix*mv;
      gl_PointSize=clamp((mix(11.,15.,mAmber+mNight)+7.*aSeed)/max(1.,-mv.z),1.4,6.8);
      vA=(1.-inHull)*(.24+.34*aSeed)*(1.-smoothstep(2.,24.,length(p-cameraPosition)));
      vC=mAmber*vec3(.88,.62,.36)+mSlate*vec3(.68,.76,.80)+mNight*vec3(.74,.82,.88);
     }`,
    fragmentShader:'varying float vA;varying vec3 vC;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vC,vA*(1.-smoothstep(.15,.5,d)));}'
   });
   rainPts=new T.Points(geo,pMat);
   rainPts.frustumCulled=false;rainPts.renderOrder=2;
   root.add(rainPts)
  }
 }

 function applyAtmosphere(){
  if(!active)return;
  if(modeIdx===2){
   rain=false;S.wet=false;S.hour=23;
  }else if(modeIdx===1){
   rain=true;S.wet=true;S.hour=17;
   if(typeof resetRain==='function')resetRain(480)
  }else{
   rain=false;S.wet=false;S.hour=18;
  }
  S.blinds=false;
  if(typeof redraw==='function')redraw();
  if(typeof audiomix==='function')audiomix();
  if(typeof ui==='function')ui()
 }

 function enter(idx){
  if(S.travel||flight.active||inMotion)return;
  if(Number.isInteger(idx)&&idx>=0&&idx<modes.length)modeIdx=idx;
  if(!built)build();
  if(!active){
   savedWeather={rain,wet:S.wet,hour:S.hour,blinds:S.blinds};
   active=true;
  }
  if(terminal)closeModal();
  if(hiddenUI())silent(false);
  applyAtmosphere();
  msg('已切至「'+modes[modeIdx][1]+'」· 2049 末日巨构废都（按 7 退出，Q 切换尘雾 / 雨幕 / 海堤）',4800)
 }

 function exit(quiet=false){
  if(!active)return;
  active=false;
  root.visible=false;far.visible=true;
  wash.set(0,0,0,0);
  if(savedWeather){
   rain=savedWeather.rain;S.wet=savedWeather.wet;S.hour=savedWeather.hour;S.blinds=savedWeather.blinds;
   savedWeather=null;
  }
  if(typeof redraw==='function')redraw();
  if(typeof audiomix==='function')audiomix();
  if(typeof ui==='function')ui();
  if(!quiet)msg('已离开末日废都，回到'+spotName()+'。',2800)
 }

 function toggle(){
  if(active)exit();else enter()
 }

 function setMode(idx){
  if(!Number.isInteger(idx)||idx<0||idx>=modes.length)return;
  modeIdx=idx;
  if(!active)enter(idx);
  else{
   applyAtmosphere();
   msg('废都天光已切换为「'+modes[modeIdx][1]+'」· '+modes[modeIdx][2],4000)
  }
 }

 animators.push((t,dt)=>{
  if(active&&(S.travel||flight.active||tour.active))exit(true);
  root.visible=active;
  far.visible=!active;
  if(!active){wash.w*=Math.exp(-dt*4);return}
  uMode.value=lerp(uMode.value,modeIdx,1-Math.exp(-dt*3.2));

  for(const s of spinners){
   s.x+=s.dir*s.spd*dt;
   if(s.x>108)s.x=-108;else if(s.x<-108)s.x=108;
   s.g.position.set(s.x,s.y+Math.sin(t*.9+s.ph)*.3,s.z)
  }
  for(const b of searchBeams){
   b.m.rotation.z=Math.sin(t*b.spd+b.ph)*.36;
   b.m.rotation.x=Math.cos(t*b.spd*.65+b.ph)*.16
  }
  for(const b of beaconLightRefs){
   const k=Math.pow(Math.max(0,Math.sin(t*1.85+b.ph)),6);
   b.sp.material.opacity=.14+.72*k
  }
  if(barge){
   barge.position.y=-2.35+.10*Math.sin(t*.78);
   barge.rotation.z=.02*Math.sin(t*.66+1.1)
  }
  // Restrained, filmic Blade Runner 2049 window bounce into Rover 07's cabin
  const pulse=.84+.16*Math.sin(t*.42);
  if(modeIdx===0)wash.set(.92,.50,.22,.64*pulse);
  else if(modeIdx===1)wash.set(.48,.58,.64,.44*pulse);
  else wash.set(.28,.38,.48,.36*pulse)
 });

 return {
  modes,wash,enter,exit,toggle,setMode,
  get active(){return active},
  get mode(){return modeIdx}
 }
})();
