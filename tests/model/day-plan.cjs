// Exercise the same transactions and save boundary as the journal, without a renderer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const copy='))
 .replace('tripCost,updateRoad,','tripCost,updateRoad,dayRecord,dailyOutline,');
const {g,act,saved}=new Function('require','__dirname','fs','path','assert',setup+'\nreturn {g,act,saved}')(require,__dirname,fs,path,assert);
function fresh(){
 g.s=g.newRoad();g.s.quiet=true;g.updateRoad();return g.s
}
function outline(){
 const before=structuredClone(g.s),plan=g.dailyOutline();
 assert.deepEqual(g.dayRecord(g.s,g.s.agenda),g.s.agenda);
 assert.deepEqual(g.dailyOutline(),plan);
 assert.deepEqual(g.s,before,'planning must not award anything or change the journey');
 return plan
}
const task=key=>outline().tasks.find(t=>t.key===key);
const rejects=(...args)=>{
 const before=structuredClone(g.s);assert.throws(()=>act(...args));assert.deepEqual(g.s,before)
};

// Old saves inherit a baseline from their counters, not today's fictitious rewards.
const old=fresh();delete old.agenda;
Object.assign(old,{day:7,hour:15,jobs:3,mail:1,haul:4});
const expected=g.validateRoad(old);
assert.deepEqual(expected.agenda,{day:7,site:0,detour:0,topic:'lights',jobs:3,mail:1,haul:4,ate:false});
for(const agenda of [null,'invalid',{day:6,ate:true,jobs:0},{...expected.agenda,topic:'layby',jobs:9,mail:-1,haul:1.5,ate:1,action:'job'}]){
 assert.deepEqual(g.validateRoad({...old,agenda}),expected)
}

// A normal haul, an empty flight and a quick search are not the marked parcel.
let s=fresh();assert.equal(s.hour,8);assert.equal(outline().focus,0);
act('mark');act('drone');rejects('cargo',{goods:{}});
assert.equal(s.bag.energy,82);assert.equal(s.hour,8);
act('cargo',{goods:{cloth:1}});act('gather',0);assert.equal(s.haul,2);
assert.equal(task('fly').done,false);rejects('restore');
act('cargo',{expedition:true});assert(task('fly').done);act('restore');
assert.equal(s.bag.rep,2);assert(task('restore').done);rejects('restore');
act('cook','stew');assert(!task('meal').done);act('eat');assert(task('meal').done);
assert.deepEqual(g.validateRoad(saved()).agenda,s.agenda);
act('linger','day');assert.equal(s.agenda.topic,'workshop');assert(!task('meal').done);
act('build','bench');assert(task('bench').done);assert(!task('claim').done);
act('claim',0);assert(task('claim').done);rejects('claim',0);

s=fresh();rejects('until',8);rejects('until',9);
for(const h of [10,14,18,22]){
 act('until',String(h));assert.deepEqual([s.day,s.hour],[1,h]);
 rejects('until',h);rejects('until',8)
}
assert.equal(outline().focus,4);rejects('until',18);rejects('until',24);
act('gather',2);assert.deepEqual([s.day,s.hour,s.agenda.day],[2,0,2]);
act('drone');act('cargo',{expedition:true});assert(task('fly').done);
act('go',1);assert.deepEqual([s.hour,s.agenda.site,s.agenda.detour],[6,1,0]);assert(!task('fly').done);
act('layby',3);assert.equal(s.agenda.topic,'layby');act('layKit',3);act('layFind',3);
assert(task('kit').done&&task('find').done);assert.deepEqual(g.validateRoad(saved()).agenda,s.agenda);
act('layby',0);assert.equal(s.agenda.topic,'lights');assert.equal(s.agenda.haul,1);
for(const [verb,arg,hours] of [['go',2,4],['gather',1,2],['drone',undefined,2]]){
 s=fresh();act('until',22);act('nap');assert.equal(s.hour,0);
 act(verb,arg);if(verb==='drone')act('cargo',{expedition:true});
 assert.deepEqual([s.day,s.hour,s.agenda.day,s.agenda.site],[2,hours,2,s.site]);
 assert.deepEqual(g.validateRoad(saved()).agenda,s.agenda)
}

// Exhausted inbox: daily work renews, the same letter can never pay twice.
s=fresh();s.gear.push('bench','filter','phone','frame','shutter');s.linked=7;
for(const place of s.places)Object.assign(place,{marked:true,found:true,restored:true,settled:['storm']});
s.mail=5;s.bag.rep=5;act('linger','day');assert.equal(s.agenda.topic,'supply');
act('gather',2);act('job');act('phone');
assert(task('collect').done&&task('job').done&&task('read').done);assert.equal(s.mail,6);
act('linger','day');assert(!task('collect').done&&!task('job').done);assert(task('read').done);
rejects('phone');assert.deepEqual(g.validateRoad(saved()).agenda,s.agenda);
console.log('PASS day plan, old saves, parcel, clock, overnight work, detours and recurring supply');
