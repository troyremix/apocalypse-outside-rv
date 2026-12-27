// Trip bodies stay in the existing portable JSON format. Never bind two worlds to one page.
let boardingNow=false;
const journeys=(()=>{
 const dialog=$('journeys'),ids=[0,1,2,3,4,5],recentKey=saveKey+'.recent',tabKey=saveKey+'.active',nextKey=saveKey+'.enter',localChoice=saveKey+'.thisTab';
 const invalid='无法读取这个存档。原旅程已保留。',failed='未能保存。请检查浏览器存储空间，或先导出备份。';
 const label=i=>'旅程 '+String(i+1).padStart(2,'0'),metaKey=i=>tripKey(i)+'.info';
 let recoveryOnly=false,cards=[],prompt=null,generation=0,change=null;
 function pick(tab=false){
  try{
   const v=tab?sessionStorage.getItem(tabKey):localStorage.getItem(recentKey);
   if(v!==null&&ids.includes(+v))return +v
  }catch{}
  return tab?pick():0
 }
 function mark(i){
  try{sessionStorage.setItem(tabKey,i)}catch{}
  try{localStorage.setItem(recentKey,i)}catch{
   try{sessionStorage.setItem(localChoice,i);return true}catch{return false}
  }
  try{sessionStorage.removeItem(localChoice)}catch{}
  return true
 }
 function fallback(){
  try{
   const v=sessionStorage.getItem(localChoice);
   if(v!==null&&ids.includes(+v))return +v
  }catch{}
  return null
 }
 function info(i){
  try{
   const m=JSON.parse(localStorage.getItem(metaKey(i)));
   if(m&&typeof m.name==='string')return {name:m.name.slice(0,24),when:Number.isFinite(m.when)?m.when:0}
  }catch{}
  return {name:label(i),when:0}
 }
 function touch(i,name=info(i).name){
  try{localStorage.setItem(metaKey(i),JSON.stringify({name,when:Date.now()}))}catch{}
 }
 function body(i){
  const v=localStorage.getItem(tripKey(i));
  return i===0&&v===null&&!localStorage.getItem(saveKey+'.retired')?localStorage.getItem(legacyKey):v
 }
 function read(i){
  const raw=body(i);if(raw===null)return null;
  let s=null;
  try{s=validateRoad(JSON.parse(raw))}catch{}
  return {i,raw,...info(i),detail:s?summary(s):'',valid:!!s,hard:!!s?.vigil}
 }
 function summary(s){return (s.vigil?'硬核':'舒适')+'　·　'+(turnouts[s.detour-1]?.name||regions[s.site][0])+'　·　第 '+s.day+' 天　·　'+String(s.hour).padStart(2,'0')+':00'}
 function list(){return ids.map(read).filter(Boolean)}
 function download(raw,name){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}));a.download=name+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }
 function fail(message=failed){$('tripStatus').textContent=message;return false}
 function reset(){
  generation++;prompt=null;$('tripEditor').hidden=true;$('tripShelf').hidden=false;
  $('tripFile').value='';$('tripStatus').textContent=''
 }
 function render(){
  reset();
  const holder=$('tripList');holder.replaceChildren();
  try{cards=list()}catch{cards=[];fail('无法访问浏览器存储，请检查本机权限。')}
  $('tripCount').textContent=cards.length+' / '+ids.length;
  if(!cards.length)holder.textContent='还没有旅程。可从松岭出发，或从旧版游戏导出 JSON 后在这里导入。';
  for(const c of cards){
   const el=document.createElement('article'),active=c.i===activeTrip;
   el.dataset.slot=c.i;el.dataset.mode=c.hard?'hard':'comfort';el.className=active?'current':'';
   el.innerHTML='<span class="tripNo"></span><div class="tripInfo"><strong></strong><small></small><time></time></div><div class="tripActions"></div>';
   el.firstChild.textContent=String(c.i+1).padStart(2,'0');
   el.querySelector('strong').textContent=c.name;
   el.querySelector('small').textContent=c.detail||'无法读取 · 可导出原件';
   el.querySelector('time').textContent=(active?'当前旅程　':'')+(c.when?new Date(c.when).toLocaleString('zh-CN',{hour12:false}):'');
   for(const [op,text] of [['load','载入'],['fork','复制为硬核'],['rename','改名'],['export','导出'],['delete','删除']]){
    if(op==='fork'&&(c.hard||!c.valid))continue;
    if(recoveryOnly&&op!=='export'||active&&(op==='delete'||op==='load')||!c.valid&&op==='load')continue;
    const button=document.createElement('button');
    button.type='button';button.dataset.trip=op;button.textContent=text;
    button.onclick=()=>action(c,op);el.lastChild.append(button)
   }
   holder.append(el)
  }
  requestAnimationFrame(()=>{if(dialog.open)$('tripScroll').hidden=holder.scrollHeight<=holder.clientHeight})
 }
 function open(recover=false){
  if(sceneTrial){$('bootReturn').click();return}
  recoveryOnly=recover;
  $('tripNew').hidden=$('tripImport').hidden=recover;
  render();if(!dialog.open)dialog.showModal()
 }
 function chooseMode(hard){
  prompt.hard=hard;
  for(const option of $('tripModes').querySelectorAll('[data-hard]'))
   option.setAttribute('aria-pressed',String(option.dataset.hard===String(hard)));
  $('tripConfirm').textContent=hard?'开始硬核旅程':'开始旅程'
 }
 function edit(op,title,detail,c=null,data=null){
  prompt={op,c,data};$('tripShelf').hidden=true;$('tripEditor').hidden=false;
  $('tripTitle').textContent=title;$('tripInfo').textContent=detail;$('tripStatus').textContent='';
  $('tripConfirm').textContent=({create:'开始旅程',fork:'复制并载入',import:'导入并载入',rename:'保存名称',delete:'确认删除'})[op];
  $('tripConfirm').classList.toggle('danger',op==='delete');
  $('tripBackup').hidden=op!=='delete';$('tripName').hidden=op==='delete';
  $('tripName').value=c?.name||label(ids.find(i=>!cards.some(k=>k.i===i)));
  $('tripModes').hidden=op!=='create';
  if(op==='create')chooseMode(false);
  if(op==='fork')$('tripName').value=('硬核 · '+c.name).slice(0,24);
  if(op==='delete')$('tripCancel').focus();else $('tripName').select()
 }
 function unchanged(c){
  if(body(c.i)===c.raw)return true;
  render();return fail('其他页面已更改此旅程。请重新选择。')
 }
 function action(c,op){
  try{
   if(op==='export')return download(c.raw,c.name+(c.valid?'':'-原始档'));
   if(!unchanged(c))return;
   if(op==='load')return enter(c);
   if(op==='fork'){
    if(cards.length===ids.length)return fail('六个位置都已使用。请先导出备份并留出一个空位。');
    return edit('fork','复制「'+c.name+'」到空位',c.detail+'。保留房车、摆设、库存、收藏和天数。原旅程不变，新档从平静期开始。首次风暴在 72 个游戏小时后，此后每 3～5 天一次，提前 12 小时预警。',c)
   }
   edit(op,op==='delete'?'删除「'+c.name+'」？':'修改旅程名称',(c.detail||'无法读取的旅程')+(op==='delete'?'。删除后无法撤销，建议先导出备份。':''),c)
  }catch{fail()}
 }
 function create(data=null){
  if(cards.length===ids.length)return fail('旅程位置已满，请先备份并删除一段不再需要的旅程。');
  if(data)edit('import','导入旧旅程',summary(data)+'。将使用独立空位。',null,data);
  else edit('create','从松岭隘口出发','第 1 天，清晨 08:00。新旅程将使用独立空位。')
 }
 // A stale tab must not overwrite a newer revision just because the player wants to leave.
 function flush(){
  if(activeTrip<0||protectedRoad!==null)return true;
  return saveRoad()||fail(roadConflict?'其他页面已修改旅程，请先导出本页进度。':failed)
 }
 // Bind the one-shot handoff to the selected JSON, not just a reusable slot.
 // Reserve it before creating a body so a failed retry cannot consume two slots.
 function enter(c,name,source){
  const creating=name!==undefined,switchPage=!change;
  if(leavingTrip||!creating&&(!flush()||!unchanged(c)))return;
  if(switchPage){
   try{sessionStorage.setItem(nextKey,c.i+'\n'+(c.fresh?'new\n':'')+c.raw)}
   catch{return fail('本页临时空间不足或不可用。请腾出空间后重试，或返回主菜单操作。')}
  }
  try{
   if(creating){
    if(source&&!unchanged(source))return;
    if(body(c.i)!==null){render();return fail('其他页面已使用该位置。请重新选择。')}
    localStorage.setItem(tripKey(c.i),c.raw);touch(c.i,name)
   }
   if(!unchanged(c))return;
   if(change){boardingNow=!!c.fresh;return change(c)}
   leavingTrip=true;location.reload()
  }finally{
   if(switchPage&&!leavingTrip)try{sessionStorage.removeItem(nextKey)}catch{}
  }
 }
 function start(hard=false){
  open();create();
  if(!prompt)return;
  if(hard)chooseMode(true);
  else if(!cards.length)confirm()
 }
 function confirm(){
  if(!prompt||leavingTrip)return;
  const {op,c,data}=prompt,name=$('tripName').value.trim();
  try{
   if(c&&!unchanged(c))return;
   if(op!=='delete'&&!name)return fail('请输入旅程名称。');
   if(op==='rename'){
    localStorage.setItem(metaKey(c.i),JSON.stringify({name,when:c.when}));render();return
   }
   if(op==='delete'){
    if(c.i===activeTrip)return;
    // Retire the legacy fallback without ever erasing the original v2.
    if(c.i===0&&localStorage.getItem(legacyKey)!==null)localStorage.setItem(saveKey+'.retired','1');
    localStorage.removeItem(tripKey(c.i));localStorage.removeItem(metaKey(c.i));
    render();return
   }
   // A fork never flushes or rewrites its source, even when it is the
   // current journey. Do not carry an unsaved or conflicted page across.
   if(op==='fork'&&c.i===activeTrip){
    if(!savedOK||protectedRoad!==null||!checkRoadRevision())return fail('请先保存当前旅程或导出备份。')
   }else if(!flush())return;
   const i=ids.find(n=>body(n)===null);
   if(i===undefined)return fail('旅程位置已满，请返回列表。');
   let state=data||newRoad();
   if(op==='fork'){
    state=watchRun.start(validateRoad(JSON.parse(c.raw)))
   }else if(op==='create'&&prompt.hard)watchRun.start(state);
   enter({i,raw:JSON.stringify(state),fresh:op==='create'},name,op==='fork'?c:null)
  }catch{fail()}
 }
 dialog.innerHTML='<div class="tripTop"><div><small>07　 /　 旅途记录　　<span id="tripCount"></span></small><h2 id="tripHeading">存档管理</h2></div><button id="tripBack">返回　×</button></div>'+
 '<div id="tripShelf"><div id="tripList" tabindex="0" aria-label="旅程列表"></div><small id="tripScroll" hidden>↕　滚动查看其他旅程</small><div class="tripButtons"><button id="tripNew">＋　新旅程</button><button id="tripImport">导入旧旅程</button><input id="tripFile" type="file" accept=".json,application/json" hidden></div><p>存档保存在此浏览器。移动文件或更新版本前，请逐一导出备份。</p></div>'+
 '<div id="tripEditor" hidden><h3 id="tripTitle"></h3><p id="tripInfo"></p><div id="tripModes" role="group" aria-label="旅程玩法" hidden><button type="button" data-hard="false"><strong>舒适生存</strong><small>每处驻地首轮结束后，是否再开一轮由你决定。</small></button><button type="button" data-hard="true"><strong>硬核挑战</strong><small>每 3～5 天一次灾害，提前 12 小时预警。失守需抢修，家具和装修保留。</small></button><small>两种旅程分别保存。车内始终安全，只有主动耗时的行动会推进旅程。</small></div><input id="tripName" aria-label="旅程名称" maxlength="24" autocomplete="off"><div class="tripButtons"><button id="tripConfirm"></button><button id="tripBackup">导出备份</button><button id="tripCancel">取消</button></div></div><div id="tripStatus" role="alert"></div>';
 for(const option of $('tripModes').querySelectorAll('[data-hard]'))option.onclick=()=>chooseMode(option.dataset.hard==='true');
 $('tripNew').onclick=()=>create();$('tripConfirm').onclick=confirm;$('tripCancel').onclick=render;
 $('tripBackup').onclick=()=>action(prompt.c,'export');
 $('tripName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();confirm()}};
 $('tripBack').onclick=()=>prompt?render():dialog.close();
 dialog.oncancel=e=>{if(prompt){e.preventDefault();render()}};
 dialog.onclose=()=>{generation++;cards=[];prompt=null};
 dialog.addEventListener('keydown',e=>e.stopPropagation());
 $('tripImport').onclick=()=>$('tripFile').click();
 $('tripFile').onchange=async e=>{
  const file=e.target.files[0],request=++generation;e.target.value='';
  if(!file||recoveryOnly)return;
  try{
   if(file.size>3000000)throw Error();
   const data=validateRoad(JSON.parse(await file.text()));
   if(dialog.open&&request===generation&&!prompt)create(data)
  }catch{if(dialog.open&&request===generation&&!prompt)fail(invalid)}
 };
 function consume(){
  let intent;
  try{intent=sessionStorage.getItem(nextKey)}catch{return null}
  if(intent===null)return null;
  try{
   sessionStorage.removeItem(nextKey);
   if(!/^[0-5]\n/.test(intent))return false;
   // activateJourney compares the bytes and validates them before entering.
   boardingNow=intent.startsWith('new\n',2);
   return {i:+intent[0],raw:intent.slice(boardingNow?6:2)}
  }catch{return false}
 }
 return {open,create,start,consume,mark,pick,fallback,read,list,summary,download,touch,onSelect:fn=>change=fn}
})();
