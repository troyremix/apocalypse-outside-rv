import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
const $=id=>document.getElementById(id),pi=Math.PI,tau=2*pi,Q=pi/2, V=(...a)=>new T.Vector3(...a),clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
let seed=512951;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const canvas=$('stage'),touch=matchMedia('(pointer:coarse)').matches;
// Nothing below this gate needs a renderer or an active expedition.
function showBootFailure(err){
 $('load').classList.remove('done');$('msg').textContent=err.message||'请开启 WebGL 2 后再试。';
 $('bootError').hidden=false;$('bootTrips').focus()
}
async function awake(){
 let high=!touch,muted=true,rain=false,lit=true,awakeTime=0,wet=0,level=1,tea=1,fridge=false,open=0,lightSet=true,player='walk',poseTime=0,terminal=false;

 let pauseActive=false,pauseStarted=0,pauseElapsed=0;
 const cabinNow=()=>(pauseActive?pauseStarted:performance.now())-pauseElapsed;
 // Capture before the radio, tour and cabin listeners. Native dialog keys still work.
 window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&e.repeat){e.preventDefault();e.stopImmediatePropagation();return}
  if($('manual').open)return;
  if($('vistaPanel').open){e.stopImmediatePropagation();return}
  if(!pauseActive&&!$('journeys').open&&!$('settingsPanel').open)return;
  if(!['Escape','Enter','Tab','Space','ArrowUp','ArrowDown'].includes(e.code))e.stopImmediatePropagation();
 },true);
