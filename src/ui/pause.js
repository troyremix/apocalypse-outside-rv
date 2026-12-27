// A paused trip retains its scene. Leaving a trip always tears that scene down.
const pauseMenu=(()=>{
 const panel=$('pausePanel'),status=$('pauseStatus'),backup=$('pauseExport');
 const actions=$('pauseActions');
 function feedback(text,error=false){
  status.textContent=text;status.classList.toggle('error',error);backup.hidden=!error
 }
 function save(){
  if(!saveRoad()){
   feedback(roadConflict?'另一页已修改此旅程，已阻止覆盖。请先导出本页进度。':'未能保存。请重试，或导出本页进度。',true);
   return false
  }
  feedback('已保存　·　'+new Date().toLocaleTimeString('zh-CN',{hour12:false}));
  return true
 }
 function open(){
  if(pauseActive||terminal||inMotion||leavingTrip||S.travel||flight.active||tour.active||benchmark.active||
     hiddenUI()||document.querySelector('dialog[open]')||!$('load').classList.contains('done'))return;
  if(rigPreview){msg('按 2 退出试装，再打开暂停菜单。');return}
  if(storedTrip||fieldTrial||previewEntry){
   msg(storedTrip?'按 Y 结束参观后再管理自己的旅程。':fieldTrial?'按 F8 结束试玩后再打开暂停菜单。':'临时体验不写入旅程。可直接返回主菜单。');return
  }
  // K queues a screenshot for the next draw. Resolve it while the scene is still visible.
  if(snapshotWanted){draw();savePicture()}
  release();terminal=true;pauseStarted=performance.now();pauseActive=true;
  body.classList.add('paused');$('toast').classList.remove('live');
  $('pauseDetail').textContent=journeys.summary(S);
  feedback('游戏已暂停');
  if(roadConflict||!savedOK)feedback(roadConflict?'另一页已修改此旅程，请先导出本页进度。':'自动保存未完成。请重试或导出本页进度。',true);
  panel.showModal();$('pauseResume').focus();audiomix()
 }
 function resume(){
  if(!pauseActive||leavingTrip)return;
  const now=performance.now();pauseElapsed+=now-pauseStarted;pauseActive=false;
  mark=now;framePace.reset();
  terminal=false;body.classList.remove('paused');panel.close();clear();
  canvas.focus();audiomix();ui()
 }
 $('pauseBtn').onclick=open;
 $('pauseResume').onclick=resume;
 $('pauseSave').onclick=save;
 $('pauseSlots').onclick=()=>journeys.open();
 $('pauseSettings').onclick=()=>titlePrefs.show((id,prefs,quality,checked)=>{
  if(id==='prefQuality')applyRoadQuality(quality);
  else if(id==='prefSound'){if(checked===muted)soundToggle()}
  else tour.refresh(prefs);
  ui()
 });
 backup.onclick=()=>journeys.download(roadSnapshot(),'07号房车-本页备份-第'+S.day+'天');
 $('pauseHome').onclick=()=>{
  if(leavingTrip||!save())return;
  if(!journeys.mark(activeTrip))history.replaceState(null,'','#choose-trip');
  leavingTrip=true;location.reload()
 };
 panel.addEventListener('cancel',e=>{e.preventDefault();resume()});
 panel.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.code!=='ArrowDown'&&e.code!=='ArrowUp')return;
  e.preventDefault();const rows=[...actions.children].filter(el=>!el.hidden),i=rows.indexOf(document.activeElement);
  rows[(i+(e.code==='ArrowDown'?1:-1)+rows.length)%rows.length].focus()
 });
 return {open,resume}
})();
