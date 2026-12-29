/* node tests/atelier-reprise.cjs — DOM simulé, vrais scripts et Blob */
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=p=>fs.readFileSync(require('node:path').join(__dirname,'..',p),'utf8');
const window={};
for(const name of ['data','product-depth-data'])vm.runInNewContext(read('assets/'+name+'.js'),{window});
const html=read('atelier-produit.html'),src=read('assets/product-depth.js');
async function run({id},pasteMode){
 const els={},get=k=>els['depth'+k];
 let confirmed=false,blob,copied;
 class El {
  constructor(tag){this.tag=tag;this.children=[];this.value='';this.events={};this.checked=false;}
  set id(v){els[v]=this;}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(){this.children=[];}
  all(){return [this,...this.children.flatMap(n=>n.all())];}
  querySelectorAll(s){return this.all().filter(n=>n.tag===(s==='textarea'?'textarea':'input'));}
  addEventListener(k,f){this.events[k]=f;}
  click(){this.events.click?.();}
  focus(){this.focused=true;} setAttribute(k,v){this[k]=v;} remove(){}
 }
 for(const [,key] of html.matchAll(/id="(depth\w+)"/g))els[key]=new El();
 const document={getElementById:k=>els[k],createElement:k=>new El(k),body:new El()};
 vm.runInNewContext(src,{navigator:{clipboard:{writeText:async text=>{copied=text;}}},window:{...window,confirm:()=>confirmed},document,location:{search:'?id='+id},URLSearchParams,Blob,URL:{createObjectURL:b=>{blob=b;return 'blob:test'}},setTimeout(){}});
 assert.equal(get('Beta').href,'./beta.html?offre='+id);
 const box=get('Checks').querySelectorAll('input')[0];
 const group=get('Challenge').children[0];
 const buttons=group.children.filter(el=>el.tag==='button');
 assert.equal(buttons.length,3);
 let correct=0;
 for(const b of buttons){
  b.click();const text=group.children.at(-1).textContent;
  assert.ok(text.length>65);
  if(text.startsWith('Bonne réponse.'))correct++;
  assert.equal(buttons.filter(x=>x['aria-pressed']==='true').length,1);
  assert.equal(b['aria-pressed'],'true');assert.equal(box.checked,false);
 }
 assert.equal(correct,1);
 const load=async raw=>{get('File').files=[new Blob([raw])];await get('File').events.change();};
 get('Next').click();assert.equal(get('Field0').focused,true);
 get('Field0').focused=false;
 get('Example').events.click({detail:1});assert.ok(get('Field0').value);
 assert.equal(get('Field0').focused,false);
 assert.equal(get('Next').textContent,'Relire mes réponses');
 get('Field0').value='  ';get('Fields').events.input();
 assert.equal(get('Next').textContent,'Premier champ vide');
 get('Form').events.submit({preventDefault(){}});
 assert.match(get('Message').textContent,/version partielle/);
 get('Fields').events.input();
 get('Field0').value='Été '+id;box.checked=true;
 get('Save').click();const raw=await blob.text(),data=JSON.parse(raw);
 await get('CopyDraft').events.click();
 assert.equal(copied,raw);
 assert.equal(data.product,id);
 get('Example').click();assert.equal(get('Field0').value,'Été '+id);
 let cancelled=false;
 get('Form').events.reset({preventDefault(){cancelled=true}});assert.ok(cancelled&&box.checked);
 confirmed=true;get('Form').events.reset({});get('Field0').value='';assert.ok(!box.checked);
 await load(raw);assert.equal(get('Next').textContent,'Relire mes réponses');assert.ok(box.checked);assert.equal(get('Field0').value,'Été '+id);
 get('Form').events.submit({preventDefault(){}});get('Download').click();
 assert.ok((await blob.text()).includes('Été '+id));
 for(const bad of ['{','a'.repeat(65537),...[{product:'invalid'},{checks:data.checks.map(()=>1)},{answers:data.answers.map(()=>'a'.repeat(451))},{schema:''}].map(obj=>JSON.stringify({...data,...obj}))]){
  await load(bad);assert.equal(get('Download').disabled,false);assert.equal(get('Field0').value,'Été '+id);
 }
 confirmed=false;await load(raw);assert.equal(get('Download').disabled,false);
 confirmed=true;await load(raw);assert.equal(get('Download').disabled,true);
 for(const key of Object.keys(els))delete els[key];
 for(const [,key] of html.matchAll(/id="(depth\w+)"/g))els[key]=new El();
 let url=null;
 vm.runInNewContext(src,{window:{...window,history:{replaceState(a,b,u){url=u;}}},document,location:{search:'?reprise=1'},URLSearchParams,Blob});
 const upload=async content=>{get('Pick').files=[new Blob([content])];await get('Pick').events.change();};
 for(const invalid of ['null','{','a'.repeat(65537),JSON.stringify({...data,product:'__proto__'}),JSON.stringify({...data,answers:[3]}),JSON.stringify({...data,schema:'old'})]){
  await upload(invalid);assert.equal(url,null);assert.equal(get('Content').hidden,true);assert.equal(get('Choose').disabled,false);
 }
 const batch=async files=>{get('Pick').files=files;await get('Pick').events.change();};
 const validFile=new Blob([raw]);
 await batch(Array(13).fill(validFile));
 assert.match(get('ReadStatus').textContent,/12 fichiers/);
 await batch([validFile,new Blob(['{']),new Blob(['x'.repeat(65537)]),validFile,{size:1,text:async()=>{throw Error()}}]);
 assert.equal(get('List').children.length,5);
 const actions=get('List').all().filter(n=>n.tag==='button');
 assert.equal(actions.length,2);
 get('ClearList').click();actions[0].click();
 assert.equal(url,null);assert.equal(get('List').children.length,0);
 await batch(Array(12).fill(validFile));
 assert.equal(get('List').children.length,12);
 get('ClearList').click();
 if(pasteMode){
  const input=get('Raw');
  input.value='invalid';get('Paste').click();assert.equal(url,null);
  get('Erase').click();assert.equal(input.value,'');
  input.value='é'.repeat(35000);get('Paste').click();assert.match(get('ReadStatus').textContent,/volumineux/);
  let resolve;
  get('Pick').files=[{size:5,text:()=>new Promise(r=>resolve=r)}];
  const pending=get('Pick').events.change();
  input.value=copied;input.events.input();get('Paste').click();
  resolve('invalid');await pending;
  assert.equal(input.value,'');assert.equal(get('ReadStatus').textContent,'');
 }else await upload(raw);
 assert.equal(url,'./atelier-produit.html?id='+id);
 assert.equal(get('Content').hidden,false);assert.equal(get('Resume').hidden,true);
 assert.equal(get('Field0').value,'Été '+id);assert.equal(get('Field0').focused,true);
 assert.ok(get('Checks').querySelectorAll('input')[0].checked);
 get('Form').events.submit({preventDefault(){}});
 assert.ok(get('Output').value.includes('Été '+id));
 assert.ok(get('Output').value.includes('CAS PRATIQUE'));
 assert.ok(get('Output').value.includes('Réponse attendue'));
 get('Field0').value='Autre objectif';
 get('Fields').events.input();
 assert.equal(get('Checks').querySelectorAll('input')[0].checked,false);
 assert.equal(get('Download').disabled,true);
 assert.match(get('Message').textContent,/à refaire/);
}
assert.equal(window.TESTIA_PRODUCTS.length,11);
Promise.all(window.TESTIA_PRODUCTS.flatMap(item=>[run(item,true),run(item,false)])).then(()=>console.log('11 ateliers OK'));
