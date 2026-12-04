'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||path.join(__dirname,'../assets/resource-hub.js'),'utf8');
class El{
 constructor(){this.value='';this.children=[];this.events={};this.dataset={};this.attrs={};this.hidden=false;this.textContent='';}
 append(...nodes){this.children.push(...nodes);}replaceChildren(){this.children=[];}setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}getAttribute(k){return this.attrs[k];}addEventListener(k,f){this.events[k]=f;}focus(){this.focused=true;}
}
const groups=['procedures','outils','formations'],keys=['resourceChoice','resourceCollection','resource-total','resourceBreadcrumb','resourceKicker','resourceTitle','resourceDescription','resourceProducts','resourceSearch','resourceGrid','resourceCount','resourceEmpty','resourceClear','categoryTitle'];
const nodes=Object.fromEntries(keys.map(k=>[k,new El()])),counters=groups.map(k=>{const e=new El();e.dataset.resourceCount=k;return e;});
const links=[...groups,''].map(k=>{const e=new El();e.dataset.resourceNav=k;e.dataset.resourceType=k;e.attrs.href='./ressources.html'+(k?'?type='+k:'');return e;});
const events={},loc={search:'?type=outils'},historyCalls=[];let fail=false;
const resources=[{type:'outils',name:'Comparer des sources contradictoires',description:'Analyse',url:'./analyse.html',kind:'TEST',origin:'Fixture'},{type:'formations',name:'Évaluer mes acquis',description:'Exercice',url:'./quiz.html',kind:'TEST',origin:'Fixture'}];
const history={pushState(_s,_t,url){if(fail)throw Error('history unavailable');historyCalls.push(url);loc.search=url.includes('?')?'?'+url.split('?')[1]:'';}};
const win={STUDIO_RESOURCES:resources,addEventListener(k,f){events[k]=f;}};let ready;
vm.runInNewContext(source,{window:win,document:{getElementById:k=>nodes[k],querySelectorAll:s=>s==='[data-resource-count]'?counters:s==='[data-resource-type]'||s==='[data-resource-nav]'?links:[],createElement:()=>new El(),addEventListener(_k,f){ready=f;}},history,location:loc,URLSearchParams},{timeout:2000});ready();
let n=0;const check=(x,m)=>{assert.ok(x,m);n++;};
function click(index,extra={}){let prevented=false;links[index].events.click({button:0,preventDefault(){prevented=true;},...extra});return prevented;}
check(nodes.resourceGrid.children.length===1,'initial query');check(nodes['resource-total'].textContent==='2','total');check(counters[0].textContent==='0 RESSOURCES PUBLIQUES','empty family');
nodes.resourceSearch.value='contradictoires sources';nodes.resourceSearch.events.input();check(nodes.resourceGrid.children.length===1,'multi-term');check(!nodes.resourceClear.disabled,'clear enabled');
check(!click(2,{ctrlKey:true})&&historyCalls.length===0,'modified click stays native');check(!click(2,{button:1})&&historyCalls.length===0,'middle click stays native');
check(click(2)&&historyCalls.length===1,'local navigation');check(nodes.resourceSearch.value===''&&nodes.resourceGrid.children[0].href==='./quiz.html','filter reset');check(nodes.resourceTitle.focused,'focus heading');check(links[2].attrs['aria-current']==='page'&&!links[1].attrs['aria-current'],'current family');
loc.search='?type=outils';events.popstate();check(nodes.resourceGrid.children[0].href==='./analyse.html','history back');
nodes.resourceSearch.value='nothing';nodes.resourceSearch.events.input();check(!nodes.resourceEmpty.hidden,'empty results');nodes.resourceClear.events.click();check(nodes.resourceEmpty.hidden&&nodes.resourceSearch.focused&&nodes.resourceClear.disabled,'clear and focus');
fail=true;check(!click(2)&&nodes.resourceGrid.children[0].href==='./analyse.html','history unavailable keeps native link');fail=false;check(click(3)&&nodes.resourceCollection.hidden&&!nodes.resourceChoice.hidden&&nodes.categoryTitle.focused,'return and focus');
loc.search='?type=constructor';events.popstate();check(nodes.resourceCollection.hidden,'unknown route');
console.log('OK — '+n+' contrôles Node natifs (DOM simulé) de la navigation et de l’historique.');
