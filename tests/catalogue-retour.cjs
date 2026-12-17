/* node tests/catalogue-retour.cjs — DOM et historique simulés */
const assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,'../assets/'+name+'.js'),'utf8');
class Element {
 constructor(){this.dataset={};this.events={};this.classList={add(){}};}
 addEventListener(type,fn){this.events[type]=fn;}
 setAttribute(k,v){this[k]=v;}
 append(...nodes){this.children=nodes;}
 appendChild(el){this.append(el);}
 replaceChildren(...nodes){this.append(...nodes);}
 focus(){this.focused=true;}
}
const filters=['all','outils','formations','procedures'].map(filter=>{
 const el=new Element();el.dataset.filter=filter;return el;
});
const els=Object.fromEntries(['catalogSearch','catalogCount','catalogueGrid','emptyState','catalogReset'].map(k=>[k,new Element()]));
const document=Object.assign(new Element(),{
 getElementById:id=>els[id],querySelector:()=>null,
 createElement:()=>new Element(),querySelectorAll:s=>s==='[data-filter]'?filters:[]
});
const window=new Element(),location=new URL('https://example.org/catalogue.html?type=constructor#offres');
const stack=[];
const history={state:null,replaceState(state){this.state=state;},
 pushState(state,_,url){stack.push([location.href,this.state]);location.href=url;this.state=state;}};
const back=()=>{[location.href,history.state]=stack.pop();window.events.popstate();};
for(const name of ['data','site'])vm.runInNewContext(read(name),{document,window,history,location,URL,URLSearchParams});
document.events.DOMContentLoaded();
const {catalogSearch:q,catalogueGrid:grid,emptyState:empty,catalogReset:reset}=els;
const count=n=>{assert.equal(grid.children.length,n);assert.equal(empty.hidden,n!==0);};
count(11);
for(const card of grid.children){
 const id=card.dataset.productId;
 assert.equal(card.children[0].href,'./produit.html?id='+id);
 assert.equal(card.children[1].children[0].href,'./atelier-produit.html?id='+id);
}
filters[1].events.click();count(6);
q.value='é-mail relance';q.events.input();count(1);
assert.equal(grid.children[0].dataset.productId,'redaction');
assert.ok(!location.href.includes('relance'));
filters[2].events.click();count(0);
reset.events.click();count(11);assert.ok(q.focused);assert.equal(q.value,'');
back();count(0);assert.equal(q.value,'é-mail relance');assert.equal(filters[2]['aria-pressed'],'true');
back();count(1);back();count(11);
history.pushState=history.replaceState=()=>{throw Error('refus');};
filters[2].events.click();count(4);filters[3].events.click();count(1);
console.log('Catalogue OK — 11 liens doubles, recherche, retour, réinitialisation et historique indisponible');
