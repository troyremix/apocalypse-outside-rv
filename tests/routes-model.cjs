// Offline model checks. Same game code, with a stub for the renderer and browser I/O.
const path=require('node:path'), fs=require('node:fs'), assert=require('node:assert/strict');
const dir=path.resolve(__dirname,process.argv[2]||'..');
const read=file=>fs.readFileSync(path.join(dir,file+'.js'),'utf8');
const part=(file,a,b)=>{const str=read(file);let i=str.indexOf(a),j=b?str.indexOf(b,i):str.length;assert(i>=0&&j>i,'source '+a);return str.slice(i,j)};
const source=[
'const clamp=(n,l,h)=>Math.max(l,Math.min(n,h));let rain=false,lit=true,level=0,wet=0,high=true,inMotion=false,terminal=false,player,fridge=false,category,activeSeconds=0,drink,fridgeStep=null,muted=true,guestQuality=null,touch=false,snapshotWanted=null,awakeTime=1; const flight={active:false},tour={active:false},northPier={replay(){},arrive(){}},firGrid={replay(){},arrive(){}},animators=[];',
'const ui=()=>{}, redraw=()=>{},audiomix=()=>{},cue=()=>{},msg=()=>{},coveSound=()=>{},release=()=>{},shuffle=()=>{},clear=()=>{},size=()=>{},place=()=>{},teleport=()=>{};',
'const mock=()=>({style:{},dataset:{},classList:{add(){},remove(){},toggle(){}},click(){},append(){},appendChild(){},querySelectorAll(){return []},addEventListener(){},setAttribute(){},getContext(){return {drawImage(){},clearRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){}}},toDataURL(){return "data:image/jpeg;base64,AAAAA"}}); const tau=2*Math.PI,destinations={},cam={aspect:1.5},canvas={width:960,height:600}, window=mock(),dom=new Map(),$=id=>{if(!dom.has(id))dom.set(id,mock());return dom.get(id)},document={createElement:t=>t==="dialog"?$("coveStation"):mock(),body:mock()};const modal=id=>{$(id).open=true;terminal=true},closeModal=()=>{$("coveStation").open=false;terminal=false},hiddenUI=()=>false;',
read('laybys'),read('covedata'),read('pairtable'),read('places'),read('survival'),part('works','function newWorks()','function worksOrders()'),part('works','function worksOrders()','let worksFocus='),part('journal','function updateRoad()','function sayRoad('),part('journal','function takePhoto()','function roadTick'),part('journal','function applyRoadQuality('),read('covebook'),read('coveview'),part('controls',"$('quality').onclick=","$('reset').onclick="),
'return { get s(){return S},set s(k){S=k},get high(){return high},get captured(){return snapshotWanted},tour,flight, validateRoad,newRoad,saveRoad,transact,coveWork,viewGuest,previewCove,start:coveView.open,leave:()=>$("cvExit").onclick(),takePhoto,savePicture,quality:()=>$("quality").onclick(),tripCost,updateRoad,get(key){return localStorage.getItem(key)}}'
].join('\n');
const store=new Map(),g=Function('localStorage',source)({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)});
const saved=()=>JSON.parse(g.get('weather.rover07.snowlight.v2'));
const act=(a,b)=>{let o=g.transact(a,b);g.updateRoad();return o};
const copy=o=>structuredClone(o);
const roundtrip=()=>{let s=copy(g.s),r=g.validateRoad(saved());assert.deepEqual(r,s);g.s=r};
const fresh=()=>{g.s=g.newRoad();g.updateRoad()};
const toSite=site=>{act('go',site);act('mark');act('cargo',{goods:{},expedition:true});act('restore');g.coveWork('build')};
const report={};
function permutations(list){return list.length===0?[[]]:list.flatMap(i=>permutations(list.filter(k=>k!==i)).map(a=>[i,...a]))}
let steps=0;
for(const sites of permutations([1,2])){
 for(const order1 of permutations([0,1,2]))for(const order2 of permutations([0,1,2])){
  fresh();
  for(const site of sites){
   toSite(site);roundtrip();
   for(const j of (site===1?order1:order2)){g.coveWork('catch',j);roundtrip();const before=copy(g.s);assert.throws(()=>g.coveWork('catch',j));assert.deepEqual(g.s,before);steps++}
   g.coveWork('final');roundtrip();const before=copy(g.s);assert.throws(()=>g.coveWork('final'));assert.deepEqual(g.s,before);
   g.viewGuest();g.previewCove(3-site);g.coveWork('catch',0);assert.deepEqual(saved(),before);g.leave();g.viewGuest();assert.deepEqual(saved(),before);
  }
 }
}
report.paths={completed:steps/6,catch:steps,fullRoundtripOK:true};
const old=JSON.parse(fs.readFileSync(path.join(dir,'tests','legacy-fixture.json'),'utf8'));
g.s=g.validateRoad(old);g.updateRoad();roundtrip();
assert.equal(g.s.cove.nets,0);assert.deepEqual(g.s.gear,old.gear);report.legacy='ok';
fresh();act('quiet');toSite(1);act('gather',0);act('build','frame');act('gather',0);act('gather',0);if(g.s.event)act('respond','wait');act('build','shutter');act('blinds');assert.equal(g.s.blinds,true);
let shadeBefore=saved().blinds;g.start();g.coveWork('catch',1);g.saveRoad();let reloaded=g.validateRoad(saved());g.leave();
report.shades={before:shadeBefore,afterReloadDuringTask:reloaded.blinds,afterNormalExit:saved().blinds,reloadedNets:reloaded.cove.nets};
fresh();const qualityBefore=g.high;g.viewGuest();g.quality();g.viewGuest();report.quality={before:qualityBefore,afterGuest:g.high,shouldBe:!g.s.fast};
fresh();g.viewGuest();g.takePhoto();g.viewGuest();assert(g.captured);g.savePicture();report.photo={officialGear:saved().gear,afterGuestSnapThenY:saved().photos.length};
fresh();toSite(1);for(let i=0;i<3;i++)g.coveWork('catch',i);g.coveWork('final');act('layby',3);let beforeFuel=g.s.bag.fuel;act('go',2);report.branch={home:true,route:'airport to dam',beforeFuel,afterFuel:g.s.bag.fuel};
const tab=()=>Function('localStorage',source)({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)});
fresh();const b=tab();toSite(1);for(let i=0;i<3;i++)g.coveWork('catch',i);g.coveWork('final');
let ok=saved();b.saveRoad();let lost=saved();
report.secondTab={beforeStaleExit:ok.cove,afterStaleExit:lost.cove,siteWas:ok.site,siteNow:lost.site};
assert.equal(report.shades.afterReloadDuringTask,true);
assert.equal(report.shades.afterNormalExit,true);
assert.equal(report.quality.afterGuest,report.quality.before);
assert.equal(report.photo.afterGuestSnapThenY,0);
assert.equal(report.secondTab.afterStaleExit.home,true);
assert.equal(report.secondTab.siteNow,1);
console.log(JSON.stringify(report,null,2));
