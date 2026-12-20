// Build twice without writing over the checked-in game. Simulate a creator
// saving HTML / CSS / JS on Windows and a clean LF checkout on the release host.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const test=require('node:test'),{createRequire}=require('node:module');
test('offline HTML stays byte-identical across CRLF and LF source files',()=>{
 const root=path.resolve(__dirname,'../..'),file=path.join(root,'build.cjs');
 const load=createRequire(file);
 const build=new Function('require','__dirname','process','console',fs.readFileSync(file,'utf8'));
 function render(eol){
  let html;
  const io={
   readFileSync(name,encoding){
    const data=fs.readFileSync(path.resolve(root,name),encoding);
    return typeof data==='string'?data.replace(/\r?\n/g,eol):data
   },
   writeFileSync(name,data){html=Buffer.from(data)},
   statSync(){return {size:html.length}}
  };
  const lookup=Object.assign(name=>name==='node:fs'?io:load(name),{resolve:load.resolve});
  // Only the child changes directory in normal CLI usage. Restore our own
  // test process when launched from outside the repository.
  const cwd=process.cwd();
  try{build(lookup,root,{argv:[],chdir:process.chdir},{log(){}})}finally{process.chdir(cwd)}
  assert(html.length>1000000);return html
 }
 const lf=render('\n'),windows=render('\r\n');
 assert(lf.equals(windows),'source line endings changed the shipped game');
 assert.equal(lf.includes(13),false)
});
