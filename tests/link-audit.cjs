'use strict';
const assert=require('node:assert/strict'),{audit}=require('../scripts/audit-local-links.cjs');
const pages=new Map([
 ['index.html','<a href="./sub/index.html#ok">ok</a><a href="./sub/#no">no</a><a href="./missing.html">missing</a><a href="https://example.invalid">external</a><a href="../outside.html">outside</a><a href="#x">self</a><p id="x"></p>'],
 ['sub/index.html','<p id="ok"></p><p id="dup"></p><p id="dup"></p><a href="../univers/formations/ressources/projet-pratique.html#agents">dynamic</a>'],
 ['univers/formations/ressources/projet-pratique.html','<h1 id="project-active">project</h1>']
]);
const r=audit(pages,p=>pages.has(p));
assert.equal(r.pages,3);assert.equal(r.references,6);assert.equal(r.external,1);assert.equal(r.fragments,4);assert.equal(r.dynamic,1);assert.equal(r.missing.length,2);assert.equal(r.duplicates.length,1);assert.equal(r.unresolved.length,1);assert.equal(r.unresolved[0].ref,'./sub/#no');assert.equal(r.missing[1].reason,'outside_root');
console.log('OK — 10 contrôles moteur d’audit des liens.');
