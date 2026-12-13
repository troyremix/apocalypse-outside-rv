const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
process.chdir(__dirname);
const names=['init','assets','laybys','covedata','pairtable','places','survival','rainfall','exterior','snowfield','cabin','desk','warmbase','lounge','kitchen','cockpit','furnishings','supper','ruins','viaduct','warmrooms','postyard','crosslights','frostworks','wakeground','pole','waysideview','horizonwatch','backroad','northpier','firgrid','floatline','hordeclose','hazards','ashfall','extension','hush','light','sfx','controls','cupgrip','living','flight','journal','guide','window','covebook','harborshelf','panecloth','works','parcel','interiors','companion','consolekit','receiver','atmos','journey','picturehouse','fieldstudy','benchmark','coveview','windowdesk','lantern','move'];
const source=names.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n');
const make=esbuild.buildSync({stdin:{contents:source,resolveDir:__dirname,sourcefile:'rover.js'},write:false,bundle:true,target:'es2020',format:'iife',minify:true,legalComments:"none"});
const code=make.outputFiles[0].text.replace(/<\/script/gi,'<\\/script');
const art=['atlas','forest','pass','deluge','breakwater','ravine','inferno','highwater','threshold','oceanrest','arcades'].map(n=>'data:image/png;base64,'+fs.readFileSync(n+'.png').toString('base64'));
const license=fs.readFileSync(path.resolve(path.dirname(require.resolve('three')),'../LICENSE'),'utf8');
const html=fs.readFileSync('page.html','utf8').replace('/*BOOK*/',()=>fs.readFileSync('book.css','utf8')+'\n'+fs.readFileSync('covestyle.css','utf8')+'\n'+fs.readFileSync('windowdesk.css','utf8')).replace('<!--THREE-->','<!--\n'+license+'\n-->').replace('/*BG*/',()=>JSON.stringify(art)).replace('/*MAIN*/',()=>code);
const guidePhotos=['drive2','out','armor','suite'].map((name,i)=>'#book .tripCard:nth-child('+(i+1)+')::before{background-image:url(data:image/jpeg;base64,'+fs.readFileSync('guide/'+name+'.jpg').toString('base64')+')}').join('');
const f=path.resolve(process.argv[2]||'窗外是末日·雪幕.html');
fs.writeFileSync(f,html.replace('/*TRIP_PHOTOS*/',guidePhotos));console.log(f,fs.statSync(f).size)
