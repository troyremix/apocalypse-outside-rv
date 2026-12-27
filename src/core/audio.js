// One graph per game, driven by the render loop. Slider values are kept even
// before the first user gesture, so muted games never spin up an AudioContext.
const {recitalOn,canListen,catBus,filmTrack,tap,note,cue,soundToggle,audiomix,mixVolumes,landmarkSound,coveSound,cableSound,poleSound,floatSound,refugeSound,ambientSound,glassSample,earMix,earSample}=(()=>{
 let ctx,master,room,farField,screen,filter,station,radioPan,white,heater,wind,whistle,
     spray,rush,rumble,diesel,road,motor,compressor,fridgeFan,fridgeSpatial,roof,
     shell,closeFilter,skin,skinTone,outer,inner,songs,fan,fanBody,vent,rushPan,
     drones=[],droneMotor,dronePan,sweep,droneHiss,rotorWash,radioFilter,shore;
 let lastEvent='',lastSite=-1,nextDrip=0,nextRoom=0,nextSite=0,nextEvent=0,
     lastThunder=-10,lastBolt=0,nextBeat=0,beat=0,musicOn=false,nextMix=0,sleepId,
     impactSerial=-1,impactTime=-20,lastSwell=-20,lastShutter=null,flightState=false,
     nextWhistle=0,nextRoad=0,nextDrone=0,calmUntil=0,windSpeed=0,
     lastGust=-10,spool,lastStop=0,firstStopCall=true,priorFinds=0,passage=-20;
 const levels=[.86,.8,.62],voices={},voiceGroups=new WeakMap();
 let coveFocus=0;
 function ownSource(dest,src){
  const set=voiceGroups.get(dest);
  if(set){set.add(src);src.onended=()=>set.delete(src)}
 }
 const random=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.floor(Math.random()*a.length)];
 const playing=()=>ctx&&!muted&&!document.hidden&&!pauseActive;
 const g=v=>{const n=ctx.createGain();n.gain.value=v;return n};
 const hasPart=k=>k==='frame'&&paneTrial?paneTrial.fitted:!!S.gear?.includes(k);
 const aircraft=()=>typeof flight!=='undefined'&&flight.active?flight:null;
 function eq(type,f,q=0){
  const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n
 }
 function panner(p){const n=ctx.createStereoPanner();n.pan.value=p;return n}
 // A seated player can turn towards the window without changing the saved
 // chair orientation. Keep the separate aircraft mix on its original anchor.
 // The close-up of the desk is visual only. Compare each fit from the same seat.
 const earPoint=()=>aircraft()||listeningView?pos:cam.position;
 function steer(x,z){
  const ear=earPoint(),heading=ear===pos?yaw:cam.rotation.y;
  const dx=x-ear.x,dz=z-ear.z;
  return .89*(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.hypot(dx,dz,.68)
 }
 function at(x,z){const ear=earPoint();return 1/(1+.142*Math.hypot(x-ear.x,z-ear.z))}
 function fade(param,value,duration=.28){
  param.setTargetAtTime(value,ctx.currentTime,duration)
 }
 function mixVolumes(outside,inside,music){
  [outside,inside,music].forEach((v,i)=>{
   if(!Number.isFinite(v))return;
   levels[i]=Math.min(1,Math.max(0,v));
   const bus=[outer,inner,songs][i];if(bus)fade(bus.gain,levels[i],.028)
  });
  return levels.slice()
 }
 const clips=new Map();
 let fit=headphoneMod.earProfiles.off,earBass,earAir,earRoom,earWind,radioReturn,audition;
 function earMix(id,mode){
  fit=mode==='off'?headphoneMod.earProfiles.off:headphoneMod.earProfiles[id][mode];
  nextMix=0;
  if(!earWind)return;
  fade(earBass.gain,fit.bass,.046);fade(earAir.gain,fit.treble,.046);
  fade(earRoom.gain,fit.cabin,.046);fade(earWind.gain,fit.wind,.046);
  fade(radioReturn.gain,1-fit.near*.94,.069)
 }
 function earSample(id,end){
  if(audition){
   const {source,volume}=audition;
   audition=null;fade(volume.gain,0,.008);source.stop(ctx.currentTime+.05)
  }
  if(!id||!playing())return;
  if(!clips.has(id)){
   const data=headphoneMod.listeningClip(id,ctx.sampleRate);
   const track=ctx.createBuffer(1,data.length,ctx.sampleRate);
   track.copyToChannel(data,0);clips.set(id,track)
  }
  const source=ctx.createBufferSource(),volume=g(1);
  source.buffer=clips.get(id);source.connect(volume);
  const voice=audition={source,volume};
  // No station toggle, weather change or slider adjustment on a sample.
  if(id==='keys'){
   voice.tone=eq('lowpass',1700);voice.pan=panner(0);voice.distance=g(.74);
   volume.connect(voice.tone).connect(voice.pan).connect(voice.distance).connect(songs)
  }else volume.connect(id==='wood'?inner:roof);
  source.onended=()=>{
   source.disconnect();volume.disconnect();
   if(audition===voice){audition=null;end()}
  };
  nextMix=0;source.start()
 }
 function wave(name,parts){
  voices[name]=ctx.createPeriodicWave(new Float32Array(parts.length+1),new Float32Array([0,...parts]))
 }
 function oscillator(freq,timbre){
  const o=ctx.createOscillator();o.frequency.value=freq;
  if(voices[timbre])o.setPeriodicWave(voices[timbre]);else o.type=timbre;
  return o
 }
 function setup(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  // Outside: valley, near weather and structure-borne contact reach three
  // distinct paths. Only air paths are heavily damped by a closed shutter.
  master=g(0);outer=g(levels[0]);inner=g(levels[1]);songs=g(levels[2]);
  earBass=eq('lowshelf',317);earAir=eq('highshelf',1420);earRoom=eq('lowshelf',256);
  earBass.gain.value=fit.bass;earAir.gain.value=fit.treble;earRoom.gain.value=fit.cabin;
  earWind=g(fit.wind);radioReturn=g(1-fit.near*.94);
  outer.connect(earBass).connect(earAir).connect(earWind).connect(master);
  inner.connect(earRoom).connect(master);songs.connect(master);radioReturn.connect(songs);
  room=g(1);room.connect(inner);
  farField=g(1);screen=g(1);station=g(0);radioPan=panner(0);
  filter=eq('lowpass',2520);roof=g(1);shell=g(1);skin=g(1);
  closeFilter=eq('lowpass',3860);skinTone=eq('lowpass',1380);radioFilter=eq('lowpass',4150);
  farField.connect(filter).connect(screen).connect(outer);
  roof.connect(closeFilter).connect(shell).connect(outer);
  skin.connect(skinTone).connect(outer);
  station.connect(radioFilter).connect(radioPan).connect(songs);
  // Model taps from the opposite wall, and a soft diffuse outdoor reflection.
  // Returns are routed through their corresponding faders, including tails.
  const echo=(bus,out,lag,pan,wet,cutoff)=>{
   const delay=ctx.createDelay(1.5);delay.delayTime.value=lag;
   bus.connect(delay).connect(eq('lowpass',cutoff)).connect(panner(pan)).connect(g(wet)).connect(out)
  };
  echo(room,inner,.015,-.46,.146,1830);echo(room,inner,.026,.64,.097,1510);
  echo(room,inner,.043,.1,.052,990);
  echo(skin,outer,.014,.49,.127,850);echo(skin,outer,.027,-.66,.082,610);
  echo(station,radioReturn,.426,-.53,.19,1060);echo(station,radioReturn,.839,.51,.106,910);
  echo(screen,outer,.153,-.75,.081,711);echo(screen,outer,.307,.57,.052,566);
  // Exponentially decaying irregular paths, deliberately free of feedback.
  // Built once, then processed on the audio thread.
  if(ctx.createConvolver&&ctx.sampleRate<96001&&typeof matchMedia!=='undefined'&&!matchMedia('(pointer:coarse)').matches){
   const tail=ctx.createConvolver(),impulse=ctx.createBuffer(2,ctx.sampleRate*1.12|0,ctx.sampleRate);
   for(let side=0;side<2;side++){
    const q=impulse.getChannelData(side);
    for(let i=0;i<q.length;i++){
     const t=i/ctx.sampleRate-(.058+side*.013);
     if(t>0)q[i]=random(-1,1)*Math.exp(-t*5.8)*Math.min(1,t*21)
    }
   }
   tail.buffer=impulse;
   screen.connect(eq('lowpass',1260)).connect(tail).connect(g(.136)).connect(outer)
  }
  compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-19;compressor.knee.value=9;
  compressor.ratio.value=7;compressor.attack.value=.003;compressor.release.value=.39;
  master.connect(eq('highpass',32)).connect(compressor).connect(ctx.destination);
  white=ctx.createBuffer(2,Math.floor(ctx.sampleRate*9.25),ctx.sampleRate);
  for(let ch=0;ch<2;ch++){
   const v=white.getChannelData(ch);
   for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1
  }
  wave('wood',[1,.32,.13,.051,.025,.018]);
  wave('reed',[1,.38,.27,.21,.16,.13,.1,.08,.06,.04,.035,.018]);
  wave('bow',[.743,1,.476,.317,.291,.158,.169,.183,.063,.119,.072,.024,.033,.024,.027]);
  wave('felt',[1,.291,.066,.116,.011,.037,.017,.011]);
  wave('motor',[.61,1,.16,.36,.14,.12,.04,.08]);
  wave('rotor',[.74,.13,1,.11,.51,.18,.09,.16,.05,.11,.05,.051]);
  wave('hinge',[.49,.11,.68,.35,.17,.31,.054,.07,.03,.035]);
  wave('gull',[1,.22,.097,.041,.012]);
  wave('mew',[.82,1,.45,.23,.19,.09,.052,.018]);
  function bed(type,hz,q,bus,sway=0,rate=.11){
   const n=ctx.createBufferSource(),f=eq(type,hz,q),a=g(0);
   n.buffer=white;n.loop=true;n.connect(f).connect(a).connect(bus);n.start(0,random(0,8));
   if(sway){
    const lfo=oscillator(rate,'sine');lfo.connect(g(sway)).connect(f.frequency);lfo.start()
   }
   return a.gain
  }
  heater=bed('lowpass',233,0,room,23,.036);
  rushPan=panner(0);rushPan.connect(farField);
  wind=bed('lowpass',401,0,farField,127,.083);
  whistle=bed('bandpass',326,4.38,rushPan,113,.073);
  spray=bed('lowpass',3880,0,roof,280,.19);
  rush=bed('bandpass',604,.95,rushPan,211,.211);
  rumble=bed('lowpass',113,0,farField,23,.046);
  shore=bed('bandpass',188,.81,roof,51,.164);
  road=bed('lowpass',814,0,room,223,.57);
  fridgeSpatial=panner(0);fridgeSpatial.connect(room);
  fridgeFan=bed('bandpass',153,2,fridgeSpatial);
  vent=bed('bandpass',514,2.84,room,51,.044);
  motor=oscillator(38,'motor');diesel=g(0);motor.connect(diesel).connect(room);motor.start();
  const flutter=oscillator(3.1,'sine');flutter.connect(g(.53)).connect(motor.frequency);flutter.start();
  fan=oscillator(96,'wood');fanBody=g(0);fan.connect(fanBody).connect(fridgeSpatial);fan.start();
 }
 function startRotors(){
  // Initialised only once, on a sortie with sound enabled. Each motor has
  // slightly different phase, pitch and panning. Pitch follows thrust.
  dronePan=panner(0);droneMotor=g(0);sweep=eq('lowpass',1020);rotorWash=g(0);
  droneMotor.connect(sweep).connect(dronePan).connect(outer);
  rotorWash.connect(outer);
  droneHiss=bedWash();
  for(let i=0;i<4;i++){
   const o=oscillator(51+i*1.17,'rotor'),mod=oscillator(3.37+i*.17,'sine');
   o.connect(panner((i%2?1:-1)*.34)).connect(droneMotor);
   mod.connect(g(.47)).connect(o.frequency);mod.start();o.start();drones.push(o)
  }
  function bedWash(){
   const n=ctx.createBufferSource(),f=eq('bandpass',518,1.44);
   n.buffer=white;n.loop=true;n.connect(f).connect(rotorWash);n.start(0,3.61);return f
  }
 }
 // Each transient has a finite source lifetime. After stop the browser drops
 // its unreferenced downstream nodes. No JS collection retains a live voice.
 function envelope(src,out,dest,v,duration,delay,attack,pan,offset=0){
  ownSource(dest,src);
  const start=ctx.currentTime+Math.max(0,delay),a=g(0),t=start+duration;
  a.gain.setValueAtTime(0,start);
  a.gain.linearRampToValueAtTime(Math.max(.00001,v),start+attack);
  a.gain.exponentialRampToValueAtTime(.00001,t);
  out.connect(a);
  if(pan)a.connect(panner(pan)).connect(dest);else a.connect(dest);
  if(src.buffer)src.start(start,offset);else src.start(start);
  src.stop(t+.02)
 }
 function tone(hz,vol,dur,delay=0,shape='sine',pan=0,dest=room,attack=.013,to=hz){
  const src=oscillator(hz,shape);
  if(to!==hz){
   src.frequency.setValueAtTime(hz,ctx.currentTime+delay);
   src.frequency.exponentialRampToValueAtTime(to,ctx.currentTime+delay+dur*.77)
  }
  envelope(src,src,dest,vol,dur,delay,attack,pan)
 }
 function air(hz,power,dur,delay=0,pan=0,dest=room,q=1.4,attack=.009){
  const n=ctx.createBufferSource();n.buffer=white;
  const f=eq('bandpass',hz,q);n.connect(f);
  envelope(n,f,dest,power,dur,delay,attack,pan,random(0,Math.max(0,white.duration-dur-.04)))
 }

 // Tapered sound envelope for pressure, flowing water and scraping. The
 // centre frequency bends independently from the amplitude envelope.
 function wash(hz,to,vol,duration,delay,pan,dest,q=1.3,peak=.23,hold=.54){
  const src=ctx.createBufferSource(),f=eq('bandpass',hz,q),a=g(0);
  ownSource(dest,src);
  const now=ctx.currentTime+delay,end=now+duration;
  src.buffer=white;src.connect(f).connect(a).connect(panner(pan)).connect(dest);
  f.frequency.setValueAtTime(hz,now);f.frequency.exponentialRampToValueAtTime(to,end);
  a.gain.setValueAtTime(.00001,now);
  a.gain.linearRampToValueAtTime(vol,now+duration*peak);
  a.gain.linearRampToValueAtTime(vol*.62,now+duration*hold);
  a.gain.exponentialRampToValueAtTime(.00001,end);
  src.start(now,random(0,Math.max(0,white.duration-duration-.02)));src.stop(end+.01)
 }
 function contact(x,z,delay=0,power=1,hard=false){
  // The door and glass conduct low impacts more readily than airborne noise.
  const pan=steer(x,z),k=power*(.64+.48*at(x,z))*(hasPart('frame')?.86:1);
  air(hard?411:189,.72*k,.42,delay,pan,skin,.77,.005);
  air(92,.64*k,.76,delay+.027,pan,skin,1.29,.035);
  tone(hard?156:116,.104*k,.54,delay,'wood',pan,skin,.014,hard?107:63);
  for(const [f,v,d] of [[251,.047,.51],[367,.023,.75],[652,.015,.88]]){
   tone(f*random(.986,1.022),v*k,d,delay+.007,'sine',pan,skin,.006,f*.943)
  }
  // Separate cabinet and frame resonances after the initial hit.
  air(599,.17*k,.18,delay+.082,pan*.6,skin);
  air(370,.12*k,.22,delay+.152,-pan*.45,skin);
  if(!hard){
   const slide=delay+random(.081,.21);
   wash(1160,183,.27*k,.71,slide,pan,roof,2,.19,.57);
   wash(417,156,.33*k,.97,slide+.063,pan*.81,skin,3.32,.23,.48);
   for(let i=0;i<5;i++)air(random(460,1050),k*random(.047,.12),.16,slide+i*.098+random(0,.035),pan,skin,1.61,.003)
  }
 }
 // Pitch and loudness share landmarks, but the sound can move across the
 // windshield independently. The last node always returns to zero.
 function phrase(shape,points,level,duration,delay,pan,bus,endPan=pan){
  const start=ctx.currentTime+delay,voice=oscillator(points[0][1],shape),gain=g(0),move=panner(pan);
  ownSource(bus,voice);
  voice.connect(gain).connect(move).connect(bus);
  move.pan.setValueAtTime(pan,start);
  if(endPan!==pan)move.pan.linearRampToValueAtTime(endPan,start+duration);
  gain.gain.setValueAtTime(0,start);
  voice.frequency.setValueAtTime(points[0][1],start);
  for(let i=1;i<points.length;i++){
   const [a,hz,v]=points[i],t=start+a*duration;
   voice.frequency.exponentialRampToValueAtTime(hz,t);
   gain.gain.linearRampToValueAtTime(level*v,t)
  }
  voice.start(start);voice.stop(start+duration+.021)
 }
 let porchCall=null,lastCall=-20;
 function mew(pan,near=false,gain=1){
  // The lookout and the ambient track share one kitten. Crossfade to
  // the cabin response immediately on adoption, even mid-call.
  const now=ctx.currentTime;
  if(near){
   if(porchCall)fade(porchCall.gain,0,.019)
  }else{
   if(now-lastCall<2.65)return;
   if(!porchCall){
    porchCall=g(1);porchCall.connect(farField);
    const outside=voiceGroups.get(farField);
    if(outside)voiceGroups.set(porchCall,outside)
   }
   porchCall.gain.setValueAtTime(1,now);lastCall=now
  }
  const m=random(.94,1.052),dur=random(.59,.83),bus=near?room:porchCall;
  const shape=[[0,349,0],[.071,422,.13],[.156,581,.56],[.22,625,.87],[.31,647,1],[.36,633,.97],[.428,639,.86],[.527,611,.72],[.622,542,.62],[.752,403,.3],[.84,369,.16],[1,294,0]];
  phrase('mew',shape.map(([t,h,v])=>[t,h*m,v]),near?.039:.034*gain,dur,.081,pan,bus);
  wash(1164,686,near?.061:.037,dur,.021,pan,bus,3.26,.37,.64);
  if(near){
   wash(493,1036,.067,.37,.043,pan,room,.99,.24,.62);
   for(let i=0;i<2;i++){
    const d=.55+i*.103;
    tone(1186,.009,.47,d,'sine',pan,room,.007);
    tone(1498,.006,.39,d+.003,'sine',pan,room,.009)
   }
  }
 }
 function gull(pan,bus,level=1){
  const pitch=random(.87,1.047);
  const call=[[0,550,0],[.17,863,.35],[.273,992,.92],[.328,977,1],[.394,1015,.92],[.523,948,.78],[.598,883,.56],[.78,695,.31],[1,502,0]];
  for(let i=0,n=pick([1,2,2]);i<n;i++){
   const m=pitch*(1-.118*i),p=pan*(1-.48*i),d=.107+.58*i;
   phrase('gull',call.map(([t,h,v])=>[t,h*m,v]),(bus===room?.019:.031)*level*(1-.23*i),i?.52:.67,d,p,bus,p*.56);
   wash(1470,825,.052*level,.58,d,p,bus,3.84,.23,.56)
  }
 }
 // One short, reusable field recording synthesised at the device's own
 // sample rate. Two soft transients per frame and a slight drift in speed.
 let outsideReel=null,ratchetUntil=-1;
 // Short film in the physical computer. Run the wheelsets from the same
 // bridge crossing as the picture. The fader and every live source belong
 // to this projection, so a pause or slot change cannot leave a horn behind.
 let filmBus=null;
 function filmTrack(frame){
  if(frame==null||!playing()||aircraft()||frame<2||frame>43){
   if(filmBus){
    const {output,live}=filmBus;filmBus=null;
    fade(output.gain,0,.018);
    for(const src of live)src.stop(ctx.currentTime+.091)
   }
   return
  }
  if(!filmBus){
   const output=g(0),pan=panner(0),live=new Set(),rolling=ctx.createBufferSource();
   voiceGroups.set(output,live);output.connect(pan).connect(room);
   rolling.buffer=white;rolling.loop=true;
   const trucks=eq('bandpass',177,1.72),steel=eq('bandpass',928,4.17);
   rolling.connect(trucks).connect(g(.287)).connect(output);
   rolling.connect(steel).connect(g(.046)).connect(output);
   ownSource(output,rolling);rolling.start();
   filmBus={output,pan,live,trucks,last:frame-.016}
  }
  const {output,pan,last,trucks}=filmBus;
  if(frame-last<.031)return;
  const x=(frame-4)*36-158,side=clamp((x-480)/692,-1,1);
  const gain=(.14+.86*(1-side*side))*Math.min(1,(frame-2)*.35,(43-frame)*.29);
  const pos=hasPart('computer')?-.697:-.754;
  fade(output.gain,gain*(S.music?.382:.84)*at(pos,-1.47),.066);
  fade(pan.pan,clamp(steer(pos,-1.47)*.843+.118*side,-.98,.98),.071);
  fade(trucks.frequency,221-side*49,.29);
  // Two bogies on each coach, with one hollow ring from the steel span.
  for(const pair of [0,.219]){
   if(Math.floor((frame-pair)/1.25)===Math.floor((last-pair)/1.25))continue;
   air(762,.21,.112,0,0,output,1.26,.008);
   tone(164,.053,.153,0,'wood',0,output,.01,87);
   tone(332,.018,.481,.014,'sine',0,output,.018,307)
  }
  for(const t of [8.9,10.04,32.44]){
   if(last>=t||frame<t)continue;
   const bend=t>30?.922:1.013;
   for(const [hz,v] of [[281,.061],[347,.036],[566,.018],[842,.012]])
    tone(hz*bend,v,t<10?.97:2.87,0,'sine',0,output,.191,hz*bend*.972);
   wash(663,389,.088,1.284,0,0,output,3.14,.21,.473)
  }
  filmBus.last=frame
 }
 function projector(pan,bus=farField,level=1){
  if(bus===farField){
   if(ctx.currentTime<ratchetUntil)return;
   ratchetUntil=ctx.currentTime+3.39
  }else if(outsideReel)fade(outsideReel.gain,0,.028);
  if(!spool){
   const rate=ctx.sampleRate,length=3.21;
   spool=ctx.createBuffer(1,Math.ceil(rate*length),rate);
   const q=spool.getChannelData(0);
   let dt=0,next=0,frame=0,flywheel=0;
   for(let i=0;i<q.length;i++){
    const t=i/rate;
    if(t>=next){
     dt=0;next=t+.045+.007*Math.exp(-t*5)+.087*Math.max(0,t-2.57)**2+random(-.001,.001);
     frame++
    }
    const roller=Math.sin(384*t+1.5*Math.sin(t*4.61));
    const pin=Math.exp(-dt*242)*(Math.sin(dt*3831)+.54*random(-1,1));
    const ratchet=dt>.016?Math.exp((.016-dt)*215)*Math.sin((dt-.016)*8615):0;
    const load=Math.min(1,t*7,(length-t)*3.83);
    flywheel=.72*flywheel+.28*(.147*roller+pin*(frame%4?.73:1)+.32*ratchet);
    q[i]=flywheel*load;dt+=1/rate
   }
  }
  const v=ctx.createBufferSource();v.buffer=spool;v.playbackRate.value=random(.955,1.04);
  const f=eq('lowpass',1390),gain=g(.109*level);
  if(bus===farField)outsideReel=gain;
  ownSource(bus,v);v.connect(f).connect(gain).connect(panner(pan)).connect(bus);v.start(ctx.currentTime);
  wash(123,207,.079*level,2.77,.051,pan,bus,2.17,.21,.65)
 }
 // A distant speaker breaking up. The short, changing formants contain
 // no words and are independent from the music receiver inside the cabin.
 function brokenCall(pan,delay=0,deep=false){
  air(411,.147,.142,delay,pan,farField,1.4,.009);
  wash(1190,671,.076,2.49,delay+.031,pan,farField,1.86,.078,.68);
  const pattern=deep?[.18,.51,.69,1.31,1.61]:[.24,.56,1.09];
  pattern.forEach((offset,i)=>{
   const hz=random(121,164)*(deep?.89:1.18),d=random(.156,.308);
   const v=oscillator(hz,'reed'),f=eq('bandpass',pick([558,665,847,1033]),2.41);
   const start=ctx.currentTime+delay+offset;
   v.frequency.setValueAtTime(hz,start);v.frequency.linearRampToValueAtTime(hz*(i%2?.764:1.18),start+d);
   v.connect(f);envelope(v,f,farField,.167,d,delay+offset,.043,pan)
  });
  air(756,.132,.123,delay+1.94,pan,farField,2.24);
  tone(394,.009,.423,delay+1.963,'sine',pan,farField,.021,367)
 }
 function keepsake(stop,pan){
  // A few close details belong to the thing brought inside. Their room
  // fader still works with the shutters down and all outdoor audio muted.
  if(stop===1||stop===3||stop===8){
   wash(618,1660,.082,.57,.071,pan,room,1.31,.166,.44);
   wash(1704,912,.051,.39,.417,pan,room,1.56,.121,.35)
  }
  if(stop===2){
   tone(718,.017,1.02,0,'sine',pan,room,.008);
   tone(1126,.012,.71,.041,'sine',pan,room,.006);
   tone(271,.019,.26,.208,'wood',pan)
  }
  if(stop===4){
   air(641,.17,.067,0,pan);air(1167,.11,.108,.077,pan);
   tone(209,.027,.268,.096,'motor',pan,room,.013,148)
  }
  if(stop===5)gull(pan,room,.72);
  if(stop===10){
   air(1753,.174,.08,0,pan,room,2.6,.004);
   for(const [hz,d] of [[763,.032],[1131,.09]])tone(hz,.035,.5,d,'sine',pan,room,.009);
   const a=steer(-5.27,-10.12);
   for(const [x,d] of [[a,.39],[steer(9.82,-32.5),1.36]])tone(742,.058,.64,d,'sine',x,farField,.041)
  }
  if(stop===11){
   air(1862,.141,.079,.04,pan,room,2.74,.005);
   tone(947,.029,.478,.052,'sine',pan,room,.009);
   const truck=steer(3.85,-10.09);
   wash(541,1827,.205,.729,.163,truck,farField,2.03,.023,.26);
   for(const d of [.854,1.035,1.51])tone(682,.062,d>1.1?.45:.132,d,'sine',truck,farField,.008)
  }
  if(stop===12){
   wash(1147,1966,.127,.621,.02,pan,room,1.58,.059,.321);
   air(1784,.142,.057,.51,pan,room,2.7,.008);
   const a=steer(3.81,-9.38);
   tone(108,.046,1.92,.573,'motor',a,farField,.289,105);
   tone(946,.028,.79,.594,'sine',a,farField,.012)
  }
  if(stop===7)projector(pan,room,.73)
 }
 function story(id){
  const pan=steer(-2.64,-1.45);
  if((id==='echo'||id==='broadcast')&&S.detour&&(S.finds&~priorFinds&(1<<(S.detour-1)))){
   keepsake(S.detour,pan);priorFinds=S.finds
  }
  switch(id){
   case 'clothTrack':{
    if(ctx.currentTime<railReady)break;
    railReady=ctx.currentTime+.48;
    const x=windowDrape.mix.value;
    for(const side of [-1,1]){
     const p=steer(.2+side*(1.54-x),-1.66);
     wash(596,241,.103,.823,.012,p,room,.81,.27,.58);
     wash(1726,857,.043,.57,.042,p,room,.94,.18,.46);
     for(let j=0;j<5;j++){
      const delay=.04+j*.088+.067*j*j/6+.013*side;
      air(2081-j*94,.067,.066,delay,p,room,3.17,.002);
      tone(916-31*j,.005,.122,delay,'sine',p,room,.004)
     }
    }
    break
   }
   case 'kitten':
    mew(steer(1.71,-1.12),true);break;
   case 'incoming':case 'signal':case 'broadcast':{
    const loud=id==='broadcast',d=loud?2.11:.88;
    air(1672,.118,.115,0,pan);wash(1783,621,.072,d,0,pan,room,1.8,.06,.66);
    const call=id==='signal'?[493.88,739.99,987.77]:loud?[392,523.25,493.88,659.25]:[587.33,440,587.33];
    call.forEach((v,i)=>tone(v,.027,.49,.1+i*(loud?.24:.14),'felt',pan));
    if(loud)tone(246.94,.029,2.61,.18,'sine',pan,room,.34);
    air(919,.093,.17,d*.76,pan);break
   }
   case 'echo':
    tone(196,.027,2.9,0,'felt',pan);tone(293.66,.025,3.03,.28,'felt',-pan);
    wash(637,218,.116,2.6,0,pan,room,3.1,.37,.56);break;
   case 'bedCloth':
    wash(380,922,.101,.71,.02,-.12,room,.8,.2,.54);
    wash(1458,554,.077,.55,.12,.17,room,.83,.1,.31);
    air(215,.14,.31,.54,-.02,room,.96);break;
   case 'leafTurn':
    wash(2444,1581,.059,.37,.03,.19,room,.91,.05,.31);
    wash(1651,3372,.054,.31,.31,-.13,room,.83,.09,.16);
    air(1080,.085,.091,.56,-.21,room,.94);
    tone(187,.011,.14,.57,'wood',-.24,room,.012,104);break;
   case 'letter':
    wash(786,2159,.068,.57,0,-.23,room,.9,.26,.55);
    wash(1912,688,.041,.41,.259,.23,room,.82,.41,.58);
    air(589,.11,.185,.39,.21);break;
   case 'sleep':
    wash(314,918,.09,1.08,0,.46,room,1,.36,.57);
    wash(112,201,.143,1.33,.063,-.39,room,.92,.31,.66);
    tone(132,.021,1.06,.27,'wood',.48,room,.25,89);break;
   case 'chassisLock':{
    const side=steer(2.966,-1.008);
    wash(117,308,.109,.96,.001,side,room,.87,.079,.23);
    tone(88,.044,.8,.015,'motor',side,room,.052,154);
    for(const [a,pan] of [[.45,-.41],[.745,side]]){
     air(841,.24,.083,a,pan,room,1.3,.002);
     tone(183,.066,.332,a+.05,'wood',pan,room,.003,89);
     air(1884,.12,.061,a+.067,pan,room,2.56,.003)
    }
    break
   }
   case 'latch':
    air(865,.24,.147,0,-.29);air(217,.61,.39,.103,-.29);
    tone(273,.052,.29,.099,'wood',-.29,room,.006,116);break;
   case 'unseal':
    wash(2601,688,.13,1.19,0,.27,room,1.42,.069,.32);
    air(466,.22,.29,.58,.27);tone(90,.032,.52,.56,'wood',.27,room,.02,133);break;
   case 'clatter':
    air(377,.18,.303,0,.24);
    for(let i=0;i<4;i++){
     const n=pick([847,1289,1664,2065]),d=random(0,.29);
     tone(n,.014,.54,d,'sine',.24);air(n,.05,.144,d,.24)
    }break;
   case 'launch':
    air(322,.29,.29,0,0,room);
    tone(42,.051,1.24,.071,'rotor',0,outer,.29,107);
    wash(191,774,.19,1.51,.1,-.26,outer,1.4,.43,.66);break;
   case 'winch':
    wash(462,1514,.121,.55,0,-.09,outer,2.1,.12,.61);
    tone(141,.037,.78,.063,'motor',.04,outer,.073,281);
    for(let i=0;i<5;i++)air(622,.101,.121,.298+i*.077,.09,outer,1.28,.002);
    air(244,.32,.21,.697,.045,outer);break;
   case 'retrieve':
    air(329,.416,.32,0,.21,outer);tone(91,.037,.31,0,'wood',0,outer,.021,53);
    note([392,523.25],.021);break;
   case 'land':
    tone(69,.037,1.16,0,'rotor',0,outer,.038,29);
    air(161,.233,.29,.46,-.21,room);break;
   case 'droneArc':
    air(1471,.133,.37,0,.31,outer,1.62,.008);
    air(967,.066,.24,.134,.33,outer,1.25,.003);break;
  }
 }
 function note(seq,volume=.032){
  if(!playing())return;
  seq.forEach((hz,i)=>tone(hz,volume,.87,.123*i,'felt'))
 }
 let foot=-1;
 function tap(hz,power,length,delay=0){
  if(!playing())return;
  const walking=hz===141,pan=walking?(foot*=-1)*.19:0;
  air(hz,power,length,delay,pan);
  if(walking){
   air(random(425,650),.085,.21,.045,pan);tone(random(79,105),.023,.19,0,'wood',pan,room,.014,53)
  }else if(hz===205){
   tone(fridge?126:148,.047,.32,.045,'wood',steer(-1.1,1),room,.015,71);
   air(995,.14,.18,.183)
  }else if(hz===677){
   for(let j=0;j<9;j++)tone(random(530,853),.017,.14,.31+j*.093,'sine',.13,room,.009,random(1020,1530))
  }
 }
 function bubbles(pan,count,delay,level){
  // The resonant air pocket rises rapidly in pitch as it pinches free.
  for(let i=0;i<count;i++){
   const d=delay+i*.049+random(0,.031),t=ctx.currentTime+d;
   const h=(i%3===0?random(337,470):random(605,1040)),src=oscillator(h,'sine');
   src.frequency.setValueAtTime(h,t);
   src.frequency.exponentialRampToValueAtTime(h*random(1.21,1.57),t+.024);
   envelope(src,src,room,level*random(.55,1),random(.062,.179),d,.003,clamp(pan+random(-.128,.128),-1,1))
  }
 }
 let cafeBus=null;
 function stopBrewer(){
  if(!cafeBus)return;
  const now=ctx.currentTime;
  cafeBus.gain.setTargetAtTime(0,now,.012);
  for(const src of voiceGroups.get(cafeBus))src.stop(now+.065);
  cafeBus=null
 }
 function cue(id,source){
  if(id==='cafeOff'){stopBrewer();return}
  if(!playing())return;
  switch(id){
   case 'laneHeel':{
    const p=steer(source.x,source.z),r=source.pitch;
    const gain=source.force*at(source.x,source.z)*Math.max(.63,1.91-.028*source.d2);
    const wet=gain*source.wet,k=gain-.79*wet;
    if(wet>.015){
     // Break the surface, then let the smaller drops fall back. Long
     // returns are quieter and the plate under the water still resonates.
     air(134,.38*wet,.381/r,.01,p,farField,1.26,.013);
     wash(221*r,612*r,.181*wet,.31/r,.032,p,farField,1.314,.22,.487);
     wash(1086*r,497*r,.144*wet,.597/r,.064,p,farField,1.38,.25,.56);
     tone(405*r,.017*wet,.198,.176*r,'sine',p,farField,.007,681*r);
     air(661*r,.112*wet,.138,.286/r,p,farField,1.721,.015)
    }
    air(216,.458*k,.213*r,0,p,farField,1.93,.006);
    tone(159*r,.08*k,.253*r,.011,'wood',p,farField,.007,96);
    tone(433,.017*k,.319*r,.018,'sine',p,farField,.009,391);
    wash(874*r,358*r,.152*k,.212/r,.038,p,farField,1.56,.161,.39);
    break
   }
   case 'parkBell':{
    // The tin striker is close to the ticket hatch. A few notes from the
    // powered chime travel up to the shaft, then echo against the dome.
    const fx=share('midway',6.45);if(!fx)return;
    const booth=steer(-3.41,-9.48),wheel=steer(1.89,-25.6),out=fx.outside;
    for(const [d,k] of [[0,1],[.287,.476]]){
     air(2493,.337*k,.089,d,booth,out,1.73,.003);
     for(const [hz,v,s] of [[984,.093,2.084],[1352,.036,1.39],[2179,.054,1.764],[3164,.019,.91]])
      tone(hz,v*k,s,d,'sine',booth,out,.004,hz*.998)
    }
    wash(142,318,.211,2.931,.032,wheel,out,1.94,.226,.466);
    for(const [d,hz,a] of [[.41,246.94,1],[.973,370,.73],[1.449,493.88,.91],[2.436,440,.61],[2.915,329.63,.74],[3.643,493.88,.99],[3.677,246.94,.68]]){
     tone(hz,.076*a,2.151,d,'felt',wheel,out,.011,hz*.999);
     tone(hz*2.006,.034*a,1.76,d,'sine',wheel,out,.006,hz*2);
     tone(hz*3.014,.021*a,.761,d,'sine',wheel,out,.004);
     tone(hz*.998,.024*a,2.347,d+.218,'sine',steer(13.9,-16.4),out,.061);
     air(1638,.073*a,.083,d,wheel,out,2.49,.006)
    }
    break
   }
   case 'stopView':{
    const n=S.detour,[x,,z]=turnouts[n-1].aim,age=dayPlanMod.roadside.conditions(n,S.day);
    const p=steer(x+(source?3.9:-3.5),z-2);
    if(S.event?.kind==='flood')floodFocus(2.731);
    if(n===10){
     const far=steer(9.82,-32.5),near=steer(x,z),deep=age.day>=64;
     if(source){
      wash(341,675,.254,2.77,.025,near,farField,1.6,.381,.48);
      for(const d of [.283,.461,1.419]){
       air(1379,.142,.085,d,near,farField,2.9,.006);
       tone(417,.039,.387,d,'sine',near,farField,.006,391)
      }
      if(recovered(n))for(const [a,d] of [[near,.21],[far,1.2]]){
       tone(742,.049,.58,d,'sine',a,farField,.033);
       tone(1113,.018,.64,d+.02,'sine',a,farField,.021)
      }
     }else{
      // A blade passes through the air, then breaks the water after the collapse.
      for(const d of [.051,1.384]){
       wash(113,deep?376:217,.367,1.255,d,far,farField,1.4,.4,.311);
       air(1833,deep?.22:.071,deep?.423:.779,d+.313,far,farField,1.49,deep?.01:.266);
       if(deep)wash(833,196,.238,.758,d+.364,far,farField,1.82,.04,.5)
      }
      tone(167,.052,1.966,.31,'hinge',far,farField,.22,121)
     }
    }else if(n===11){
     const truck=steer(x,z),tower=steer(-17,-23);
     if(source){
      wash(757,1914,.184,.631,.091,truck,farField,1.18,.032,.312);
      for(const t of [.06,.13,.29,.466])air(1689,.081,.097,t,truck,farField,2.6,.005);
      if(recovered(n)){
       for(const d of [.826,1.007,1.457])tone(682,.045,d>1.1?.46:.137,d,'sine',truck,farField,.008)
      }else wash(1677,423,.154,1.029,1.106,truck,farField,1.49,.096,.27)
     }else{
      const heat=Math.max(0,1-age.day/63),broken=age.day>=29;
      wash(427,198,.211,2.61,.04,tower,farField,1.78,.214,.57);
      air(2023,.126,.114,.38,tower,farField,3,.006);
      for(const d of [.237,.71,.786,1.548,1.791])air(2391,heat*.169,.094,d,tower,farField,2.71,.003);
      tone(broken?169:277,.071,1.641,.39,'hinge',tower,farField,.13,broken?91:173);
      if(broken)tone(197,.068,.451,1.23,'wood',tower,farField,.01,111)
     }
    }else if(n===12){
     const glass=steer(-8,-19),garden=steer(x,z);
     if(source){
      wash(1946,438,.139,.618,.08,garden,farField,2.17,.04,.369);
      for(const [i,d] of [.218,.844,1.893].entries()){
       tone([825,1273,963][i],.036,.394,d,'sine',garden,farField,.009,492);
       air(1269,.095,.086,d,garden,farField,2.23,.008)
      }
      if(recovered(n))tone(104,.031,2.72,.2,'motor',garden,farField,.41,109)
     }else{
      wash(637,1479,.139+.001*Math.min(100,age.day),2.59,.049,glass,farField,2.5,.24,.53);
      for(const [i,d] of [.284,.41,1.12,1.693].entries()){
       const a=i===2?garden:glass;
       air(2153,.071,.072,d,a,farField,3.31,.004);
       tone([1372,1513,934,1210][i],.021,1.004,d,'sine',a,farField,.008)
      }
      if(age.day>=39)tone(348,.032,.976,1.36,'hinge',glass,farField,.063,154)
     }
    }else if(n===9){
     const pan=source?steer(x,z):steer(1.89,-25.6);
     wash(139,548,.287-.079*age.snow,2.63,.027,pan,farField,1.43,.32,.54);
     if(!source){
      tone(221,.061-.027*age.rime,1.874,.163,'hinge',pan,farField,.31,87);
      for(const d of [.493,.598,1.46])air(628,.196,.282,d,pan,farField,2.96,.009)
     }else{
      for(const [d,k] of [[.171,1],[.213,.572],[1.155,.632]]){
       air(963,k*(.152+age.torn*.174),.271,d,pan,farField,1.39,.003);
       tone(238,.037*k,.29,d,'wood',pan,farField,.008,153)
      }
      tone(984,.019,1.316,.266,'sine',pan,farField,.037)
     }
    }else if(n===1||n===5){
     const {sag,lean}=age;
     wash(132,377,.297+.16*sag,2.716,.05,p,farField,.93,.26,.49);
     wash(691,219,.229+.137*lean,1.941,.363,p,farField,1.25,.36,.61);
     if(n===1){
      const power=recovered(n)?1:1-age.loss;
      for(const hz of [98,198,295])tone(hz,.031*power,2.28,.086,'sine',p,farField,.134,hz*.995);
      for(const [j,d] of [.425,.779,1.14,1.392,1.771].entries()){
       const k=1-j*.091;
       tone(314*k,.062*(1-.48*lean),.274,d,'sine',p,farField,.014,472*k);
       air(1476,.12*k,.247,d,p,farField,2.1,.018)
      }
      tone(228,.033*sag,1.33,.497,'hinge',p,farField,.19,97)
     }else{
      tone(176,.035+.031*sag,1.283,.16,'hinge',p,farField,.064,127);
      for(const [j,d] of [.313,1.381].entries()){
       const side=steer(x,z),k=(source?.91:.74)*(j?.53:1);
       air(1714,.18*k,.071,d,side,farField,2.63,.006);
       for(const [hz,a,t] of [[422,.095,1.31],[641,.041,1.114],[1016,.052,.793],[1447,.034,.631]])
        tone(hz,a*k,t,d,'sine',side,farField,.006,hz-.91);
       wash(979,386,.148*lean,.527,d+.184,p,farField,1.148,.093,.26)
      }
     }
    }else if(n===2){
     const pan=source?steer(6.6,-11):steer(-4.96,-12.2);
     wash(576,196,.338-.113*age.snow,2.56,.026,pan,farField,1.44,.33,.62);
     if(source){
      // Two loose bolts rattle against the edge of the road sign.
      wash(277,844,.162+.131*age.post,1.66,.133,pan,farField,2.86,.45,.53);
      tone(188,.039+.021*age.post,1.54,.237,'hinge',pan,farField,.202,94);
      for(const [d,k] of [[.29,.74],[.338,.47],[1.173,1],[1.205,.61],[1.326,.43]]){
       const hit=k*(.733+.36*age.post);
       air(2068,.37*hit,.117,d,pan,farField,1.49,.003);
       air(568,.31*hit,.293,d,pan,farField,4.63,.005);
       for(const [hz,v,s] of [[157,.073,.344],[331,.036,.419],[726,.023,.274],[1354,.018,.191]])
        tone(hz,v*hit,s*(1-.372*age.rime),d,'sine',pan,farField,.004,hz*.976)
      }
     }else{
      tone(239,.073,1.639,.201,'hinge',pan,farField,.306,92);
      wash(143,61,.47,1.415,.144,pan,farField,1.68,.421,.516);
      for(const [i,d] of [.54,.85,.911,1.204,1.671].entries()){
       const hz=[947,1556,671,1338,761][i];
       tone(hz,.051*age.rime,.24,d,'sine',pan,farField,.005,hz*.93);
       air(844,.13*age.rime,.15,d,pan,farField,2.1)
      }
     }
    }else if(n===3){
     if(!source){
      wash(321,738,.219+.083*age.tear,2.636,.041,p,farField,2.54,.51,.63);
      for(const [i,d] of [.369,.612,.794,1.218,1.319,1.456,1.643].entries()){
       const k=i%2?.76:1;
       wash(884+age.tear*683,336,.173*k,.217,d,p,farField,1.42,.162,.36);
       air(313,.25*k,.233,d+.04,p,farField,1.15,.007)
      }
      if(recovered(n))brokenCall(p,.279)
     }else{
      const k=.79+.29*age.sink;
      tone(274,.04*k,1.997,.117,'hinge',p,farField,.344,103);
      for(const [d,v] of [[.338,.43],[.993,.91],[1.058,.55],[1.216,.36],[1.883,.55]]){
       air(1537,.36*v,.151,d,p,farField,2.2,.005);
       for(const [hz,a,t] of [[114,.071,.593],[291,.048,.398],[778,.023,.263],[1298,.012,.174]])
        tone(hz,a*v*k,t,d,'sine',p,farField,.009,hz*.989)
      }
     }
    }else if(n===6){
     if(!source||source===2){
      const w=.41+.59*climate.value;
      if(S.event?.kind==='flood'){
       const post=steer(x,z);
       wash(154,523,.297,1.779,.033,post,farField,1.42,.237,.386);
       for(const [d,k] of [[.274,1],[.494,.39],[.992,.704]]){
        air(942,.19*k,.102,d,post,farField,1.87,.006);
        tone(163,.077*k,.387,d,'wood',post,farField,.012,75);
        tone(581,.047*k,.523,d+.041,'sine',post,farField,.006,563)
       }
      }
      if(!S.catHome&&!recovered(n))mew(steer(x,z),false,S.event?.kind==='flood'?2.697:1.47);
      // A trickle strikes the metal gutter on the far side of the eaves.
      const edge=steer(-1,-6.41);
      wash(1654,799,(.085+.099*age.sag)*w,2.146,.464,edge,farField,1.97,.35,.619);
      for(const [i,d] of [.29,.724,1.133,1.214,1.631,1.913].entries()){
       const hz=[613,782,966,918,739,539][i];
       air(hz*2,.337*w,.127,d,edge,farField,2.67,.005);
       tone(hz,.039*w,.171,d,'sine',edge,farField,.004,hz*1.87)
      }
     }else{
      const k=age.fall;
      wash(287,109,.41,2.713,.017,p,farField,1.75,.36,.492);
      for(const d of [.283,.496,1.031,1.241,1.403]){
       tone(164,.064+.041*k,.337,d,'wood',p,farField,.01,78);
       air(773,.214*k,.082,d,p,farField,1.023,.004)
      }
      wash(1784,384,.21,.74,.987,p,farField,1.534,.243,.482)
     }
    }else if(n===7){
     const seat=source?steer(x,z):steer(.46,-13.773);
     const lit=recovered(7);
     if(source&&!lit&&S.event?.kind!=='flood')projector(seat,farField,1.15);
     if(source&&lit){
      // Only the marquee and its small transformer are still outside.
      for(const hz of [98,196,294])tone(hz,.043*(98/hz),2.317,.017,'sine',seat,farField,.18,hz*.993)
     }
     wash(978,356,.148+.132*age.damp,2.231,.027,seat,farField,1.74,.314,.567);
     if(!source){
      tone(236,.059+age.slip*.107,1.692,.095,'hinge',seat,farField,.29,111);
      for(const d of [.083,.626,1.361,1.423]){
       air(1682,.118+age.rust*.123,.13,d,seat,farField,1.644);
       tone(438,.029+age.slip*.106,.571,d,'sine',seat,farField,.006,387)
      }
     }else for(const [i,d] of [.177,.284,.823,1.346,1.839].entries()){
      const hz=[669,473,893,761,537][i];
      air(hz*2,.26,.103,d,seat,farField,3.31,.007);
      tone(hz,.044,.162,d,'sine',seat,farField,.004,hz*1.427)
     }
    }else if(n===8){
     const tent=source?steer(-1.937,-14.41):steer(-9.338,-11.233);
     const k=1-.51*age.snow;
     if(source){
      wash(316,222,.196*k,1.937,.153,tent,farField,1.31,.48,.623);
      if(S.event?.kind==='flood'){
       const live=recovered(8);
       wash(393,861,.255,2.144,.071,tent,farField,1.34,.367,.533);
       for(const d of (live?[.261,.354]:[.344,1.628])){
        air(2146,.216,.095,d,tent,farField,1.96,.004);
        tone(257,.092,.185,d,'hinge',tent,farField,.007,167)
       }
       if(live)tone(196,.041,1.967,.364,'sine',tent,farField,.143,195);
       break
      }
      // An enamel lid lifts briefly in the wind under the open awning.
      for(const [d,v] of [[.539,1],[.617,.38],[1.731,.61]]){
       air(1674,.164*v,.096,d,tent,farField,1.713,.008);
       for(const [hz,a] of [[643,.064],[1031,.037],[1656,.022],[2339,.013]])
        tone(hz,a*v,.612,d,'sine',tent,farField,.005,hz*.984)
      }
      if(recovered(8))tone(143,.039,2.136,.226,'motor',tent,farField,.32,141)
     }else{
      wash(516,138,.397*k,2.131,.067,tent,farField,1.56,.317,.547);
      wash(173,398,.227+.13*age.sag,1.297,.938,tent,farField,1.31,.236,.44);
      for(const d of [.31,.427,.813,1.143]){
       tone(179,.063*k,.336,d,'wood',tent,farField,.019,81);
       air(455,.191*k,.127,d,tent,farField,1.261)
      }
      air(1416,.228*age.rime,.651,1.211,tent,farField,2.13,.059)
     }
    }else if(n===4){
     if(!source){
      const a=steer(-4,-20),b=steer(2,-13);
      wash(341,765,.231,2.13,.059,a,farField,1.75);
      if(!age.broken){
       for(const hz of [118,127,242])tone(hz,.045,2.17,.073,'sine',a,farField,.43,hz*.884);
       for(const d of [.261,.856,1.454])tone(163,.052,.652,d,'wood',b,farField,.093,102)
      }else{
       wash(166,513,.279,1.29,.328,b,farField,1.13);
       for(const [i,d] of [.191,.414,.717,1.609].entries()){
        const pan=i<2?a:b;
        tone(391+i*41,.059,.589,d,'sine',pan,farField,.007,164+i*25);
        air(1411,.161,.136,d,pan,farField,2.3,.008)
       }
      }
     }else{
      const a=steer(8.24,-11.3);
      wash(317,716,.334,2.404,.026,a,farField,3.85,.32,.462);
      for(let i=0;i<7;i++){
       const t=.074+i*(.229+.116*age.iceLock);
       air(787,.152*(1-age.iceLock),.17,t,a,farField,2.43,.082);
       tone(318,.07*(1-age.iceLock),.26,t,'sine',a,farField,.014,234)
      }
      wash(1513,564,.184*age.iceLock,.738,1.022,a,farField,6.4,.221,.318)
     }
    }
    break
   }
   case 'railEcho':{
    // Long welded steel under compression, then ice hitting the ravine.
    const p=steer(-7.13,-59.7),q=steer(17,-49),load=Math.min(1,(S.day-1)/63);
    wash(470,207,.166,2.49,.071,p,farField,3.2,.39,.75);
    if(S.day<22){
     const power=(22-S.day)/21;
     for(const hz of [105,211])tone(hz,.046*power,2.73,.05,'sine',p,farField,.34,hz*.985)
    }
    phrase('hinge',[[0,228,0],[.23,215,.52],[.34,202,.27],[.52,198,.81],[1,169,0]],.052+load*.026,1.67,.19,p,farField,-.08);
    for(const [j,t] of [.91,1.038,1.411,1.864].entries()){
     const a=j===3?q:p,g=j===3?.38:1;
     air(1827,.145*g,.12,t,a,farField,3.65,.005);
     tone([929,644,398,393][j],.042*g,.64,t,'sine',a,farField,.006)
    }
    wash(268,141,.184+load*.055,1.56,1.733,q,farField,1.4,.181,.68);
    break
   }
   case 'alpineView':{
    const {day,gates,ridge}=dayPlanMod.alpine.valley(S.day);
    if(source){
     const p=steer(-13.36,-49.8);
     if(day<12){
      // Two frequencies from the line, with ice changing the second span.
      for(const hz of [141,148-ridge*19])tone(hz,.048,2.69,.08,'sine',p,farField,.47,hz*.91);
      wash(721,554,.184,1.863,.16,p,farField,4.3)
     }else{
      wash(438,611,.142,1.84,.036,p,farField,2.2);
      for(const i of [0,1]){
       const pan=i?steer(4,-46):p;
       tone(i?782:547,.032,.778,.4+i*.411,'sine',pan,farField,.018);
       air(893,.176,.15,.4+i*.411,pan,farField,2.3,.004)
      }
     }
    }else{
     const p=steer(-13.12,-19.52),frozen=gates[0];
     wash(123,352,.53-.41*frozen,2.51,.053,p,farField,.79,.18,.61);
     wash(756,482,.281-.193*frozen,1.61,.194,p,farField,1.31,.33,.72);
     for(const [j,t] of [.253,.349,.64,1.276].entries()){
      air(1275,.228*frozen,.21,t,p,farField,2.9,.012);
      tone([902,1247,742,623][j],.049*frozen,.691,t,'sine',p,farField,.009);
      if(j===3)wash(667,189,.242*frozen,.42,t+.17,p,farField,1.61,.036,.29)
     }
    }
    break
   }
   case 'shipHull':{
    const p=steer(-7.2,-33.51);
    if(source){
     // Slap of a swell against the chain hanging from the grounded bow.
     for(const [i,d] of [.091,.259,.583].entries()){
      const pitch=[1,.79,1.18][i];
      air(1713,.167,.154,d,p,farField,2.1);
      for(const [f,v] of [[578,.046],[1324,.028],[1993,.017]])tone(f*pitch,v,.528,d,'sine',p,farField,.005,f*pitch*.968)
     }
     wash(541,139,.202,1.487,.338,p,farField,2.37,.318,.596)
    }else{
     const load=Math.min(1,.38+S.day*.012);
     wash(247,106,.279*load,2.89,.067,p,farField,2.273,.36,.57);
     phrase('hinge',[[0,132,0],[.26,138,.56],[.49,141,.25],[.69,144,.79],[1,128,0]],.046*load,2.76,.184,p,farField,-.09);
     tone(68,.084*load,2.618,.36,'motor',p,farField,.807,61.2)
    }
    return
   }
   case 'shipHorn':{
    const fx=share('ferry',4.28,3.99);if(!fx)return;
    const p=steer(-4.67,-2.27),q=steer(-4.3,-34);
    voiceGroups.set(fx.inside,new Set());voiceGroups.set(fx.outside,new Set());
    air(1277,.183,.071,0,-.297,fx.inside,1.24,.004);
    tone(248,.064,.081,.009,'wood',-.29,fx.inside,.004,134);
    // Direct sound through the front wall, the steel hull about 35 m
    // away, then the long return from the opposite side of the basin.
    for(const [delay,duration,vol,pan,bus] of [
     [.061,1.019,.115,p,fx.inside],[.084,1.062,.144,p,fx.outside],
     [.287,1.28,.106,q,fx.outside],[.599,1.58,.063,.45,fx.outside],
     [1.276,2.14,.036,-.39,fx.outside]
    ]){
     const hz=114.74-delay*.38;
     for(const [oct,v] of [[1,.85],[1.261,.629],[2.003,.224]]){
      const a=hz*oct,soft=delay>.1;
      phrase(soft?'wood':'reed',[[0,a*.914,0],[.044,a*.975,.36],[.121,a,.99],[.38,a*1.002,.95],
       [.614,a,.94],[.777,a*.998,soft?.34:.91],[.898,a*.951,.106],[1,a*.94,0]],
       vol*v,duration,delay,pan,bus)
     }
     wash(429,172,vol*.58,duration,delay,pan,bus,1.474,.062,.77)
    }
    air(941,.089,.077,1.036,-.315,fx.inside,1.67,.006);
    for(const [i,lag] of [.84,1.433,2.037].entries()){
     const a=[937,793,1072][i],k=.68-i*.37;
     phrase('gull',[[0,a*.86,0],[.16,a,.73],[.342,a*1.16,1],[.621,a,.63],[1,a*.694,0]],
      .039-i*.007,.472+.043*i,lag,-.21,fx.outside,k)
    }
    return
   }
   case 'harbourView':{
    const p=source?steer(14.65,-31.6):steer(-8,-20),age=dayPlanMod.pier.harbour(S.day);
    const crane=age.cranes[source?1:0];
    if(crane.lamp){
     // The winch spins down. Its two gear trains run at slightly different rates.
     for(const hz of [96,100])tone(hz,.064*(1-age.outage),2.11,.09,'motor',p,farField,.39,hz*.71);
     for(const [i,lag] of [.44,.703,1.037,1.482].entries()){
      const level=.041-i*.004;
      tone(452,level,.326,lag,'sine',p,farField,.014,375);
      air(1223,level*2.64,.156,lag,p,farField,2.46,.021)
     }
     wash(374,242,.142,1.54,.06,p,farField,4.1,.17,.68);
     air(613,.093,.31,1.34,p,farField,1.8,.014)
    }else if(crane.angle>-.64){
     for(const hz of [342,539,723])tone(hz,.033,1.47,.18,'sine',p,farField,.141,hz*.76);
     wash(704,381,.249,1.33,.05,p,farField,5.1,.21,.44);
     air(1193,.15,.37,.773,p,farField,1.79,.031)
    }
    wash(267,149,.062+.207*age.outage,2.19,.26,-p,farField,1.73,.35,.61);
    air(918,.046+.13*age.rust,.71,1.06,p,farField,1.51,.232);
    if(crane.angle<=-.64)wash(541,1189,.19,.794,1.239,p,farField,1.22,.14,.32);
    break
   }
   case 'recitalEnd':endScene('recital');return;
   case 'recital':{
    if(levels[2]===0)return false;
    const fx=share('recital',17.46,0);if(!fx)return false;
    fx.key=fx.bow=0;
    voiceGroups.set(fx.inside,new Set());
    air(1423,.151,.103,0,-.22,fx.inside,1.514,.004);
    wash(1884,678,.056,.812,.055,-.19,fx.inside,1.684,.093,.47);
    recital(fx,ctx.currentTime);
    return true
   }
   case 'stageWindow':{
    const p=steer(16.53,-12.65),out=farField;
    wash(511,144,.294,2.181,.144,p,out,1.35,.313,.594);
    for(const d of [.561,.669,1.551]){
     air(1711,source?.122:.068,.188,d,p,out,1.816,.016);
     tone(261.63,.023,1.276,d,'sine',p,out,.016,259.98)
    }
    if(S.day<15)tone(107,.014,2.219,.059,'sine',p,out,.26,101);
    else tone(224,.034,1.584,.334,'hinge',p,out,.13,132);
    break
   }
   case 'passView':{
    const p=source?steer(-11.45,-40):steer(4.8,-31);
    // The low transformer beat goes silent as the unprotected feeders fail.
    const wear=dayPlanMod.passWinter(S.day);
    if(wear.outage<.76){
     for(const hz of [100,102])tone(hz,.024*(1-wear.outage),3.8,.13,'sine',p,farField,.45)
    }else{
     wash(241,197,.071,1.71,.15,p,farField,3.1,.29,.42);
     air(657,.09,.23,.53,p,farField,2.41,.02)
    }
    break
   }
   case 'windowCatch':{
    const p=steer(-.424,-1.69);
    // Liner drags first, the sprung cam finds its detent next.
    wash(594,264,.106,.148,.009,p,room,2.1,.015,.041);
    air(1920,.19,.037,.096,p,room,2.15,.002);
    tone(S.paneEcho?654:336,.044,.115,.112,'wood',p,room,.003,S.paneEcho?431:188);
    air(583,.115,.064,.138,p,room,2.14,.003);break
   }
   case 'amberTap':{
    const p=steer(.026,-1.53);
    air(1630,.23,.038,0,p,room,1.76,.002);
    tone(S.amberOff?324:481,.041,.126,.023,'wood',p,room,.003,219);
    air(618,.15,.05,.033,p,room,2.31,.002);break
   }
   case 'baySlide':{
    // A short gear motor and the two rollers under the workshop floor.
    const p=source?.31:-.2;
    tone(source?108:146,.029,1.12,.008,'motor',p,room,.11,source?146:108);
    wash(318,487,.024,1.06,.06,p,room,.92,.1,.19);
    for(let j=0;j<5;j++)air(492+33*j,.052,.026,.13+.191*j,p,room,1.31,.006);
    break
   }
   case 'freightLatch':{
    wash(190,77,.152,.38,0,-.24,room,.84,.023,.27);
    tone(151,.068,.43,.11,'wood',-.24,room,.007,65);
    air(584,.22,.08,.21,-.24);
    for(let j=0;j<2;j++)tone(j?749:499,.015,.35,.47+.14*j,'sine',.11,room,.012);
    break
   }
   case 'potCover':{
    const p=source??-.18;
    air(632,.074,.127,0,p);
    tone(353,.045,.283,0,'sine',p,room,.002,347);
    tone(1238,.017,.421,.008,'sine',p,room,.003);
    tone(2155,.01,.221,.018,'sine',p,room,.002);break
   }
   case 'simmer':{
    const fire=source||2;
    wash(517,883+399*fire,.032*fire,1.35,.012,-.24,room,.81,.198,.57);
    for(let i=0;i<6*fire;i++){
     const t=random(.04,1.08),f=random(130,354);
     tone(f*1.4,.013,.078,t,'sine',random(-.38,-.14),room,.008,f*2.23);
     air(f*6,.051,.053,t,-.24,room,1.1,.007)
    }break
   }
   case 'ladle':{
    const p=source??-.26;
    wash(1710,648,.098,.48,.006,p,room,.69,.041,.21);
    tone(392,.026,.13,.27,'wood',p,room,.004,288);
    air(662,.084,.126,.265,p,room,2.61,.006);break
   }
   case 'liftSpoon':
    // Make room in the wind and roof beds only. Leave alarms and music alone.
    gestureUntil=Math.max(gestureUntil,ctx.currentTime+2.12);nextMix=0;
    wash(1740,680,.09,.266,.058,.16,room,1.37,.048,.066);
    air(530,.091,.074,.236,.16);
    tone(1284,.017,.281,.241,'sine',.16,room,.002);
    tone(2487,.009,.124,.245,'sine',.16,room,.002);break;
   case 'brothDip':
    wash(619,1414,.198,.235,.001,-.09,room,1.48,.029,.118);
    tone(457,.039,.111,.026,'sine',-.09,room,.012,301);
    tone(612,.029,.097,.162,'sine',-.03,room,.007,1034);
    air(1994,.067,.085,.189,.015,room,1.55,.003);break;
   case 'bite':{
    const soup=source==='stew';
    wash(soup?1360:3277,soup?533:1599,soup?.143:.097,.238,0,.09,room,.89,.063,.12);
    if(!soup)for(let i=0;i<7;i++)air(random(1454,3329),.034,.035,random(.02,.155),.09);
    tone(769,.012,.238,.442,'sine',.22,room,.002);
    air(402,.074,.099,.44,.22);break
   }
   case 'caseMove':{
    const p=source??-.27;
    wash(1940,496,.045,.314,0,p,room,1.37,.037,.12);
    air(428,.137,.131,.19,p,room);
    tone(128,.026,.24,.186,'wood',p,room,.012,85);
    tone(894,.007,.168,.233,'sine',p,room,.005);break
   }
   case 'drawerOpen':case 'drawerClose':{
    // Wood runners slide for less than half a second. The stop carries
    // a small brass rattle in the direction of the actual drawer.
    const pull=id==='drawerOpen',p=source??0;
    wash(pull?317:493,pull?524:254,.044,.37,.005,p,room,.83,.046,.11);
    tone(178,.011,.23,.068,'wood',p,room,.06,pull?221:121);
    const end=pull?.36:.28;
    tone(pull?223:166,.035,.144,end,'wood',p,room,.004,94);
    air(718,.065,.066,end,p,room,1.4,.002);
    tone(1077,.006,.135,end+.017,'sine',p,room,.002);
    break
   }
   case 'rockerSit':
    wash(870,321,.049,.49,0,-.19,room,.92,.058,.32);
    tone(134,.043,.32,.069,'wood',.19,room,.024,89);
    break;
   case 'rockerPush':
    // Short timber friction and a softer return. No looping noise while seated.
    for(const [d,p,v] of [[0,.19,1],[.73,-.13,.49]]){
     wash(392,199,.026*v,.52,d,p,room,.94,.106,.43);
     tone(182,.018*v,.29,d+.043,'wood',p,room,.087,139);
     tone(267,.007*v,.17,d+.104,'wood',p,room,.036,193)
    }
    break;
   case 'usbIn':case 'usbOut':{
    const connect=id==='usbIn';
    air(2850,.054,.064,.004,-.24,room,1.65,.003);
    tone(641,.016,.044,.021,'wood',-.24,room,.002,412);
    tone(connect?659:587,.016,.24,.09,'sine',-.23,room,.009);
    tone(connect?988:392,.01,.33,.154,'sine',-.23,room,.012);
    break
   }
   case 'magLift':{
    const p=source??0;
    wash(990,4350,.034,.115,0,p,room,.82,.024,.17);
    tone(186,.024,.097,.012,'wood',p,room,.005,126);
    air(2900,.019,.037,.054,p,room,1.09,.001);break
   }
   case 'magSnap':{
    const p=source??0;
    air(1643,.061,.034,.022,p,room,1.36,.002);
    tone(311,.049,.098,.023,'wood',p,room,.002,181);
    tone(1257,.019,.093,.024,'sine',p,room,.0017,1175);
    tone(216,.019,.24,.031,'sine',p,room,.004,166);
    tone(672,.009,.06,.066,'wood',p,room,.003,562);break
   }
   case 'printShutter':
    air(2310,.078,.037,.006,.075,room,1.32,.002);
    tone(802,.044,.068,.011,'wood',.086,room,.002,237);
    air(1148,.082,.053,.121,-.02,room,1.4,.003);
    tone(341,.059,.089,.114,'wood',-.04,room,.002,131);
    wash(2130,540,.022,.44,.23,-.09,room,.81,.09,.35);break;
   case 'printPaper':
    wash(1240,2964,.037,.21,0,-.19,room,.78,.13,.36);
    wash(2325,634,.028,.324,.077,.17,room,1.11,.111,.38);
    tone(265,.025,.085,.245,'wood',.16,room,.003,158);break;
   case 'cabinetTouch':{
    const p=steer(-2.117,-1.43);
    air(2164,.048,.054,0,p,room,1.18,.002);
    tone(958,.031,.076,.008,'wood',p,room,.001,281);
    air(1238,.051,.083,.092,p,room,1.47,.003);
    tone(310,.058,.124,.093,'wood',p,room,.003,105);break
   }
   case 'relayOut':
   case 'relayIn':{
    const off=id==='relayOut',p=steer(-2.117,-1.43);
    air(1370,.108,.126,.002,p,room,1.14,.004);
    tone(197,.097,.142,.012,'wood',p,room,.003,84);
    tone(off?463:294,.048,.26,.145,'felt',.16,room,.005);
    tone(off?221:587,.05,.42,.315,'felt',.16,room,.008);
    break
   }
   case 'watchBell':
    wash(423,2640,.067,.431,0,-.3,room,1.15,.22,.51);
    tone(523,.046,.40,.066,'felt',-.3,room,.011);
    tone(784,.046,.32,.348,'felt',-.3,room,.01);
    tone(659,.038,.54,.6,'felt',-.3,room,.01);
    break;
   case 'usbFull':
    tone(784,.014,.36,.018,'felt',-.26,room,.021);
    tone(1047,.012,.61,.16,'felt',-.26,room,.036);
    break;
   case 'busTune':
    air(923,.098,.21,.015,.08,room,1.1,.011);
    tone(424,.018,.29,.154,'reed',.08,room,.021,407);
    tone(509,.017,.48,.414,'felt',.08,room,.016);
    break;
   case 'busReply':{
    const bus=fogBus.value,pan=steer(bus.z,bus.w);
    // Close press and release. Outside the glass the missing final note
    // returns from the coach just as the first row of seats lights up.
    air(786,.185,.056,.01,.08,room,1.64,.003);
    tone(238,.037,.163,.061,'wood',.08,room,.009,204);
    air(1321,.117,.094,.39,.08,room,1.51,.004);
    wash(380,1174,.183,1.66,.52,pan,farField,1.87,.081,.31);
    [424,509,636,509,424,339].forEach((f,j)=>{
     tone(f,.047,.853,.78+j*.476,'felt',pan,farField,.032);
     tone(f*.992,.012,.389,.89+j*.476,'sine',pan,farField,.018);
    });
    nextEvent=ctx.currentTime+11;break
   }
   case 'keycap':{
    const p=steer(-.697,-1.4);
    air(random(1930,2640),.105,.032,0,p,room,1.38,.001);
    tone(random(288,331),.019,.049,.008,'wood',p,room,.002,163);
    air(1220,.066,.04,.061,p,room,1.7,.002);break
   }
   case 'wool':{
    // Loose wool comes off the arm in two soft strokes and settles.
    wash(490,1210,.033,.284,0,.35,room,1.03,.19,.47);
    wash(1010,415,.046,.579,.145,.1,room,1.24,.48,.77);
    wash(480,218,.032,.298,.576,-.12,room,1.17,.13,.53);
    break
   }
   case 'cuff':{
    // Short wool-on-leather brush at the wrist. It stays in the room bus.
    wash(438,1164,.026,.209,0,.39,room,1.1,.19,.48);
    wash(1240,576,.013,.19,.065,.31,room,1.31,.47,.61);
    break
   }
   case 'cupLift':{
    const p=source?steer(source.x,source.z):steer(cupX,cupZ);
    wash(231,711,.094,.162,0,p,room,1.14,.2,.36);
    tone(1122,.009,.227,.051,'sine',p,room,.003);
    break
   }
   case 'cupSip':
    wash(768,392,.062,.41,.02,.031,room,1.05,.32,.63);
    tone(272,.007,.19,.094,'sine',.037,room,.029,361);
    wash(318,703,.032,.61,.41,-.09,room,1.18,.26,.54);break;
   case 'reserveOpen':case 'reserveClose':{
    const opening=id==='reserveOpen',p=steer(.8225,1.04);
    const d=opening?.49:.34;
    wash(opening?186:384,opening?346:183,.057,d,0,p,room,.91,.18,.52);
    wash(1734,807,.031,d,.04,p,room,1.73,.26,.6);
    air(796,.061,.09,opening?0:d,p);
    tone(151,.034,.18,d,'wood',p,room,.006,81);
    tone(456,.008,.16,d+.024,'sine',p);break
   }
   case 'reserveCase':case 'reserveFit':{
    const install=id==='reserveFit',p=steer(.8225,1.04);
    wash(1250,436,.042,.37,0,p,room,1,.12,.4);
    for(let n=0;n<(install?2:6);n++){
     const t=install?.13+.182*n:.204+n*.047;
     tone(install?204:278-14*n,.019,.145,t,'wood',p,room,.004,114);
     air(install?2861:1650,.033,.072,t+.012,p);
     if(install)tone(781,.01,.21,t+.008,'sine',p)
    }
    break
   }
   case 'quickCool':{
    const p=steer(-1.295,1.13);
    air(1270,.06,.057,0,p,room,1.6,.003);
    wash(262,93,.056,1.13,.03,p,room,2.4,.19,.51);
    wash(1790,560,.029,.94,.08,p,room,1.12,.17,.49);
    tone(968,.008,.18,.77,'sine',p,room,.012);
    tone(1290,.006,.17,.91,'sine',p,room,.01);
    break
   }
   case 'drinkCap':
    // The bridges on the tamper ring give way unevenly on the first turn.
    wash(920,2070,.038,.19,0,.09,room,2.7,.14,.55);
    for(const t of [.071,.108,.129]){
     air(random(2210,3440),.078,.039,t,.08,room,1.8,.001);
     tone(random(620,880),.011,.057,t,'wood',.08,room,.002,420)
    }
    wash(1610,710,.033,.204,.158,.06,room,2.1,.18,.61);
    tone(473,.012,.08,.298,'wood',.07,room,.003,284);
    break;
   case 'drinkSeal':
    wash(620,1370,.037,.176,0,.07,room,2.1,.19,.6);
    wash(1170,2250,.031,.148,.14,.09,room,3.1,.38,.7);
    air(1580,.079,.054,.238,.08,room,1.6,.002);
    tone(418,.018,.099,.239,'wood',.08,room,.003,236);
    break;
   case 'drinkTab':
    // Tab lift, pressure release and a softer second click against the lid.
    air(3280,.091,.045,0,.07,room,2.1,.001);
    tone(2360,.009,.098,0,'sine',.07,room,.001);
    air(1890,.156,.103,.064,.04,room,1.1,.002);
    tone(438,.032,.132,.065,'wood',.04,room,.002,162);
    wash(5840,3460,.047,.39,.07,.03,room,1.24,.024,.28);
    wash(3610,5330,.022,1.07,.084,.03,room,1.48,.088,.65);
    air(2710,.066,.052,.182,.06,room,1.86,.001);
    tone(1327,.011,.16,.183,'sine',.06,room,.001);
    break;
   case 'drinkGulp':{
    const hz=random(242,283);
    wash(915,365,.058,.29,0,.026,room,1.34,.28,.65);
    tone(hz,.017,.13,.075,'sine',.032,room,.009,hz*1.72);
    tone(hz*1.34,.009,.086,.137,'sine',.024,room,.005,hz*1.94);
    wash(478,201,.089,.229,.189,0,room,1.06,.27,.52);
    phrase('wood',[[0,168,0],[.22,127,.72],[.39,155,1],[.62,99,.48],[1,86,0]],.017,.149,.218,0,room);
    wash(482,888,.025,.202,.348,-.018,room,1.26,.22,.45);
    break
   }
   case 'cafeStart':case 'cafeFlow':case 'cafeSteam':case 'cafeDrop':case 'cafeSlide':{
    const p=steer(-.182,1.29);
    if(id==='cafeStart')stopBrewer();
    if(!cafeBus){cafeBus=g(1);cafeBus.connect(room);voiceGroups.set(cafeBus,new Set())}
    const bus=cafeBus;
    if(id==='cafeStart'){
     air(1934,.043,.069,0,p,bus);tone(143,.028,.47,.03,'wood',p,bus,.018,101);
     wash(130,238,.074,.58,.012,p,bus,2.9,.16,.51)
    }else if(id==='cafeSteam'){
     const duration=source.milkTime;
     wash(3722,1570,.044,duration,0,p,bus,1.36,.12,.78);
     wash(1030,630,.064,duration,.067,p,bus,1.02,.2,.64)
    }else if(id==='cafeDrop'){
     air(1180,.042,.067,0,p,bus,2.1,.003);
     tone(732,.019,.072,0,'sine',p,bus,.003,1328);
     tone(407,.014,.086,.012,'sine',p,bus,.004,665)
    }else if(id==='cafeSlide'){
     wash(261,155,.061,.81,0,p,bus,1.7,.19,.64);
     air(976,.062,.047,0,p,bus,2.3,.002)
    }else{
     const duration=source.baseTime,n=Math.round(12*duration);
     wash(516,1194,.074,duration,0,p,bus,1.37,.14,.78);
     for(let i=0;i<n;i++){
      const f=297+268*i/n+random(-39,39);
      tone(f,.007,.084,.079+duration*(i+random(0,.65))/n,'sine',p,bus,.005,f*1.42)
     }
    }
    break
   }
   case 'cupPour':{
    const p=source?steer(source.x,source.z):steer(cupX,cupZ);
    wash(427,1250,.118,.924,0,p,room,1.64,.17,.81);
    for(let i=0;i<13;i++){
     const t=.055+.064*i+random(-.016,.016),hz=226+i*14+random(10,186);
     tone(hz,.0078,.058,t,'sine',p,room,.005,hz*1.54);
     air(hz*3,.042,.041,t,p,room,1.2,.003)
    }
    tone(649,.009,.107,.921,'sine',p,room,.004,880);break
   }
   case 'cupDown':{
    const p=source?steer(source.x,source.z):steer(cupX,cupZ);
    tone(151,.042,.184,0,'wood',p,room,.004,89);
    wash(834,324,.022,.193,.069,.33,room,.96,.26,.49);
    tone(1149,.011,.48,.003,'sine',p,room,.0017);
    tone(1848,.005,.239,.004,'sine',p,room,.002);
    air(382,.13,.14,.01,p,room,1.24,.004);
    break
   }
   default:story(id);break;
   case 'craft':
    air(330,.34,1.23,0,-.23);tone(112,.029,.91,0,'motor',-.24,room,.06,224);
    for(let j=0;j<5;j++)air(1223,.13,.108,.28+j*.063,-.24,room,1.21,.002);
    air(291,.51,.34,.673,.17);tone(521,.023,.73,.72,'felt');break;
   case 'buy':
    air(749,.17,.65,0,.28);air(216,.58,.3,.16,-.18);tone(132,.058,.26,.17,'wood');
    tone(494,.026,.72,.28,'felt');tone(740,.026,.82,.42,'felt');break;
   case 'alert':
    wash(1517,742,.084,.65,.025,-.42,room,2.6,.11,.32);
    tone(293.66,.056,.88,0,'felt');tone(246.94,.047,1.2,.29,'felt');break;
   case 'safe':
    [220,329.63,440,554.37].forEach((f,i)=>tone(f,.043,2,.132*i,'felt',-.24+i*.16));break;
   case 'food':
    story('clatter');
    air(1482,.145,1.25,0,.29,room,.96,.32);air(430,.22,.17,.51);
    tone(1069,.018,.97,.56);tone(1680,.009,.51,.568);break;
   case 'phone':
    tone(759,.022,.4,0,'felt');tone(988,.018,.49,.1,'felt');break;
   case 'power':
    air(1340,.13,.14);air(230,.61,.26,.046);
    tone(121,.046,.89,.05,'motor',-.12,room,.091,182);break;
   case 'valve':
   case 'harvest':{
    const p=steer(.86,1.45),cut=id==='harvest';
    // Spring detent, a short run of the dosing pump, then water on felt.
    air(2890,.09,.064,.009,p,room,1.5);
    tone(574,.024,.074,.012,'sine',p,room,.003,240);
    air(1010,.12,.067,.074,p,room,1.7);
    if(cut){
     tone(84,.032,.73,.14,'motor',p,room,.08,147);
     air(2130,.104,.71,.21,p,room,.77,.18);
     for(let i=0;i<6;i++)tone(480+i%3*78,.018,.117,.36+i*.1,'sine',p,room,.008,1030-i*37)
    }
    break
   }
   case 'plant':
    air(988,.16,.89,0,-.27,room,1,.19);
    for(let j=0;j<7;j++)tone(random(355,650),.021,.18,.15+random(0,.51),'sine',random(-.3,.3),room,.01,985);
    break;
   case 'drive':
    air(157,.42,.66);tone(29,.054,1.7,.06,'motor',0,room,.22,74);
    air(724,.19,.76,.14,-.31);break;
   case 'potTilt':{
    const p=source?steer(source.x,source.z):.34;
    tone(376,.041,.15,.05,'wood',p,room,.002,215);
    wash(812,390,.038,.47,.08,p,room,3.85,.12,.46);break
   }
   case 'seedPacket':
    wash(2074,4250,.084,.205,0,.12,room,1.12,.16,.49);
    wash(3375,1249,.067,.238,.128,.18,room,1.16,.14,.49);
    tone(462,.045,.176,.269,'wood',.22,room,.002,189);break;
   case 'gardenSnip':
    tone(249,.07,.164,0,'wood',-.52,room,.004,132);
    wash(174,511,.115,1.69,.02,-.24,room,2.75,.095,.83);break;
   case 'clipNode':{
    const pan=source?steer(-3.355,3.291+source.z):0;
    air(3489,.119,.089,0,pan,room,.79,.005);
    tone(1201,.037,.105,.027,'sine',pan,room,.004,601);
    wash(1918,618,.148,.292,.038,pan,room,1.29,.121,.28);break
   }
   case 'ironDraft':{
    const p=steer(-3.36,3.29);
    wash(790,338,.095,.224,0,p,room,2.1,.09,.39);
    air(2314,.164,.057,.163,p,room,1.17,.002);
    tone(280,.068,.226,.177,'wood',p,room,.003,129);
    if(S.fireOpen){
     wash(201,482,.27,1.45,.152,p,room,.86,.19,.56);
     for(let i=0;i<8;i++)air(random(1420,4560),random(.084,.21),random(.031,.069),.24+random(0,1.4),p+random(-.13,.13),room,1.57,.003)
    }
    break
   }
   case 'stoke':{
    // Cast-iron wood stove log thud + crisp pine resin crackles
    air(195,.46,.28,0,.18,room,.95,.006);
    tone(128,.055,.32,0,'wood',.18,room,.008,68);
    for(let i=0;i<7;i++){
     const d=.06+i*.11+random(0,.07),p=clamp(.18+random(-.22,.22),-.85,.85);
     air(random(1950,4600),random(.07,.16),random(.025,.065),d,p,room,2.4,.002);
     if(i%2===0)tone(random(680,1240),.012,.045,d,'wood',p,room,.002,340)
    }
    wash(260,620,.14,.85,.04,.18,room,1.3,.18,.52);
    break
   }
   case 'bathValve':{
    const p=steer(-3.98,3.75),n=S.bathFlow;
    tone(1612,.069,.18,0,'sine',p,room,.002,1200);
    air(3270,.153,.144,.016,p,room,1.33,.003);
    wash(930,380,.085,.215,.013,p,room,.86,.06,.29);
    tone(630,.073,.148,.18,'sine',p,room,.002,409);
    if(n>1)wash(305,710,.13,.77,.14,p,room,1.7,.09,.52);
    break
   }
   case 'bathDip':
    tone(570,.062,.174,0,'wood',-.34,room,.003,427);
    wash(245,586,.055,.21,0,-.32,room,2.3,.08,.28);break;
   case 'bathFill':
    wash(328,1140,.174,.52,0,-.15,room,1.55,.11,.43);
    bubbles(-.16,7,.04,.047);
    wash(854,467,.09,.51,.25,-.11,room,.95,.085,.26);break;
   case 'bathPour':
    wash(739,1543,.116,.435,.07,.09,room,1.03,.16,.62);
    wash(526,294,.142,.763,.1,.08,room,1.53,.16,.39);
    bubbles(.048,11,.162,.041);
    bubbles(.034,2,.791,.052);
    break;
   case 'onsenScoop':{
    // Warm cedar hot-spring water scoop & gentle splash
    wash(460,1180,.17,1.05,0,-.15,room,1.45,.16,.58);
    wash(880,340,.13,1.25,.28,.12,room,1.2,.22,.62);
    for(let i=0;i<8;i++){
     const d=.12+i*.11+random(0,.05),hz=random(290,710);
     tone(hz,.014,.11,d,'sine',random(-.38,.38),room,.008,hz*1.58)
    }
    break
   }
   case 'vinylOn':{
    // Turntable needle drop + soft surface warmth pop
    tone(112,.038,.18,0,.22,room,.005,62);
    air(180,.26,.11,0,.22,room,1.2,.004);
    for(let i=0;i<4;i++)air(random(2400,5200),.055,.018,.08+i*.09,.22,room,2.8,.001);
    break
   }
   case 'slideOut':
    air(247,.39,.29);tone(119,.041,1.33,.025,'motor',0,room,.12,147);
    for(let j=0;j<9;j++)air(random(572,818),.097,.132,.08+j*.083,.34-j*.085);
    air(161,.47,.26,.864);break
   case 'shutter':{
    const move=stormShutters.arm();
    if(!move)break;
    const {x,z,to,duration}=move,p=steer(x,z),v=at(x,z);
    air(275,.29*v,.135,0,p,room,1.3,.003);
    tone(195,.029*v,.112,0,'sine',p,room,.004,108);
    // Fade the actual motor when the direction changes or another RV loads.
    // A finite envelope also covers a hidden tab or a stalled render loop.
    const start=ctx.currentTime,end=start+Math.max(.1,duration),a=g(0),motor=oscillator(to?94:117,'motor');
    ownSource(room,motor);
    motor.connect(a).connect(panner(p*.79)).connect(room);
    motor.frequency.setValueAtTime(to?94:117,start);
    motor.frequency.linearRampToValueAtTime(to?139:156,start+(end-start)*.27);
    motor.frequency.linearRampToValueAtTime(to?132:145,start+(end-start)*.74);
    motor.frequency.linearRampToValueAtTime(to?88:104,end);
    a.gain.setValueAtTime(0,start);
    a.gain.linearRampToValueAtTime(.033*v,start+Math.min(.105,(end-start)*.36));
    a.gain.linearRampToValueAtTime(.024*v,start+(end-start)*.82);
    a.gain.linearRampToValueAtTime(0,end+.019);
    motor.start(start);motor.stop(end+.041);
    move.fade=()=>{
     const now=ctx.currentTime;
     if(now>=end)return;
     a.gain.cancelAndHoldAtTime(now);a.gain.linearRampToValueAtTime(0,now+.024);motor.stop(now+.03)
    };
    break
   }
   case 'shutterRow':{
    const p=steer(source.x,source.z),v=at(source.x,source.z);
    air(random(560,805),.104*v,.088,0,p,room,1.7,.004);
    air(random(1690,2330),.022*v,.037,.014,p,room,2.2,.002);
    break
   }
   case 'shutterStop':{
    const {x,z,to}=source,p=steer(x,z),v=at(x,z);
    air(to?177:294,(to?.48:.32)*v,.245,0,p,room,1.08,.003);
    tone(to?124:176,.042*v,.21,0,'sine',p,room,.003,to?65:109);
    air(931,.095*v,.076,.032,p,room,2,.003);
    break
   }
  }
 }
 // Small original phrase in D. Different inversions, rests and high notes on
 // alternate passes keep the station musical at a distance without a busy beat.
 const score=[
  [38,54,57,61,64],[37,52,57,59,64],[35,50,54,57,61],[33,49,54,57,61],
  [31,47,50,54,57],[38,45,52,54,57],[40,50,55,59,62],[33,52,57,59,64],
  [31,47,50,54,57],[33,49,52,57,59],[35,50,54,57,62],[30,49,54,57,61],
  [31,50,54,57,59],[40,50,55,59,62],[33,52,55,59,62],[38,49,52,54,57]
 ];
 const motif=[0,2,3,-1,1,4,-1,2, 0,-1,1,3,4,-1,2,-1, 0,2,-1,1,3,4,2,-1, 0,1,2,4,-1,3,-1,-1];
 const freq=key=>440*2**((key-69)/12);
 function radio(t){
  if(!!S.music!==musicOn){
   musicOn=!!S.music;fade(station.gain,musicOn&&!channels.has('recital')?1:0,.085);
   nextBeat=t+.011;
   air(953,.084,.35)
  }
  if(!musicOn||t+.16<nextBeat)return;
  // Skip missed time instead of firing a burst of notes after a slow frame.
  if(nextBeat<t)nextBeat=t+.006;
  const bar=Math.floor(beat/8)%score.length,ch=score[bar],index=motif[beat%motif.length],delay=nextBeat-t;
  if(index===0){
   tone(freq(ch[0]),.068,4.8,delay,'wood',-.05,station,.19);
   for(let n=1;n<4;n++){
    tone(freq(ch[n]),.028,4.71,delay+random(.03,.076),'sine',n*.38-.74,station,.68)
   }
  }
  if(index>0){
   let key=ch[index];if(beat%8===5&&Math.random()>.51)key+=12;
   tone(freq(key),random(.045,.071),random(2.61,3.88),delay,'felt',random(-.27,.27),station,.023);
   tone(freq(key)*2.003,.01,1.61,delay,'sine',.22,station,.015)
  }
  beat=(beat+1)%(8*score.length);nextBeat+=.441+random(-.012,.01)
 }
 const returningThunder=[];
 const ridgeAngles=[0,.09,-.26,.44,-.63];
 function roll(t,delay,bolt=null){
  if(t-lastThunder<3.34)return;
  lastThunder=t;
  const pan=bolt?0:random(-.69,.69),strength=1.16-delay*.19;
  const crack=delay<1;
  // A flash reaches the ear after a player may already have turned. Keep a
  // world-space direction for each path until just before it becomes audible.
  function path(offset,i,emit){
   if(!bolt){emit(delay+offset,pan*(1-.53*Math.max(0,i-1)));return}
   const a=ridgeAngles[i],s=Math.sin(a),c=Math.cos(a);
   returningThunder.push({when:t+delay+offset,x:bolt.x*c-bolt.z*s,z:bolt.z*c+bolt.x*s,spread:1-i*.136,emit})
  }
  // Close crack arrives from one direction. Broad, overlapping bands then
  // travel across the ridge. Longer paths have much less top end.
  path(0,0,(d,p)=>{
   if(crack){
    air(949,.24*strength,.43,d,p,farField,.67,.011);
    air(433,.37,.56,d+.053,p,farField,.64,.012);
    air(136,.24,.8,d+.16,-p*.33,skin,.87,.09)
   }
   wash(crack?368:227,86,.58*strength,1.29,d,p,farField,.82,.066,.16);
   wash(186,63,.65*strength,2.76,d+.07,p,farField,.89,.12,.31)
  });
  for(let j=0;j<4;j++){
   path(.27+j*random(.63,.88),j+1,(d,p)=>{
    wash(random(91,193),random(52,112),random(.32,.56)*strength,random(2.27,3.97),d,p,farField,.88,.15,.39)
   })
  }
 }
 function thunderTick(t,plane){
  if(plane||S.travel)returningThunder.length=0;
  if(skyBolt.light>.18&&skyBolt.serial!==lastBolt){
   lastBolt=skyBolt.serial;
   if(plane)roll(t,random(.42,1.72));
   else if(!S.travel)roll(t,skyBolt.meters/343,skyBolt)
  }
  for(let i=returningThunder.length-1;i>=0;i--){
   const path=returningThunder[i],d=path.when-t;
   if(d>.052)continue;
   returningThunder.splice(i,1);
   path.emit(Math.max(0,d),steer(path.x,path.z)*path.spread)
  }
 }
 function moan(delay,pan,near=false){
  // Unsteady glottal pulses, two vocal resonances and a separate breath.
  const v=oscillator(89,'reed'),t=ctx.currentTime+delay,d=random(1.59,2.97),hz=random(71,119);
  const throat=eq('bandpass',random(337,490),2.45),mouth=eq('bandpass',random(769,1048),3.25),out=g(1);
  v.connect(throat).connect(out);v.connect(mouth).connect(g(.46)).connect(out);
  const f=v.frequency;
  f.setValueAtTime(hz*.79,t);
  for(let i=1;i<42;i++){
   const r=i/41;
   f.linearRampToValueAtTime(hz*(.718+.251*Math.sin(r*4.83)+random(-.079,.066)),t+r*d)
  }
  throat.frequency.setValueAtTime(253,t);
  throat.frequency.linearRampToValueAtTime(481,t+d*.41);
  throat.frequency.linearRampToValueAtTime(203,t+d);
  const bus=near?roof:farField;
  envelope(v,out,bus,near?.225:.136,d,delay,d*.29,pan);
  wash(437,194,near?.269:.181,d*.8,delay,pan,bus,2.8,.36,.56);
  wash(1329,671,near?.088:.047,d*.52,delay+.21,pan,bus,2.9,.41,.61)
 }
 function surge(pan=random(-.72,.72),strength=.79,contactHit=false){
  const v=strength*.84*(1-.389*waterFocus(ctx.currentTime));
  // A wave already playing should not swallow a new, visible pane impact.
  if(contactHit){
   air(131,.93*v,.98,0,pan,skin,.75,.022);
   air(1117,.293*v,1.33,.014,pan,roof,.77,.017);
   air(2721,.161*v,1.08,.042,pan,roof,1.24,.057)
  }
  if(ctx.currentTime-lastSwell<.44)return;
  lastSwell=ctx.currentTime;
  wash(117,396,.61*v,1.93,0,pan,roof,.72,.25,.42);
  wash(362,1061,.27*v,1.58,.13,pan*.51,roof,.83,.33,.58);
  wash(742,149,.316*v,2.61,.67,-pan,roof,.81,.19,.49);
  for(let j=0;j<8;j++)tone(random(154,369),.025*v,.22,.61+random(0,.84),'sine',pan,roof,.019,random(438,704))
 }
 // Most signatures last a second or two. The long intervals between them
 // expose the changing wind, the room sounds and the player's own radio.
 function turnoutEffect(stop,night){
  const aim=typeof turnouts!=='undefined'?turnouts[stop-1]?.aim:null;
  const p=aim?steer(aim[0],aim[2]):steer(stop%2?-4:4,-8);
  const collected=!!(S.finds&(1<<(stop-1))),volume=night>.5?.78:1;
  switch(stop){
   case 1:{ // Water under the station roof, chain and trapped air.
    wash(144,511,.38,2.61,.03,p,roof,.78,.29,.48);
    wash(656,184,.286,3.83,.27,-p,farField,1.2,.36,.66);
    tone(177,.022,2.14,.19,'hinge',p,farField,.46,109);
    for(let i=0;i<6;i++){
     const a=random(.18,1.78),x=random(-.63,.56),hz=random(281,694);
     tone(hz,.031*volume,.219,a,'sine',x,roof,.021,hz*1.67);
     air(913,.079,.131,a+.008,x,roof)
    }
    return random(6.5,12.8)
   }
   case 2:{ // An ice plate bends, opens and rings down along the rail.
    wash(208,83,.39,2.04,0,-p,farField,1.31,.3,.46);
    for(let i=0;i<3;i++){
     const d=.4+i*random(.173,.279),k=1-.27*i;
     air(384,.33*k,.213,d,p,farField,1.18,.009);
     tone(213,.052*k,.73,d,'wood',p,farField,.011,91);
     wash(1073,218,.171*k,.582,d+.028,-p,farField,8.11,.072,.23)
    }
    tone(659,.011*volume,2.13,.61,'sine',p,farField,.186,587);
    return random(8.7,16.4)
   }
   case 3:{ // Runway wind and an old departure chime over the apron.
    wash(132,418,.21,4.17,0,-p,farField,2.44,.42,.67);
    phrase('motor',[[0,63,0],[.27,84,.49],[.504,91,1],[.641,83,.62],[1,57,0]],.025,4.76,.11,-p,farField,p);
    for(const [hz,d] of [[523.25,.53],[392,.916]]){
     tone(hz,.034*volume,1.58,d,'felt',p,farField,.053);
     tone(hz*.999,.007*volume,1.43,d+.24,'sine',-p,farField,.058)
    }
    if(collected)brokenCall(p,1.38);
    return random(14.2,26.4)
   }
   case 4:{ // Distant ridge thunder, then a glassy vibration in the mast.
    wash(139,63,.39,3.47,0,p,farField,.89,.237,.44);
    wash(91,56,.36,4.27,.451,-p,farField,.87,.31,.56);
    for(const [f,d] of [[392,1.02],[587.33,1.74],[783.8,1.97]]){
     tone(f,.017*volume,3.67,d,'sine',-p,farField,.421,f*.986)
    }
    return random(12.3,21.7)
   }
   case 5:{ // A breaker approaches from the sea. The foam falls to the left.
    wash(118,428,.442,3.4,0,p,farField,.83,.38,.57);
    wash(473,1327,.202,2.74,.29,p,roof,.93,.48,.65);
    wash(912,207,.243,3.52,1.02,-p,farField,.81,.22,.43);
    if(firstStopCall||Math.random()>.45)gull(p,farField,volume);
    else{
     tone(357,.018,2.44,.76,'sine',p,farField,.019);
     tone(516,.012,1.63,.765,'sine',p,farField,.013)
    }
    return random(7.67,14.58)
   }
   case 6:{
    // Once the cat is in the van the outdoor voice is gone for good.
    if(!S.catHome&&!collected)mew(p);
    for(let i=0;i<4;i++){
     const d=.82+i*.234+random(0,.11);
     air(734,.081,.13,d,-p,roof);tone(random(332,427),.011,.157,d,'sine',-p,roof,.021,781)
    }
    wash(327,481,.137,3.86,.23,p,farField,1.42,.28,.63);
    return random(14.2,28.6)
   }
   case 7:
    if(!collected)projector(p,farField,volume);
    else wash(1263,532,.214*volume,2.27,.064,p,farField,1.61,.21,.443);
    tone(83,.019,2.88,.067,'motor',p,farField,.57,79);
    air(291,.174,.327,2.839,p,farField,.91,.013);
    return random(10.2,19.7);
   case 8:
    wash(129,151,.159,3.28,.11,-p,farField,3.3,.21,.47);
    brokenCall(p,.34);
    if(collected)tone(294,.017,1.02,2.65,'felt',-p,farField,.053);
    return random(16.63,29.41);
   case 9:{
    const w=steer(1.89,-25.6);
    wash(249,112,.313*volume,3.394,.059,w,farField,2.41,.33,.55);
    tone(213,.027*volume,2.025,.497,'hinge',w,farField,.431,101);
    air(683,.196,.258,1.123,w,farField,3.64,.024);
    if(collected)tone(493.88,.009*volume,1.439,1.331,'sine',p,farField,.082);
    return random(15.7,32.8)
   }
   case 10:{
    const a=steer(9.82,-32.5);
    wash(147,366,.232*volume,3.27,.08,a,farField,1.21,.41,.6);
    for(const t of [.47,1.19,1.87])wash(493,183,.151*volume,.643,t,a,farField,1.433,.214,.282);
    if(S.day>=64)wash(158,612,.241,1.62,1.76,a,farField,1.37,.061,.534);
    if(collected)tone(742,.022*volume,.53,2.54,'sine',p,farField,.051);
    return random(12.8,24.2)
   }
   case 11:{
    const a=steer(-17,-23),heat=Math.max(0,1-S.day/63);
    wash(227,413,.146*volume,3.89,.04,a,farField,1.86,.24,.48);
    for(const t of [.313,.792,.825,1.326])air(2179,.166*heat,.094,t,a,farField,2.31,.007);
    tone(159,.037*volume,1.497,.34,'hinge',a,farField,.244,103);
    if(collected)tone(682,.014*volume,.21,2.42,'sine',p,farField,.019);
    return random(13.2,27.6)
   }
   case 12:{
    const pane=steer(-8,-19);
    wash(881,1611,.144*volume,2.34,.082,pane,farField,1.7,.584,.434);
    for(const [j,d] of [.3,.59,1.27,2.153].entries()){
     const a=j%2?pane:p;
     tone([769,1184,926,684][j],.027*volume,.434,d,'sine',a,farField,.009,547);
     air(1721,.083,.086,d,a,farField,3.2,.005)
    }
    if(collected)tone(105,.025*volume,2.49,.082,'motor',p,farField,.295);
    return random(9.1,20.7)
   }
  }
  return 18
 }
 function outbreakEffect(kind,pan,first){
  if(kind==='infection'){
   // A vehicle is passing several blocks away. Long, rounded pitch
   // changes sit well behind the rain on the near glass.
   const line=[[0,293,0],[.157,366,.37],[.31,504,.74],[.456,368,.72],[.612,521,1],[.783,353,.51],[1,279,0]];
   const duration=random(3.52,4.68);
   const end=steer(6,-7.41);
   phrase('wood',line,first?.026:.022,duration,.127,pan,farField,end);
   phrase('sine',line.map(([t,f,v])=>[t,f*.983,v]),.008,duration,.537,-pan,farField,-end);
   wash(192,559,.186,3.48,.35,pan,farField,1.11,.31,.62);
   wash(424,103,.22,2.94,.98,end,farField,1.41,.34,.55);
   air(337,.164,.32,.719,-pan,roof,1.55,.037);
   return random(10.6,17.51)
  }
  if(kind==='virus'){
   if(S.event?.kind==='virus'&&S.event.answered){
    wash(162,118,.154,3.14,.02,pan,farField,2.38,.19,.41);
    tone(127,.019,1.82,.12,'motor',pan,farField,.38,114);
    return random(14,21)
   }
   brokenCall(pan,.24,true);
   tone(151,.022,3.62,.028,'reed',-pan,farField,.74,129);
   wash(274,126,.253,4.67,.18,pan,farField,4.61,.29,.55);
   for(let i=0;i<2;i++)tone(324,.016,.76,2.35+i*.526,'sine',pan,farField,.054,i?283:324);
   return random(8.53,15.6)
  }
  // A dull, wide gust carries a few grains along the side panel. A small,
  // irregular cluster of muted ticks is audible through the thick glass.
  wash(176,86,.332,3.36,.031,pan,farField,.89,.28,.55);
  wash(526,312,.138,2.74,.158,-pan,roof,2.57,.26,.5);
  let delay=random(.24,.69);
  for(let j=0,n=pick([2,3,3,4]);j<n;j++){
   const p=steer(-.39,-1.81),v=random(.78,1.04);
   air(1230,.25*v,.096,delay,p,skin,1.23,.004);
   tone(random(685,812),.043*v,.123,delay,'wood',p,skin,.005,382);
   delay+=random(.112,.656)
  }
  return random(4.97,10.12)
 }
 function sceneEffect(kind,t,first){
  if(kind==='virus')return outbreakEffect(kind,steer(fogBus.value.z,fogBus.value.w),first);
  if(kind==='infection'||kind==='radiation'){
   const x=kind==='infection'?-7.46:random(-6,7);
   return outbreakEffect(kind,steer(x,-8.33),first)
  }
  if(kind==='horde'){
   const pan=steer(random(-2.91,3.36),-2.44);
   moan(.04,pan,true);
   if(first||Math.random()<.57)moan(random(.48,.99),-pan);
   if(typeof glassImpact!=='function'&&t-impactTime>2.2){
    contact(-.73,-1.91,.92,.86);impactTime=t
   }
   return random(2.36,4.79)
  }
  if(kind==='storm'){
   const p=random(-.86,.86);
   wash(191,473,.327,3.79,.09,p,farField,1.95,.34,.59);
   if(Math.random()>.53)contact(random(-4,3),-1.84,.26,.62,true);
   if(t-lastThunder>14&&!first)roll(t,1.61);
   return random(3.7,6.41)
  }
  if(kind==='flood'){
   if(t-lastSwell>2.2)surge(random(-.7,.7),.57,typeof glassImpact!=='function');
   return random(2.8,4.1)
  }
  if(kind==='ice'){
   const pan=random(-.75,.75);
   air(951,.16,.45,0,pan,roof);tone(739,.024,.56,.012,'wood',pan,skin,.018,411);
   air(389,.23,.25,.187,-pan,roof);
   contact(random(-3,3),-1.85,.51,random(.33,.65),true);
   return random(2.91,5.1)
  }
  if(kind==='ash'){
   const pan=random(-.55,.55);
   wash(174,111,.273,3.4,0,pan,farField,2.1,.21,.36);
   wash(741,1409,.091,1.97,.17,pan,roof,3.1,.21,.52);
   for(let i=0;i<6;i++)air(random(630,2212),.069,.26,random(.23,1.92),pan,roof,1.82,.005);
   return random(2.41,4.72)
  }
  return 2
 }

 function siteEffect(night){
  const pan=steer(7,-5);
  if(S.site===1){
   // A long, distant harbour signal. Perfect fifth under a salt-air hiss.
   tone(103.826,.046,3.63,0,'reed',pan,farField,.56);
   tone(155.467,.022,3.83,.13,'wood',pan,farField,.52);
   air(450,.081,3.24,.06,pan,farField,1.4,.66)
  }else if(S.site===2){
   if(night>.53){
    for(let i=0;i<2;i++)tone(331-i*14,.026,.96-i*.24,i*.67,'wood',-pan,farField,.16,227)
   }else{
    air(139,.421,3.84,0,-pan,farField,.62,.71);air(577,.191,2.71,.34,-pan,farField,.87,.48)
   }
  }else{
   air(363,.163,3.34,0,pan,farField,6,.87);
   tone(night>.55?290:393,.018,3.55,0,'sine',pan,farField,1,night>.55?308:339)
  }
 }
 // Each stop reuses the same continuously running weather beds. Changing
 // the balance reveals a different surface without restarting a noise loop.
 // Wind / whistle / roof / moving air / swell / low end
 const terrains=[
  null,
  [.66,.53,.77,.084,.212,.194],   // flooded concourse
  [1.16,1.36,.63,.045,.003,.235], // motorway
  [1.18,.68,.78,.063,.013,.211],  // runway
  [.83,.92,.29,.019,.003,.151],   // overlook
  [1,.73,.71,.119,.266,.241],     // breakwater
  [.71,.52,.91,.023,.009,.114],   // fir canopy
  [.65,.53,.59,.021,.017,.143],   // cinema
  [.56,.39,.38,.012,.004,.162],   // outpost
  [.92,.81,.68,.057,.003,.182],    // fairground
  [1.07,.86,.64,.082,.254,.207],    // offshore turbines
  [.77,.69,.54,.023,.004,.151],    // burned forest
  [.62,.47,.93,.032,.018,.148]    // glasshouse
 ];
 // The wind outside, a burst of crystals across the glass and a flexing
 // seal have separate paths. Retire the whole group between weather fronts,
 // including scheduled voices. The small dry granular sample is reused.
 const snowSound=(()=>{
  let bus=null,flakes;
  function grains(){
   const rate=ctx.sampleRate,texture=ctx.createBuffer(1,Math.floor(2.39*rate),rate);
   const data=texture.getChannelData(0);
   // Local seed. Form soft clusters rather than triggering one node per grain.
   let seed=41974;
   const draw=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   for(let i=0;i<820;i++){
    const pos=(draw()*(data.length-rate*.022))|0;
    const brightness=draw(),hz=1080+2180*brightness;
    const length=Math.ceil(rate*(.007+.012*draw()));
    const gain=(.058+.186*draw()**2)*(.81+.19*Math.sin(37*pos/rate));
    const phase=2*Math.PI*hz/rate;
    for(let j=0;j<length;j++){
     const u=j/length,taper=Math.min(1,u*14)*Math.exp(-5.7*u);
     data[pos+j]+=gain*taper*(.74*Math.sin(phase*j)+.26*(2*draw()-1))
    }
   }
   return texture
  }
  function open(t,kind){
   const live=new Set();
   function path(dest){
    const a=g(0);a.connect(dest);voiceGroups.set(a,live);return a
   }
   function bed(dest,hz,q){
    const src=ctx.createBufferSource(),band=eq('bandpass',hz,q),pan=panner(0),amp=g(0);
    src.buffer=white;src.loop=true;
    src.connect(band).connect(amp).connect(pan).connect(dest);
    ownSource(dest,src);src.start(0,random(0,8));
    return {gain:amp.gain,hz:band.frequency,pan:pan.pan}
   }
   const glass=path(roof),seal=path(skin),hearth=path(room);
   return {save:S,site:S.site,stop:S.detour,kind,live,glass,seal,hearth,
    load:bed(seal,113,1.12),drift:bed(glass,673,1.81),heat:bed(hearth,228,1.54),
    sweep:t+.32,creak:t+1.91,duct:t+2.74,last:0}
  }
  function close(){
   if(!bus)return;
   const end=ctx.currentTime+.107;
   for(const stem of [bus.glass,bus.seal,bus.hearth])fade(stem.gain,0,.014);
   for(const src of bus.live)src.stop(end);
   bus.live.clear();bus=null
  }
  function sweep(b,t,density,urgency){
   if(!flakes)flakes=grains();
   const src=ctx.createBufferSource(),amp=g(0),pan=panner(0),a=amp.gain;
   ownSource(b.glass,src);src.buffer=flakes;
   src.playbackRate.value=random(.84,1.12);
   const duration=random(.61,1.03)*(1.23-.42*urgency);
   const volume=(.24+.44*urgency)*density;
   const inset=random(0,.49);
   // Powder travels in -X. Reproject both ends from the listener's pose.
   pan.pan.setValueAtTime(.84*steer(2.45-inset,-1.88),t);
   pan.pan.linearRampToValueAtTime(.84*steer(-1.46+inset,-1.88),t+duration*.92);
   for(const [f,v] of [[0,0],[.13,.34],[.29,1],[.47,.58],[.63,.81],[.81,.26],[1,0]]){
    a.linearRampToValueAtTime(volume*v,t+f*duration)
   }
   src.connect(amp).connect(pan).connect(b.glass);
   src.start(t,random(0,.89));src.stop(t+duration+.012);
   b.sweep=t+duration+random(.12,1.21)+1.32*(1-urgency)
  }
  function strain(b,t,weight){
   // Slight frame movement followed by rubber sliding against the cold sill.
   const x=pick([-1.574,2.613]),pan=steer(x,-1.782);
   const v=1.11*weight*at(x,-1.782)*(hasPart('frame')?.69:1);
   const hz=random(166,223);
   wash(341,135,.187*v,.69,0,pan,b.seal,2.29,.32,.48);
   phrase('felt',[[0,hz*.77,0],[.28,hz,.79],[.37,hz*.965,.27],[.5,hz*.82,1],[.71,hz*.87,.42],[1,hz*.71,0]],.013*v,.49,.043,pan,b.seal);
   for(let i=0;i<3;i++){
    const u=.204+i*.076+random(0,.028);
    air(579-66*i,.126*v,.127,u,pan,b.seal,1.17,.014);
    tone(hz*1.71,.007*v,.19,u,'wood',pan,b.seal,.021,hz)
   }
   b.creak=t+random(6.8,11.3)
  }
  function update(t,kind,plane,weather){
   const q=squall.value,ice=kind==='ice';
   if(bus&&(bus.save!==S||bus.site!==S.site||bus.stop!==S.detour||bus.kind!==kind))close();
   if(plane||S.travel||(!ice&&(kind||S.wet||!S.snowTime))||q.x<.001){close();return 0}
   const b=bus||(bus=open(t,kind)),x=q.x,sheet=q.y,cold=q.z,settled=q.w;
   // Sample the same two advected fields as the exterior flake shader at
   // the glass. A gust builds on the right before it passes the left jamb.
   const u=windClock.value;
   const field=k=>T.MathUtils.smoothstep(
    .74*Math.sin(2.72*u+.63*k-1.71*2.12)+.69*Math.sin(2.3*u+.49*k-.73*2.12),-.9,.62);
   const left=field(-1.2),right=field(2.24),powder=(left+right)*.5;
   const force=(.53*windSpeed+.31*sheet+.16*powder)*x;
   const near=at(.2,-1.817),body=ice?.68:1;
   const closeness=clamp(1-Math.abs(earPoint().z+1.79)*.59,0,1);
   fade(b.seal.gain,weather*body*(hasPart('insulate')?.84:1),.095);
   fade(b.glass.gain,weather*body*(.56+.57*closeness)*near,.083);
   fade(b.load.hz,81+92*windSpeed-31*sheet,.29);
   fade(b.load.pan,.61*steer(-.38,-3.6),.112);
   fade(b.load.gain,(.112*x+.553*force)*(.83+.17*near),.186);
   fade(b.drift.hz,633+497*windSpeed+326*powder-181*cold,.174);
   fade(b.drift.pan,.74*steer(.43+(right-left)*1.82,-1.991),.095);
   fade(b.drift.gain,(.026*x+.151*force)*(.73+.43*powder),.113);
   if(t>=b.sweep&&x>.275&&right>.45)sweep(b,t,x,force);
   if(t>=b.creak&&force>.31&&force<b.last)strain(b,t,.42*force+.54*cold);
   b.last=force;
   // The low heater wash stays behind as wind drops. The extra underfloor
   // registers exist only after the player installs them.
   const fitted=hasPart('heater'),outlet=earPoint().x<.48?-1.021:1.976;
   const z=outlet<0?-.937:-.87;
   fade(b.hearth.gain,Math.max(.55*x,.77*cold,.84*settled),.49);
   fade(b.heat.pan,fitted?.58*steer(outlet,z):0,.18);
   fade(b.heat.gain,(fitted?.125*at(outlet,z):.062)*(1-.41*sheet),.69);
   if(fitted&&t>=b.duct&&cold>.22){
    const pan=steer(outlet,z),v=at(outlet,z);
    air(627,.072*v,.152,.012,pan,b.hearth,1.9,.011);
    tone(263,.011*v,.223,.027,'felt',pan,b.hearth,.009,191);
    air(372,.087*v,.126,.132,pan,b.hearth,1.17,.012);
    b.duct=t+random(12.7,23.6)
   }
   return Math.max(.96*x,settled*.63)
  }
  return {update,close,get active(){return !!bus}}
 })();
 // The large pane runs from x=-1.59 to 2.63. Project the weather front
 // onto that span in world space, even when the listener turns in the chair.
 // A pressure wave reaches the frame through the skin path. Drops travel
 // through the much more directional, shutter-filtered glass path.
 // The same short wind recording drives both fits. Keep the low panel modes
 // separate from the brittle little impacts and feed the normal exterior buses.
 let sampleWind,sampleVoice;
 function glassSample(trial){
  if(sampleVoice){
   const {source,level}=sampleVoice;fade(level.gain,0,.009);
   source.stop(ctx.currentTime+.055);sampleVoice=null
  }
  if(!trial||!playing())return;
  if(!sampleWind){
   const rate=ctx.sampleRate;
   sampleWind=ctx.createBuffer(1,Math.ceil(rate*2.65),rate);
   const pcm=sampleWind.getChannelData(0);
   let seed=4117,slow=0,fast=0;
   const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1;
   for(let i=0;i<pcm.length;i++){
    const t=i/rate,n=noise();
    slow+=(n-slow)*.018;fast+=(n-fast)*.14;
    const gust=Math.sin(pi*t/2.65)**2*(.78+.18*Math.sin(11*t)+.12*Math.sin(17*t));
    pcm[i]=gust*(1.26*slow+.26*(fast-slow))
   }
   for(const [at,power] of trial.hits){
    const start=Math.floor(at*rate);
    for(let j=0;j<.51*rate;j++){
     const t=j/rate,w=2*pi*t;
     const rattle=(.42*Math.sin(w*1832)+.29*noise())*Math.exp(-73*t);
     const knock=(.23*Math.sin(w*164)+.12*Math.sin(w*418))*Math.exp(-12*t);
     pcm[start+j]+=power*Math.min(t*1800,1)*(knock+rattle)
    }
   }
  }
  const source=ctx.createBufferSource(),level=g(1);
  const fitted=trial.fitted;
  source.buffer=sampleWind;source.connect(level);
  level.connect(eq('highpass',510)).connect(eq('lowpass',fitted?880:4900)).connect(g(fitted?.26:.72)).connect(roof);
  level.connect(eq('lowpass',465)).connect(g(fitted?.44:.63)).connect(skin);
  sampleVoice={source,level};
  source.onended=()=>{if(sampleVoice?.source===source)sampleVoice=null};
  source.start()
 }
 const paneSound=(()=>{
  let bus=null,drops=null;
  function spatter(){
   // A single sparse recording at the output rate. Each drop has a short
   // noisy attack and a lower, damped knock. No per-drop audio nodes.
   const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.ceil(rate*5.37),rate);
   const pcm=b.getChannelData(0);
   let seed=7103;
   const draw=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   for(let i=0;i<680;i++){
    const start=Math.floor(draw()*(pcm.length-.046*rate));
    const size=draw()**2,duration=.014+.029*size;
    const gain=(.046+.27*size)*(.44+.56*draw());
    const hz=2*pi*(1380-786*size+255*draw())/rate;
    for(let j=0;j<duration*rate;j++){
     const u=j/(rate*duration),a=gain*Math.min(1,j/(rate*.00048))*Math.exp(-6.2*u);
     pcm[start+j]+=a*(.64*Math.sin(hz*j)+.24*Math.sin(hz*2.51*j)+.48*(draw()*2-1)*Math.exp(-7*u))
    }
   }
   return b
  }
  function loop(sample,dest){
   const src=ctx.createBufferSource(),pan=panner(0),amp=g(0);
   src.buffer=sample;src.loop=true;
   amp.connect(pan).connect(dest);
   return {src,pan:pan.pan,amp,gain:amp.gain}
  }
  function start(){
   const body=loop(white,skin);
   // Two fixed panel modes share the same incident air. Their tails trail
   // the brighter spray by a fraction of a second as the pressure releases.
   body.src.connect(eq('bandpass',96,1.58)).connect(body.amp);
   body.src.connect(eq('bandpass',218,2.61)).connect(g(.38)).connect(body.amp);
   body.src.start(0,random(0,8));
   return {body,rain:null}
  }
  function retire(layer){
   fade(layer.gain,0,.017);layer.src.stop(ctx.currentTime+.12)
  }
  function close(){
   if(bus){retire(bus.body);if(bus.rain)retire(bus.rain);bus=null}
  }
  function update(away,water,weather,snow,near,facing){
   const {force,gust,sweep}=shelterWeather;
   if(away||force<.025){close();return}
   const b=bus||(bus=start()),x=.52+2.09*sweep;
   // The front resets at zero gust. Leave only diffuse residual sound
   // there so the pan does not snap across the cabin between gusts.
   const load=force*weather,pan=steer(x,-1.81)*T.MathUtils.smoothstep(gust,0,.32);
   const vibration=load*(.085+.465*gust)*(.81+.19*near)*(1-.55*snow);
   fade(b.body.pan,.62*pan,.149);
   fade(b.body.gain,vibration*(hasPart('insulate')?.68:1),.172);
   if(water>.095&&!b.rain){
    const a=b.rain=loop(drops||(drops=spatter()),roof);
    a.src.connect(a.amp);a.src.start(0,random(0,4.9))
   }
   if(b.rain){
    if(water<.033){retire(b.rain);b.rain=null;return}
    const detail=(.39+.61*near)*(.57+.43*facing)*at(x,-1.8);
    fade(b.rain.pan,pan,.062);
    fade(b.rain.gain,load*water*detail*(.138+.686*gust),.067);
    fade(b.rain.src.playbackRate,.89+.23*gust,.136)
   }
  }
  return {update,close}
 })();
 function mix(t,night,kind,plane){
  const travel=!!S.travel,storm=kind==='storm',ice=kind==='ice',flood=kind==='flood',ash=kind==='ash';
  const infection=kind==='infection',virus=kind==='virus',dust=kind==='radiation';
  const terrain=!kind&&!travel&&!plane?terrains[S.detour]:null;
  const water=storm||flood?1:infection?.89:ice||ash||dust||virus?0:wet*(.09+.91*downpour.value);
  const ear=earPoint(),seat=typeof player==='string'?player:'walk';
  const near=1-T.MathUtils.smoothstep(Math.hypot(ear.x-clamp(ear.x,-1.59,2.63),ear.z+1.8),.22,3.21);
  const facing=.5+.5*(listeningView?Math.cos(yaw)*Math.cos(pitch):Math.cos(cam.rotation.y)*Math.cos(cam.rotation.x));
  const windowSide=travel?1:.69+.31*near;
  const recovery=t<calmUntil?.73+.27*(1-(calmUntil-t)/5):1;
  const calm=(1-.14*night)*recovery*(seat==='bed'?.89:1);
  // Let a foreground sound emerge gently from the air and roof beds.
  // No gain changes reach interior actions, cabin noise or the music bus.
  const foreground=Math.max(coveFocus,Math.min(1,Math.max(0,(storyUntil-t)*1.27)),.49*Math.min(1,Math.max(0,(gestureUntil-t)*1.7)));
  const solo=channels.get('recital');
  // Let the wind return with the last bow. Emergency alerts and knocks
  // keep their independent levels, even during a crescendo.
  const focus=solo?Math.min(1,levels[2]*3.5)*T.MathUtils.smoothstep(solo.end-t,0,2.27):0;
  const space=(1-.42*focus)*(flood?1-.502*waterFocus(t):1)*(1-.238*Math.min(1,Math.max(0,(passage-t)*.68)))*(1-.36*foreground)*(1-.39*coveFocus);
  const weather=(kind==='horde'?.69:virus?.59:1)*calm*(kind?1:1-wet*(.55-.69*downpour.value))*space;
  const gust=typeof gustForce==='function'?gustForce():.47+.25*Math.sin(t*.571)+.11*Math.sin(t*.217);
  windSpeed=Math.max(0,Math.min(1,Number.isFinite(gust)?gust:0));
  const snow=snowSound.update(t,kind,plane,weather);
  paneSound.update(plane||travel,water,weather,snow,near,facing);
  const push=plane||travel?0:shelterWeather.gust*shelterWeather.force;
  const strength=(.57+.95*windSpeed+.082*Math.cos(t*.387))*weather*(1-.31*snow);
  const pressure=storm?.532:ice?.409:ash?.347:dust?.321:virus?.157:.234-.091*water;
  const flute=storm?.46:ice?.38:ash?.235:dust?.126:virus?.036:.21*(1-water)+.043;
  const rainBed=storm?.127:flood?.084:ice?.041:ash?.023:dust?.014:virus?.003:.009+water*.099;
  const airBed=terrain?terrain[3]:flood?.206:storm?.122:ice?.121:ash?.057:virus?.009:dust?.073:infection?.063:.017+.031*water+(S.site===2?.091:S.site===1?.047:0);
  const waterBed=terrain?terrain[4]:flood?.321:dust||virus?.006:S.site===1?.098:S.site===2?.065:.009;
  const bass=terrain?terrain[5]:storm?.484:flood?.391:ash?.46:dust?.435:virus?.212:.164+(S.site===2?.177:0);
  fade(wind,pressure*strength*(terrain?.[0]??1),.162);
  fade(whistle,flute*strength*(1-.34*snow)*(terrain?.[1]??1),.157);
  fade(spray,rainBed*weather*(.8+.37*windSpeed)*(terrain?.[2]??1)*(plane||travel?1:.79+.26*push),.16);
  fade(rush,airBed*(.81+.17*Math.sin(t*.917))*space);
  // The repaired spillway becomes audible through the cab as the engine idles.
  const spill=travel&&journey.active?journey.hydro:0;
  fade(shore,waterBed*(.73+.25*Math.cos(t*1.23)+.12*Math.cos(t*2.46))*space+spill*(.094+.014*Math.cos(t*8.4)));
  fade(rumble,bass*strength+.048*spill,.21);
  const seal=plane?0:stormShutters.coverage;
  const damp=(open,shut)=>lerp(open,shut,seal);
  const lined=!plane&&hasPart('insulate'),frame=!plane&&hasPart('frame');
  // The press seal damps grit and glass knocks more than distant wind.
  // Releasing the inner cam transmits some of that texture; no change to
  // indoor heaters, music, dialogue or the drone's own microphone.
  const release=frame?windowLatch.mix:0;
  const pan=plane?0:steer(1.72,-4.19);
  fade(rushPan.pan,lerp(pan*.42+.22*Math.sin(t*.49),.69*steer(.52+2.09*shelterWeather.sweep,-2.87),push),.16);
  const cloth=plane||travel?0:windowDrape.mix.value*(.41+.41*near+.18*facing);
  fade(filter.frequency,plane?4280:damp((night>.46?2270:2900)*(frame?lerp(.49,.9,release):1)*(1-.62*cloth),492));
  // Turning towards the galley takes the edge off direct impacts, while
  // the room, distant sky, low frame resonance and radio remain independent.
  const presence=travel?1:.47+.23*near+.39*facing;
  const lining=seat==='bed'&&!plane&&!travel&&typeof rearVeranda!=='undefined'?rearVeranda.lining:0;
  fade(closeFilter.frequency,(plane?7130:damp((seat==='bed'?2460:3960)*(frame?lerp(.40,.87,release):1)*presence*(1-.58*cloth),787))*(1-.32*lining),.116);
  fade(skinTone.frequency,damp((frame?lerp(925,1390,release):1590)*(1-.28*cloth),770));
  fade(screen.gain,plane?1.08:damp(frame?lerp(.68,1,release):1,.42)*windowSide*(travel?.53:1)*(lined?.83:1)*(1-.38*cloth),.16);
  fade(shell.gain,plane?1.18:damp(frame?lerp(.57,.94,release):1,.4)*(.57+.61*at(0,-1.62))*(lined?.78:1)*(travel?1:.77+.23*facing)*(1-.29*cloth)*(1-.16*lining),.16);
  fade(skin.gain,damp(frame?lerp(.77,.95,release):1,.62),.12);
  const warming=S.demister&&S.defog?.029*at(.46,-1.72):0;
  fade(heater,(.139+.033*night+warming+.024*Math.cos(t*.761))*(hasPart('heater')?1.14:1)*damp(1-.13*push,1.12),.41);
  fade(vent,(hasPart('air')?.057:.027)*(.72+.21*Math.sin(t*.78)));
  const fridgeVolume=S.bag.energy>0?at(-1.11,1.29):0;
  fade(fridgeFan,(fridge?.188:.064)*fridgeVolume);
  fade(fanBody.gain,(fridge?.013:.006)*fridgeVolume*(.73+.18*Math.cos(t*.53)));
  fade(fridgeSpatial.pan,steer(-1.15,1.33),.116);
  const driving=travel&&journey.active,pace=driving?clamp(journey.speed/12,0.,1.35):1;
  fade(road,travel?.252*(driving?.27+.67*pace+.38*journey.tunnel:1):0);
  fade(diesel.gain,travel?.044+.039*pace:0);
  fade(motor.frequency,travel?37+16*pace+5*Math.sin(t*2.6)*pace:34);
  fade(room.gain,plane?.61:1,.19);
  const reach=at(-2.66,-1.56),direction=.56*steer(-2.66,-1.56)*(1-fit.near);
  const clarity=lerp(1310+3430*reach,12600,fit.near),musicLevel=lerp(reach,.96,fit.near);
  fade(radioPan.pan,direction,.117);fade(radioFilter.frequency,clarity,.089);
  fade(station.gain,S.music&&!channels.has('recital')?(plane?.26:1.11)*musicLevel*(kind?.81:1)*(1-.31*foreground):0);
  if(audition?.pan){
   fade(audition.pan.pan,direction,.064);fade(audition.tone.frequency,clarity,.053);
   fade(audition.distance.gain,solo?0:musicLevel,.06)
  }
  if(plane&&!droneMotor)startRotors();
  if(droneMotor){
   const load=plane?.thrust||0;
   const hauling=!!plane?.cable;
   fade(droneMotor.gain,plane?.025+.009*load+(hauling?.009:0):0,plane?.113:.19);
   fade(dronePan.pan,plane?.roll||0,.068);
   fade(sweep.frequency,768+load*613);fade(rotorWash.gain,plane?.141+load*.113:0,.165);
   fade(droneHiss.frequency,559+load*314);
   for(let i=0;i<4;i++)fade(drones[i].frequency,plane?55.1+i*.63+load*21.53+(hauling?9:0)+Math.sin(t*3.33+i*1.61):27,.081)
  }
  if(!snowSound.active&&!plane&&!travel&&windSpeed>.81&&t-lastGust>4.3){
   lastGust=t;
   wash(231,533,storm?.37:.252,1.82,0,pan,farField,2.21,.13,.39);
   wash(963,486,storm?.16:.097,1.47,.14,-pan,roof,4.29,.18,.42)
  }
 }
 function furnishings(t){
  // Discrete domestic sounds are tied to things actually installed.
  const s=typeof player==='string'?player:'walk';
  if(s==='desk'&&S.dish&&Math.random()>.58){
   cue('clatter');return
  }
  const x=pick([-2.12,-1.06,.66,3.42]),p=steer(x,1.23),v=at(x,1.23);
  if(hasPart('garden')&&Math.random()<.33){
   const pan=steer(.95,1.6);
   tone(457,.018,.17,0,'sine',pan,room,.011,871);air(1240,.061,.119,.069,pan)
  }else if(s==='bed'||s==='sofa'){
   wash(316,793,.047,.995,0,p,room,1.31,.24,.42);
   air(156,.081,.69,.043,-p)
  }else if(Math.random()<.43){
   // Cooling panels in the heater tick out of sync.
   for(let n=0;n<2;n++){
    const d=n*random(.11,.29);
    air(871,.102*v,.089,d,p);tone(431,.012*v,.21,d+.006,'wood',p)
   }
  }else{
   air(273,.133*v,.39,0,p);tone(123,.026*v,.52,.032,'wood',p,room,.048,94);
   air(688,.093*v,.123,.15,p)
  }
 }
 // The cabin and valley stems follow their own faders. Grouping short
 // voices under a pair of disposable gains lets us fade an unfinished
 // action on a screen change, even if the audio clock has been suspended.
 const channels=new Map(),memos=new WeakMap();
 const siteNotes=[[259.6,388.6,518.3],[220,329.63,293.66],[196,293.66,392]];
 let waiting=null,returning=null,storyUntil=-1,gestureUntil=-1,lastCloth=-1,clothDir=1;
 const actionLevels={
  map:[2.37,1.9],box:[1.87,1],ticket:[1.54,1],strip:[1.85,1],
  cloth:[1.05,1],panel:[2.13,1],lights:[2.39,2.17],visit:[1,2.13],mail:[2.39,1],midway:[1,1.54],recital:[1.67,0],ferry:[1.2,1.37]
 };
 // Four short phrases for felt piano and a single bowed string. Schedule
 // only the next quarter second. Cutting the record, departure and mute
 // release pending sources, including any later notes in the phrase.
 const keys=[
  [.23,50,.48],[.34,57,.41],[.593,65,.77],[1.318,64,.69],[2.07,62,.77],
  [2.885,45,.41],[2.961,60,.49],[3.302,57,.63],[4.211,64,.51],[4.663,65,.61],
  [5.332,46,.52],[5.467,53,.39],[5.891,62,.4],[6.949,60,.37],[7.296,57,.29],
  [7.87,48,.46],[8.012,55,.34],[8.851,64,.48],[9.414,62,.42],[9.919,60,.27],
  [10.716,53,.41],[10.894,60,.39],[11.479,69,.69],[12.213,67,.54],[12.7,64,.54],
  [13.36,50,.52],[13.427,57,.48],[13.593,65,.49],[14.572,62,.513]
 ];
 const bowed=[[4.945,50,1.614,.94],[6.396,53,1.225,.77],[7.469,52,1.757,.92],
  [9.065,48,1.668,.811],[10.644,45,1.971,.78],[12.349,48,1.142,.73],[13.32,50,2.881,.751]];
 function recital(fx,t){
  const dt=t-fx.start,bus=fx.inside;
  while(fx.key<keys.length&&keys[fx.key][0]<dt+.262){
   const [time,k,v]=keys[fx.key++],delay=Math.max(0,time-dt);
   const hz=440*2**((k-69)/12),p=.191+.007*(k-60);
   tone(hz,.086*v,3.18,delay,'felt',p,bus,.013,hz*.9996);
   tone(hz*1.0024,.032*v,2.212,delay+.008,'sine',p-.146,bus,.023,hz);
   tone(hz*2.005,.027*v,1.48,delay+.013,'sine',p,bus,.006,hz*2.001);
   air(1166,.035*v,.066,delay,p,bus,1.21,.004);
   tone(hz,.014*v,2.19,delay+.086,'felt',-.27,bus,.063)
  }
  while(fx.bow<bowed.length&&bowed[fx.bow][0]<dt+.262){
   const [time,k,d,v]=bowed[fx.bow++],delay=Math.max(0,time-dt);
   const hz=440*2**((k-69)/12),pan=-.226;
   const notes=[[0,hz*.986,0],[.04,hz*.994,.426]];
   for(let i=0;i<Math.ceil(9*d);i++){
    const x=.107+.781*i/Math.ceil(9*d);
    notes.push([x,hz*(1+.0031*(i%2?1:-1)),.421+.571*Math.sin(x*3.14159)])
   }
   notes.push([1,hz*.998,0]);
   phrase('bow',notes,.053*v,d,delay,pan,bus);
   phrase('sine',notes,.027*v,d,delay+.016,pan+.074,bus);
   wash(1637,544,.027*v,d,delay,pan,bus,1.36,.16,.53);
   tone(hz*.999,.014*v,d*.95,delay+.083,'sine',.31,bus,d*.43)
  }
 }
 function endScene(id){
  const fx=channels.get(id);if(!fx)return;
  if(id==='ferry'){
   for(const bus of [fx.inside,fx.outside])for(const s of voiceGroups.get(bus)||[])s.stop(ctx.currentTime+.075)
  }
  if(id==='recital'){
   for(const source of voiceGroups.get(fx.inside)||[])source.stop(ctx.currentTime+.075);
   nextMix=0
  }
  fade(fx.inside.gain,0,.018);fade(fx.outside.gain,0,.024);channels.delete(id)
 }
 function endStories(){
  for(const id of channels.keys())endScene(id);
  waiting=returning=null;storyUntil=gestureUntil=lastCloth=-1
 }
 function share(id,lifetime,holdoff=.18){
  const t=ctx.currentTime,prev=channels.get(id);
  if(prev&&prev.save===S&&t-prev.start<holdoff)return;
  endScene(id);
  const [near,far]=actionLevels[id];
  const fx={save:S,site:S.site,stop:S.detour||0,start:t,end:t+lifetime,inside:g(near),outside:g(far)};
  fx.inside.connect(id==='recital'?songs:room);fx.outside.connect(farField);channels.set(id,fx);
  if(id!=='cloth'){
   gestureUntil=Math.max(gestureUntil,t+Math.min(2.48,lifetime));nextMix=0;
   nextRoom=Math.max(nextRoom,t+lifetime+.74);
   nextWhistle=Math.max(nextWhistle,t+lifetime);
   nextSite=Math.max(nextSite,t+lifetime+.92)
  }
  return fx
 }
 function scenePan(i){
  const p=typeof fieldTargets!=='undefined'?fieldTargets[i]:null;
  return p?steer(p.x,p.z):steer([-9.76,2.17,4.4][i],[-19,-11,-20][i])
 }
 function labelTap(i){
  const fx=share('map',1.56,.51);if(!fx)return;
  const p=steer(0,-1.21),hz=siteNotes[i];
  air(742,.141,.117,0,p,fx.inside,1.17,.006);
  tone(216,.027,.137,.011,'wood',p,fx.inside,.008,144);
  const out=scenePan(i);
  for(let j=0;j<3;j++){
   const d=.093+j*(i===0?.185:.139);
   tone(hz[j],.028-j*.003,.58,d,'felt',p*.69,fx.inside,.018);
   tone(hz[j]*.998,.012,1.01,d+.137,'sine',out,fx.outside,.057)
  }
 }
 function artifact(i,bus,delay,display){
  const p=steer(-1.365,-1.11);
  if(i===0){
   // The ticket first slips free of its sleeve, then brushes the frame.
   wash(1317,2368,.084,.451,delay,p,bus,1.15,.29,.59);
   wash(1941,713,.072,.37,delay+.18,p,bus,.83,.33,.48);
   air(933,.096,.131,delay+.305,p,bus,1.87,.016)
  }else{
   const hz=i===1?765:1056;
   for(let j=0;j<2;j++){
    const d=delay+j*.107,q=j?.49:1;
    tone(hz,.021*q,.713,d,'sine',p,bus,.004);
    tone(hz*1.398,.009*q,.673,d+.006,'sine',p,bus,.007);
    air(1290,.102*q,.129,d,p,bus,2.34,.006)
   }
  }
  if(display){
   air(384,.179,.24,delay+.417,p,bus,.97,.011);
   tone(176,.034,.307,delay+.412,'wood',p,bus,.011,117)
  }
 }
 function unload(i){
  // The winch and rotor are already played by the flight controller.
  // Start with the cargo latch *after* the final landing thump.
  const fx=share('box',2.88,1.36);if(!fx)return;
  const p=steer(-1.83,1.33),bus=fx.inside;
  air(688,.19,.166,.58,p,bus);tone(227,.034,.197,.62,'wood',p,bus,.009,172);
  wash(253,534,.161,.64,.716,p,bus,1.13,.19,.42);
  air(147,.29,.36,.91,p,bus,.89,.023);
  tone(i===1?117:91,.038,.391,.93,'wood',p,bus,.017,76);
  artifact(i,bus,1.176,false);
  const h=siteNotes[i];
  tone(h[0],.023,1.024,1.46,'felt',p*.6,bus,.069);
  tone(h[2],.018,1.186,1.641,'felt',p*.36,bus,.057)
 }
 function paneHeat(install){
  if(channels.get('strip')?.heating===!!S.defog)return;
  const on=!!S.defog,fx=share('strip',on?3.93:1.19,0);if(!fx)return;
  fx.heating=on;
  const p=steer(-1.469,-1.719),k=.5+.57*at(-.25,-1.72),bus=fx.inside;
  if(install){
   wash(395,1123,.113,.529,0,p,bus,1.23,.25,.51);
   for(let j=0;j<3;j++){
    const x=steer(1.87-j*1.49,-1.735),d=.027+.161*j;
    air(761,.173,.151,d,x,bus);
    tone(236,.029,.159,d+.012,'wood',x,bus,.008,139)
   }
  }
  const d=install?.514:.003;
  air(855,.159*k,.114,d,p,bus,1.13,.006);
  tone(on?351:233,.026*k,.141,d+.013,'wood',p,bus,.005,on?203:157);
  air(249,.216*k,.167,d+.043,p,bus,.93,.012);
  if(on){
   // A very soft electric start, a shiver along the trim and retreating
   // condensation. The heater bed takes over without a sustained pure tone.
   phrase('wood',[[0,75,0],[.069,99,.46],[.21,101,1],[.441,99,.54],[.761,98,.24],[1,98,0]],.017*k,2.85,d+.051,p,bus,steer(1.24,-1.72));
   wash(763,1526,.058*k,2.37,d+.093,p*.73,bus,2.09,.26,.62);
   wash(1411,587,.049*k,2.51,d+.394,steer(1.53,-1.72),bus,2.67,.41,.56)
  }
  for(let j=0;j<(on?4:2);j++){
   const x=steer((on?-1.21:1.21)+(on?1:-1)*.824*j,-1.731);
   const a=d+(on?.39+.627*j:.194+.342*j)+random(0,.082);
   air(839,.087*k,.142,a,x,bus,1.9,.005);
   tone(on?571:426,.012*k,.221,a+.004,'sine',x,bus,.008,on?468:312)
  }
 }
 function wipe(x){
  const t=ctx.currentTime;
  if(t-lastCloth<.246)return;
  lastCloth=t;
  const p=Number.isFinite(x)?x:0,pan=steer(p,-1.73),v=.57+.47*at(p,-1.73);
  const f=share('cloth',.61,0),up=(clothDir*=-1)>0;
  wash(up?397:903,up?1290:423,.135*v,.399,0,pan,f.inside,1.11,.261,.72);
  wash(1190,1764,.045*v,.368,.013,pan,f.inside,2.77,.19,.59);
  wash(271,188,.085*v,.289,.015,pan,f.inside,5.3,.34,.58)
 }
 // The electrical sounds are emitted at the actual lamp positions. These
 // timings match the seven floors, six pairs of buoys and seven groups
 // along the curved maintenance rail.
 function lightStep(fx,n){
  const i=fx.site,b=fx.outside;
  const span=n-3;
  const x=i===0?-17.5+(n%3-1)*2.4:i===1?(n%2?1:-1)*(1+n)*1.81+.68:4.76+6.52*span;
  const z=i===0?-25.45:i===1?-3.94-n*2.03:-25.37+.59*span*span;
  const p=steer(x,z),gain=i===0?.78+.044*n:1-.057*n;
  air(i===0?386:522,.137*gain,.277,0,p,b,1.44,.023);
  tone(i===1?243:138+n*3,.021*gain,.31,.007,'wood',p,b,.022,i===1?189:97);
  if(n%2===0){
   const note=siteNotes[i][Math.min(2,n/2)];
   tone(note,.016*gain,1.091,.034,'felt',p,b,.093);
   tone(note*.502,.012*gain,1.19,.096,'sine',p,b,.13)
  }
  if(i===1)tone(469-n*9,.011,.702,.079,'sine',steer(1.36-x,z),b,.036)
 }
 function homeSignal(i,bus,revisit=false){
  const p=scenePan(i),v=revisit?.74:1;
  if(i===0){
   // A far window answers with a soft three-pulse cadence from the annex.
   const q=steer(-17.51,-25.45);
   for(let n=0;n<3;n++)tone(siteNotes[0][n]*.75,.021*v,.891,n*.251,'felt',q,bus,.063);
   wash(214,351,.106*v,2.1,0,q,bus,2.81,.38,.64)
  }else if(i===1){
   tone(110,.041*v,2.91,.074,'reed',p,bus,.41,108.9);
   tone(164.81,.026*v,2.83,.102,'wood',p,bus,.46,163.2);
   wash(312,136,.16*v,2.63,0,p,bus,1.4,.43,.61)
  }else{
   phrase('motor',[[0,39,0],[.26,53,.64],[.51,63,1],[.811,64,.51],[1,63,0]],.032*v,2.72,.082,-p,bus,p);
   wash(119,469,.236*v,2.81,.092,p,bus,1.97,.28,.61)
  }
 }
 function response(fx){
  if(fx.answered)return;
  fx.answered=true;
  const i=fx.site,p=steer(-2.556,-1.432),v=.53+.55*at(-2.556,-1.432),bus=fx.inside;
  // A close, narrow-band carrier at the actual radio. The three stations
  // answer in their own register. A second muted layer suggests the place
  // at the far end of the link without synthesising spoken dialogue.
  air(721,.152*v,.153,0,p,bus,1.63,.007);
  wash(1671,957,.092*v,2.43,.019,p,bus,2.36,.09,.67);
  const tune=siteNotes[i];
  for(let j=0;j<3;j++){
   const hz=tune[[1,2,0][j]],d=.156+j*.238;
   tone(hz,.029*v,1.058,d,'felt',p,bus,.035);
   tone(hz*.504,.012*v,1.32,d+.039,'sine',p,bus,.114)
  }
  if(i===0){
   wash(371,1150,.133*v,1.61,.56,p,bus,2.67,.37,.74);
   tone(417,.013*v,1.189,.74,'sine',p,bus,.368,531);
   tone(811,.009*v,.376,1.631,'wood',p,bus,.011,741)
  }else if(i===1){
   tone(329.63,.012*v,1.372,.681,'reed',p,bus,.219,324);
   wash(613,257,.118*v,1.412,.64,p,bus,1.88,.54,.71)
  }else{
   wash(228,389,.146*v,1.462,.557,p,bus,2.64,.27,.61);
   for(let j=0;j<2;j++)air(364,.143*v,.258,.868+j*.35,p,bus,1.03,.014)
  }
  air(911,.103*v,.133,2.006,p,bus,1.27,.012)
 }
 function startGrid(){
  const fx=share('lights',12,1);if(!fx)return;
  fx.elapsed=0;fx.step=0;fx.answered=false;fx.signal=false;
  const p=scenePan(fx.site);
  wash(145,301,.227,2.43,.041,p,fx.outside,1.27,.239,.58);
  phrase('wood',[[0,55,0],[.109,66,1],[.27,99,.83],[.53,101,.53],[1,100,0]],.026,3.53,.035,p,fx.outside);
  storyUntil=ctx.currentTime+5.84
 }
 function liveGrid(fx,dt){
  // Visual lamps step in scene time, not wall time. Progress with the same
  // clamped frame delta so a slow GPU cannot cause a burst of relay sounds.
  const site=fx.site,interval=[.376,.49,.58][site],count=site===1?6:7;
  const age=fx.elapsed+=dt;
  const offset=site===0?.25:0;
  if(fx.step<count&&age>=offset+[.261,.211,.185][site]+fx.step*interval)lightStep(fx,fx.step++);
  const last=offset+(count-1)*interval;
  if(!fx.signal&&age>=last+.293){
   homeSignal(site,fx.outside);fx.signal=true
  }
  if(!fx.answered&&age>=last+.789){
   response(fx);storyUntil=ctx.currentTime+2.09;fx.end=ctx.currentTime+3.11
  }
 }
 function storyTick(t,dt,plane){
  const travelling=!!S.travel;
  const blocked=!!plane||(typeof tour!=='undefined'&&tour.active);
  const panel=typeof terminal!=='undefined'&&!!terminal;
  if(travelling||blocked){
   if(channels.size||waiting)endStories();
   returning=travelling&&!blocked?S:null;
   return
  }
  if(returning){
   const same=returning===S;
   returning=null;
   if(same&&!S.detour&&!S.event&&S.places?.[S.site]?.restored){
    const fx=share('visit',4.1);
    if(fx)fx.ready=t+.683
   }
  }
  if(waiting){
   if(waiting.save!==S||waiting.site!==S.site||waiting.stop!==(S.detour||0)||!S.places?.[S.site]?.restored||S.event){
    waiting=null
   }else if(!panel){
    waiting=null;startGrid()
   }
  }
  for(const [name,fx] of channels){
   if(t>fx.end||fx.save!==S||fx.site!==S.site||fx.stop!==(S.detour||0)){
    endScene(name);continue
   }
   if(name==='recital'){
    if(!snowDistrict.performing()||citySky)endScene(name);else recital(fx,t)
   }else if(name==='visit'){
    if(panel||S.event){endScene(name);continue}
    if(!fx.signal&&t>=fx.ready){
     fx.signal=true;homeSignal(fx.site,fx.outside,true)
    }
   }else if(name==='lights'){
    if(S.event||!S.places?.[S.site]?.restored){endScene(name);storyUntil=-1;continue}
    if(!fx.answered&&panel){
     fx.end=t+10;storyUntil=-1;continue
    }
    if(!fx.answered&&t>=storyUntil)storyUntil=t+2.34;
    liveGrid(fx,dt)
   }
  }
 }
 // Call only after the transaction succeeds. True means this action owns
 // the entire cue, including while muted. Other actions keep their old cue.
 // Short, position-dependent mechanical transients. The distant stay and
 // timber run through the window filter, the low thump through the shell.
 // Pull back only the weather bed during a close listen or a line
 // movement. The radio, cabin actions and user volume stay untouched.
 let floodUntil=-1,winchBus=null;
 function floodFocus(span){
  floodUntil=Math.max(floodUntil,ctx.currentTime+span);nextMix=0
 }
 function waterFocus(t){return clamp((floodUntil-t)*1.24,0,1)}
 function endWinch(){
  floodUntil=-1;
  if(!winchBus)return;
  for(const out of [winchBus.frame,winchBus.air])fade(out.gain,0,.016);
  for(const src of winchBus.live)try{src.stop(ctx.currentTime+.093)}catch{}
  winchBus.live.clear();winchBus=null
 }
 function floatSound(step,x,z,bearing){
  if(!playing()||S.event?.kind!=='flood'||S.travel||aircraft()||tour.active)return;
  if(!winchBus){
   const live=new Set(),path=target=>{
    const bus=g(1);bus.connect(target);voiceGroups.set(bus,live);return bus
   };
   winchBus={frame:path(skin),air:path(farField),live}
  }
  const end=steer(x,z),guide=steer(bearing.x,bearing.z),body=winchBus.frame,water=winchBus.air;
  floodFocus(step===1?1.577:3.884);
  // The clutch, ratchet teeth and hard stop conduct through the cab wall.
  const tooth=(d,k)=>{
   air(1418,.244*k,.082,d,guide,body,1.81,.003);
   tone(426,.071*k,.121,d,'hinge',guide,body,.004,339);
   tone(961,.032*k,.155,d+.011,'sine',guide,body,.005,874);
   tone(147,.044*k,.23,d+.016,'wood',guide,body,.016,89)
  };
  if(step===1){
   tooth(.008,1.16);
   wash(492,1574,.289,.685,.025,guide,body,2.1,.21,.51);
   for(let i=0;i<6;i++)air(333+68*i,.266,.251,.044+.115*i,lerp(guide,end,i/5),water,1.68,.009);
   air(238,.545,.446,.693,end,water,1.26,.013);
   tone(721,.089,.534,.756,'sine',end,water,.016,651);
   tooth(.837,.87)
  }else{
   wash(116,287,.226,2.939,0,guide,body,4.08,.24,.72);
   for(let i=0;i<16;i++){
    const a=i/15,t=3.04*(.37*a+.63*Math.acos(1-2*a)/pi);
    tooth(t,(i%4?.67:1.03)*(.83+.24*Math.sin(pi*a)))
   }
   air(158,.497,.635,3.152,guide,body,1.41,.014);
   tone(266,.109,.488,3.206,'wood',guide,body,.009,117)
  }
 }
 function refugeSound(kind,x,z){
  if(!playing()||S.travel||aircraft()||tour.active)return;
  const p=steer(x,z),d=Math.hypot(x-earPoint().x,z-earPoint().z)/343;
  if(kind==='reply'){
   tone(498,.041,.174,d,'reed',p,farField,.019);
   tone(372,.051,.419,d+.22,'reed',p,farField,.036);
   air(272,.291,.297,d,p,farField,2.37,.014)
  }else if(kind==='fan'){
   wash(74,222,.289,3.612,d,p,farField,4.81,.52,.77);
   wash(233,323,.136,4.691,d,p,farField,1.92,.47,.72);
   air(138,.323,.42,d,p,skin,1.008,.023)
  }else if(kind==='ice'){
   for(let i=0;i<5;i++){
    const s=i*.099+.014*Math.sin(i*11);
    air(934+i*139,.303-i*.025,.154,d+s,p,farField,2.91,.004);
    tone(1317-i*96,.033-i*.004,.35,d+s,'sine',p,farField,.003,1069-i*73)
   }
   air(291,.231,.37,d+.697,p,farField,1.63,.019)
  }else if(kind==='vent'){
   wash(241,863,.283,2.1,d,p,farField,1.625,.219,.45);
   tone(526,.019,1.76,d+.32,'sine',p,farField,.22,632)
  }else if(kind==='gate'){
   air(181,.47,.56,d,p,farField,1.64,.009);
   tone(134,.075,1.1,d,'hinge',p,skin,.017,86);
   air(617,.17,.33,d+.21,p,farField,3.47,.01)
  }else if(kind==='grit'){
   wash(857,469,.115,.599,d,p,roof,1.24,.212,.617);
   for(let i=0;i<5;i++)air(1437+261*i,.153-i*.011,.089,d+.064*i+.023*Math.sin(i*1.631),p,skin,1.77,.004)
  }
 }
 function poleSound(kind,x,z,index=0){
  if(!playing()||S.travel||S.detour||aircraft()||tour.active)return;
  const p=steer(x,z),weight=clamp(at(x,z)*2.48,.48,1.16);
  const delay=Math.hypot(earPoint().x-x,earPoint().z-z)/343;
  if(kind==='pull'){
   wash(374,772,.14*weight,1.92,delay,p,farField,6.8,.36,.74);
   tone(136,.029*weight,1.87,delay,'hinge',p,farField,.52,214);
   wash(96,136,.218*weight,2.14,delay+.45,p,skin,2.3,.53,.68)
  }else if(kind==='break'){
   air(343,.74*weight,.56,delay,p,farField,1.73,.006);
   for(const [d,hz] of [[0,841],[.055,572],[.142,1115],[.252,704]])
    air(hz,.36*weight,.139,delay+d,p,farField,2.16,.004);
   tone(162,.076*weight,.54,delay,'wood',p,skin,.008,72);
   wash(570,131,.36*weight,.862,delay+.04,p,farField,1.66,.22,.45)
  }else if(kind==='taut'){
   wash(257,626,.32*weight,.964,delay,p,farField,5.1,.08,.19);
   air(102,.73*weight,.787,delay,p,skin,1.18,.026);
   tone(119,.069*weight,1.22,delay,'hinge',p,farField,.01,73);
   tone(458,.031*weight,1.92,delay,'sine',p,farField,.025,373)
  }else if(kind==='plate'){
   for(const d of [0,.142,.369]){
    air(561,.193*weight,.272,delay+d,p,farField,2.74,.011);
    tone(327,.026*weight,.38,delay+d,'sine',p,farField,.013,289)
   }
  }else if(kind==='guide'){
   air(681,.149*weight,.113,delay,p,farField,1.49,.003);
   tone([262,330,392][index],.031*weight,.73,delay+.05,'sine',p,farField,.012)
  }
 }
 // A pair of rollers passes each cable joint. Short pulses are emitted where
 // the car really is, through the existing shutter/outer-volume path.
 let ropeAt=-10;
 function cableSound(x,z,speed,stop=false){
  if(!playing()||S.travel||S.detour||aircraft()||S.event||S.site!==0||ctx.currentTime-ropeAt<.214)return;
  ropeAt=ctx.currentTime;
  const side=steer(x,z),weight=clamp(4.75*at(x,z),.62,1.31);
  if(stop){
   air(371,.124*weight,.544,0,side,farField,2.12,.059);
   tone(229,.012*weight,.703,.031,'sine',side,farField,.032,174);
   tone(93,.016*weight,.67,.129,'sine',side,farField,.021,73);
   air(108,.157*weight,.541,.119,side,farField,1.45,.014)
  }else{
   const hz=109+26*speed;
   air(251+96*speed,.077*weight,.718,0,side,farField,.76,.142);
   for(const delay of [0,.125-.055*speed]){
    air(434,.078*weight,.232,delay,side,farField,1.13,.008);
    tone(hz,.009*weight,.338,delay,'sine',side,farField,.012,hz*.741);
    tone(hz*2.94,.0048*weight,.45,delay+.01,'sine',side,farField,.012,hz*2.814)
   }
  }
 }

 function landmarkSound(act,arg){
  if(act==='cargo'&&!arg?.expedition)return false;
  if(!['mark','cargo','keep','mistkit','misttoggle','wipe','restore','reply'].includes(act))return false;
  if(!playing()||S.travel||aircraft())return true;
  const i=S.site,atSite=S.places?.[i];
  if(!memos.has(S))memos.set(S,new Set());
  const known=memos.get(S),id=act+'-'+i;
  if(act==='mark'||act==='cargo'||act==='restore'||act==='mistkit'||act==='reply'){
   if(known.has(id))return true;
   known.add(id)
  }
  switch(act){
   case 'mark':labelTap(i);break;
   case 'cargo':unload(i);break;
   case 'keep':{
    const n=Number(arg),fx=share('ticket',1.26,.186);
    if(fx)artifact(n,fx.inside,0,!!S.places?.[n]?.display);
    break
   }
   case 'mistkit':case 'misttoggle':
    paneHeat(act==='mistkit');break;
   case 'wipe':
    wipe(arg);break;
   case 'restore':{
    endScene('box');
    const fx=share('panel',.981),p=steer(-.69,-1.42);
    if(fx){
     air(721,.191,.133,0,p,fx.inside);
     tone(187,.029,.263,.034,'wood',p,fx.inside,.01,92);
     tone(siteNotes[i][0],.019,.664,.097,'felt',p,fx.inside,.021)
    }
    if(atSite?.restored&&!S.detour&&!S.event)waiting={site:i,save:S,stop:0};
    break
   }
   case 'reply':{
    if(waiting||channels.has('lights')||known.has('restore-'+i)||!atSite?.restored)break;
    const fx=share('mail',2.82,1);
    if(fx)response(fx);
    break
   }
  }
  return true
 }
 // The cove is scored against the visible mechanisms. No timer drives the
 // sequence. A cue group owns even the short tails and delayed reflections
 // of its sources, so replaying, pausing or leaving can retire them together.
 const coveAudio=(()=>{
  const gestures=new Map(),clamp=v=>Math.max(0,Math.min(1,v));
  const trip=()=>typeof storedTrip==='undefined'?null:storedTrip;
  const trial=()=>typeof fieldTrial==='undefined'?null:fieldTrial;
  const view=()=>typeof coveView==='undefined'?null:coveView;
  const port=()=>typeof northPier==='undefined'?null:northPier;
  const dam=()=>typeof firGrid==='undefined'?null:firGrid;
  const blocked=()=>!!(S.travel||aircraft()||(typeof tour!=='undefined'&&tour.active));
  const current=a=>a.save===S&&a.site===S.site&&a.stop===S.detour&&a.event===S.event&&a.trip===trip()&&a.trial===trial();
  const stamp=()=>({save:S,site:S.site,stop:S.detour,event:S.event,trip:trip(),trial:trial()});
  const bearing=(point,x,z)=>point&&Number.isFinite(point.x+point.z)?steer(point.x,point.z):steer(x,z);
  const cues={
   haul:[0,.129,.35,.423,.535,.653,.79,.91],
   wire:[0,.112,.375,.748],
   home:[.017,.099,.204,.302,.407,.523,.588,.689,.777,.828,.883,.927,.972],
   town:[.03,.092,.155,.225,.263,.312,.396,.46,.526,.59,.645,.707,.767,.818,.853,.903,.945]
  };
  let show=null;
  function group(){
   const set=new Set();
   function path(bus){
    const dest=g(bus===farField?1.38:bus===room?1.32:1.13);dest.connect(bus);voiceGroups.set(dest,set);return dest
   }
   return {set,inside:path(room),far:path(farField),near:path(roof),body:path(skin),motors:[]}
  }
  function release(b){
   if(!b)return;
   for(const bus of [b.inside,b.far,b.near,b.body])fade(bus.gain,0,.015);
   for(const src of b.set){
    try{src.stop(ctx.currentTime+.096)}catch{}
   }
   b.set.clear()
  }
  function hush(keep){
   for(const m of gestures.values())release(m.b);
   gestures.clear();
   if(show){
    release(show.b);
    if(keep){show.b=null;show.quiet=true}
    else show=null
   }
   coveFocus=0
  }
  // Small detents and heavy breakers share the same two physical components:
  // a short contact on the faceplate and the lower return of the armature.
  function latch(bus,p,w=1,d=0,f=281){
   air(f*3.84,.183*w,.123,d,p,bus,1.19,.003);
   tone(f,.056*w,.176,d,'wood',p,bus,.003,f*.722);
   air(f*2.18,.126*w,.168,d+.048,p,bus,1.43,.004);
   tone(f*.621,.039*w,.184,d+.047,'felt',p,bus,.004,f*.512)
  }
  // Offset partials let the old bronze bell beat very slowly as it decays.
  function bronze(bus,p,w=1,d=0,f=306){
   air(1262,.157*w,.122,d,p,bus,1.65,.003);
   for(const [r,a,tail] of [[.501,.014,3.4],[1,.058,4.14],[1.009,.021,3.17],[1.201,.024,2.33],[1.997,.037,3.05],[2.825,.027,2.49],[3.802,.019,1.84],[5.13,.012,.87]]){
    tone(f*r,a*w,tail,d+.003,'sine',p,bus,.006)
   }
   // The casting keeps a brighter, inharmonic rim resonance after impact.
   const rim=f*2.468;
   phrase('sine',[[0,rim*1.01,0],[.007,rim,1],[.092,rim,.58],[.34,rim,.27],[1,rim*.999,0]],.023*w,1.63,d+.006,p,bus)
  }
  function plip(bus,p,w=1,d=0){
   const f=random(308,641);
   tone(f,.026*w,.143,d,'sine',p,bus,.012,f*1.95);
   air(f*2.3,.105*w,.166,d,p,bus,1.31,.006)
  }
  function pull(bus,p,w,d=0){
   wash(248,879,.171*w,.52,d,p,bus,2.72,.16,.55);
   phrase('hinge',[[0,112,0],[.28,175,1],[.7,196,.47],[1,144,0]],.022*w,.43,d,p,bus);
   for(let j=0;j<4;j++)air(525+68*j,.118*w,.11,d+j*.076,p,bus,2.4,.004)
  }
  function falling(bus,p,w,d=0){
   wash(245,1130,.24*w,.68,d,p,bus,1.11,.09,.38);
   wash(1467,452,.122*w,1.14,d+.102,p*.74,bus,1.64,.13,.36);
   for(let j=0;j<4;j++)plip(bus,p+random(-.078,.078),w,d+.137+random(.089,.154)*j)
  }
  function gesture(kind,i,b){
   const {inside,body,near}=b;
   if(kind==='bell'){
    bronze(inside,steer(2.218,-1.631),.69+.38*at(2.218,-1.631));return
   }
   if(kind==='click'){
    const p=.132*(i-1);
    air(1172,.129,.086,0,p,inside,2,.003);
    tone(491+19*i,.029,.101,0,'wood',p,inside,.003,327);return
   }
   if(kind==='select'){
    latch(inside,-.138,.72,0,402);
    wash(552,1183,.066,.277,.064,.12,inside,1.83,.12,.41);
    tone(506,.013,.319,.072,'felt',.14,inside,.018,519);return
   }
   if(kind==='dock'){
    latch(inside,.16,1.15,0,208);pull(body,.34,1.23,.136);
    phrase('motor',[[0,41,0],[.18,64,.86],[.64,83,1],[.81,76,.82],[1,38,0]],.066,1.27,.082,.17,body,.45);
    wash(309,144,.35,1.48,.109,.36,near,1.39);
    air(132,.53,.74,1.26,.36,body,1.4,.009);
    latch(body,.38,1.49,1.274,176);latch(inside,.17,.73,1.456,241);
    tone(417,.022,1.32,1.284,'sine',.34,near,.009);return
   }
   latch(inside,-.17,1.16,0,212);
   phrase('motor',[[0,26,0],[.28,42,.87],[.6,50,1],[.81,50,.65],[1,50,0]],.072,2.04,.081,-.35,body);
   wash(137,766,.16,1.95,.099,-.3,near,2.39);
   latch(body,-.4,1.08,.856,176);
   tone(148,.048,1.47,.87,'felt',-.25,inside,.077,150);
   tone(300,.019,1.07,1.031,'sine',.09,inside,.096)
  }
  // Long moving layers are controlled directly by hoist/ship/grid position.
  // Noise and pitched layers each reuse one source throughout a movement.
  function motorBed(b,n,bus,p,hz,w,shape){
   let track=b.motors[n];
   if(!track){
    const src=shape?oscillator(hz,shape):ctx.createBufferSource();
    const amp=g(0),pan=panner(p);
    let tune=src.frequency;
    if(!shape){
     const filter=eq('bandpass',hz,.95);
     src.buffer=white;src.loop=true;src.connect(filter).connect(amp);tune=filter.frequency
    }else src.connect(amp);
    amp.connect(pan).connect(bus);ownSource(bus,src);
    if(shape)src.start(ctx.currentTime);else src.start(ctx.currentTime,random(0,8));
    track=b.motors[n]={tune,amp:amp.gain,pan:pan.pan,src}
   }
   fade(track.amp,w,.095);fade(track.tune,hz,.101);fade(track.pan,p,.103)
  }
  function bed(a,q,p,t){
   if(t<a.next)return;
   a.next=t+.054;
   const b=a.b,wave=Math.sin(q*43.8);
   if(a.kind==='haul'){
    const load=1-clamp((q-.317)*27)+clamp((q-.42)*11)-clamp((q-.771)*14);
    const w=clamp(q*17)*load;
    motorBed(b,0,b.body,p*.62,57+load*23+wave*2.7,.056*w,'motor');
    motorBed(b,1,b.near,p,569+108*wave,.128*w)
   }else if(a.kind==='home'){
    const near=clamp((q-.098)/.694),turn=clamp((q-.56)*4.5),stop=clamp((q-.798)*8);
    const power=clamp(q*7.4)*(.29+.71*near)*(1-.91*stop),f=47+5.4*near-11*turn-6*stop+.84*wave;
    motorBed(b,0,b.far,p,f,.061*power,'motor');
    motorBed(b,1,b.near,p*.95,f*2.027,.014*power,'wood');
    motorBed(b,2,b.far,p,153+112*near,.219*power);
    motorBed(b,3,b.near,p*.74,712+234*wave,(.158+.033*wave)*power)
   }else if(a.kind==='town'||a.i===0){
    const town=a.kind==='town',r=town?clamp((q-.091)*6.51):clamp((q-.096)*2.62);
    const out=town?1-.62*clamp((q-.28)*5)-.38*clamp((q-.9)*10):1-clamp((q-.79)*5);
    if(r>0){
     const spin=r*(2-r);
     motorBed(b,0,b.far,p,27+23*spin,.066*spin*out,'motor');
     motorBed(b,1,b.near,p,184+387*spin+45*wave,.193*spin*out)
    }
   }
  }
  function salvage(n,i,p,b){
   const {inside,body,near}=b;
   switch(n){
    case 0:latch(inside,-.12,1,0,302);latch(body,p,.78,.136,193);break;
    case 1:pull(near,p,.82);break;
    case 2:
     air(131,.51,.519,0,p,body,.83,.02);
     falling(near,p,1.23);break;
    case 3:
     latch(body,p,.84,0,173);pull(near,p,.65,.044);
     if(i===2)bronze(near,p,.41,.103);
     break;
    case 4:
     falling(near,p,i===1?1.32:.82);
     if(i===0)tone(158,.065,.479,.013,'wood',p,body,.013,106);
     if(i===1)wash(683,309,.193,.873,.023,p,near,.93);
     break;
    case 5:for(let j=0;j<4;j++)plip(near,p,.83,random(.082,.137)*j);break;
    case 6:
     wash(1146,261,.161,.49,0,p,body,1.74,.11,.41);
     air(219,.281,.31,.063,p,body,.9);
     if(i===2)bronze(near,p,.38,.093);
     break;
    case 7:
     // A hollow double bounce, soaked fabric, or the weighted clapper.
     air(103,.51,.52,0,p,body,.78,.009);
     if(i===0){
      tone(193,.081,.39,0,'wood',p,inside,.007,118);
      tone(207,.046,.31,.129,'wood',p,inside,.007,147)
     }else if(i===1){
      wash(1507,281,.184,.715,0,p,inside,1.12,.092,.29);
      tone(107,.072,.462,.012,'felt',p,body,.009,62);plip(inside,p,.63,.234)
     }else bronze(inside,p,.82,.028);
     latch(inside,p,.56,.209,234)
   }
  }
  function horn(bus,p,w,seconds){
   for(const [f,v,lag] of [[97,.071,0],[145.7,.039,.064],[195.4,.013,.124]]){
    phrase('reed',[[0,f*.91,0],[.13,f*.984,.71],[.28,f,1],[.62,f*1.004,.85],[.79,f,.68],[1,f*.933,0]],v*w,seconds,lag,p,bus)
   }
   wash(281,118,.138*w,seconds+.52,.031,p,bus,3,.26,.61)
  }
  function arrival(n,p,b){
   const {far,near,body,inside}=b;
   switch(n){
    case 0:latch(inside,.14,.81);wash(989,622,.073,.47,.116,-.15,inside,1.8);break;
    case 1:horn(far,p,.87,1.87);break;
    case 2:wash(172,663,.267,2.39,0,p,far,1.07);break;
    case 3:bronze(far,p,.51,0,239);break;
    case 4:
     wash(143,543,.28,2.85,0,p,near,.93);
     wash(896,372,.117,2.07,.51,p*.42,far,1.51);break;
    case 5:horn(far,p,.63,1.036);break;
    case 6:pull(far,p,.73);wash(171,722,.235,2.24,.155,p,near,.87);break;
    case 7:
     wash(614,131,.313,2.53,0,p,near,.92);
     wash(1074,316,.108,1.87,.529,p*.46,near,1.41);break;
    case 8:
     phrase('hinge',[[0,93,0],[.35,119,.87],[.61,112,1],[1,63,0]],.032,.94,0,p,near);
     air(119,.398,.712,.23,p,body,.91,.069);break;
    case 9:pull(near,p,1.2);falling(near,p,.73,.176);break;
    case 10:
     air(98,.573,.888,0,p,body,.85,.028);
     tone(132,.078,.624,0,'wood',p,body,.017,67);
     latch(near,p,1.26,.124,199);break;
    case 11:latch(near,p,1.09,.034,213);latch(inside,.15,.843,.246,316);break;
    case 12:bronze(near,p,.86);tone(153,.037,1.5,.068,'felt',p,inside,.042)
   }
  }
  // Each restored branch has its own timbre. The same machines are heard
  // from further away during the panorama, in the order they light up.
  function branch(i,n,b,solo){
   const p=[steer(-5.42,-13.27),steer(-1.72,-21.94),steer(10.72,-20.85)][i];
   const {inside,body,near,far}=b,dest=solo?near:far,w=solo?1:.83;
   if(n===0){latch(inside,p*.53,1.01,0,309-29*i);return}
   if(i===0){
    if(n===1){latch(body,p,1.29,0,172);air(102,.42,.73,.034,p,body,.9,.034)}
    if(n===2){
     wash(103,521,.309*w,solo?1.41:2.87,0,p,dest,.861,.17,.59);
     wash(451,1196,.132*w,solo?1.1:2.21,.163,p,dest,1.36,.21,.65)
    }
    if(n===3){air(191,.248,.612,0,p,dest,1.33,.063);falling(dest,p,.81*w)}
   }else if(i===1){
    if(n===1){latch(body,p,.84,0,256);bronze(dest,p,.78*w,.048,451)}
    if(n===2){
     phrase('motor',[[0,56,0],[.22,76,1],[.68,84,.73],[1,67,0]],.049*w,solo?1.26:2.32,0,p,dest,Math.min(.84,p+.48));
     wash(563,387,.093*w,solo?1.23:2.1,.01,p,dest,2.72)
    }
    if(n===3){latch(dest,Math.min(.84,p+.49),.87*w,0,261);air(327,.17,.52,.016,p,dest)}
   }else{
    if(n===1){latch(body,p,1.13,0,177);wash(319,872,.111,1.14,.138,p,dest,3.43)}
    if(n===2){
     tone(98,.069*w,1.93,0,'wood',p,dest,.154);
     tone(295,.041*w,1.67,.12,'felt',p,dest,.121)
    }
    if(n===3)tone(392,.027*w,.91,0,'felt',p,dest,.038)
   }
  }
  function village(n,b){
   if(!n){latch(b.inside,-.116,1.1,0,237);latch(b.body,-.314,1.23,.213,165);return}
   if(n<=8){
    const branchId=n<=3?0:n<=6?1:2;
    branch(branchId,n-branchId*3,b,false);return
   }
   const j=n-9,p=steer([6.4,3.7,1.3,-1.5,-3.7,-6.1,-2.1,3.5][j],-13);
   const f=[147,196,220.5,294,330,392,294,196][j];
   if(j<5){
    latch(b.far,p,.73-j*.052,0,232+j*19);
    tone(f,.039-j*.002,1.67,.088,'felt',p,b.far,.042)
   }else{
    tone(f,.041,2.21,0,'felt',p,b.far,.141);
    tone(f*.501,.042,2.41,.022,'wood',p*.81,b.far,.135);
    if(j===7){latch(b.inside,.12,.655,0,356);bronze(b.far,p,.521,.029,392)}
   }
  }
  function mark(a,n,p){
   const {kind,i,b}=a;
   if(kind==='haul')salvage(n,i,p,b);
   else if(kind==='wire')branch(i,n,b,true);
   else if(kind==='home')arrival(n,p,b);
   else village(n,b)
  }
  function send(kind,i){
   if(kind==='skip'){hush(false);return true}
   const seq=Object.prototype.hasOwnProperty.call(cues,kind);
   if(!seq&&!['select','click','dock','unit','bell'].includes(kind))return false;
   if(blocked()||kind!=='bell'&&(S.detour||S.event)){hush(false);return true}
   const t=ctx?.currentTime??0;
   i=Math.max(0,Math.min(2,i|0));
   if(seq){
    const site=kind==='home'||kind==='haul'?1:2;
    if(S.site!==site){hush(false);return true}
    if(show&&current(show)&&show.kind===kind&&show.i===i&&show.last<=0&&playing()&&t-show.start<.09)return true;
    hush(false);
    show={...stamp(),i,kind,start:t,last:-1,moving:t,next:0,b:null,quiet:!playing(),panel:!!view()?.active};
    return true
   }
   if(!playing())return true;
   const id=kind==='select'||kind==='click'?'dial':kind,prev=gestures.get(id);
   const delay=kind==='click'?.068:kind==='select'?.117:kind==='bell'?.401:1.29;
   if(prev&&current(prev)&&t-prev.start<delay)return true;
   if(prev)release(prev.b);
   const b=group();
   gestures.set(id,{...stamp(),b,start:t,end:t+(id==='dial'?.72:id==='bell'?4.37:3.23)});
   gesture(kind,i,b);return true
  }
  function update(t){
   coveFocus=0;
   if(!show&&!gestures.size)return;
   if(blocked()){hush(false);return}
   for(const [id,m] of gestures){
    if(!current(m)||t>=m.end){release(m.b);gestures.delete(id)}
    else if(id!=='dial')coveFocus=.54*clamp(m.end-t)
   }
   const a=show;
   if(!a)return;
   const panel=view(),harbor=a.site===1,world=harbor?port():dam();
   if(!current(a)||!world||a.panel&&!panel?.active){hush(false);return}
   const q=a.kind==='haul'?world.hoist:a.kind==='wire'?world.lanes?.[a.i]:world.run;
   if(!Number.isFinite(q)||q<a.last-.001||q>=1){
    // The hoist resets to zero as soon as the cargo reaches the deck.
    // Keep the short natural decay of the object, but no running motors.
    if(a.b&&a.last>.82&&(a.kind==='haul'||a.kind==='wire')){
     for(const m of a.b.motors)if(m){fade(m.amp,0,.027);m.src.stop(t+.169)}
     gestures.set('tail',{...stamp(),b:a.b,start:t,end:t+1.217})
    }else release(a.b);
    show=null;return
   }
   if(q>a.last)a.moving=t;
   if(panel?.paused||t-a.moving>.32){
    release(a.b);a.b=null;a.last=q;
    return
   }
   if(!a.b){a.b=group();a.next=0}
   const p=a.kind==='haul'?bearing(world.hook,2,-5):harbor?bearing(world.ship,0,-11):steer(-5.42,-13.27);
   coveFocus=.942;
   nextSite=Math.max(nextSite,t+2.22);nextWhistle=Math.max(nextWhistle,t+1.31);
   bed(a,q,p,t);
   // At most one transient on a rendered frame. Closing a tab, changing
   // progress or enabling sound halfway cannot cause a burst of old cues.
   if(!a.quiet){
    const steps=cues[a.kind],limit=a.kind==='haul'||a.kind==='wire'?.095:.039;
    for(let j=steps.length-1;j>=0;j--){
     if(q<steps[j])continue;
     if(a.last<steps[j]&&q-steps[j]<limit)mark(a,j,p);
     break
    }
   }
   a.quiet=false;a.last=q
  }
  return {send,update,mute:()=>hush(true)}
 })();
 function coveSound(kind,i=0){return coveAudio.send(kind,i)}
 let doorAt=0,dustPass=0,flurry=0,paperAtRest=false,railReady=0;
 // Spatial cozy space beds (cast-iron fireplace crackle, cedar onsen trickle, veranda vinyl warmth)
 let hearthBed=null,onsenBed=null,vinylBed=null,cyberBed=null,nextCrackle=0,nextSplash=0,nextVinylPop=0,nextVinylChord=0,vinylStep=0,nextSpinner=0,nextCyberPad=0,cyberStep=0;
 const vinylChords=[[50,57,61,64],[47,54,57,61],[45,52,57,61],[43,50,54,57]];
 const cyberPads=[[38,45,53,57],[36,43,52,55],[33,40,48,52],[34,41,50,53]];
 function ensureCozyBeds(){
  if(!hearthBed&&ctx){
   const n1=ctx.createBufferSource(),f1=eq('lowpass',185),g1=g(0),p1=panner(0);
   n1.buffer=white;n1.loop=true;n1.connect(f1).connect(g1).connect(p1).connect(room);n1.start(0,random(0,7));
   hearthBed={gain:g1.gain,pan:p1.pan};
   const n2=ctx.createBufferSource(),f2=eq('bandpass',540,1.2),g2=g(0),p2=panner(0);
   n2.buffer=white;n2.loop=true;n2.connect(f2).connect(g2).connect(p2).connect(room);n2.start(0,random(0,7));
   onsenBed={gain:g2.gain,pan:p2.pan};
   const n3=ctx.createBufferSource(),f3=eq('bandpass',2650,1.1),g3=g(0),p3=panner(0);
   n3.buffer=white;n3.loop=true;n3.connect(f3).connect(g3).connect(p3).connect(songs);n3.start(0,random(0,7));
   vinylBed={gain:g3.gain,pan:p3.pan};
   // Deep Blade Runner 2049 sub-drone & urban rain-hum bed
   const oC=oscillator(55,'reed'),fC=eq('lowpass',145,1.8),gC=g(0);
   oC.connect(fC).connect(gC).connect(songs);oC.start();
   const lfoC=oscillator(.07,'sine');lfoC.connect(g(42)).connect(fC.frequency);lfoC.start();
   cyberBed={gain:gC.gain};
  }
 }
 function cozySpaceTick(t,plane){
  ensureCozyBeds();
  if(!hearthBed)return;
  const active=playing()&&!plane&&!S.travel;
  const inLoft=active&&typeof skyLoft!=='undefined'&&skyLoft.active&&skyLoft.enabled&&pos.x>=-1.35;
  const theme=typeof activeRig==='function'?(activeRig()?.terraceTheme||0):0;
  const inTerrace=active&&typeof terrace!=='undefined'&&terrace.inside;
  const hearthOn=inLoft||(inTerrace&&theme===1);
  const onsenOn=inTerrace&&theme===2;
  const vinylOn=active&&typeof rearVeranda!=='undefined'&&rearVeranda.vinyl&&earPoint().x>3.2;

  const hPan=inLoft?steer(1.82,-.94):steer(-3.64,3.28);
  const distance=inLoft?1-.74*T.MathUtils.smoothstep(Math.abs(pos.z),1.15,3.5):S.fireOpen?1.28:.69;
  fade(hearthBed.gain,hearthOn?.20*distance:0,.24);
  fade(hearthBed.pan,hPan,.16);
  if(hearthOn&&t>=nextCrackle){
   nextCrackle=t+random(.24,1.05)/(inLoft?1:distance);
   const burst=Math.random()<.32?2:1;
   for(let k=0;k<burst;k++){
    const d=k*random(.03,.08);
    air(random(1900,4700),random(.045,.12)*(inLoft?1:1.22*distance),random(.016,.042)*distance,d,hPan+random(-.14,.14),room,2.3,.001);
    if(Math.random()<.4)tone(random(540,1180),.007*distance,.035,d,'wood',hPan,room,.002,310)
   }
  }

  const oPan=steer(-3.78,3.89),flow=Math.max(0,S.bathFlow-1);
  const inTub=player==='onsen';
  fade(onsenBed.gain,onsenOn?(inTub?1:.67)*(.012+.076*flow):0,.28);
  fade(onsenBed.pan,oPan,.16);
  if(onsenOn&&flow&&t>=nextSplash){
   nextSplash=t+random(.75,2.25)/flow;
   const hz=random(310,690);
   tone(hz,inTub?.013:.009,random(.09,.17),0,'sine',oPan+random(-.2,.2),room,.008,hz*random(1.38,1.72));
   if(Math.random()<.45)wash(random(520,820),random(280,440),inTub?.055:.035,random(.55,1.15),.04,oPan,room,1.6,.24,.56)
  }

  const vPan=steer(7.44,1.22);
  const vDist=Math.max(0,1-Math.abs(earPoint().x-6.9)/4.2);
  fade(vinylBed.gain,vinylOn?(.028+.032*vDist):0,.24);
  fade(vinylBed.pan,vPan,.16);
  if(vinylOn&&t>=nextVinylPop){
   nextVinylPop=t+random(.35,1.65);
   air(random(2800,5800),random(.018,.045)*(.5+.5*vDist),.012,0,vPan+random(-.1,.1),songs,2.6,.001)
  }
  if(vinylOn&&!S.music&&!channels.has('recital')&&t>=nextVinylChord){
   nextVinylChord=t+3.2;
   const ch=vinylChords[vinylStep++%vinylChords.length];
   ch.forEach((k,i)=>tone(freq(k),(.019-.002*i)*(.45+.55*vDist),3.1,i*.09,'felt',vPan*.6+(i-1.5)*.14,songs,.12))
  }

  // Blade Runner 2049 / Cyberpunk 2077 distant aerial AV traffic & slow analog synth swells
  const inCyber=active&&typeof cyberCity!=='undefined'&&cyberCity.active;
  if(cyberBed)fade(cyberBed.gain,inCyber?.048:0,.55);
  if(inCyber&&!windowBlinds()&&t>=nextSpinner){
   nextSpinner=t+random(8.5,17.5);
   const dir=Math.random()<.5?1:-1;
   phrase('motor',[[0,76,0],[.35,96,.85],[.65,88,.72],[1,58,0]],.016,random(3.4,5.2),0,-dir*.78,farField,dir*.78);
   wash(420,180,.06,random(3.1,4.6),.1,-dir*.74,farField,2.1,.28,.62)
  }
  if(inCyber&&!S.music&&t>=nextCyberPad){
   nextCyberPad=t+7.8;
   const ch=cyberPads[cyberStep++%cyberPads.length];
   ch.forEach((k,i)=>tone(freq(k),i===0?.024:.012,7.2,i*.24,i===0?'wood':'sine',(i-1.5)*.32,songs,1.6))
  }
 }
 function ambientSound(kind){
  if(!playing()||ctx.state!=='running'||windowBlinds()||S.travel||aircraft())return;
  const p=random(-.62,.62);
  if(kind==='snowLedge'){
   const side=steer(-9.05,-18.39);
   air(178,.55,.59,.061,side,farField,1.18,.008);
   tone(189,.055,.7,.068,'sine',side,farField,.008,118);
   air(446,.28,.33,.167,side,farField,.88,.009);
   wash(1340,387,.24,1.22,.148,side,farField,.76,.14,.39)
  }else if(kind==='flare'){
   // Ascending distress rocket hiss + muffled high-altitude pop
   wash(360,1520,.14,1.75,0,p,farField,2.1,.18,.68);
   tone(480,.014,1.45,.05,'sine',p,farField,.15,1180);
   air(290,.28,.34,1.82,p,farField,.9,.01);
   wash(1850,920,.065,2.4,1.95,p,farField,2.4,.12,.62);
  }else if(kind==='searchlight'){
   phrase('motor',[[0,62,0],[.25,74,.7],[.72,70,.85],[1,56,0]],.016,4.2,0,-p,farField,p);
   wash(220,340,.055,3.8,.15,-p,farField,2.8,.35,.65);
  }else if(kind==='convoy'){
   const dir=Math.random()<.5?1:-1;
   phrase('motor',[[0,48,0],[.3,58,.9],[.7,54,.8],[1,44,0]],.022,5.6,0,-dir*.72,farField,dir*.72);
   wash(145,215,.085,5.2,.1,-dir*.68,farField,1.4,.35,.68);
  }else if(kind==='crows'){
   for(let i=0;i<5;i++){
    const d=.12+i*random(.38,.78),pan=clamp(-.75+i*.36+random(-.1,.1),-.85,.85),hz=random(680,880);
    phrase('reed',[[0,hz*.88,0],[.14,hz,1],[.55,hz*.84,.88],[1,hz*.62,0]],.022,random(.26,.42),d,pan,farField,pan+.12);
    air(520,.055,.18,d+.05,pan,farField,1.5,.02)
   }
  }else if(kind==='aurora'){
   [293.66,440,587.33,880,1174.66].forEach((hz,i)=>{
    tone(hz,.009-.001*i,5.4,i*.42,'sine',(i-2)*.26,farField,1.4,hz*1.006)
   })
  }
 }
 function advance(_frame,dt){
  const alert=cordonLight.value;
  if(alert.z===1&&doorAt<1)refugeSound('gate',gateOffset()-1.15,-4.034);
  if(alert.y>.32&&alert.w<dustPass){
   for(const r of [.59,.21,-.18,-.56,-.81]){
    if(dustPass>r&&alert.w<=r)refugeSound('grit',.37+1.76*r,-1.812)
   }
  }
  doorAt=alert.z;dustPass=alert.w;
  const soot=ashFront.value,brush=flurry<.5&&soot.y>=.5;
  flurry=soot.y;
  const settled=paperHold.value>=.999,catching=settled&&!paperAtRest;
  const peeling=paperAtRest&&!settled&&S.event?.kind==='ash'&&S.event.notice;
  paperAtRest=settled;
  if(!playing()||ctx.state!=='running')return;
  // A short wet contact conducts through the glass. The free edge and
  // departing paper travel through the exterior acoustic filter instead.
  if((catching||peeling)&&!aircraft()){
   const pan=steer(.035,-1.898),level=at(.035,-1.898);
   if(catching){
    air(483,.34*level,.153,0,pan,skin,.92,.003);
    air(1647,.205*level,.093,.018,pan,skin,1.63,.003)
   }
   for(let i=0;i<3;i++){
    const p=steer(.16-(peeling?.28:.087)*i,-1.898);
    wash(peeling?960:3125,peeling?3261:1034,(.26-.04*i)*level,.174,.036+i*.088,p,farField,1.26,.11,.37)
   }
  }
  if(brush){
   for(let i=0;i<6;i++){
    const p=steer(soot.z-.28*i,-1.83),a=.13*i+.026*Math.sin(2*i);
    wash(986+i*123,456,.086,.46,a,p,farField,1.71,.24,.52);
    air(2586-i*113,.137,.077,a+.022,p,skin,2.26,.003)
   }
  }
  const t=ctx.currentTime,plane=aircraft(),kind=S.travel?'':(S.event?.kind||'');
  thunderTick(t,plane);
  priorFinds=S.finds||0;
  const stop=S.travel||plane?0:S.detour||0;
  if(lastSite!==S.site||lastStop!==stop){
   if(lastStop===7&&outsideReel){fade(outsideReel.gain,0,.043);ratchetUntil=-1}
   if(lastStop===6&&porchCall)fade(porchCall.gain,0,.044);
   lastSite=S.site;lastStop=stop;nextSite=t+random(.38,1.41);nextMix=0;firstStopCall=true;passage=-20
  }
  const first=lastEvent!==kind;
  if(first){
   if(lastEvent==='flood')endWinch();
   if(!kind){calmUntil=t+5;nextSite=Math.max(nextSite,t+2.26)}
   lastEvent=kind;nextEvent=t;nextDrip=t;nextMix=0;passage=-20
  }
  if(!!plane!==flightState||windowBlinds()!==lastShutter){
   lastShutter=windowBlinds();flightState=!!plane;nextMix=0;nextDrone=t+.62
  }
  storyTick(t,Number.isFinite(dt)?Math.min(.065,Math.max(0,dt)):1/60,plane);
  cozySpaceTick(t,plane);
  coveAudio.update(t);
  const night=plane?dusk():skyNight();
  if(t>=nextMix){nextMix=t+.096;mix(t,night,kind,plane)}
  const strike=typeof glassImpact==='function'?glassImpact():null;
  if(strike&&strike.serial!==impactSerial){
   impactSerial=strike.serial;
   if(!plane&&strike.kind===kind&&strike.strength>.04&&t-impactTime>.155){
    const x=Number.isFinite(strike.x)?strike.x:0,z=Number.isFinite(strike.z)?strike.z:-1.89;
    const force=Math.min(1,.52+.57*strike.strength);
    if(kind==='horde'){
     contact(x,z,0,force);
     if(Math.random()<.42)moan(.211,steer(x,z),true)
    }else if(kind==='flood')surge(steer(x,z),force,true);
    impactTime=t
   }
  }
  radio(t);
  if(t>=nextDrip){
   const ice=kind==='ice',rainfall=kind==='storm'||kind==='flood'||kind==='infection'||
     (wet>.34&&downpour.value>.09&&kind!=='ash'&&kind!=='radiation'&&kind!=='virus');
   const pan=random(-.89,.89);
   if(ice){
    const hz=random(490,1720);
    air(hz,.167,.128,0,pan,roof,1.06,.004);
    tone(hz*.42,.022,.156,0,'wood',pan,skin,.004);
    air(hz*.69,.123,.088,.061,pan,roof,1,.003)
   }else if(rainfall){
    const hz=random(636,2390);
    air(hz,random(.077,.142),.151,0,pan,roof);
    if(Math.random()<.232){
     air(378,.127,.19,.008,pan,skin,1.66,.004);
     tone(hz*.314,.016,.154,.017,'sine',pan,roof,.006,hz*.578)
    }
   }else if(!kind&&Math.random()<.69)air(random(197,694),.127,.51,0,pan,roof,1.76,.13);
   nextDrip=t+(ice||kind==='storm'?random(.061,.16):kind==='infection'?random(.102,.244):rainfall?random(.073,.246)/(.18+.88*downpour.value):random(.71,2.61))
  }
  if(kind&&t>=nextEvent){
   nextEvent=t+sceneEffect(kind,t,first);
   if(kind==='infection'||kind==='virus'||kind==='radiation')passage=t+3.7
  }
  if(t>=nextSite&&!S.travel&&!kind&&!plane){
   if(stop){nextSite=t+turnoutEffect(stop,night);firstStopCall=false;passage=t+3.65}
   else{siteEffect(night);nextSite=t+random(13,28)}
  }
  if(t>=nextRoom&&!plane){
   nextRoom=t+random(7.8,18.2);furnishings(t)
  }
  if(t>=nextWhistle&&!snowSound.active&&!S.travel&&kind!=='virus'){
   nextWhistle=t+random(5.79,12.36);
   const side=steer(random(-6,6),-1.95);
   const shape=kind==='radiation'?.53:!kind&&stop?(terrains[stop]?.[1]??1):1;
   wash(random(374,671),random(191,367),(.149+.19*windSpeed)*shape,random(2.5,5.27),0,side,farField,12.4,.32,.51)
  }
  if(t>=nextRoad&&S.travel){
   nextRoad=t+random(.52,1.14);air(147,.317,.41,0,-.44);air(202,.269,.47,.129,.39)
  }
  if(t>=nextDrone&&plane){
   nextDrone=t+random(4.57,10.16);
   const p=random(-.7,.7);
   if(plane.aftermath==='horde')moan(.096,p);
   else if(['infection','virus','radiation'].includes(plane.aftermath))outbreakEffect(plane.aftermath,p,false);
   else if(plane.aftermath==='flood'||S.site===1)surge(p,.67);
   else if(plane.aftermath==='storm')roll(t,1.35);
   else{
    wash(366,121,.227,2.45,0,p,farField,2.31,.23,.47);
    tone(178,.015,.72,.198,'hinge',p,farField,.192,93)
   }
  }
 }

 function audiomix(){
  if(!ctx)return;
  clearTimeout(sleepId);nextMix=0;
  const audible=playing();
  fade(master.gain,audible?.74:0,audible?.114:.031);
  if(!audible){
   stopBrewer();filmTrack(null);returningThunder.length=0;lastBolt=skyBolt.serial;
   if(hearthBed){fade(hearthBed.gain,0,.02);fade(onsenBed.gain,0,.02);fade(vinylBed.gain,0,.02)}
   if(cyberBed)fade(cyberBed.gain,0,.02);
   endStories();coveAudio.mute();snowSound.close();paneSound.close();glassSample();earSample();
   sleepId=setTimeout(()=>{
    if(!playing()&&ctx.state==='running')ctx.suspend().catch(()=>{})
   },235)
  }else if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 async function soundToggle(){
  try{
   if(!ctx)setup();
   muted=!muted;audiomix();ui();
   if(!muted&&!pauseActive){
    if(ctx.state!=='running')await ctx.resume();
    if(!muted)msg(S.music?'车里的电台还在播放。':rain?'雨落在车顶。':'能听见车窗外的风。',1780)
   }
  }catch{
   muted=true;ui();msg('此浏览器没有接通声音。')
  }
 }
 document.addEventListener('visibilitychange',audiomix);
 animators.push(advance);
 const recitalOn=()=>channels.has('recital'),canListen=()=>!muted&&levels[2]>0;
 return {recitalOn,canListen,catBus:()=>playing()?room:null,filmTrack,tap,note,cue,soundToggle,audiomix,mixVolumes,landmarkSound,coveSound,cableSound,poleSound,floatSound,refugeSound,ambientSound,glassSample,earMix,earSample}
})();
