/* Contrôle manuel sans réseau : href/src littéraux, IDs et fragments. */
'use strict';
const fs=require('node:fs'),path=require('node:path');
const knownDynamic=new Map([
 ['univers/formations/ressources/evaluation-transfert.html',new Set(['3d','agents','auto','quotidien'])],
 ['univers/formations/ressources/projet-pratique.html',new Set(['3d','agents','auto','quotidien'])]
]);
function audit(pages,exists){
 const report={pages:pages.size,references:0,fragments:0,dynamic:0,external:0,missing:[],duplicates:[],unresolved:[]};
 const idSets=new Map();
 for(const [file,html] of pages){
  const ids=new Set();
  for(const [,id] of html.matchAll(/(?:^|\s)id=["']([^"']+)["']/gi)){if(ids.has(id))report.duplicates.push({file,id});ids.add(id);}
  for(const [,name] of html.matchAll(/(?:^|\s)name=["']([^"']+)["']/gi))ids.add(name);
  idSets.set(file,ids);
 }
 for(const [file,html] of pages)for(const [,ref] of html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)){
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)){report.external++;continue;}
  if(ref.includes('$'+'{')||ref.includes("'+"))continue;
  report.references++;
  let pathname,fragment;
  try{pathname=decodeURIComponent(ref.split('#')[0].split('?')[0]);fragment=ref.includes('#')?decodeURIComponent(ref.split('#').at(-1)):'';}catch{report.missing.push({file,ref,reason:'invalid_encoding'});continue;}
  let target=pathname?path.posix.normalize(pathname.startsWith('/')?pathname.slice(1):path.posix.join(path.posix.dirname(file),pathname)):file;
  if(target==='..'||target.startsWith('../')){report.missing.push({file,ref,reason:'outside_root'});continue;}
  if(!exists(target)&&exists(path.posix.join(target,'index.html')))target=path.posix.join(target,'index.html');
  if(!exists(target)){report.missing.push({file,ref,target});continue;}
  if(fragment&&idSets.has(target)){
   report.fragments++;
   if(idSets.get(target).has(fragment))continue;
   if(knownDynamic.get(target)?.has(fragment)){report.dynamic++;continue;}
   report.unresolved.push({file,ref,target});
  }
 }
 return report;
}
module.exports={audit};
if(require.main===module){
 const root=path.resolve(__dirname,'..'),pages=new Map();
 function walk(relative){
  for(const e of fs.readdirSync(path.join(root,relative),{withFileTypes:true})){
   if(e.name.startsWith('.')||['node_modules','docs','tests'].includes(e.name))continue;
   const file=path.posix.join(relative,e.name);
   if(e.isDirectory())walk(file);
   else if(e.isFile()&&file.endsWith('.html'))pages.set(file,fs.readFileSync(path.join(root,file),'utf8'));
  }
 }
 walk('.');
 const result=audit(pages,p=>{try{return fs.statSync(path.join(root,p)).isFile();}catch{return false;}});
 console.log(JSON.stringify(result,null,2));
 if(result.missing.length||result.duplicates.length||(process.argv.includes('--strict')&&result.unresolved.length))process.exitCode=1;
}
