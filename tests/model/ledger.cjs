'use strict';
// Run genuine journal mutations against the freight model. Stub only the
// synchronous write and keep the event/bag objects attached to their owners.
const {test}=require('node:test'),assert=require('node:assert/strict');
const {model}=require('../helpers/freight-routes.cjs');
const text=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../../src/ui/journal.js'),'utf8');
const part=(a,b)=>{const i=text.indexOf(a),j=text.indexOf(b,i);assert(i>0&&j>i);return text.slice(i,j)};
const edit=Function('S','saveRoad','syncRoadAgenda','storedTrip','fieldTrial','previewEntry',
 part('function restoreRoadFields(','function roadWriteNotice(')+'\nreturn applyRoadEdit');
function live(){
 const m=model();m.fresh();const s=m.g.s;
 let writes=0,last,accept=false;
 const save=()=>{writes++;if(accept)last=structuredClone(s);return accept};
 const sync=()=>{if(s.day!==s.agenda.day)s.agenda.day=s.day};
 const commit=edit(s,save,sync,null,null);
 return {m,s,commit,act:(a,x)=>commit(()=>m.g.transact(a,x)),get writes(){return writes},get last(){return last},allow:()=>accept=true}
}
test('No new or missing optional fields after a refused install and a refused retry',()=>{
 const c=live(),s=c.s,bag=s.bag,history=s.log,agenda=s.agenda;
 s.event={kind:'ash'};
 const incident=s.event,before=structuredClone(s);
 for(const action of ['hangDrape','warmBuild','readAsh','sell','snack','sleep']){
  const result=c.act(action,action==='sell'?'steel':undefined);
  assert(!result.ok);assert.equal(result.error,undefined);
  assert.deepEqual(s,before);assert.equal(s.event,incident);assert.equal(s.bag,bag);
  assert.equal(s.log,history);assert.equal(s.agenda,agenda)
 }
 assert.equal(c.writes,6);assert(!Object.hasOwn(s,'drape'));assert(!Object.hasOwn(s,'cupHeat'));
 c.allow();assert(c.act('sell','steel').ok);assert.equal(c.writes,7);
 assert.deepEqual([s.bag.cash,s.bag.steel],[81,4]);assert.deepEqual(c.last,s);
 assert.equal(s.event,incident)
});
test('A refused response keeps the original rope and event, thrown errors and invalid counts do not write',()=>{
 const c=live(),s=c.s;
 s.event={kind:'flood',haul:1};s.drape=0;
 const event=s.event,before=structuredClone(s);
 assert(!c.commit(()=>{delete s.drape;s.event.haul=2;s.event=null;s.hull--;s.day++}).ok);
 assert.equal(s.event,event);assert.deepEqual(s,before);
 assert.throws(()=>c.commit(()=>{s.bag.food--;s.log.push('qa');throw Error('invalid')}),/invalid/);
 assert.deepEqual(s,before);
 const cap=c.commit(()=>{s.bag.food=1e8+1;s.bag.cash-=10});
 assert.match(cap.error,/上限/);assert.deepEqual(s,before);
 assert(c.commit(()=>{s.bag.wire=0;return false}).blocked);assert.deepEqual(s,before);
 assert.equal(c.writes,1)
});
test('Upper bound is readable, and neither side of a trade can cross it',()=>{
 const {m,s}=live();s.bag.steel=1e8-3;
 m.g.transact('stock','steel');assert.equal(s.bag.steel,1e8);
 assert.equal(m.g.validateRoad(structuredClone(s)).bag.steel,1e8);
 const before=structuredClone(s);assert.throws(()=>m.g.transact('stock','steel'),/上限/);
 assert.deepEqual(s,before);
 s.bag.cash=1e8-11;m.g.transact('sell','steel');assert.equal(s.bag.cash,1e8);
 const full=structuredClone(s);assert.throws(()=>m.g.transact('sell','steel'),/上限/);
 assert.deepEqual(s,full)
});
test('No unopenable win record, reward or midnight rollover even at the save limit',()=>{
 const c=live(),s=c.s;
 for(const [field,verb] of [['wins','match'],['day','sleep'],['turn','job']]){
  s.hour=23;s[field]=1e8;
  const copy=structuredClone(s);
  assert.match(c.act(verb).error,/上限/);assert.deepEqual(s,copy);
  s[field]=field==='day'?1:0
 }
 s.bag.cash=1e8-11;
 assert.match(c.act('match').error,/上限/);assert.equal(s.wins,0);assert.equal(s.wonDay,0);
 assert.equal(s.bag.cash,1e8-11);assert.equal(c.writes,0)
});
test('Both image rolls survive edits, same-array changes and a failed transaction as plain JSON',()=>{
 const c=live(),{m,s}=c;
 const src='data:image/jpeg;base64,/9j/'+('C'.repeat(45000));
 s.photos=[{src,caption:'雪地里的旧车'},{src,caption:'“路上” 📷'}];
 s.homePrints=[{frame:0,place:'松岭',weather:'积雪',day:1,hour:8,gear:0,food:7,water:6,note:'另一天 🐾',anchor:true,src}];
 const before=structuredClone(s);
 assert(!c.commit(()=>{s.homePrints[0].note='失效';s.photos.pop()}).ok);assert.deepEqual(s,before);
 function stored(){
  assert(m.g.saveRoad());
  const raw=m.g.get('weather.rover07.snowlight.v3'),data=JSON.parse(raw);
  assert.deepEqual(data,JSON.parse(JSON.stringify(s)));
  assert.deepEqual(m.g.validateRoad(data).homePrints,s.homePrints);
  assert.deepEqual(data.photos,s.photos);return raw
 }
 const first=stored();
 s.photos[1].src=src.slice(0,-4)+'AAAA';s.homePrints[0].note='今天 \\u4eca "暖灯"';
 const second=stored();assert.notEqual(second,first);
 s.photos[0].caption='对面亮灯了';s.homePrints[0].src=s.photos[1].src;
 assert.notEqual(stored(),second);
 s.photos=[];assert.equal(JSON.parse(stored()).homePrints[0].note,'今天 \\u4eca "暖灯"')
});
test('Guest and timed playtest remain isolated from the real write path',()=>{
 for(const flags of [[{},null],[null,{}],[null,null,true]]){
  const {s}=live();let touched=0;
  const change=edit(s,()=>{touched++},()=>{},...flags);
  assert(change(()=>{s.bag.food--}).ok);assert.equal(touched,0);assert.equal(s.bag.food,6);
  assert(change(()=>{s.bag.food=-1}).error);assert.equal(s.bag.food,6);assert.equal(touched,0)
 }
});
