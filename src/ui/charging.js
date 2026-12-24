// The charging bench shares the journal's transactions, save and wallet.
// The only transient state here is the player's selection.
const usbDesk={shop:false,port:0,cable:'',saved:null,elapsed:0,lean:false};
const usbNames={mac:'剪辑旅拍',ipad:'翻看地图',iphone:'拍窗外',buds:'听播客',max:'听专辑'};
const usbButton=(label,action,style='',disabled=false)=>btn(label,'usbUI',action,style,disabled);
function usbEntry(){
 const m=usbMeter();
 return rowBox('bolt','数码充电',m.hub?m.hub.name+'　·　'+m.total+' W '+m.status+'　·　'+m.ports.filter(p=>p.device).length+' 台已接线':'双口到五口快充 · USB-C 线材 · 五台随身设备',navTo(m.hub?'管理充电':'选购充电器','usb',true))
}
function usbOpen(){
 Object.assign(usbDesk,{shop:!S.usb.hub,port:0,cable:''})
}
function usbCount(id,except=-1){
 return S.usb.cables[id]-S.usb.links.filter((l,i)=>i!==except&&l.cable===id).length
}
function usbSelect(){
 const t=usbDesk, link=S.usb.links[t.port];
 if(!link){t.port=0;t.cable='';return}
 if(link.cable)t.cable=link.cable;
 if(!t.cable||usbCount(t.cable,t.port)<1)
  t.cable=Object.keys(usbCables).reverse().find(id=>usbCount(id,t.port)>0)||''
}
// Capture the game canvas directly after rendering. The journal and HUD are
// HTML, so they can stay open without ever getting into the photograph.
let phoneShot=null;
function savePhoneShot(){
 const {owner,button}=phoneShot;phoneShot=null;
 button.disabled=false;
 if(owner!==S||!book.open||bookTab!=='usb'||!button.isConnected||document.hidden)return;
 const u=S.usb,old=u.wallpaper,charge=u.battery.iphone;
 let result;
 try{
  if(!canvas.width||!canvas.height||renderer.getContext().isContextLost())throw Error();
  const shot=document.createElement('canvas'),w=shot.width=294,h=shot.height=626;
  const scale=Math.min(canvas.width/w,canvas.height/h);
  shot.getContext('2d').drawImage(canvas,(canvas.width-w*scale)/2,(canvas.height-h*scale)/2,w*scale,h*scale,0,0,w,h);
  let wallpaper=shot.toDataURL('image/jpeg',.83);
  if(wallpaper.length>=96000)wallpaper=shot.toDataURL('image/jpeg',.57);
  result=chargingMod.usbAction(S,'use:iphone',ok=>{if(!ok)throw Error()},{wallpaper});
  if(!storedTrip&&!fieldTrial&&!saveRoad())throw Error()
 }catch{
  u.wallpaper=old;u.battery.iphone=charge;
  renderBook('没有保存照片，原壁纸和电量已保留。请检查本机存档空间。',true,true);return
 }
 cue('phone');renderBook(result.line,false,true)
}
function usbClick(action,button){
 const [verb,id]=action.split(':'),t=usbDesk;
 const redrawPage=()=>renderBook('',false,true);
 if(action==='listen')return earphones.open();
 if(action==='use:iphone'){
  if(phoneShot)return;
  if(!S.usb.battery.iphone)return renderBook('随身手机没电了，先接线充一会儿。',true,true);
  button.disabled=true;phoneShot={owner:S,button};return
 }
 if(verb==='floor'){
  const previous=S.usb.floor;
  if(id===String(previous))return;
  try{
   const result=transact('usb',action);
   if(!storedTrip&&!fieldTrial&&!saveRoad()){
    S.usb.floor=previous;
    sayRoad('留电设置未能保存，已恢复原档位。请先到旅记备份。',true)
   }else{cue(result.tone);sayRoad(result.line)}
   book.querySelector('.usbGuard [aria-pressed="true"]')?.focus({preventScroll:true})
  }catch(e){sayRoad(e.message,true)}
  return
 }
 if(verb==='view'){
  closeModal();release();
  const portrait=innerWidth<innerHeight;
  teleport('walk',()=>{usbDesk.lean=true},portrait?[-1.19,1.16,-.34,.10,-.45,65]:[-1.17,1.12,-.43,.14,-.472,36]);
  return
 }
 if(verb==='browse'){t.shop=id==='shop';renderBook();return}
 if(verb==='port'){t.port=Number(id);t.cable='';return redrawPage()}
 if(verb==='wire'){
  t.cable=id;
  const device=S.usb.links[t.port].device;
  if(!device)return redrawPage();
  action='link:'+t.port+':'+device+':'+id
 }
 if(verb==='plug')action='link:'+t.port+':'+id+':'+t.cable;
 const hubChange=(verb==='buy'||verb==='equip')&&Object.hasOwn(usbHubs,id);
 if(hubChange&&S.usb.hub!==id&&(verb==='equip'||S.bag.cash>=discount(usbHubs[id].price))){
  Object.assign(t,{shop:false,port:0,cable:''});
  book.querySelector('.jScroll').scrollTop=0
 }
 if(verb==='auto'||verb==='unlink'){t.cable='';if(verb==='auto')t.port=0}
 roadAction('usb',action)
}

// Small product illustrations. The same shell is used in the shop and the live meter.
function usbShell(h,live=false){
 const mini=h.id==='mini', tall=h.id==='tower', q='usb-'+h.id;
 const [x,y,w,ht]=mini?[59,29,72,68]:tall?[59,9,78,98]:[33,38,124,58];
 const stops=mini?['#eddfc2','#c0ad8c','#937e62']:tall?['#8f9b98','#475652','#2e3937']:['#899198','#3b4246','#22292e'];
 const grad=(id,col)=>'<linearGradient id="'+q+id+'" x2=".85" y2=".65">'+col.map((c,i)=>'<stop offset="'+i/(col.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const fill=id=>'url(#'+q+id+')', lamp=mini?'#4e432f':'#eacd92';
 const port=(px,py,i)=>'<g transform="translate('+px+' '+py+')"><rect x="-9" y="-4" width="18" height="8" rx="4" fill="#151d1d" stroke="#d6c7ad" stroke-width=".8"/><path d="M-5 0H5" stroke="'+lamp+'" stroke-width="1.5"/><circle cx="0" cy="8" r="1.4" fill="#928974" '+(live?'data-usb-dot="'+i+'"':'')+'/></g>';
 let sockets='';
 for(let i=0;i<h.ports.length;i++)sockets+=tall?port(i%2?16:-16,45+Math.floor(i/2)*21,i):port((i-(h.ports.length-1)/2)*(mini?28:34),ht-20,i);
 const screen=mini?'<text x="0" y="24" fill="'+lamp+'" text-anchor="middle" font-size="13" font-weight="600">65 W</text>':
 '<rect x="-28" y="8" width="56" height="20" rx="4" fill="#111918" stroke="#bdb7a5" stroke-opacity=".28"/><text x="0" y="22" font-size="12" fill="#c7e4cd" font-family="monospace" text-anchor="middle" '+(live?'data-usb-display':'')+'>'+h.watts+' W</text>';
 return '<svg class="usbShell" viewBox="0 0 200 132" aria-hidden="true"><defs>'+grad('wall',stops)+grad('face',[stops[0],stops[1],stops[1],stops[2]])+'</defs>'+
 '<ellipse cx="96" cy="111" rx="'+(w*.58)+'" ry="10" fill="#000" opacity=".23"/><g transform="translate('+x+' '+y+') skewY(5)">'+
 (mini?'<path d="M-12 20l-27-5v6l27 6m0 9l-27-5v6l27 6" fill="#aea692" stroke="#ddd1b8"/>':'<path d="M-4 35C-27 31 -24 63 -59 57" stroke="#151918" stroke-width="5" fill="none"/>')+
 '<path d="M12 0L-8 6Q-19 9 -19 18V'+(ht-4)+'Q-18 '+(ht+10)+' -6 '+(ht+7)+'L15 '+ht+'Z" fill="'+fill('wall')+'" stroke="#dbcfba" stroke-opacity=".42"/>'+
 '<rect width="'+w+'" height="'+ht+'" rx="11" fill="'+fill('face')+'" stroke="#ebe3d4" stroke-opacity=".65"/><rect x="4" y="4" width="'+(w-8)+'" height="'+(ht-8)+'" rx="8" fill="none" stroke="#23211e" stroke-opacity=".26"/><g transform="translate('+w/2+' 0)">'+screen+sockets+'</g></g></svg>'
}
function usbCableArt(id){
 const c={soft:'#dcc8a2',braid:'#a3b6ac',pro:'#959fa8'}[id];
 return '<svg class="usbWire" viewBox="0 0 98 64" aria-hidden="true"><g fill="none" stroke-width="5"><path d="M91 19H51C8 19 7 50 37 50S72 5 26 17Q6 24 7 59" stroke="#0007" stroke-width="8"/><path d="M91 19H51C8 19 7 50 37 50S72 5 26 17Q6 24 7 59" stroke="'+c+'"/><path d="M91 19H51C8 19 7 50 37 50S72 5 26 17Q6 24 7 59" stroke="#534e47" opacity=".3" stroke-dasharray="1 3"/></g><rect x="57" y="12" width="27" height="14" rx="3" fill="'+c+'"/><rect x="83" y="14" width="11" height="10" rx="2" fill="#dedad0"/><rect x="60" y="15" rx="2" width="19" height="8" fill="#303c39"/><text x="69" y="21" font-size="7" fill="#d2dfcc" text-anchor="middle">'+usbCables[id].watts+'</text></svg>'
}
function usbIcon(id){
 const paths={
  iphone:'M11 4h10q2 0 2 2v20q0 2-2 2H11q-2 0-2-2V6q0-2 2-2M14 7h4m-4 18h4',
  mac:'M5 22V9q0-2 2-2h18q2 0 2 2v13M2 22h28l-3 3H5zM14 23h4',
  ipad:'M9 4h14q2 0 2 2v20q0 2-2 2H9q-2 0-2-2V6q0-2 2-2M13 25h6',
  buds:'M4 15q0-4 4-4h16q4 0 4 4v5q0 6-6 6H10q-6 0-6-6zM4 16h24m-12 4h.1M10 8V5h3v3m6 0V5h3v3',
  max:'M5 18v-4a11 11 0 0 1 22 0v4M8 15q4-1 4 3v6q0 4-5 2l-2-1q-1-1-1-7zM24 15q-4-1-4 3v6q0 4 5 2l2-1q1-1 1-7z'
 };
 return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>'
}
function usbShop(){
 const u=S.usb;
 const buy=(x,owned=false,active=false)=>{
  const amount=discount(x.price);
  return owned?usbButton(active?'已启用':'换用','equip:'+x.id,'',active):
    usbButton('买'+(usbCables[x.id]?'一根':'入')+' · '+amount+' 路票','buy:'+x.id,'main',S.bag.cash<amount)
 };
 const hubs=Object.values(usbHubs).map(h=>{
  const own=u.owned.includes(h.id);
  return '<article>'+usbShell(h)+'<div><h3>'+h.name+' W</h3><p>'+h.ports.length+' × USB-C　·　'+({mini:'随身双口',desk:'桌面快充',tower:'五台同充'})[h.id]+'</p><small>各口 '+h.ports.join(' / ')+' W</small></div>'+buy(h,own,u.hub===h.id)+'</article>'
 }).join('');
 const wires=Object.values(usbCables).map(w=>'<article>'+usbCableArt(w.id)+'<div><h3>'+w.name+'</h3><p>'+w.watts+' W　·　空闲 '+usbCount(w.id)+' / '+u.cables[w.id]+'</p></div>'+buy(w)+'</article>').join('');
 return '<div class="usbHeading"><div><h3>选一台车载充电器</h3><p>每台附送一根 30 W 线。'+(u.hub?'换机后需要重新接线。':'买好点「一键配线」，就能给随身设备充电。')+'</p></div>'+
 usbButton('试听耳机','listen')+(u.hub?usbButton('返回充电台','browse:bench','chosen'):navTo('赚路票','trade'))+'</div>'+
 '<div class="usbGoods">'+hubs+'</div><div class="usbHeading"><h3>USB-C 数据线</h3><small>一口一线，拔下后可以再用。</small></div>'+
 '<div class="usbGoods usbCables">'+wires+'</div><p class="usbHint">想让便携工作本跑到 140 W？选 140 W 或 200 W 充电器的 C1 口，配 240 W 线。'+(u.hub?'充电器和闲置线材都会保留。':'五台数码设备已随车携带。')+' '+navTo('去交易','trade')+'</p>'
}
function usbGuard(u){
 const choices=chargingMod.usbFloors.map(n=>'<button data-do="usbUI" data-ref="floor:'+n+'" aria-pressed="'+(n===u.floor)+'" aria-label="'+(n?'为房车保留 '+n+' 点车电':'关闭快充留电')+'">'+(n||'关闭')+'</button>').join('');
 return '<div class="usbGuard"><div class="usbFloor"><strong>快充留电</strong><div role="group" aria-label="快充留电">'+choices+'</div></div>'+
  '<div class="usbAllowance"><div data-usb-budget></div><small data-usb-help></small></div></div>'
}
function usbPanel(){
 const u=S.usb,t=usbDesk,m=usbMeter(),h=m.hub;
 usbSelect();
 const port=t.port,current=m.ports[port],device=current.device;
 const tools=usbButton('一键配线','auto','main')+usbButton(u.paused?'恢复充电':'暂停充电','pause',u.paused?'chosen':'')+usbButton('模拟充 10 分钟','boost','',m.total===0);
 const head='<div class="usbHeading"><h3>'+h.name+' W　<small>'+h.ports.length+' 口</small></h3><div class="usbActions">'+usbButton('试听耳机','listen')+usbButton('近看实物','view')+usbButton('买充电器和线','browse:shop','chosen')+'</div></div>';
 const summary='<div class="usbMeter">'+usbShell(h,true)+'<div class="usbNumbers"><small>总输出　/　<span data-usb-stat></span></small><div><strong data-usb-total></strong> W <small> / '+h.watts+' W</small></div><div class="usbScale"><i data-usb-bar></i></div></div><div class="usbTools">'+tools+'</div></div>';
 const ports=m.ports.map((p,i)=>usbButton('<span>C'+(i+1)+' <small>'+h.ports[i]+' W</small></span><b data-usb-w="'+i+'"></b><small>'+(p.device?usbDevices[p.device].name:'空闲')+'</small>','port:'+i,i===port?'chosen':'')).join('');
 const wires=Object.values(usbCables).map(c=>{
  const count=usbCount(c.id,port);
  return usbButton('<span>'+c.name+'</span><small>'+c.watts+' W · '+(c.id===current.cable?'已接':count+' 根可用')+'</small>','wire:'+c.id,c.id===t.cable?'chosen':'',count===0)
 }).join('');
 const range=[0,5,10,20,30,45,60,80,100,120].filter(n=>n<h.ports[port]);
 if(current.limit&&!range.includes(current.limit))range.push(current.limit);
 const caps=range.map(n=>'<option value="'+n+'" '+(current.limit===n?'selected':'')+'>'+(n?n+' W':'自动')+'</option>').join('');
 const config='<div class="usbConfig"><div class="usbHeading"><h3>C'+(port+1)+' · 选择线材</h3><label>功率上限 <select aria-label="端口功率上限" data-usb-cap="'+port+'">'+caps+'</select></label></div><div class="usbWires">'+wires+'</div>'+
 (!t.cable?'<p>没有闲置线，先拔下其他设备或 '+usbButton('去买线','browse:shop','chosen')+'</p>':
 '<p class="usbReason" data-usb-reason></p>')+
 (device?'<div class="usbActions">'+usbButton('拔下 C'+(port+1),'unlink:'+port)+usbButton(u.priority===device?'取消优先':'优先给这台充','priority:'+(u.priority===device?'':device),u.priority===device?'chosen':'')+'</div>':'')+
 '<p class="usbHint">翻牌、喝茶时也充电，每秒模拟 1 分钟。每 25 Wh 用 1 车电，充满自动让出功率。</p></div>';
 const devices=Object.values(usbDevices).map(d=>{
  const i=m.ports.findIndex(p=>p.device===d.id),plugged=i>=0;
  const active=i===port;
  const label=active?'拔下':plugged?'看 C'+(i+1):device?'换接':'接入';
  const cmd=active?'unlink:'+port:plugged?'port:'+i:'plug:'+d.id;
  const icon=d.id==='iphone'&&u.wallpaper?'<details class="usbWall"><summary title="点按查看手机壁纸"><img data-phone-wall alt="随身手机壁纸" src="'+u.wallpaper+'"></summary></details>':usbIcon(d.id);
  return '<div class="usbDevice'+(active?' isSelected':'')+'" data-usb-device="'+d.id+'">'+icon+'<div class="usbName"><span>'+d.name+(u.priority===d.id?' <em>优先</em>':'')+'</span><div class="usbScale"><i></i></div><small></small></div><div class="usbDeviceOps">'+usbButton(label,cmd,plugged?'chosen':'',!plugged&&!t.cable)+usbButton(usbNames[d.id],'use:'+d.id,'quiet')+'</div></div>'
 }).join('');
 return head+summary+usbGuard(u)+'<div class="usbPorts">'+ports+'</div><div class="usbColumns">'+config+'<div class="usbList"><div class="usbHeading"><h3>随身设备</h3><small>选中 C'+(port+1)+' · 点设备右侧接线</small></div>'+devices+'</div></div>'
}
function usbPage(){
 return '<section class="usbPage">'+(usbDesk.shop||!S.usb.hub?usbShop():usbPanel())+'</section>'
}
book.addEventListener('change',e=>{
 if(bookTab==='usb'&&e.target.matches('[data-usb-cap]'))roadAction('usb','limit:'+e.target.dataset.usbCap+':'+e.target.value)
});
function usbRefresh(){
 const el=book.querySelector('.usbMeter');if(!el)return;
 const u=S.usb,m=usbMeter(),p=m.ports[usbDesk.port];
 const find=s=>book.querySelector('[data-usb-'+s+']');
 if(find('display'))find('display').textContent=m.total+' W';
 find('total').textContent=m.total;
 find('stat').textContent=m.status;
 const paid=u.reserve>0&&u.reserve<360?'<0.1':String(Math.floor(u.reserve/360)/10);
 find('budget').textContent='可用车电 '+Math.max(0,S.bag.energy-u.floor)+'　·　已付余量 '+paid+' Wh';
 find('help').textContent=u.paused?'已手动暂停，补电不会自动开启。':
  m.status==='留电待机'?'车电补到 '+(u.floor+1)+' 点或调低留电档位后继续。':
  m.status==='使用余量'?'只用已付余量，用完即停。':
  u.floor?'只限制快充，供暖和出行照常用电。':'可为供暖和出行留电，只限制快充。';
 find('bar').style.width=(100*m.total/m.hub.watts)+'%';
 const boost=book.querySelector('[data-ref="boost"]');if(boost)boost.disabled=m.total===0;
 m.ports.forEach((r,i)=>{
  find('dot="'+i+'"').setAttribute('fill',r.watts?'#a3f2cf':'#928974');
  find('w="'+i+'"').textContent=r.device?r.watts+' W':'—'
 });
 const reason=find('reason');
 if(reason)reason.textContent=p.device?usbDevices[p.device].name+' · '+p.watts+' W　'+p.reason:'选一台设备接入 C'+(usbDesk.port+1)+'，或点「一键配线」自动匹配。';
 for(const node of book.querySelectorAll('[data-usb-device]')){
  const id=node.dataset.usbDevice,link=m.ports.find(r=>r.device===id),battery=u.battery[id];
  node.querySelector('i').style.width=battery+'%';
  node.querySelector('small').textContent=battery+'%　'+(link?'C'+(m.ports.indexOf(link)+1)+' · '+(!link.watts?link.reason:link.watts+' W'+(link.watts>=25?' 快充':'')):'最高 '+usbDevices[id].watts+' W');
  node.querySelector('button.quiet').disabled=!battery
 }
}

// Leaning towards the stand is a temporary view. Stand up as soon as we walk.
function usbStepBack(moving,dt){
 if(!usbDesk.lean)return;
 if(player!=='walk'||inMotion||fridge||S.travel||flight.active||tour.active){usbDesk.lean=false;return}
 if(!moving&&usbDesk.lean===true)return;
 usbDesk.lean='rising';
 const f=1-Math.exp(-12*dt);
 pos.y=lerp(pos.y,destinations.walk[1],f);normalFov=lerp(normalFov,destinations.walk[5],f);
 if(Math.abs(pos.y-destinations.walk[1])<.002){pos.y=destinations.walk[1];normalFov=destinations.walk[5];usbDesk.lean=false}
}
// Only the active foreground session charges. Don't replay time spent offline
// or in other journal pages, where the player may be reviewing a purchase.
let usbLast=0;
// The render loop sleeps in a background tab. Discard the wall-clock gap,
// preserving only the fraction already earned in the foreground.
document.addEventListener('visibilitychange',()=>{usbLast=performance.now()});
animators.push(()=>{
 const now=performance.now(),dt=Math.min(1,(now-usbLast)/1000);
 usbLast=now;
 const u=S.usb,visible=book.open&&bookTab==='usb';
 if(usbDesk.saved!==u){usbDesk.saved=u;usbDesk.elapsed=0;return}
 if(!u.hub||u.paused||document.hidden||S.travel||flight.active||inMotion||
    (terminal&&!visible&&!windowDesk.playingCards)||roadConflict||protectedRoad!==null||tour.active)return;
 usbDesk.elapsed+=dt;
 if(usbDesk.elapsed<1)return;
 usbDesk.elapsed-=1;
 const before=S.bag.energy;
 if(!usbAdvance(60))return;
 if(u.links.every(p=>!p.device||u.battery[p.device]===100))cue('usbFull');
 saveRoad();
 if(before!==S.bag.energy){
  roadHUD();
  if(visible)book.querySelector('[data-store="energy"]').textContent=S.bag.energy
 }
 if(visible)usbRefresh()
});
