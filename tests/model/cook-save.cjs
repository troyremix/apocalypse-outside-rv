'use strict';
const fs=require('node:fs'),path=require('node:path');
const test=require('node:test'),assert=require('node:assert/strict');

// Reuse the offline journey harness, but go through the real UI action and
// save path. Record attempts as well as writes to catch duplicate commits.
function model(){
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const store=new Map()'));
 const hooks={served:0,writes:0,reads:0};
 const data=new Map();
 const storage={
  getItem(k){hooks.reads++;return data.get(k)??null},
  setItem(k,v){hooks.writes++;if(hooks.full)throw Error('QuotaExceededError');data.set(k,v)}
 };
 const controls=`
  const book={open:false},bookTab='home',citySky=null,winterSeat={dining:false};
  const galleyHob={active:false,installed:line=>hooks.line=line};
  hooks.fit=()=>roadAction('braiser');
  const landmarkSound=()=>false,lookWindow=()=>hooks.served++,sayRoad=line=>hooks.line=line;
  hooks.run=(recipe='stew')=>roadAction('cook',recipe);
  hooks.preview=()=>{rigPreview={}};
  hooks.temporary=()=>{fieldTrial={}};
 `;
 const g=new Function('require','__dirname','fs','path','assert','controls','hooks','storage',setup+`
  const modules={sideStoriesMod,narrativeMod,rvModsMod,memoryGameMod,settlementsMod,chargingMod,dayPlanMod,workshopMod,drinkMod};
  const action=part('src/ui/journal.js','function restoreRoadFields(','function finishFlight(');
  return Function('hooks','localStorage',...Object.keys(modules),controls+action+source)(hooks,storage,...Object.values(modules))
 `)(require,__dirname,fs,path,assert,controls,hooks,storage);
 const key='weather.rover07.snowlight.v3';
 const start=()=>{g.updateRoad();hooks.writes=hooks.reads=0;return structuredClone(g.s)};
 return {g,hooks,start,saved:()=>JSON.parse(data.get(key)),replace:raw=>data.set(key,raw)}
}

test('two stews require a free box, a free table and the fitted pan, even on midnight rollback',()=>{
 const {g,hooks,start,saved}=model();
 Object.assign(g.s,{hour:23,quiet:true});Object.assign(g.s.bag,{food:3,water:2});
 const before=start(),run=()=>hooks.run('twoStews');
 run();assert.deepEqual(g.s,before);
 hooks.full=true;hooks.fit();assert.deepEqual(g.s,before);
 hooks.full=false;hooks.fit();const fitted=structuredClone(saved());
 assert.equal(fitted.braiser,true);assert.equal(fitted.bag.steel,before.bag.steel-2);
 hooks.fit();assert.deepEqual(g.s,fitted);
 hooks.full=true;run();assert.deepEqual(g.s,fitted);assert.deepEqual(saved(),fitted);
 hooks.full=false;run();assert.equal(hooks.served,1);
 const hot=saved();assert.equal(hot.hour,0);assert.equal(hot.day,2);assert.equal(hot.boxedDay,2);
 assert.equal(hot.cooked,1);assert.equal(hot.dish,'stew');assert.equal(hot.boxedDish,'stew');
 assert.equal(hot.bag.food,0);assert.equal(hot.bag.water,0);
 run();assert.deepEqual(g.s,hot);
 g.s.bag.food=3;g.s.bag.water=2;
 for(const k of ['dish','boxedDish']){
  g.s[k]='';start();const one=structuredClone(g.s);run();assert.deepEqual(g.s,one);g.s[k]='stew'
 }
 for(const key of ['steel','cloth']){
  g.s=structuredClone(before);g.s.bag[key]=0;const empty=start();
  hooks.fit();assert.deepEqual(g.s,empty)
 }
});

test('last serving at midnight commits once, including the next agenda and automatic work',()=>{
 const {g,hooks,start,saved}=model();
 Object.assign(g.s,{hour:23,charging:true,gear:['bench','charger','garden','filter'],grow:2});
 Object.assign(g.s.bag,{food:2,water:1});
 Object.assign(g.s.works,{route:1,airTime:[3,0,0]});
 g.s.agenda.ate=true;
 const before=start();
 hooks.full=true;hooks.run();
 assert.match(hooks.line,/未能保存/);assert.equal(hooks.served,0);
 assert.deepEqual(g.s,before);assert.deepEqual(saved(),before);
 hooks.full=false;hooks.reads=hooks.writes=0;hooks.run();
 assert.equal(hooks.reads,1);assert.equal(hooks.writes,1);assert.equal(hooks.served,1);
 const s=saved();
 assert.deepEqual(g.validateRoad(s),g.s);
 assert.equal(s.bag.food,0);assert.equal(s.bag.water,1);assert.equal(s.dish,'stew');
 assert.equal(s.cooked,1);assert.equal(s.day,2);assert.equal(s.hour,0);assert.equal(s.turn,1);
 assert.equal(s.agenda.day,2);assert(!s.agenda.ate);assert.equal(s.works.trips,1);
 assert.equal(s.grow,3);assert.equal(s.battery,100);
 hooks.run();
 assert.equal(hooks.writes,1);assert.equal(hooks.served,1);assert.deepEqual(g.s,s)
});

test('competing save blocks cooking and leaves the newer journey intact',()=>{
 const {g,hooks,start,saved,replace}=model(),before=start();
 const other={...before,log:['另一页的驻车记录']};
 replace(JSON.stringify(other));hooks.run();
 assert.match(hooks.line,/未能保存/);assert.deepEqual(g.s,before);assert.deepEqual(saved(),other);
 assert.equal(hooks.writes,0);assert.equal(hooks.served,0)
});

test('unsaved rations cannot pay tickets or trigger an incident',()=>{
 const {g,hooks,start,saved}=model();
 g.s.gear=['oven'];g.s.bag.green=1;g.s.next=1;g.s.queue=['storm'];
 const before=start();hooks.full=true;hooks.run('ration');
 assert.match(hooks.line,/未能保存/);assert.deepEqual(g.s,before);assert.deepEqual(saved(),before)
});

test('rig preview cannot debit a journey and temporary cooking never writes to it',()=>{
 const preview=model(),before=preview.start();preview.hooks.preview();preview.hooks.run();
 assert.match(preview.hooks.line,/改装预览/);assert.deepEqual(preview.g.s,before);
 assert.equal(preview.hooks.writes,0);assert.equal(preview.hooks.served,0);
 const trial=model(),original=trial.start();trial.hooks.temporary();trial.hooks.run();
 assert.equal(trial.g.s.dish,'stew');assert.equal(trial.hooks.writes,0);assert.deepEqual(trial.saved(),original)
});
