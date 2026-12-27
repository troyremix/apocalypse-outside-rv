// Read-only field notes. Available before the title starts a journey or creates WebGL.
// id, shelf, question, aliases, purpose, directions, requirements, outcome, safe page, live note
const roadGuide=(()=>{
 const basics=[
 ['start','上车','第一次上车，先做什么？','新手 玩 教程 上车 目标 帮助 引导 跳过 重置 重新开始 驻车 松岭','车内始终安全。先看会儿雪，再挑件喜欢的小事。','从新旅程进入松岭，等窗边的「一起安顿一下」。可以先点茶杯，也可选添灯、做汤或去旧邮局。','从第 1 天早晨 08:00 开始。看雪、改装、阅读和翻指南都不推进旅程。','手记可随时收起。从右上问号继续或重新引导。重看只重置教学书签，关闭自动提示对本机各旅程生效。','start'],
 ['mode','上车','新旅程选舒适还是硬核？','新档 新游戏 主菜单 生存 简单 难度 挑战 模式 切换','两种旅程都能安心驻车，主要区别在电台险情。','主菜单选「新旅程」开始舒适生存，旁边的「硬核挑战」另开一辆车。已有旅程时先核对名称与位置。','空位才能出发。舒适模式可暂停值守，硬核按行动时间循环预警。车内不会遭入侵。','左上角显示地点与时间，硬核另标模式。暂停后可以存档并返回主菜单。','danger'],
 ['slots','上车','怎样换车或复制为硬核？','六个槽位 六辆 切档 删档 改名 重命名 继续 存档管理 旅程位置','最多保留六段独立旅程。复制能把已布置的家带进硬核。','主菜单或暂停 → 存档管理 → 找到舒适旅程 → 复制为硬核 → 核对名称后确认。切车先看日期与模式。','需要空位，不花资源。副本保留车和物资，清除当前险情，72 个游戏小时后迎来首场风暴。','核对新车左上角的硬核标记。取消或返回可放弃创建。选改名后保存名称。删除需确认，不能撤销，先导出备份。',''],
 ['save','上车','怎样保留现在的装修？','存档 备份 导入 导出 JSON 离线 保存 自动保存 云端 迁移 换电脑 装潢 布置','正式旅程在当前浏览器本机自动保存，换设备或移动离线文件前先备份。','确认布置完成，点暂停 → 保存游戏。再到存档管理选车导出，或在今日行程 → 旅记导出。换设备后从存档管理导入旧旅程。','需要可写空间，导入会用独立空位。导出的旅程 JSON 保留装修和相册，单张照片不能恢复旅程。','查看已保存提示或下载文件。导入前可取消，核实新车后再处理旧车。选景、参观和试住成果不转入正式旅程。','notes'],
 ['conflict','上车','无法保存、存储已满怎么办？','冲突 配额 存档失败 旧档 无法读取 导入失败 本页 多开 浏览器空间 跨页','先保留本页进度，再处理空间或其他窗口。','不要刷新出错的页面。暂停 → 导出本页进度，或从旅记备份。若另一页已更新，请分别导出两份，核对后再导入到空位。','导出不扣料。空间由浏览器内旅程共用。无法读取时从存档管理导出原件，用兼容版本再打开。','确认文件已下载再退出。腾出空间后重试保存，若提示仅本页记住选择，换窗口时请重新核对车名。','notes'],
 ['walk','上车','怎么环视、走动和使用物件？','走路 摇杆 鼠标 触屏 触控 移动 转身 怎么点 找不到 交互 拖拽 E 准星 锁定 视角 看不见','靠近物件后，看准星旁出现的动作名称。','拖动环视，WASD 或方向键走动。点物件，或对准后按 E。触屏左下摇杆移动，滑动看向物件，轻点它或准星提示。','走动和查看免费。执行前看动作名，有用料或时间的操作会结算。','点空白处可能锁定鼠标，按 Esc 释放。没提示就靠近、低头，再试物件的把手或开关。',''],
 ['seat','上车','怎样坐下、起身或回到过道？','座位 C 空格 Home 迷路 卡住 下车 回家 复位 视角 恢复','坐到窗边更容易够到茶杯、餐盘和小灯。','点下方「窗边坐下」或按 C，入座后点「起身」或再按 C。副驾用 Shift + C。特殊舱室先按其返回提示。','入座和返回不走时。书桌可用空格切换坐姿，阅读时空格翻章。','迷路时先合上当前界面，点问号 → 回到过道，键盘也可按 Home。','home'],
 ['keys','上车','同一个按键为什么作用不同？','快捷键 按键 键盘 键鼠 J Shift B E L T C R 1 2 3 4 5 6 7 8 9 0 F2 F1 操作','先看自己坐在哪，再看屏幕下方提示。','普通视角 B 行程、Q 窗景、O 沿途、N 通讯、X 险情、G 实飞、Z 布置。1 窗帘或起居、2 改装、3 或 F2 探照灯、4 快充、5 楼上、6 尾阳台、7 废都、8 饮品、9 冰箱、0 储备。','J 通常开起居，桌前有餐直接吃，在床上会睡觉或小憩并推进时间。桌前 Shift + J 收餐或取餐。阅读时 L 调书灯、R 调近景。','按 Esc 先退当前界面。F 全屏，F1 或 / 打开帮助。触屏可从今日行程各页点选，问号里保留常用快捷键表。','home'],
 ['settings','上车','暂停、隐藏界面和声音画质在哪？','设置 问号 帮助 静音 音量 混音 帧率 性能 减少动态 晃动 闪电 全屏 观景 净景 H M 暂停','想安静看雪可隐藏界面，离开座位前可以暂停。','点「观景」或 H，恢复时点画面或按 H。顶栏喇叭或 M 切换声音。问号调三路音量和画质，勾选减弱闪电、关闭车身震动。','都不推进生存时间。仅隐藏界面仍有环境变化。精细档较吃性能，卡顿可改流畅。','Esc 先退出净景、鼠标锁定或当前面板。普通车内点暂停键或按 Esc，选继续游戏回来。暂停前先结束试装、飞行或行车。',''],
 ['testing','上车','本机试玩和性能测试做什么？','测试 性能 跑分 帧数 F9 卡住 F8 报告 试玩记录','在问号里可以自愿试用本机记录工具。','进入「本机试玩」先看说明，或进「本机性能」选择运行。跑分时先让其他程序安静下来。','测试无需路票或旅程时间。临时试玩与自己的车分开，测试结果由你决定是否导出。','F9 标记首次卡住，F8 开关记录页。先导出再点「结束试玩」，未导出记录会清除。跑分可按 Esc 中止。','']
 ];
 const rows=[...basics,...lifePages,...buildPages,...travelPages];
 const byId=new Map(rows.map(row=>[row[0],row]));
 const sheets=['全部','上车','行程','物资','起居','改装','探索','险情','收藏','观景'];
 const dialog=$('manual'),search=$('manualSearch'),list=$('manualList'),body=$('manualBody'),tabs=$('manualTabs');
 let live=false,source,focus,section,query='',selected='',matches=[];
 const fold=s=>s.toLowerCase().normalize('NFKC').replace(/[\s·、，。？?「」,.！!]/g,'');
 // Match questions expressed without the exact label on a cabin button.
 const intent=[
  [/外接断电|母线|抢修/,'breaker'],[/手机.*没电/,'phone'],[/没电|电(量|力)不足|断电了|电用完/,'power'],[/扩大房车|扩建|上二楼/,'expand'],
  [/还没吃|做好.*汤|汤做|吃饭|早餐|留餐/,'meal'],[/断轨|41号|列车/,'rail'],
  [/保留.*装修|保存.*装修|怎么存档|备份/,'save'],[/切档|复制.*硬核/,'slots'],
  [/回到过道|起身|迷路/,'seat'],[/缺.*材|差.*材料/,'stock'],[/红箱|邮局/,'post'],
  [/故障|抢修|母线/,'breaker'],[/侧舱.*(展|开)/,'side'],[/怎么做饭|怎么煮/,'cook'],
  [/开灯|台灯|琥珀/,'lamp'],[/相册|对比照/,'album']
 ];
 // Station names and tools live in the route data. Keep uncollected prizes out of search.
 const stops=turnouts.map((stop,i)=>({...stop,n:i+1}));
 function searchedStop(){
  const term=fold(query);
  return stops.find(row=>term.includes(row.name)||term.includes(row.gear))
 }
 const index=rows.map(([id,cat,title,words,intro,how,cost,after])=>[id,cat,fold(title),fold(words+(id==='stops'?stops.map(s=>s.gear).join(' '):'')),fold([intro,how,cost,after].join(' '))]);
 function rank([id,cat,title,words,details],terms){
  if(section!=='全部'&&section!==cat)return 0;
  let points=1;
  for(const term of terms){
   if(title.includes(term))points+=12;
   else if(words.includes(term))points+=8;
   else if(details.includes(term)||cat.includes(term))points+=2;
   else return 0
  }
  return points
 }
 function browse(prefer){
  const terms=query.trim().split(/\s+/).map(s=>fold(s).replace(/怎么办|怎样|怎么|如何|为什么|在哪儿|在哪里|在哪|我想|不了|可以|已经/g,'')).filter(Boolean);
  matches=index.map(row=>[row[0],rank(row,terms)]).filter(a=>a[1]).sort((a,b)=>b[1]-a[1]).map(a=>a[0]);
  const direct=searchedStop()?'stops':intent.find(([test])=>test.test(fold(query)))?.[1];
  if(byId.has(direct))matches=[direct,...matches.filter(id=>id!==direct)];
  if(matches.includes(prefer))matches=[prefer,...matches.filter(id=>id!==prefer)];
  list.replaceChildren();list.scrollTop=0;
  for(const id of matches){
   const el=document.createElement('button');el.dataset.entry=id;el.textContent=byId.get(id)[2];list.append(el)
  }
  $('manualCount').textContent=matches.length+' 条';
  for(const el of tabs.children)el.setAttribute('aria-pressed',String(el.textContent===section));
  read(matches[0]);
  dialog.classList.remove('detail')
 }
 function read(id){
  selected=id;
  for(const el of list.children)el.setAttribute('aria-current',String(el.dataset.entry===id));
  body.replaceChildren();body.scrollTop=0;
  function part(tag,text,kind=''){
   const el=document.createElement(tag);el.textContent=text;el.className=kind;body.append(el);return el
  }
  if(!id){
   part('h3','换个说法试试');part('p','搜物件或动作就好，比如「没电」「做饭」「扩大房车」「断轨」「存档」。');
   part('button','查看全部').onclick=()=>choose('全部');return
  }
  const [,group,title,,intro,how,cost,after,tab,dynamic]=byId.get(id);
  part('small','07　 /　'+group+(live?'　 ·　'+clockLabel():''));
  part('h3',title);part('p',intro,'lead');
  const stop=id==='stops'&&searchedStop();
  if(stop){
   const {name,n,gear,region,price}=stop;
   const leg=!live||S.detour===n?'':'从此处出发要 '+roadCost(n).fuel+' 燃料。';
   const need=live&&permit(n)?(recovered(n)?'已收藏。':'设备已经装好。'):
    '备好'+gear+'，需要 '+joinGoods(price)+'。'+(live?(shortOf(price)||'用料已齐。'):'');
   part('p',regions[region][0]+' · '+name+'。'+leg+need,'now')
  }else if(live&&dynamic){
   const line=dynamic();if(line)part('p',line,'now')
  }
  for(const [label,copy] of [['怎么做',how],['准备与花费',cost],['做完以后',after]]){
   part('h4',label);part('p',copy)
  }
  if(!live)return;
  if(tab&&pageNames[tab]&&(!book.open||bookTab!==tab)&&!paneTrial){
   part('button','打开「'+pageNames[tab][0]+'」　›','manualGo').onclick=()=>{
    close();
    if(pauseActive)pauseMenu.resume();
    showBook(tab)
   }
  }
  if(id==='start'&&!storedTrip&&!fieldTrial&&!previewEntry&&!rigPreview&&!paneTrial){
   part('button','回车里看上车手记').onclick=()=>{close();if(pauseActive)pauseMenu.resume();firstRide.start()}
  }
 }
 function choose(name){
  section=name;query=search.value='';browse()
 }
 function close(){
  dialog.close();if(source==='hint'){terminal=false;clear();canvas.focus();return}
  focus?.focus({preventScroll:true})
 }
 function context(){
  if(!live)return 'start';
  if(source==='book'){
   const views={start:'plan',explore:'plan',map:'drive',window:S.detour?'stops':'weather',danger:S.vigil?.fault?'breaker':S.vigil?'hard':'watch',shop:'build',rig:'expand',usb:'usb',camp:'power',home:S.dish||S.boxedDish?'meal':'cook',works:'stock',trade:'trade',phone:'phone',story:'story',notes:'save',stops:'stops',album:'photo',install:'build',reading:'readBook',tune:'broadcast',letter:'broadcast',ending:'broadcast',whitebird:'broadcast',busNote:'airwave',reset:'save',import:'save'};
   return views[bookTab]||'plan'
  }
  if(fieldTrial)return 'testing';
  if(previewEntry||storedTrip)return sceneTrial?'vista':'tour';
  if(!savedOK||roadConflict)return 'conflict';
  if(watchTitle()||S.event)return S.vigil?.fault?'breaker':S.vigil?'hard':'watch';
  if(S.dish||S.boxedDish)return 'meal';
  if(S.bag.energy<6)return 'power';
  if(S.rigGoal)return 'goal';
  if(craftBay.inside)return 'craftBay';
  if(snowBay.inside)return 'rocker';
  return ({desk:has('light')?'lamp':'start',bed:'bed',driver:'drive',breaker:'breaker',gardener:'garden',passenger:'passenger',winterSeat:'dining',loftSeat:'skyLoft',loftScope:'skyLoft',verandaSeat:'veranda',onsen:'bath',fireside:'hearth',rocker:'rocker'})[player]||'start'
 }
 function open(from,id){
  if(from==='hint'){release();terminal=true}
  live=from!=='title';source=from;focus=document.activeElement;
  section='全部';query=search.value='';
  browse(id||context());dialog.showModal();tabs.scrollLeft=0;
  if(touch) $('manualBack').focus({preventScroll:true});else search.focus({preventScroll:true});
  if(from==='book'||id)dialog.classList.add('detail')
 }
 for(const name of sheets){
  const button=document.createElement('button');button.textContent=name;button.onclick=()=>choose(name);tabs.append(button)
 }
 function select(id){
  read(id);dialog.classList.add('detail');body.focus({preventScroll:true})
 }
 search.oninput=()=>{query=search.value;if(query)section='全部';browse()};
 list.onclick=e=>{if(e.target.dataset.entry)select(e.target.dataset.entry)};
 $('manualBack').onclick=close;
 $('manualIndex').onclick=()=>{dialog.classList.remove('detail');list.querySelector('[aria-current=true]')?.focus()};
 dialog.oncancel=e=>{e.preventDefault();close()};
 // Block all game accelerators, including those listening in capture phase.
 window.addEventListener('keydown',e=>{
  if(!dialog.open)return;
  e.stopImmediatePropagation();
  if(e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();if(!e.repeat)close()}
  if(e.target===search&&e.key==='Enter'&&selected){e.preventDefault();select(selected)}
  if((e.target===search||list.contains(e.target))&&['ArrowDown','ArrowUp'].includes(e.key)&&matches.length){
   e.preventDefault();const n=matches.indexOf(e.target.dataset.entry);
   list.children[n<0?0:(n+(e.key==='ArrowDown'?1:-1)+matches.length)%matches.length].focus()
  }
 },true);
 $('homeGuide').onclick=()=>open('title');
 $('helpGuide').onclick=()=>open('help');
 $('pauseGuide').onclick=()=>open('pause');
 return {open}
})();
