// A live floor directory, built only when opening the journal. Each tile
// refers to the actual installed switch, including a stored parent.
function cabinSketch(id){
 const shape=({
  winterroom:'M4 5H72V45H4ZM5 15H71M18 5V15M35 5V15M52 5V15M10 22H23V40H10ZM53 22H66V40H53ZM4 20V40M33 45V34H43V45',
  winterseat:'M4 4H24V12H10V38H24V46H4ZM72 4H52V12H66V38H52V46H72ZM21 17H55V33H21ZM30 20A5 5 0 1 0 30.1 20M46 20A5 5 0 1 0 46.1 20',
  skyloft:'M6 3H70V47H6ZM11 7H65V43H11ZM11 7L27 20H49L65 7M27 20V30L11 43M27 30H49V20M49 30L65 43M38 7V20M38 30V43',
  snowbay:'M6 39C23 49 52 49 70 38M17 40L22 27L14 7L23 4L33 24H60V31H24M53 32L57 43M30 19H56V23M39 18V23',
  craftbay:'M6 8H70V22H6ZM14 22V34H8V43H68V34H62V22M17 14H29M43 14H56M17 28H53M34 34V43M45 17H52',
  rearveranda:'M7 5H48V43H7ZM48 9H58L70 19V31L58 41H48M27 5V43M7 13H48M48 23H55M27 34H48M15 22H22M36 22H43'
 })[id];
 return '<svg viewBox="0 0 76 50" aria-hidden="true"><path d="'+shape+'" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round"/></svg>'
}
function parkedPlan(){
 const r=S.rig,up=rvModsMod.upperFloor(r),names=[
  ['winterroom','冬储舱','9.6 ㎡'],['skyloft','星空舱','10.7 ㎡'],['snowbay','听雪舱','7.8 ㎡'],
  ['craftbay','工坊','9.6 ㎡'],['rearveranda','车尾书房','悬挑平台'],['winterseat','窗边餐座','冬储舱内']
 ];
 const node=([id,title,size])=>{
  const own=rigOwned(r,id),on=rigHas(r,id),focus=id===S.rigGoal;
  const status=on?'进入':focus?'查看目标':own?'收纳中 · 复装':S.rigGoal?'改为目标':'设为目标';
  return btn(cabinSketch(id)+'<span>'+title+'</span><small>'+size+'　'+status+'</small>','planRoom',id,
   'bayNode '+(on?'built':own?'folded':'empty')+(focus?' pin':''))
 };
 const counts=up.active.length;
 const home=up.frame?(counts>=2?'多舱联通':counts?'大舱展开':'共用承重架'):counts?'轻舱展开':S.gear.length?'车厢布置':'基础房车';
 const note=up.frame?'承重架已安装，星空舱和车尾书房只需各自的舱体。':
  '冬储舱和餐座可独立起步。星空舱与车尾书房共用承重架，首次报价已含 9 金属、5 元件、4 织物或原价 108 路票。';
 return '<section class="rigMap"><div class="planKey"><b>驻车展开图　·　'+home+'</b><span>二层已展开　'+up.area.toFixed(1)+' ㎡</span></div>'+
  '<div class="bayDrawing">'+names.map(node).join('')+'</div><p>'+note+'</p><div class="flex">'+
  btn(up.frame?'查看承重架和舱灯':'看承重架安装位','framePost')+
  (S.deck?btn('前往侧舱玻璃房','terraceVisit'):btn('了解观景温室','tab','home'))+
  btn('自由布置 · 木饰面和沙发','suite')+'</div></section>'
}
function roomDoor(id){
 return rigHas(S.rig,id)?({winterroom:'winterGo',winterseat:'winterSeatGo',skyloft:'skyloftGo',craftbay:'craftBayGo',
  snowbay:'snowBayGo',rearveranda:'verandaGo'})[id]:'rigGoal'
}
