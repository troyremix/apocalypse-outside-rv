// A contact sheet is separate from K's six rolling snapshots. A preview
// never touches storage. All edits below go through the active slot guard.
const homeAlbum=(()=>{
 const album=dayPlanMod.album,frames=album.frames,dialog=document.createElement('dialog');
 dialog.id='homeAlbum';dialog.setAttribute('aria-labelledby','familyTitle');document.body.append(dialog);
 const q=sel=>dialog.querySelector(sel),h=escHTML;
 const when=p=>'第 '+p.day+' 天 · '+dayHours(p.hour);
 const button=(key,label,className='',extra='')=>'<button type="button" data-print="'+key+'" class="'+className+'" '+extra+'>'+label+'</button>';
 let view=null,request=null;
 const live=v=>v&&v===view&&dialog.open&&v.owner===S;
 const roll=()=>S.homePrints;
 const selected=()=>view.index<0?view.preview:roll()[view.index];
 function message(text,warning=false){
  const status=q('.paStatus');if(!status)return;
  status.textContent=text;status.classList.toggle('paError',warning)
 }
 function show(first=false){
  if(inMotion||S.travel||flight.active||tour.active||dialog.open)return;
  const back=book.open?bookTab:'',quiet=hiddenUI();
  if(terminal&&!back)return;
  if(quiet)silent(false);
  if(back)closeModal();
  release();clear();terminal=true;
  view={owner:S,back,quiet,index:-1,frame:first?0:roll()[0]?.frame||0,position:36,preview:null,remove:false,editing:false,working:false,cache:new Map()};
  dialog.showModal();selectFrame(view.frame);cue('printPaper')
 }
 function exit(){
  const old=view;if(!old)return;
  view=request=null;dialog.close();dialog.replaceChildren();dialog.classList.remove('paBig');
  terminal=false;clear();canvas.focus();cue('printPaper');
  if(old.back&&old.owner===S)showBook(old.back);
  else if(old.quiet)silent(true)
 }
 function selectFrame(frame,again=false){
  const v=view;if(!live(v)||v.working||!frames[frame])return;
  dialog.scrollTop=0;
  v.frame=frame;v.index=-1;v.position=36;v.editing=v.remove=false;
  v.preview=again?null:v.cache.get(frame);
  if(v.preview){request=v.ticket=null;paint();return}
  // Superseded exposures must not be able to come back to another lens.
  v.cache.delete(frame);request={v,frame};v.ticket=request;paint();message('正在取景…')
 }
 function fileData(blob){
  return new Promise((done,fail)=>{
   const reader=new FileReader();
   reader.onload=()=>done(reader.result);reader.onerror=()=>fail(Error('读取相纸失败。'));reader.readAsDataURL(blob)
  })
 }
 async function encode(c){
  let type='image/webp';
  for(const quality of [.88,.77,.64,.51,.38,.27,.18]){
   const b=await new Promise(resolve=>c.toBlob(resolve,type,quality));
   if(!b||b.type!==type){type='image/jpeg';continue}
   if(b.size*4/3>album.bytes-30)continue;
   const src=await fileData(b);if(album.picture(src))return src
  }
  throw Error('这张照片细节太多，请换个机位再拍。')
 }
 // Run after drawing the player's frame. Only the projection and the
 // camera transform change for this extra pass, never the player or clock.
 // A 16:9 projection fills the buffer, then the print normalises its shape.
 // This also keeps portrait and ultrawide photos aligned with desktop prints.
 async function expose(){
  const job=request;request=null;if(!job)return;
  const {v,frame}=job;if(!live(v))return;
  const previous={position:cam.position.clone(),rotation:cam.rotation.clone(),fov:cam.fov,aspect:cam.aspect};
  const print=album.stamp(S,frame,spotName(),currentWeather());
  const c=document.createElement('canvas');
  try{
   try{
    const [,x,y,z,a,b,f]=frames[frame];
    cam.position.set(x,y,z);cam.rotation.set(b,a,0,'YXZ');
    cam.aspect=16/9;cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld();
    draw();
    c.width=1216;c.height=684;
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(canvas,0,0,c.width,c.height)
   }finally{
    cam.position.copy(previous.position);cam.rotation.copy(previous.rotation);cam.fov=previous.fov;
    cam.aspect=previous.aspect;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   }
   if(!live(v)||job!==v.ticket)return;
   const src=await encode(c);if(!live(v)||job!==v.ticket)return;
   v.ticket=null;v.preview={...print,src};v.cache.set(frame,v.preview);
   if(v.index===-1)paint()
  }catch{
   if(!live(v)||job!==v.ticket)return;
   v.ticket=null;paint();message('这次未能成像。已收藏的照片都在，可重新取景。',true)
  }
 }
 function reference(){
  const p=selected(),a=roll().find(x=>x.frame===view.frame&&x.anchor);
  return p&&a&&a!==p&&a.src!==p.src?a:null
 }
 function cameraBar(){
  return frames.map(([name],i)=>{
   const n=roll().filter(x=>x.frame===i).length;
   return button('lens',name+(n?'<small>'+n+'</small>':''),'','data-index="'+i+'" aria-pressed="'+(view.frame===i)+'"')
  }).join('')
 }
 function strip(){
  const v=view;
  const print=(p,i)=>button('pick',
   (p?'<img draggable="false" alt="" src="'+p.src+'">':'<i></i>')+
   '<span>'+(i===-1?'此刻':(p.anchor?'◇ ':'')+p.day+' 天 · '+dayHours(p.hour))+'</span>',
   'paThumb','data-index="'+i+'" aria-pressed="'+(v.index===i)+'" aria-label="'+(i===-1?'查看此刻的取景':h((p.anchor?'对照 · ':'')+when(p)+' '+p.note))+'"');
  return print(v.preview,-1)+roll().map((p,i)=>p.frame===v.frame?print(p,i):'').join('')
 }
 function photo(p,a){
  if(!p)return '<div class="paEmpty">'+svg('camera')+'<span>'+ (view.ticket?'正在取景':'未能成像')+'</span></div>';
  const edge=(l,r)=>'<div class="paEdges"><span>'+h(l)+'</span><span>'+h(r)+'</span></div>';
  return '<img draggable="false" class="paStill" src="'+p.src+'" alt="'+h(p.place+' '+when(p)+' '+p.note)+'">'+(a?
   '<img draggable="false" class="paStill paFirst" src="'+a.src+'" alt="对照 · '+h(a.place+' '+when(a)+' '+a.note)+'">'+
   edge('对照　'+when(a),when(p))+'<div class="paBar" aria-hidden="true"><span>‹　›</span></div>'+
   '<input id="printSplit" type="range" min="0" max="100" value="'+view.position+'" aria-label="拖动分界线，向右看对照，向左看所选照片">':edge('',when(p)))
 }
 function side(p,a){
  const v=view;
  if(!p)return '<h3>取景本</h3><p>你可以给这辆车留一张照片。以后再来，无论窗外是什么天气，这里都会从同一个角度看过去。</p>'+button('again','重新取景');
  const fact=(title,val,prior)=>'<div><span>'+title+'</span><strong>'+(a?prior+'<em>→</em>':'')+val+'</strong></div>';
  const slot=v.index===-1,done=roll().findIndex(x=>x.src===p.src&&x.frame===v.frame);
  const head='<small>'+(slot?(done>=0?'此刻 · 已收藏':'此刻 · 未收藏'):p.anchor?'这张已用作对照':'已收藏')+'</small><h3>'+h(p.place)+'</h3><p>'+h(when(p))+'<br>'+h(p.weather)+'</p>';
  const memo=v.editing||(slot&&done<0)?
   '<label class="paLabel" for="printNote">给这张照片写句话</label><input id="printNote" maxlength="40" placeholder="随手记下今天的小事" value="'+h(v.editing?v.draft:p.note)+'" autocomplete="off">':
   (p.note?'<div class="paNote">'+h(p.note)+'</div>':'');
  const reference=a?'<div class="paFrom">对照　'+h(a.place+' · '+when(a))+(a.note?'<br>'+h(a.note):'')+'</div>':'';
  const data='<div class="paData">'+fact('已装设备',p.gear,a?.gear)+fact('食材',p.food,a?.food)+fact('净水',p.water,a?.water)+'</div>';
  const magnet=v.index>=0&&S.magnets.some(m=>m.id===dayPlanMod.magnets.photoId(S,v.index));
  const main=v.editing?button('write','保存题字','paGold')+button('cancel','取消'):
   v.remove?'<p>'+(magnet?'冰箱门上的这一张也会取下。':'')+'取下后，存档中将不再保留这张照片。</p>'+button('remove','确认取下','paWarn')+button('cancel','保留'):
   slot?(done>=0?button('kept','已收藏 · 查看','paGold','data-index="'+done+'"'):button('save','收进相册','paGold'))+button('again','重新取景'):
   button('mount',magnet?'在冰箱门上':'贴上冰箱','paGold')+(p.anchor?'':button('pin','用作对照'))+button('edit',p.note?'改题字':'题字')+button('ask','取下','paQuiet');
  return head+reference+data+memo+'<div class="paActions">'+main+'</div>'
 }
 function paint(){
  const v=view;if(!live(v))return;
  const p=selected(),a=reference(),big=dialog.classList.contains('paBig');
  const full=roll().length===album.limit;
  const advice=a?'拖动照片看变化。左侧是对照，右侧是所选照片。':
    v.index<0?'每个机位收下的第一张照片会成为对照。回到这里，就能看看家里的变化。':'点下方「此刻」，看看从这里望出去的今天。';
  dialog.innerHTML='<div class="paTop"><div><span>07　/　成长相册</span><h2 id="familyTitle">我们的家</h2></div>'+
   '<div class="paTabs" aria-label="选择机位">'+cameraBar()+'</div>'+
   '<div class="paTopRight"><span>'+roll().length+' / '+album.limit+'</span>'+button('close',svg('close'),'paClose','aria-label="合上相册"')+'</div></div>'+
   '<div class="paPage"><div class="paLeft"><div class="paMount"><div class="paPicture" style="--splice:'+v.position+'%">'+photo(p,a)+'</div></div>'+
    '<div class="paUnder"><small>'+(a?'左右拖动 · 比较两张照片':'固定机位　 /　'+frames[v.frame][0])+'</small>'+
     (p?button('big',big?'返回':'放大')+(a?button('single','单张'):'')+button('export',a?'导出对照':'导出照片'):'')+'</div></div>'+
    '<aside class="paSide">'+side(p,a)+'</aside></div>'+
   '<div class="paRoll" aria-label="当前机位的照片">'+strip()+'</div>'+
   '<div class="paStatus" role="status" aria-live="polite"></div>';
  if(v.index<0&&full)message('已收满八张。照片不会自动替换。请先导出，再自行取下旧照。');
  else if(storedTrip||fieldTrial||rigPreview)message('参观或试装期间可以取景和导出，不能改动正式相册。');
  else message(advice);
  const rail=q('.paRoll'),chosen=rail.querySelector('[aria-pressed=true]');
  if(chosen)rail.scrollLeft=Math.max(0,chosen.offsetLeft-rail.offsetLeft-rail.clientWidth/2+chosen.offsetWidth/2);
  if(v.editing)q('#printNote').focus({preventScroll:true});
  if(v.index===-1&&v.preview&&roll().some(x=>x.src===v.preview.src))q('.paStatus').textContent='这张照片已收藏。选「重新取景」可以再拍一张。'
 }
 // A new arrangement is visible in the galley and aisle. Do not keep
 // presenting their old negatives as the current view after returning.
 function clearDoorViews(v){
  v.cache.delete(2);v.cache.delete(3);
  if(v.frame>=2)v.preview=null
 }
 function save(change){
  const v=view,p=selected();if(!live(v)||!p)return;
  if(storedTrip||fieldTrial||rigPreview||protectedRoad!==null){message('回到自己的正式旅程才能收藏或改动。可先导出这张照片。',true);return}
  if(v.index===-1&&change!=='keep'||v.index>=0&&change==='keep')return;
  const old=roll(),note=album.title(q('#printNote')?.value??p.note);
  try{
   const rows=album.edit(old,change,change==='keep'?{...p,note}:note,v.index);
   const layout=S.magnets;
   if(change==='remove')S.magnets=dayPlanMod.magnets.detach(layout,dayPlanMod.magnets.photoId(S,v.index));
   S.homePrints=rows;
   if(!saveRoad()){
    S.homePrints=old;S.magnets=layout;message(roadConflict?'另一页已保存。当前相册未改动，请先备份旅程。':'未能保存，相册保持原样。可先导出照片或备份旅程。',true);return
   }
   if(change==='keep'){v.index=0;v.preview.note=note}
   if(change==='remove'||change==='caption'){
    if(layout.some(m=>m.id===100+old.length-v.index))clearDoorViews(v);
    if(change==='remove')v.index=-1
   }
   v.remove=v.editing=false;paint();cue(change==='keep'?'printShutter':'printPaper');
   if(v.index===-1&&!v.preview){selectFrame(v.frame);return}
   message(({keep:'已收藏。下次再来，从同一个角度拍下新的变化。',pin:'这张照片现在是此机位的对照。',remove:'已取下照片。',caption:'题字已保存。'})[change])
  }catch(e){message(e.message,true)}
 }
 async function exportPrint(pair){
  const v=view;if(!live(v)||v.working)return;
  const p=selected(),a=pair?reference():null;if(!p)return;
  const rows=a?[a,p]:[p],frame=v.frame;
  const note=q('#printNote')?.value;
  v.working=true;message('正在冲印…');
  try{
   const c=document.createElement('canvas');c.width=1320;c.height=164+rows.length*812;
   const ink=c.getContext('2d');
   const imgs=await Promise.all(rows.map(async r=>{const image=new Image();image.src=r.src;await image.decode();return image}));
   if(!live(v)||p!==selected())return;
   ink.fillStyle='#ece4d2';ink.fillRect(0,0,c.width,c.height);
   ink.fillStyle='#353a30';ink.font='bold 48px SimSun,serif';ink.fillText('我 们 的 家',52,83);
   ink.font='27px Microsoft YaHei';ink.textAlign='right';ink.fillText('07 号房车　 /　'+frames[frame][0],1268,81);
   rows.forEach((item,i)=>{
    const y=124+i*812;
    ink.drawImage(imgs[i],52,y,1216,684);ink.textAlign='left';
    ink.fillStyle='#34382f';ink.font='bold 30px Microsoft YaHei';ink.fillText(when(item)+'　 /　'+item.place,52,y+735,685);
    ink.textAlign='right';ink.fillStyle='#665c48';ink.font='26px Microsoft YaHei';ink.fillText(item.weather,1268,y+735,494);
    const line=(item===p&&note!=null?album.title(note):item.note)||'已装设备 '+item.gear+'　·　食材 '+item.food+'　·　净水 '+item.water;
    ink.textAlign='left';ink.font='27px SimSun,serif';ink.fillText(line,52,y+780,1216)
   });
   const blob=await new Promise(done=>c.toBlob(done,'image/png'));if(!live(v)||!blob||p!==selected())return;
   const link=document.createElement('a');link.download='我们的家-'+frames[frame][0]+'-第'+p.day+'天'+(a?'-对照':'')+'.png';
   link.href=URL.createObjectURL(blob);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),25000);
   message('已生成照片，请查看浏览器的下载列表。')
  }catch{if(live(v))message('未能冲印，请重新取景或查看备份。',true)}
  finally{v.working=false}
 }
 function big(){
  if(!selected())return;
  dialog.classList.toggle('paBig');paint();dialog.scrollTop=0;
  (q('#printSplit')||q('[data-print="big"]')).focus({preventScroll:true})
 }
 function choose(i){
  if(i===-1&&!view.preview){selectFrame(view.frame);return}
  if(i>=0&&roll()[i]?.frame!==view.frame)return;
  view.index=i;view.editing=view.remove=false;view.position=36;paint();cue('printPaper');dialog.scrollTop=0
 }
 dialog.addEventListener('input',e=>{
  if(e.target.id==='printSplit'){
   view.position=+e.target.value;
   q('.paPicture').style.setProperty('--splice',view.position+'%')
  }else if(e.target.id==='printNote'){
   if(view.index===-1&&view.preview)view.preview.note=e.target.value;
   else if(view.editing)view.draft=e.target.value
  }
 });
 dialog.addEventListener('click',e=>{
  const b=e.target.closest('[data-print]');if(!b||!live(view))return;
  const i=Number(b.dataset.index),v=view;
  switch(b.dataset.print){
   case 'close':exit();break;
   case 'lens':selectFrame(i);cue('printPaper');break;
   case 'pick':case 'kept':choose(i);break;
   case 'again':selectFrame(v.frame,true);break;
   case 'save':save('keep');break;
   case 'mount':{
    if(v.index<0||v.working)return;
    const id=dayPlanMod.magnets.photoId(S,v.index),layout=S.magnets;
    const resume=()=>{
     if(v.owner!==S)return;
     if(layout!==S.magnets)clearDoorViews(v);
     release();terminal=true;view=v;dialog.showModal();paint()
    };
    dialog.close();view=request=null;terminal=false;
    if(!fridgeCollection.visit(id,resume))resume();
    break
   }
   case 'pin':save('pin');break;
   case 'edit':v.editing=true;v.draft=selected().note;paint();break;
   case 'write':save('caption');break;
   case 'ask':v.remove=true;paint();q('[data-print="cancel"]').focus({preventScroll:true});break;
   case 'cancel':v.remove=v.editing=false;paint();break;
   case 'remove':if(v.remove&&e.detail<2)save('remove');break;
   case 'big':big();break;
   case 'export':exportPrint(true);break;
   case 'single':exportPrint(false);break
  }
 });
 function back(){
  if(dialog.classList.contains('paBig'))big();
  else if(view?.remove||view?.editing){view.remove=view.editing=false;paint()}
  else exit()
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();back()});
 dialog.addEventListener('close',()=>{if(!dialog.open){view=request=null;dialog.replaceChildren()}});
 dialog.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.isComposing)return;
  if(e.code==='Enter'&&e.target.id==='printNote'){e.preventDefault();if(!e.repeat)save(view.index<0?'keep':'caption')}
 });
 return {show,expose,get open(){return dialog.open},get pending(){return !!request}}
})();
