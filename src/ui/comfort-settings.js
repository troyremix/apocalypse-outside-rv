// Preferences are local to this browser. No edits to the expedition or its export.
 const tour=(()=>{
  const store='weather.rover07.atmos.v1';
  const gentle=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let prefs={levels:[86,80,62],lowFlash:gentle,steady:gentle,showFps:false};
  try{
   const obj=JSON.parse(localStorage.getItem(store));
   if(obj&&Array.isArray(obj.levels)&&obj.levels.length===3&&obj.levels.every(Number.isFinite)){
    prefs.levels=obj.levels.map(v=>clamp(v,0,100));prefs.lowFlash=!!obj.lowFlash;prefs.steady=!!obj.steady;prefs.showFps=!!obj.showFps;
   }
  }catch{}
  const fpsEl=$('fpsBadge');
  let fpsFrames=0,fpsLast=performance.now();
  function apply(){
   mixVolumes(...prefs.levels.map(n=>n*.01));
   for(let i=0;i<3;i++){$('vol'+i).value=prefs.levels[i];$('num'+i).textContent=prefs.levels[i]+'%'}
   for(const k of ['lowFlash','steady','showFps'])if($(k))$(k).checked=prefs[k];
   if(fpsEl)fpsEl.hidden=!prefs.showFps;
  }
  function update(){apply();try{localStorage.setItem(store,JSON.stringify(prefs))}catch{}}
  apply();
  for(let i=0;i<3;i++)$('vol'+i).oninput=e=>{prefs.levels[i]=Number(e.target.value);update()};
  for(const k of ['lowFlash','steady','showFps'])if($(k))$(k).onchange=e=>{prefs[k]=e.target.checked;update()};
  animators.push(()=>{
   if(!prefs.showFps||!fpsEl)return;
   fpsFrames++;
   const now=performance.now();
   if(now-fpsLast>=550){
    const fps=Math.round(fpsFrames*1000/(now-fpsLast));
    fpsEl.textContent=fps+' FPS · '+(high?'精细':'流畅');
    fpsFrames=0;fpsLast=now
   }
  });
  $('mixMute').onclick=soundToggle;
  // All motion is applied after the player's camera matrix is reset by frameMove.
  animators.push((t,dt)=>{
   if(flight.active||terminal||prefs.steady)return;
   const force=glassImpact().strength;
   const wind=Math.max(0,gustForce()-.54)*(horizon.surge.value+squall.value.y*.81);
   if(force+wind<.004)return;
   const phase=(t-tapWindow.value.w);
   cam.rotation.z+=.00136*Math.cos(phase*33)*force+.00112*wind*Math.sin(6.3*t);
   cam.rotation.x+=.00182*Math.sin(phase*29)*force+.00076*wind*Math.sin(5*t);
   cam.updateMatrixWorld()
  });
  const angle=[-1.35,1.52,.134,-.82654,-.1473,65],windowView=[-.124,1.188,-.343,.002,-.04,61];
  const reel=[
   ['松岭 · 风暴眼',0,'storm',15,windowView],
   ['北港 · 洪峰',1,'flood',16,destinations.desk],
   ['枞林 · 冰封',2,'ice',13,destinations.walk],
   ['松岭 · 过境者',0,'horde',17,destinations.desk],
   ['枞林 · 山火',2,'ash',16,[-.124,1.188,-.343,-.218,-.02,61]],
   ['北港 · 泊灯',1,'',0,angle]
  ];
  let back=null,index=0,held=false,total=0,fadeOut,cut;
  function showPanel(){
   if(!back)return;
   const panel=$('tourbar');panel.classList.add('live');clearTimeout(fadeOut);
   fadeOut=setTimeout(()=>panel.classList.remove('live'),2800)
  }
  function change(i){
   if(!back)return;
   index=(i+reel.length)%reel.length;
   const [name,site,kind,hour,view]=reel[index];
   total=0;clearTimeout(cut);$('matte').classList.add('black');
   cut=setTimeout(()=>{
    S.site=site;S.event=kind?{kind}:null;S.hour=hour;
    player='desk';place(view);updateRoad();
    // Reset the old location's weather while the shutters are dark.
    for(const [key,k] of Object.entries({swarm:'horde',cinder:'ash',surge:'storm',rime:'ice',tide:'flood'}))horizon[key].value=+(kind===k);
    horizon.night.value=nightFade=dusk();climate.value=wet=+rain;
    $('tourname').textContent='0'+(index+1)+'　/　'+name;
    $('matte').classList.remove('black');showPanel()
   },240)
  }
  function hold(){
   held=!held;$('tourHold').textContent=held?'继续巡游':'停在这里';showPanel()
  }
  function start(){
   if(back||terminal||S.travel||inMotion||flight.active||hiddenUI())return;
   back={s:S,storedTrip,player,fridge,fridgeStep,tea,view:[...pos.toArray(),yaw,pitch,normalFov],lockX,muted,bedLook,rigPreview,previewOwner,fit:earphones.fit};
   bedLook=null;
   storedTrip=storedTrip||S;
   S=Object.assign(newRoad(),{gear:Object.keys(blueprints),wet:true,charging:true,quiet:true,grow:2,prologue:true,battery:96,day:8,hour:15,linked:7,visit:7});
   fridge=false;fridgeStep=null;held=false;tea=1.62;$('tourHold').textContent='停在这里';
   clear();canvas.focus();silent(true);body.classList.add('touring');$('tourbar').hidden=false;
   if(muted&&!benchmark.active)soundToggle();
   change(0)
  }
  function end(){
   if(!back)return;
   clearTimeout(cut);clearTimeout(fadeOut);
   S=back.s;storedTrip=back.storedTrip;player=back.player;fridge=back.fridge;fridgeStep=back.fridgeStep;tea=back.tea;
   rigPreview=back.rigPreview;previewOwner=back.previewOwner;
   place(back.view);lockX=back.lockX;bedLook=back.bedLook;earphones.restore(back.fit);
   if(muted!==back.muted)soundToggle();
   back=null;horizon.night.value=nightFade=dusk();climate.value=wet=+(S.event?['storm','flood','infection'].includes(S.event.kind):S.wet);
   for(const [key,k] of Object.entries({swarm:'horde',cinder:'ash',surge:'storm',rime:'ice',tide:'flood'}))horizon[key].value=+(S.event?.kind===k);
   $('tourbar').hidden=true;$('tourbar').classList.remove('live');body.classList.remove('touring');
   $('matte').classList.remove('black');silent(false);clear();alignRoad();drink=S.drink;redraw();audiomix();ui();
   msg('已回到'+spotName()+'，旅程没有改变。')
  }
  $('tour').onclick=start;
  for(const [id,fn] of Object.entries({tourHold:hold,tourNext:()=>change(index+1),tourPrev:()=>change(index-1),tourAudio:soundToggle,tourEnd:end})){
   $(id).onclick=()=>{canvas.focus();fn();showPanel()}
  }
  addEventListener('pointermove',()=>{if(back)showPanel()});
  addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return;
   if(!back){if(e.code==='KeyI'&&!e.repeat)start();return}
   if(benchmark.active){e.stopImmediatePropagation();e.preventDefault();if(e.code==='Escape')benchmark.stop();return}
   if(e.code==='Tab'||(e.code==='Enter'&&e.target.closest?.('#tourbar')))return;
   e.stopImmediatePropagation();e.preventDefault();
   if(e.repeat)return;
   if(['Escape','KeyI','KeyH'].includes(e.code))end();
   else if(e.code==='ArrowLeft')change(index-1);
   else if(e.code==='ArrowRight')change(index+1);
   else if(e.code==='Space')hold();
   else if(e.code==='KeyM')soundToggle();
   else if(e.code==='KeyF')$('fs').click();
   showPanel()
  },true);
  animators.push((t,dt)=>{if(back&&!held&&(total+=dt)>17)change(index+1)});
  return {refresh(next){Object.assign(prefs,next);apply()},prepare(){start();hold()},jump:change,exit:end,get active(){return !!back},get lowFlash(){return prefs.lowFlash},showPanel}
 })();
