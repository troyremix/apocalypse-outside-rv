// Neo-Lujiazui × Huangpu River × Manhattan Apocalyptic Cyberpunk Megacity (CP2077 / BR2049 aesthetic).
// Mounted directly inside skyScene so all real RV window glass, raindrops, frost, Sky-Loft & Rear Veranda
// refract the 360-degree neon megacity seamlessly while keeping all saves & model tests 100% untouched.
var cyberCity=(()=>{
 const root=group(skyScene);
 root.visible=false;
 const modes=[
  ['cyber','赛博雨夜 2077','陆家嘴霓虹穿透酸雨雾幕，漆黑黄浦江面流淌着青蓝与洋红倒影。'],
  ['br2049','银翼橙雾 2049','厚重琥珀沙尘笼罩滨江巨构，孤寂的橙金天光压在废都楼顶。'],
  ['frost','极夜霓虹雪','寒潮冰封浦江夜空，暴雪穿过高楼全息广告与蓝金霓虹光柱。']
 ];
 let active=false,built=false,modeIdx=0;
 let savedWeather=null;
 const uMode={value:0}; // 0 = cyber rain, 1 = br2049 amber smog, 2 = frost neon snow
 const wash=new T.Vector4(0,0,0,0);

 // Dynamic animation handles
 const spinners=[],searchBeams=[],holoMats=[],strobes=[],beaconLightRefs=[];
 let barge=null,rainPts=null,riverMat=null,skyMat=null,facadeMat=null,roadMat=null;

 function build(){
  if(built)return;built=true;
  let seed=20772049;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const dummy=new T.Object3D(),col=new T.Color();

  // ---------------------------------------------------------------------------
  // 1. BLADE RUNNER 2049 / CYBERPUNK 2077 VOLUMETRIC SKY DOME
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
    float fbm(vec2 p){return cn(p)*.52+cn(p*2.04+7.3)*.27+cn(p*4.13+19.1)*.14+cn(p*8.31+41.7)*.07;}
    void main(){
     vec3 d=normalize(wp-vec3(0.,1.5,0.));
     float az=atan(d.x,-d.z),alt=asin(clamp(d.y,-1.,1.));
     float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mFrost=smoothstep(1.3,2.,uMode);
     float mCyber=1.-max(mAmber,mFrost);

     // Layered volumetric rain/smog cloud ceiling
     vec2 cuv=vec2(az*2.6+time*.016,alt*5.8-time*.010);
     float cl1=fbm(cuv);
     float cl2=fbm(cuv*1.9+vec2(cl1*1.45,-time*.022));
     float clouds=smoothstep(.22,.85,cl1*.54+cl2*.46);

     // Deep moody cinema palettes (rich dark indigo zenith -> neon-polluted low mist)
     vec3 zenith=mCyber*vec3(.010,.018,.038)+mAmber*vec3(.125,.058,.024)+mFrost*vec3(.009,.018,.040);
     vec3 midSky=mCyber*vec3(.028,.056,.098)+mAmber*vec3(.38,.165,.058)+mFrost*vec3(.028,.062,.108);
     vec3 horiz=mCyber*vec3(.055,.145,.205)+mAmber*vec3(.78,.34,.11)+mFrost*vec3(.055,.145,.225);

     float hBand=exp(-abs(alt-.02)*5.8);
     float lowBand=smoothstep(.48,-.06,alt);
     vec3 c=mix(zenith,midSky,lowBand*(.62+.38*clouds));
     c=mix(c,horiz*(.62+.58*clouds),hBand*.90);

     // Urban neon light-pollution domes bouncing off low clouds (Lujiazui cyan/magenta + Bund amber)
     float puGlow=exp(-pow(az*.92,2.))*exp(-abs(alt-.14)*5.0)*(.48+.68*clouds);
     float leftGlow=exp(-pow((az+.68)*1.35,2.))*exp(-abs(alt-.11)*5.8)*(.45+.55*cl2);
     float rightGlow=exp(-pow((az-.74)*1.35,2.))*exp(-abs(alt-.11)*5.8)*(.45+.55*cl1);
     c+=mCyber*(vec3(.04,.42,.64)*puGlow*.62+vec3(.74,.10,.38)*leftGlow*.52+vec3(.88,.38,.10)*rightGlow*.36);
     c+=mAmber*(vec3(1.,.50,.15)*puGlow*.68+vec3(.88,.28,.08)*(leftGlow+rightGlow)*.42);
     c+=mFrost*(vec3(.08,.52,.78)*puGlow*.62+vec3(.44,.18,.78)*leftGlow*.44+vec3(.88,.62,.24)*rightGlow*.34);

     // Distant volumetric sky-searchlight shafts cutting through cloud base
     float shaft1=exp(-abs(az+.24-alt*.62)*26.)*smoothstep(-.02,.34,alt)*(1.-smoothstep(.34,.78,alt));
     float shaft2=exp(-abs(az-.32+alt*.54)*30.)*smoothstep(-.02,.32,alt)*(1.-smoothstep(.32,.74,alt));
     vec3 shaftCol=mAmber>.5?vec3(1.,.68,.32):vec3(.32,.86,1.);
     c+=shaftCol*(shaft1*.18+shaft2*.15)*(.6+.4*sin(time*.34+az*4.));

     // Subtle distant cyber-storm cloud lightning
     float flash=pow(max(0.,sin(time*.29)*sin(time*1.67+2.1)),20.)*.48+arc*.55;
     c+=vec3(.30,.54,.94)*flash*clouds*smoothstep(-.04,.42,alt);

     c=mix(c,horiz*.16,smoothstep(-.01,-.15,alt));
     gl_FragColor=vec4(c,1.);
    }`
  });
  const skyDome=new T.Mesh(new T.SphereGeometry(175,64,40),skyMat);
  skyDome.frustumCulled=false;
  root.add(skyDome);

  // ---------------------------------------------------------------------------
  // 2. DEEP OBSIDIAN HUANGPU RIVER REAL-TIME NEON REFLECTION SHADER
  // ---------------------------------------------------------------------------
  riverMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode,gale},
   vertexShader:geomV,
   fragmentShader:`
    uniform float time,uMode,gale;
    varying vec3 wp;
    float rh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(rh(i),rh(i+vec2(1.,0.)),f.x),mix(rh(i+vec2(0.,1.)),rh(i+1.),f.x),f.y);}
    float waterRipple(vec2 p,float t){
     vec2 id=floor(p),f=fract(p)-.5;
     float h=rh(id),age=fract(t*.82+h);
     float d=length(f-(vec2(rh(id+9.2),rh(id+17.4))-.5)*.45);
     return sin((d-age*.55)*34.)*exp(-d*7.5)*(1.-age)*smoothstep(0.,.08,age);
    }
    void main(){
     vec2 p=wp.xz;
     float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mFrost=smoothstep(1.3,2.,uMode);
     float mCyber=1.-max(mAmber,mFrost);

     // High-frequency multi-octave river swell + falling raindrop ripples
     float w1=sin(p.x*.34+p.y*.22+time*1.25)*cos(p.y*.48-time*.88);
     float w2=rn(p*vec2(.32,.92)+vec2(time*.34,-time*.16))*2.-1.;
     float w3=rn(p*vec2(1.45,3.2)+vec2(-time*.52,time*.28))*2.-1.;
     float w4=rn(p*vec2(3.6,7.4)+vec2(time*.68,time*.41))*2.-1.;
     float rip=(1.-mFrost*.85)*(waterRipple(p*.48,time)+.55*waterRipple(p*.88+4.1,time*1.28));
     float slopeX=(w1*.22+w2*.36+w3*.28+w4*.18+rip*.45)*(1.-mFrost*.58);
     float slopeZ=(w2*.34-w3*.26+w4*.16+rip*.35)*(1.-mFrost*.58);
     vec3 N=normalize(vec3(slopeX*.20,1.,slopeZ*.24));
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-clamp(dot(N,V),.03,1.),4.2);

     // Deep dark midnight obsidian Huangpu water so neon reflections pop with cinema contrast!
     vec3 deep=mCyber*vec3(.006,.013,.024)+mAmber*vec3(.026,.013,.007)+mFrost*vec3(.010,.022,.038);
     vec3 skyRef=mCyber*vec3(.026,.072,.118)+mAmber*vec3(.34,.145,.048)+mFrost*vec3(.036,.088,.145);
     vec3 c=mix(deep,skyRef,fres*.72);

     // Crisp shimmering horizontal wave-facet bands catching vertical skyscraper neon reflections
     float distort=slopeX*4.2+w3*1.65;
     float distFade=smoothstep(-10.,-16.,p.y)*(1.-smoothstep(-105.,-162.,p.y));
     float waveSpark=pow(.5+.5*sin(p.y*1.35+time*3.2+w3*5.5+w4*2.5),2.2);
     float shimmer=.32+.95*waveSpark;

     vec3 refl=vec3(0.);
     // Neo-Pearl Tower (x = -24, hot magenta + electric cyan)
     refl+=vec3(1.,.14,.56)*exp(-pow((p.x+24.+distort)*.15,2.))*1.45;
     refl+=vec3(.08,.86,1.)*exp(-pow((p.x+19.+distort)*.18,2.))*1.05;
     // Shanghai Spiral Megatower (x = +14, electric cyan + ice white)
     refl+=vec3(.12,.88,1.)*exp(-pow((p.x-14.+distort)*.13,2.))*1.55;
     // Bottle-Opener Financial Tower (x = +38, amber gold + teal)
     refl+=vec3(1.,.58,.14)*exp(-pow((p.x-38.+distort)*.14,2.))*1.35;
     // Tyrell Ziggurat Arcology (x = -62, deep fiery amber/crimson)
     refl+=vec3(1.,.38,.10)*exp(-pow((p.x+62.+distort)*.09,2.))*1.25;
     // Mid-skyline holographic & Manhattan spire reflections (x = -42, -3, +60)
     refl+=vec3(.96,.20,.64)*exp(-pow((p.x+42.+distort)*.16,2.))*1.05;
     refl+=vec3(.14,.84,1.)*exp(-pow((p.x+3.+distort)*.18,2.))*1.15;
     refl+=vec3(1.,.52,.18)*exp(-pow((p.x-60.+distort)*.14,2.))*0.95;
     // Bund promenade warm amber & cyan streetlamp shimmer near seawall
     float edgeBand=exp(-pow((p.y+15.5)*.16,2.));
     refl+=mix(vec3(.18,.84,1.),vec3(1.,.58,.20),step(0.,sin(p.x*.25)))*pow(max(0.,sin(p.x*.34+distort*.25)),8.)*edgeBand*1.25;

     refl=mix(refl,vec3(dot(refl,vec3(.3,.5,.2)))*vec3(1.32,.56,.16)+refl*.22,mAmber*.80);
     refl=mix(refl,refl*vec3(.78,.96,1.20),mFrost*.55);
     c+=refl*distFade*shimmer*(.30+.78*fres);

     // Dark jagged drifting ice floes in Frost mode
     if(mFrost>.02){
      float floe=smoothstep(.56,.70,rn(p*.10)+.30*rn(p*.36));
      c=mix(c,vec3(.11,.22,.32)+refl*.14,floe*mFrost*.58);
     }

     // Seamless distance mist blending river horizon into neon smog
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.000062*d*d),0.,.95);
     vec3 fogCol=mCyber*vec3(.045,.115,.165)+mAmber*vec3(.52,.22,.08)+mFrost*vec3(.045,.115,.185);
     gl_FragColor=vec4(mix(c,fogCol,fog),1.);
    }`
  });
  const river=new T.Mesh(new T.PlaneGeometry(420,210),riverMat);
  river.rotation.x=-Q;river.position.set(0,-2.45,-114);
  root.add(river);

  // ---------------------------------------------------------------------------
  // 3. FOREGROUND RUINED BUND WATERFRONT PROMENADE & WET NEON ASPHALT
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
     float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mFrost=smoothstep(1.3,2.,uMode);
     float grain=pn(p*2.1)*.5+pn(p*11.)*.3+pn(p*32.)*.2;
     float puddle=smoothstep(.40,.66,pn(p*.26+2.1)*.65+pn(p*.82)*.35);
     float lane=smoothstep(.08,.03,abs(p.y+5.2))*step(.46,fract(p.x*.22));
     vec3 base=vec3(.024,.028,.034)*(.65+.7*grain)+vec3(.24,.18,.08)*lane*.45;
     base=mix(base,vec3(.22,.30,.38)*(.75+.4*grain),mFrost*(1.-puddle*.65)*.55);
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-clamp(V.y,.05,1.),3.4);
     vec3 n1=mix(vec3(.10,.84,1.),vec3(1.,.52,.16),mAmber);
     vec3 n2=mix(vec3(1.,.20,.56),vec3(.92,.34,.10),mAmber);
     float s1=exp(-pow(sin(p.x*.16)*2.4,2.))*smoothstep(-12.,-3.,p.y);
     float s2=exp(-pow(cos(p.x*.13+.7)*2.4,2.))*smoothstep(12.,-8.,p.y);
     vec3 spill=(n1*s1*.44+n2*s2*.36)*(.25+.88*puddle)*(.35+.65*fres);
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.00038*d*d),0.,.94);
     vec3 fogCol=(1.-mAmber-mFrost)*vec3(.045,.115,.165)+mAmber*vec3(.50,.21,.08)+mFrost*vec3(.045,.115,.185);
     gl_FragColor=vec4(mix(base+spill,fogCol,fog),1.);
    }`
  });
  const deckRoad=new T.Mesh(new T.PlaneGeometry(165,28),roadMat);
  deckRoad.rotation.x=-Q;deckRoad.position.set(0,-1.06,2.2);
  root.add(deckRoad);

  const fg=group(root);
  const darkConc=mat(0x23282e,{roughness:.85,metalness:.1});
  const rustSteel=mat(0x353330,{roughness:.60,metalness:.58});
  const cyanLamp=basic(0x52ebff),amberLamp=basic(0xff9c3e),magLamp=basic(0xff3886);
  // Bund riverside seawall & broken steel railing along z = -11.4
  box(fg,0,-1.22,-11.4,150,1.35,.72,darkConc);
  for(let x=-60;x<=60;x+=3.2){
   if((Math.abs(x+7)<2.5)||(Math.abs(x-19)<2.5))continue;
   box(fg,x,-.18,-11.4,.12,.76,.12,rustSteel);
   box(fg,x+1.6,.14,-11.4,3.2,.08,.09,rustSteel);
   box(fg,x+1.6,-.18,-11.4,3.2,.05,.06,rustSteel)
  }
  // Cyberpunk cantilevered Bund streetlamps (spaced cleanly to leave wide clear sightlines)
  for(let i=-4;i<=4;i++){
   const lx=i*14.5-6.5,lz=-10.6;
   if(Math.abs(lx+2)<6)continue; // keep center desk sightline wide open!
   const pole=group(fg,lx,-1.05,lz);
   pole.rotation.z=(i%3===0?.06:-.02);
   cyl(pole,0,3.05,0,.10,6.1,rustSteel,.07,10);
   box(pole,0,5.95,.65,.13,.15,1.6,rustSteel);
   box(pole,0,5.84,1.12,.22,.05,.65,i%2===0?cyanLamp:amberLamp);
   box(pole,0,3.2,.14,.14,1.05,.04,i%3===0?magLamp:cyanLamp)
  }
  // Grounded ruined elevated expressway approaches on far-left & far-rear
  for(const [sx,sz,ry] of [[-34,-18,.30],[36,18,-.26]]){
   const ramp=group(fg,sx,-1.1,sz,ry);
   box(ramp,0,2.3,0,28,.75,5.8,darkConc);
   box(ramp,-9,-1.2,0,1.5,6.8,1.5,darkConc);
   box(ramp,5,-1.2,0,1.5,6.8,1.5,darkConc);
   box(ramp,12.5,-1.2,0,1.4,6.4,1.4,darkConc);
   for(let k=-2;k<=2;k++)box(ramp,14.5,2.2,k*1.1,1.6,.08,.08,rustSteel)
  }
  batch(fg);

  // ---------------------------------------------------------------------------
  // 4. ULTRA-FINE PROCEDURAL CYBERPUNK CURTAIN-WALL SKYSCRAPER SHADER
  // ---------------------------------------------------------------------------
  facadeMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:`
    varying vec3 wp,wNorm,vCol;varying float vSeed;
    void main(){
     #ifdef USE_INSTANCING_COLOR
      vCol=instanceColor;
     #else
      vCol=vec3(.14,.18,.22);
     #endif
     mat4 im=mat4(1.);
     #ifdef USE_INSTANCING
      im=instanceMatrix;
     #endif
     vec4 w=modelMatrix*im*vec4(position,1.);
     wp=w.xyz;
     wNorm=normalize(mat3(modelMatrix)*mat3(im)*normal);
     vSeed=fract(sin(dot(im[3].xz+vec2(1.7,3.1),vec2(12.9898,78.233)))*43758.5453);
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:`
    uniform float time,uMode;
    varying vec3 wp,wNorm,vCol;varying float vSeed;
    float fh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1.,0.)),f.x),mix(fh(i+vec2(0.,1.)),fh(i+1.),f.x),f.y);}
    void main(){
     float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float mFrost=smoothstep(1.3,2.,uMode);
     float up=smoothstep(.45,.88,wNorm.y);

     // Heavy monolithic concrete/dark-glass megastructure ribs & weathered rain streaks
     float grime=fn(vec2((wp.x+wp.z)*.24,wp.y*.08+vSeed*9.));
     float rainRun=fn(vec2((wp.x-wp.z)*1.6,wp.y*.06+vSeed*5.));
     float floorSlab=smoothstep(.08,.18,fract(wp.y*.82));
     float vertRib=smoothstep(.06,.14,abs(fract((wp.x+wp.z)*.52)-.5));
     vec3 base=vCol*(.48+.52*grime)*mix(.58,1.06,floorSlab)*(.76+.24*vertRib);
     base*=1.-smoothstep(.55,.92,rainRun)*(1.-up)*.28;
     float ndl=dot(wNorm,normalize(vec3(-.35,.72,-.55)))*.45+.55;
     base*=mix(.52,1.22,ndl);

     // High-resolution skyscraper curtain-wall window grid (2.2x finer architectural scale!)
     vec3 winGlow=vec3(0.);
     if(up<.32){
      vec2 cell=vec2((wp.x+wp.z)*1.55,wp.y*.82);
      vec2 f=fract(cell),id=floor(cell);
      float inWin=smoothstep(.12,.20,f.x)*(1.-smoothstep(.80,.88,f.x))*smoothstep(.16,.24,f.y)*(1.-smoothstep(.76,.84,f.y));
      // Fine architectural mullion sub-divider inside each window bay
      float mullion=1.-.42*smoothstep(.42,.50,1.-abs(f.x-.5)*2.);
      float roomGrad=.55+.45*f.y; // brighter near office ceiling lights
      float hVal=fh(id+vec2(vSeed*37.,11.3));
      float floorRow=fh(vec2(id.y,vSeed*19.));
      float sector=fh(vec2(floor(id.x*.25),floor(id.y*.2)+vSeed*7.));
      // Realistic abandoned dark floors + active glowing corporate/apartment clusters
      float alive=step(.72,hVal)*step(.28,floorRow)*step(.26,sector)*step(2.0,wp.y);
      // Slim continuous glowing sky-lobby / corporate mechanical floor bands (very thin & crisp!)
      float bandLit=step(.955,floorRow)*smoothstep(.34,.44,f.y)*(1.-smoothstep(.58,.68,f.y))*step(6.0,wp.y);
      float flick=.86+.14*sin(time*(1.3+fh(id)*3.2)+vSeed*15.);

      vec3 palWarm=vec3(1.,.66,.26);
      vec3 palCyan=vec3(.16,.88,1.);
      vec3 palMag=vec3(1.,.20,.58);
      vec3 palCool=vec3(.78,.88,1.);
      vec3 wCol=hVal>.95?palMag:hVal>.88?palCyan:hVal>.82?palCool:palWarm;
      wCol=mix(wCol,vec3(1.,.60,.22),mAmber*.70);
      base=mix(base,base*.28+vec3(.012,.020,.030),inWin*.82);
      winGlow=wCol*(inWin*mullion*roomGrad*alive*flick*1.05+bandLit*mullion*.65);
     }

     // Wet glass rain Fresnel reflection catching neon sky
     vec3 V=normalize(cameraPosition-wp);
     float fres=pow(1.-max(0.,dot(wNorm,V)),3.4);
     vec3 rimSky=mix(vec3(.10,.36,.52),vec3(.78,.34,.12),mAmber);
     base+=rimSky*fres*(.26+.18*mFrost);
     base=mix(base,vec3(.38,.48,.60),up*mFrost*.65);

     // Blade Runner atmospheric depth haze + lower-river luminous mist layer
     float d=length(wp-cameraPosition);
     float lowMist=exp(-max(0.,wp.y+2.5)*.055)*.58;
     float fog=clamp(1.-exp(-.000062*d*d)+lowMist*.36,0.,.95);
     vec3 fogCol=(1.-mAmber-mFrost)*vec3(.045,.115,.165)+mAmber*vec3(.52,.22,.08)+mFrost*vec3(.045,.115,.185);
     vec3 finalCol=mix(base+winGlow*(1.-fog*.38),fogCol,fog);
     gl_FragColor=vec4(finalCol,1.);
    }`
  });

  const neonTrimMat=new T.ShaderMaterial({
   uniforms:{time:tm,uMode},
   vertexShader:`
    varying vec3 wp,vCol;varying float vSeed;
    void main(){
     #ifdef USE_INSTANCING_COLOR
      vCol=instanceColor;
     #else
      vCol=vec3(.2,.9,1.);
     #endif
     mat4 im=mat4(1.);
     #ifdef USE_INSTANCING
      im=instanceMatrix;
     #endif
     vec4 w=modelMatrix*im*vec4(position,1.);
     wp=w.xyz;
     vSeed=fract(sin(dot(im[3].xz,vec2(19.1,91.7)))*43758.5453);
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:`
    uniform float time,uMode;varying vec3 wp,vCol;varying float vSeed;
    void main(){
     float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
     float pulse=.84+.16*sin(time*(1.6+vSeed*3.)+vSeed*12.);
     vec3 c=mix(vCol,vec3(1.,.54,.16),mAmber*.62)*1.48*pulse;
     float d=length(wp-cameraPosition);
     float fog=clamp(1.-exp(-.000042*d*d),0.,.78);
     vec3 fogCol=mix(vec3(.045,.115,.165),vec3(.52,.22,.08),mAmber);
     gl_FragColor=vec4(mix(c,fogCol,fog),1.);
    }`
  });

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
  const blocks=[],cyls=[],neons=[];

  // ---------------------------------------------------------------------------
  // 5. HERO ICONIC LANDMARKS (FRAMED CLEANLY ACROSS WIDE HUANGPU RIVER z = -88..-122)
  //    Full silhouettes (all 3 Pearl spheres + spire, twisted Spiral crown, Bottle-Opener cutout,
  //    Tyrell Ziggurat summit) read cleanly from BOTH Desk Window & 360° Sky-Loft!
  // ---------------------------------------------------------------------------
  const heroG=group(root);
  const heroSteel=mat(0x28333d,{metalness:.68,roughness:.38});
  const heroPearl=mat(0x3a2a3e,{metalness:.58,roughness:.28});
  const neonCyan=basic(0x36eeff),neonMag=basic(0xff2c7d),neonGold=basic(0xffa93a);

  // ① NEO-ORIENTAL PEARL BROADCAST SPIRE (x = -24, z = -92, total height ~54m -> ALL 3 spheres + spire visible!)
  {
   const pearl=group(heroG,-24,-2.4,-92);
   cyl(pearl,0,1.2,0,6.2,2.4,heroSteel,5.2,18);
   for(let k=0;k<3;k++){
    const a=k*tau/3+.35;
    rod(pearl,[Math.cos(a)*6.8,0,Math.sin(a)*6.8],[Math.cos(a)*1.8,13.5,Math.sin(a)*1.8],.58,heroSteel,8);
    cyl(pearl,Math.cos(a)*1.35,19,Math.sin(a)*1.35,.40,36,heroSteel,.40,8)
   }
   // Lower observation sphere (y = 14.5, r = 3.8)
   ball(pearl,0,14.5,0,3.8,3.65,3.8,heroPearl,24);
   ring(pearl,0,14.5,0,3.96,.15,neonMag,Q,0,tau,36);
   ring(pearl,0,15.8,0,3.52,.09,neonCyan,Q,0,tau,32);
   ring(pearl,0,13.2,0,3.52,.09,neonCyan,Q,0,tau,32);
   // Upper observation sphere (y = 32, r = 2.75) + fractured glowing ring
   ball(pearl,0,32,0,2.75,2.65,2.75,heroPearl,22);
   ring(pearl,0,32,0,2.90,.14,neonMag,Q,0,tau*.84,32);
   ring(pearl,0,33.0,0,2.52,.08,neonCyan,Q,0,tau,28);
   // Top space capsule (y = 40, r = 1.35) + tilted battle-scarred antenna spire (to y = 55)
   cyl(pearl,0,36.8,0,.78,5.6,heroSteel,.68,12);
   ball(pearl,0,40.2,0,1.35,1.3,1.35,heroPearl,16);
   const mast=group(pearl,0,41.2,0);mast.rotation.z=.07;
   cyl(mast,0,7.2,0,.38,14.4,heroSteel,.11,10);
   ring(mast,0,5.2,0,.68,.08,neonCyan,Q,0,tau,20);
   strobes.push({x:-24+1.0,y:53.2,z:-92,ph:0,col:0xff2e24})
  }

  // ② SHANGHAI SPIRAL MEGATOWER (x = +14, z = -104, height ~68m, full twisted crown visible in frame!)
  {
   const baseX=14,baseZ=-104,tiers=18;
   for(let i=0;i<tiers;i++){
    const f=i/tiers,h=3.75,y=i*3.70+.2;
    const w=11.6*(1-f*.44),d=10.4*(1-f*.44),ang=f*2.1;
    blocks.push([baseX,y,baseZ,w,h,d,ang,i%3===0?0x1f2b36:0x17212b]);
    const rEdge=w*.54;
    neons.push([baseX+Math.cos(ang)*rEdge,y,baseZ+Math.sin(ang)*rEdge,.24,h*.96,.24,ang,0x2cecff]);
    neons.push([baseX-Math.cos(ang)*rEdge,y,baseZ-Math.sin(ang)*rEdge,.24,h*.96,.24,ang,0x2cecff]);
    if(i%4===3)neons.push([baseX,y+h*.48,baseZ,w*1.02,.18,d*1.02,ang,0x48d8ff])
   }
   neons.push([baseX,67.6,baseZ,6.0,.32,5.4,2.1,0x3cf0ff]);
   strobes.push({x:baseX,y:69.5,z:baseZ,ph:1.4,col:0xff3022})
  }

  // ③ BOTTLE-OPENER FINANCIAL MEGATOWER (SWFC-inspired, x = +38, z = -98, height ~60m -> full cutout visible!)
  {
   const bx=38,bz=-98;
   for(let i=0;i<9;i++){
    const f=i/9,w=11.4-f*1.4,d=10.2-f*4.2;
    blocks.push([bx,i*5.0+.5,bz,w,5.1,d,-.18,0x1d2731]);
   }
   // Iconic upper trapezoidal sky-aperture cutout (y = 44..56)
   blocks.push([bx-3.8,50.5,bz,2.4,11.5,5.0,-.18,0x1b242d]);
   blocks.push([bx+3.8,50.5,bz,2.4,11.5,5.0,-.18,0x1b242d]);
   blocks.push([bx,57.5,bz,10.0,2.8,5.2,-.18,0x222c36]);
   neons.push([bx,44.8,bz,5.6,.26,5.2,-.18,0xffa634]);
   neons.push([bx,56.0,bz,6.2,.30,5.4,-.18,0x36eeff]);
   neons.push([bx-2.5,50.5,bz,.22,11.2,5.2,-.18,0xffa634]);
   neons.push([bx+2.5,50.5,bz,.22,11.2,5.2,-.18,0xffa634]);
   strobes.push({x:bx-4.0,y:59.6,z:bz,ph:2.6,col:0xff3022});
   strobes.push({x:bx+4.0,y:59.6,z:bz,ph:2.6,col:0xff3022})
  }

  // ④ BLADE RUNNER 2049 TYRELL / ARASAKA ZIGGURAT ARCOLOGY (x = -62, z = -114, stepped monumental pyramid)
  {
   const zx=-62,zz=-114;
   for(let k=0;k<7;k++){
    const f=k/6,w=38-f*23,d=34-f*20,y=k*7.2+1.2;
    blocks.push([zx,y,zz,w,7.4,d,.22,k%2?0x221f22:0x1b191d]);
    neons.push([zx,y+3.5,zz,w*.98,.24,d*.98,.22,k===6?0xff4028:0xff9830])
   }
   strobes.push({x:zx,y:51.5,z:zz,ph:3.8,col:0xff4424})
  }

  // ⑤ MANHATTAN ART-DECO SPIRE RUINS + GROUNDED CABLE-STAYED SUSPENSION BRIDGE
  {
   // Left-mid Manhattan Empire/Chrysler tiered spire (x = -42, z = -90)
   const mx=-42,mz=-90;
   blocks.push([mx,12,mz,11.5,28,10.5,.08,0x25282e]);
   blocks.push([mx,31,mz,8.0,14,7.6,.08,0x2a2d34]);
   blocks.push([mx,41,mz,5.0,8,4.8,.08,0x2e3239]);
   neons.push([mx,26,mz,11.7,.22,10.7,.08,0xff3482]);
   neons.push([mx,38,mz,8.2,.22,7.8,.08,0xff9e38]);
   cyls.push([mx,51,mz,.75,14,.75,0,0x49535c]);
   strobes.push({x:mx,y:58.5,z:mz,ph:4.9,col:0xff3022});

   // Half-collapsed Cable-Stayed Bridge across far right river (x = 76, z = -66, piers grounded into river)
   const bridge=group(heroG,78,-2.5,-66,.44);
   for(const px of [-20,20]){
    box(bridge,px,17,-3.6,1.8,36,1.8,heroSteel);
    box(bridge,px,17,3.6,1.8,36,1.8,heroSteel);
    box(bridge,px,24,0,1.6,1.8,8.2,heroSteel);
    box(bridge,px,32,0,1.6,1.6,8.2,heroSteel);
    box(bridge,px,34.5,0,2.0,.28,8.6,neonCyan);
    for(let k=1;k<=5;k++){
     for(const sz of [-3.4,3.4]){
      rod(bridge,[px,33-k*1.6,sz],[px-k*3.2,8.5,sz],.07,heroSteel,5);
      rod(bridge,[px,33-k*1.6,sz],[px+k*3.2,8.5,sz],.07,heroSteel,5)
     }
    }
   }
   box(bridge,-20,8.4,0,34,1.1,7.8,darkConc);
   box(bridge,22,7.8,0,28,1.1,7.8,darkConc).rotation.z=-.07;
   // Grounded outer abutment piers
   box(bridge,-35,3.5,0,2.2,10,7.2,darkConc);
   box(bridge,34,3.5,0,2.2,10,7.2,darkConc)
  }
  batch(heroG);

  // ---------------------------------------------------------------------------
  // 6. 360° GPU-INSTANCED CYBERPUNK MEGACITY CANYON (LUJIAZUI + REAR MANHATTAN)
  // ---------------------------------------------------------------------------
  const cityTones=[0x182028,0x1e252e,0x1a1e26,0x23242b,0x151d24,0x272329];
  const neonPalette=[0x26ecff,0xff2b7a,0xff9c34,0x48a8ff,0x9d4eff];
  const addTower=(x,z,w,h,d,ry,neonChance=.45)=>{
   const by=-2.5+h*.5,tone=cityTones[Math.floor(rand()*cityTones.length)];
   blocks.push([x,by,z,w,h,d,ry,tone]);
   if(rand()<.68){
    const ph=2.5+rand()*6,pw=w*(.45+rand()*.32),pd=d*(.45+rand()*.32);
    blocks.push([x,by+h*.5+ph*.5,z,pw,ph,pd,ry,0x141a20]);
    if(rand()<neonChance){
     const ncol=neonPalette[Math.floor(rand()*neonPalette.length)];
     neons.push([x,by+h*.5+ph*.15,z,pw*1.03,.24,pd*1.03,ry,ncol])
    }
   }
   if(rand()<neonChance){
    const ncol=neonPalette[Math.floor(rand()*neonPalette.length)];
    neons.push([x+Math.cos(ry)*w*.51,by+h*.12,z+Math.sin(ry)*w*.51,.20,h*.60,.20,ry,ncol])
   }
   if(rand()<.44){
    const sh=4+rand()*10;
    cyls.push([x,by+h*.5+sh*.5,z,.30,sh,.30,0,0x3a434c]);
    if(h>28)strobes.push({x,y:by+h*.5+sh+.4,z,ph:rand()*6.28,col:0xff3024})
   }
  };

  // A. Pudong / Lujiazui panoramic skyline arc across the widened Huangpu River (z = -84 .. -145)
  for(let i=0;i<64;i++){
   const ang=-1.32+i*(2.64/63)+(rand()-.5)*.035;
   const dist=88+rand()*54;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   // Preserve crisp hero landmark sightlines!
   if(Math.hypot(x+24,z+92)<14||Math.hypot(x-14,z+104)<15||Math.hypot(x-38,z+98)<14||Math.hypot(x+62,z+114)<24)continue;
   const w=6.5+rand()*9.5,d=6.2+rand()*9.0,h=18+rand()*38;
   addTower(x,z,w,h,d,ang*.3+(rand()-.5)*.3,.52)
  }
  // B. Lower waterfront Pudong promenade piers & ruined commercial blocks (z = -76 .. -86, keeping upper skyline open)
  for(let i=0;i<24;i++){
   const x=-88+i*7.6+(rand()-.5)*2.2,z=-78-rand()*8;
   if(Math.abs(x+24)<9||Math.abs(x-14)<10)continue;
   addTower(x,z,5.4+rand()*4.5,9+rand()*12,5.4+rand()*4.5,(rand()-.5)*.22,.46)
  }
  // C. Rear Puxi / Manhattan dense canyon (behind & flanking RV for 360° Sky-Loft & Rear Veranda!)
  for(let i=0;i<48;i++){
   const ang=.72+rand()*(tau-1.44);
   const dist=28+rand()*54;
   const x=Math.sin(ang)*dist,z=-Math.cos(ang)*dist;
   if(z<-14)continue;
   if(Math.abs(x)<16&&z<24)continue;
   const w=6.4+rand()*8.5,d=6.2+rand()*8.2,h=20+rand()*44;
   addTower(x,z,w,h,d,(rand()-.5)*.32,.55)
  }

  makeInst(boxGeo,facadeMat,blocks);
  makeInst(cylGeo,facadeMat,cyls);
  makeInst(boxGeo,neonTrimMat,neons);

  // ---------------------------------------------------------------------------
  // 7. ANIMATED HOLOGRAPHIC MEGABILLBOARDS (SCANLINES + GLITCH + CHROMATIC BLOOM)
  // ---------------------------------------------------------------------------
  function makeHoloSign(w,h,x,y,z,ry,drawFn){
   const tex=canvasMap(512,512,(c,cw,ch)=>{
    c.clearRect(0,0,cw,ch);
    drawFn(c,cw,ch)
   });
   const m=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{map:{value:tex},time:tm,uMode,seed:{value:rand()*10}},
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`
     uniform sampler2D map;uniform float time,uMode,seed;varying vec2 vUv;
     void main(){
      float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
      float glitch=step(.968,fract(sin(floor(time*6.+seed)*43.17)*917.3));
      vec2 uv=vUv;
      uv.x+=glitch*(fract(sin(floor(uv.y*14.)+time*20.)*311.7)-.5)*.045;
      vec4 r=texture2D(map,uv+vec2(.006,0.));
      vec4 g=texture2D(map,uv);
      vec4 b=texture2D(map,uv-vec2(.006,0.));
      vec3 col=vec3(r.r,g.g,b.b);
      float a=max(g.a,max(r.a,b.a)*.65);
      float scan=.78+.22*sin(vUv.y*170.+time*9.);
      float flick=.88+.12*sin(time*4.7+seed*5.)*(1.-.45*glitch);
      col=mix(col,vec3(dot(col,vec3(.3,.5,.2)))*vec3(1.2,.56,.2)+col*.35,mAmber*.62);
      gl_FragColor=vec4(col*1.32*scan*flick,a*.86*flick);
     }`
   });
   holoMats.push(m);
   const meshObj=new T.Mesh(new T.PlaneGeometry(w,h),m);
   meshObj.position.set(x,y,z);meshObj.rotation.y=ry;
   root.add(meshObj)
  }

  // 1) Giant holographic cyan/magenta Neo-Lujiazui lotus hovering between Pearl & Spiral towers
  makeHoloSign(17,17,-4,23,-82,.05,(c,w,h)=>{
   c.strokeStyle='#35f2ff';c.lineWidth=7;
   for(let k=0;k<3;k++){c.beginPath();c.arc(256,210,70+k*36,0,tau);c.stroke()}
   c.strokeStyle='#ff2e84';c.lineWidth=6;
   c.beginPath();c.moveTo(256,66);c.lineTo(356,210);c.lineTo(256,354);c.lineTo(156,210);c.closePath();c.stroke();
   c.fillStyle='#4ff4ff';c.textAlign='center';c.font='bold 72px "Microsoft YaHei",sans-serif';c.fillText('新 浦 东',256,425);
   c.fillStyle='#ff4896';c.font='bold 34px monospace';c.fillText('NEO  LUJIAZUI  //  2077',256,474)
  });
  // 2) Vertical crimson/gold cyber megaboard on left waterfront tower
  makeHoloSign(8.5,24,-37,22,-80,.22,(c,w,h)=>{
   c.strokeStyle='#ff3478';c.lineWidth=10;c.strokeRect(42,20,w-84,h-40);
   c.fillStyle='#ff3d84';c.textAlign='center';c.font='bold 92px "Microsoft YaHei",sans-serif';
   ['天','幕','重','工'].forEach((ch,i)=>c.fillText(ch,256,118+i*98));
   c.fillStyle='#ffb448';c.font='bold 32px monospace';c.fillText('ARCOLOGY  07',256,476)
  });
  // 3) Electric cyan/amber corporate billboard on right waterfront tower
  makeHoloSign(16,9.5,27,20,-80,-.20,(c,w,h)=>{
   c.strokeStyle='#ffb038';c.lineWidth=8;c.strokeRect(20,56,w-40,h-112);
   c.fillStyle='#36f0ff';c.textAlign='center';c.font='bold 84px "Microsoft YaHei",sans-serif';c.fillText('白 鸟 港',256,225);
   c.fillStyle='#ffc152';c.font='bold 42px monospace';c.fillText('SECTOR  09  ·  OFFLINE',256,310);
   c.fillStyle='#ff3d7a';c.fillRect(68,348,376,12)
  });
  // 4) Towering holographic corporate ad above Tyrell Ziggurat
  makeHoloSign(21,11,-58,34,-94,.36,(c,w,h)=>{
   c.strokeStyle='#ff9a32';c.lineWidth=8;c.strokeRect(28,80,w-56,h-160);
   c.fillStyle='#ffb84d';c.textAlign='center';c.font='bold 74px Georgia,serif';c.fillText('NEXUS  2049',256,258);
   c.fillStyle='#ff582c';c.font='bold 34px monospace';c.fillText('OFF-WORLD  COLONY  LINK',256,334)
  });
  // 5) Rear Manhattan canyon vertical neon signs (visible from Rear Cantilevered Glass Veranda!)
  makeHoloSign(6.5,18,34,15,-4,-Q+.12,(c,w,h)=>{
   c.strokeStyle='#35f0ff';c.lineWidth=10;c.strokeRect(48,24,w-96,h-48);
   c.fillStyle='#3ef2ff';c.textAlign='center';c.font='bold 88px "Microsoft YaHei",sans-serif';
   ['九','龙','高','架'].forEach((ch,i)=>c.fillText(ch,256,122+i*96))
  });
  makeHoloSign(11,7,31,11,11,-Q-.25,(c,w,h)=>{
   c.strokeStyle='#ff3682';c.lineWidth=8;c.strokeRect(24,72,w-48,h-144);
   c.fillStyle='#ff4894';c.textAlign='center';c.font='bold 70px monospace';c.fillText('MIDTOWN',256,245);
   c.fillStyle='#ffd26a';c.font='bold 42px "Microsoft YaHei",sans-serif';c.fillText('旧 城 避 风 港',256,330)
  });

  // ---------------------------------------------------------------------------
  // 8. FLYING AV / SPINNER TRAFFIC, VOLUMETRIC SEARCHLIGHTS & DRIFTING BARGE
  // ---------------------------------------------------------------------------
  const glowTex=canvasMap(64,64,(c)=>{
   const g=c.createRadialGradient(32,32,1,32,32,30);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.32,'rgba(255,240,220,.72)');g.addColorStop(1,'rgba(255,200,160,0)');
   c.fillStyle=g;c.fillRect(0,0,64,64)
  });
  for(let i=0;i<38;i++){
   const lane=i%3,dir=lane===1?-1:1;
   const g=group(root);
   const head=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:lane===2?0x66f2ff:0xffe8c2,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   head.scale.set(1.35,.65,1);head.position.set(.5*dir,0,0);g.add(head);
   const tail=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff2842,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   tail.scale.set(2.15,.55,1);tail.position.set(-.95*dir,0,0);g.add(tail);
   spinners.push({
    g,dir,
    x:(rand()-.5)*185,
    y:10+lane*9.5+(rand()-.5)*4.5,
    z:lane===2?(-38-rand()*18):(-58-lane*16+(rand()-.5)*10),
    spd:6.8+rand()*6.8,ph:rand()*6.28
   })
  }

  // 4 giant volumetric skyscraper searchlights sweeping the storm clouds
  const beamGeo=new T.ConeGeometry(5.2,68,18,1,true);
  beamGeo.translate(0,34,0);
  const beamCoords=[[-40,12,-84,0x38ecff],[14,18,-98,0xff3482],[44,14,-90,0xffa63a],[-22,16,-90,0x58e4ff]];
  for(let i=0;i<beamCoords.length;i++){
   const [bx,by,bz,hex]=beamCoords[i];
   const bm=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
    uniforms:{tint:{value:new T.Color(hex)},uMode},
    vertexShader:'varying vec2 vUv;varying vec3 vN,vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader:'uniform vec3 tint;uniform float uMode;varying vec2 vUv;varying vec3 vN,vV;void main(){float mA=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));vec3 c=mix(tint,vec3(1.,.64,.26),mA*.72);float edge=pow(max(0.,abs(dot(vN,vV))),1.45);float fade=smoothstep(0.,.14,vUv.y)*(1.-smoothstep(.32,1.,vUv.y));gl_FragColor=vec4(c,edge*fade*.22);}'
   });
   const m=new T.Mesh(beamGeo,bm);
   m.position.set(bx,by,bz);root.add(m);
   searchBeams.push({m,ph:i*1.7+.4,spd:.24+i*.06})
  }

  for(const s of strobes){
   const sp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:s.col,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   sp.position.set(s.x,s.y,s.z);sp.scale.set(2.8,2.8,1);
   root.add(sp);beaconLightRefs.push({sp,ph:s.ph})
  }

  // Drifting derelict cyber-cargo barge out in the mid-Huangpu River (z = -44)
  barge=group(root,-8.5,-2.2,-44,.16);
  box(barge,0,.55,0,16.5,1.6,4.0,rustSteel,.12);
  box(barge,5.4,2.1,0,3.4,2.4,3.2,darkConc,.08);
  box(barge,-2.6,1.8,0,5.6,1.5,2.8,mat(0x4b2a28,{roughness:.7}));
  box(barge,5.4,3.6,0,.18,1.8,.18,rustSteel);
  const bargeSp=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff7426,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  bargeSp.position.set(5.4,4.6,0);bargeSp.scale.set(2.4,2.4,1);barge.add(bargeSp);
  beaconLightRefs.push({sp:bargeSp,ph:2.1});

  // ---------------------------------------------------------------------------
  // 9. NEON-LIT RAIN & ACID-SNOW STREAKS (EXCLUDING CABIN & VERANDA INTERIOR)
  // ---------------------------------------------------------------------------
  {
   const n=4200,geo=new T.BufferGeometry(),pts=new Float32Array(n*3),rnd=new Float32Array(n);
   for(let i=0;i<n;i++){
    let x=(rand()-.5)*44,y=rand()*18-2,z=(rand()-.5)*32;
    if(Math.abs(z)<2.3&&x>-6.2&&x<8.4)z=Math.sign(z||-1)*2.6;
    pts.set([x,y,z],i*3);rnd[i]=rand()
   }
   geo.setAttribute('position',new T.BufferAttribute(pts,3));
   geo.setAttribute('aSeed',new T.BufferAttribute(rnd,1));
   const pMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{time:tm,uMode,gale},
    vertexShader:`
     attribute float aSeed;uniform float time,uMode,gale;varying float vA;varying vec3 vC;
     void main(){
      float mAmber=smoothstep(.4,1.,uMode)*(1.-smoothstep(1.2,1.9,uMode));
      float mFrost=smoothstep(1.3,2.,uMode);
      float spd=mix(9.5,2.4,mFrost)*(0.75+0.55*aSeed);
      vec3 p=position;
      p.y=mod(p.y-time*spd,18.)-2.;
      p.x=mod(p.x+22.-time*(1.8+2.6*gale)*(0.6+0.6*aSeed),44.)-22.;
      float inHull=step(-6.1,p.x)*step(p.x,8.4)*step(-2.15,p.z)*step(p.z,4.9);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      gl_Position=inHull>.5?vec4(5.,5.,5.,1.):projectionMatrix*mv;
      gl_PointSize=clamp((mix(11.,16.,mFrost)+8.*aSeed)/max(1.,-mv.z),1.5,7.5);
      vA=(1.-inHull)*(.30+.40*aSeed)*(1.-smoothstep(2.,24.,length(p-cameraPosition)));
      vec3 cCyber=mix(vec3(.34,.88,1.),vec3(1.,.38,.72),step(.72,aSeed));
      vec3 cAmber=vec3(1.,.66,.34);
      vec3 cFrost=mix(vec3(.78,.94,1.),vec3(.42,.86,1.),step(.65,aSeed));
      vC=(1.-mAmber-mFrost)*cCyber+mAmber*cAmber+mFrost*cFrost;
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
  }else{
   rain=true;S.wet=true;S.hour=modeIdx===1?19:23;
   if(typeof resetRain==='function')resetRain(modeIdx===1?180:520)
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
  msg('已切至「'+modes[modeIdx][1]+'」· 陆家嘴 × 黄浦江 × 曼哈顿 360° 废都（按 7 退出，Q 切换 3 套电影滤镜）',4800)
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
  if(!quiet)msg('已离开霓虹废都，回到'+spotName()+'。',2800)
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
   msg('废都氛围已切换为「'+modes[modeIdx][1]+'」· '+modes[modeIdx][2],4000)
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
   if(s.x>95)s.x=-95;else if(s.x<-95)s.x=95;
   s.g.position.set(s.x,s.y+Math.sin(t*1.2+s.ph)*.35,s.z)
  }
  for(const b of searchBeams){
   b.m.rotation.z=Math.sin(t*b.spd+b.ph)*.48;
   b.m.rotation.x=Math.cos(t*b.spd*.7+b.ph)*.22
  }
  for(const b of beaconLightRefs){
   const k=Math.pow(Math.max(0,Math.sin(t*2.4+b.ph)),5);
   b.sp.material.opacity=.22+.78*k
  }
  if(barge){
   barge.position.y=-2.2+.12*Math.sin(t*.85);
   barge.rotation.z=.025*Math.sin(t*.72+1.1)
  }
  const pulse=.78+.22*Math.sin(t*.65);
  if(modeIdx===1)wash.set(1.,.52,.18,.68*pulse);
  else if(modeIdx===2)wash.set(.26,.76,1.,.58*pulse);
  else{
   const shift=.5+.5*Math.sin(t*.38);
   wash.set(lerp(.14,.92,shift),lerp(.84,.24,shift),lerp(1.,.64,shift),.62*pulse)
  }
 });

 return {
  modes,wash,enter,exit,toggle,setMode,
  get active(){return active},
  get mode(){return modeIdx}
 }
})();
