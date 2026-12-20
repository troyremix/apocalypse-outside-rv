const coachEdition='07.22.0';
// Opt-in, local-only play sessions. Only discrete in-game milestones are recorded.
function recordSeat(kind){
 // The computer's look-up, sip and camera-return actions are not seat choices.
 if(fieldTrial&&!storedTrip&&!$('pc').open&&['desk','sofa','garden','terrace','driver','passenger','bed'].includes(kind))fieldTrial.seat(kind)
}
// Called only for an explicit board-to-window transition. The drink and its
// timed camera return have no action token. This never changes seat history.
function recordDeskLook(action){
 if(!fieldTrial||storedTrip||document.hidden||S.blinds||player!=='desk'||!$('pc').open||$('memory').hidden)return;
 const r=fieldTrial.record;
 if(!r.build||r.deskLook||!['space','q','button','tap','drag'].includes(action))return;
 r.deskLook={at:fieldTrial.elapsed(),source:'manual-board',action}
}
const studyPanel=(()=>{
 const status=document.createElement('button');status.id='trialBanner';status.className='btn';status.hidden=true;status.textContent='试玩中 · 记录';document.body.append(status);
 const box=$('study'),testButton=$('testMenu');
 let draft={};
 const presses=(id,label,main=false)=>'<button class="btn '+(main?'fieldPrimary':'')+'" data-study="'+id+'">'+label+'</button>';
 function begin(){
  if(fieldTrial||storedTrip||S.travel||flight.active||tour.active||inMotion)return;
  closeModal();release();saveRoad();draft={};
  const back={road:S,high,activeSeconds,nextWarning,category};
  const record={edition:coachEdition,session:'local-playtest',sit:null,build:null,returnToWindow:null,deskLook:null,stuck:null};
  const started=performance.now();let hiddenAt=0,idle=0,sat=false;
  function hiddenChange(){
   if(document.hidden){if(!hiddenAt)hiddenAt=performance.now()}
   else if(hiddenAt){idle+=performance.now()-hiddenAt;hiddenAt=0}
  }
  document.addEventListener('visibilitychange',hiddenChange);
  const elapsed=()=>Math.max(0,Math.floor(((hiddenAt||performance.now())-started-idle)/1000));
  fieldTrial={record,elapsed,
   seat(k){
    if(!record.sit)record.sit={at:elapsed(),where:k};
    const near=k==='desk'||k==='sofa';
    if(near&&sat&&record.build&&!record.returnToWindow)record.returnToWindow={at:elapsed(),where:k,source:'manual-seat'};
    sat=sat||near
   },
   built(verb,item){if(!record.build)record.build={at:elapsed(),action:verb,item:String(item||verb)}},
   finish(){
    document.removeEventListener('visibilitychange',hiddenChange);closeModal();release();
    S=back.road;category=back.category;activeSeconds=back.activeSeconds;nextWarning=back.nextWarning;
    high=back.high;size();fieldTrial=null;status.hidden=true;testButton.textContent='本机试玩';draft={};
    restart();msg('已回到原来的房车。',2100)
   }
  };
  S=newRoad();status.hidden=false;activeSeconds=0;nextWarning=145;category='工坊';testButton.textContent='试玩记录 · F8';
  restart()
 }
 function restart(){
  fridge=false;fridgeStep=null;player='walk';place(destinations.walk);shuffle();$('pcBack').click();updateRoad();canvas.focus()
 }
 function report(){
  if(!fieldTrial)return;
  const data={...fieldTrial.record,seconds:fieldTrial.elapsed(),answers:draft};
  const link=document.createElement('a');link.download=coachEdition+'-雪幕-试玩记录-'+Date.now()+'.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 function show(){
  if(storedTrip||flight.active||S.travel||tour.active||inMotion){msg('请先回到自己的车内。');return}
  if(terminal&&!$('help').open&&!box.open)return;
  if(hiddenUI())silent(false);
  if(terminal&&!box.open)closeModal();
  const forms=[['view','窗外发生了什么？描述一个让你注意到的细节。'],['feeling','留在车里时，你感觉如何？'],['change','刚才做过的事，让哪里发生了变化？'],['next','如果明天再来，你想做什么？'],['lost','哪里让你不知所措，或者想退出？']];
  let html='<div class="blockTitle"><h2>'+(fieldTrial?'这次旅途':'独立试玩 · 约 20 分钟')+'</h2>'+presses('close','返回')+'</div>';
  if(!fieldTrial){
   html+='<p>游戏有闪电、灾害声和近窗尸群。随时可以停止。可先返回并点问号，减弱闪光、关闭震动、调整声音。</p><p>从一辆新车开始，随意探索。试玩进度只在当前页面保留，不会改动你的正常旅程。</p><p>本页会记录首次自主落座、首次建造或添置的用时，以及此后再次在窗边落座和从牌局主动看窗外的时间与操作方式。点「试玩中 · 记录」或按 F8 可填写感受、标记卡住或结束。也可按 F9 标记首次卡住。没有倒计时，也不会自动发送数据。</p><p>退出后，未导出的试玩记录将清除。也可随时关掉页面。</p><div class="actions">'+presses('start','同意并开始试玩',true)+'</div>'
  }else{
   const r=fieldTrial.record,now=fieldTrial.elapsed(),fmt=t=>Math.floor(t/60)+' 分 '+t%60+' 秒';
   const item=(title,a)=>'<div><small>'+title+'</small><br>'+(a?fmt(a.at):'未记录')+'</div>';
   html+='<p>本次试玩 '+fmt(now)+'。以下感受均可选填，导出的报告只保存在本机。请勿填写个人信息。</p>';
   html+=forms.map(([k,t])=>'<label>'+t+'<textarea data-question="'+k+'" rows="2" maxlength="480">'+escHTML(draft[k]||'')+'</textarea></label>').join('');
   html+='<details><summary>查看时间记录</summary><div class="fieldStats">'+item('首次自主落座',r.sit)+item('首次建造或添置',r.build)+item('建造后主动再坐到窗边',r.returnToWindow)+item('建造后从牌局主动看窗外',r.deskLook)+item('首次手动标记卡住',r.stuck)+'</div><p>再次落座和从牌局看窗外分别记录。喝热饮时自动抬头、切回牌桌和走近窗前都不计入这两项。请结合观察与回答判断。</p></details>';
   html+='<div class="actions">'+(r.stuck?'':presses('stuck','标记卡住'))+presses('export','导出记录',true)+presses('end','结束试玩')+presses('close','继续玩')+'</div>'
  }
  box.innerHTML=html;
  if(!box.open)modal('study');box.scrollTop=0
 }
 box.addEventListener('input',e=>{const k=e.target.dataset.question;if(k)draft[k]=e.target.value.slice(0,480)});
 box.addEventListener('click',e=>{
  const button=e.target.closest('[data-study]');
  if(!button)return;
  switch(button.dataset.study){
   case 'start':begin();break;
   case 'close':closeModal();break;
   case 'stuck':fieldTrial.record.stuck||={at:fieldTrial.elapsed()};button.textContent='已标记';button.disabled=true;break;
   case 'export':report();break;
   case 'end':button.dataset.study='confirm';button.textContent='确认清除并返回原车';break;
   case 'confirm':fieldTrial.finish();break
  }
 });
 status.onclick=show;
 animators.push(()=>{if(fieldTrial)status.hidden=!!(storedTrip||terminal||flight.active||S.travel||hiddenUI())});
 testButton.onclick=()=>{if(storedTrip){testButton.textContent='请先结束参观';setTimeout(()=>testButton.textContent=fieldTrial?'试玩记录 · F8':'本机试玩',1700);return}show()};
 window.addEventListener('keydown',e=>{
  if(!fieldTrial||e.repeat||e.ctrlKey||e.metaKey||e.altKey||storedTrip||tour.active)return;
  if(e.code==='F8'){e.preventDefault();if(box.open)closeModal();else show()}
  if(e.code==='F9'&&!fieldTrial.record.stuck){e.preventDefault();fieldTrial.record.stuck={at:fieldTrial.elapsed()};msg('已记下这次停顿。')}
 },true);
 return {show}
})();
