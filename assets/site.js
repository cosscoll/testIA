/* testIA — navigation du prototype, catalogue et fiches.
   Aucun achat, formulaire ou appel distant. */
(() => {
  'use strict';
  const products = window.TESTIA_PRODUCTS || [];
  const families = window.TESTIA_TYPES || {};
  const typeNumber = {procedures:'01',outils:'02',formations:'03'};
  const typeSymbol = {procedures:'P',outils:'O',formations:'F'};

  function buildCard(product) {
    const link = document.createElement('a');
    link.className = 'product-card';
    link.href = './produit.html?id=' + encodeURIComponent(product.id);
    link.dataset.type = product.type;
    link.setAttribute('aria-label', 'Découvrir ' + product.title);

    const head = document.createElement('div');
    head.className = 'product-card-head';
    const number = document.createElement('span');
    number.textContent = product.number;
    const family = document.createElement('span');
    family.textContent = (families[product.type] || {}).singular || 'Offre';
    head.append(number,family);

    const mark = document.createElement('div');
    mark.className = 'product-mark';
    mark.setAttribute('aria-hidden','true');
    mark.textContent = typeSymbol[product.type] || '↗';

    const title = document.createElement('h3');
    title.textContent = product.title;
    const description = document.createElement('p');
    description.textContent = product.short;

    const foot = document.createElement('div');
    foot.className = 'product-card-foot';
    const status = document.createElement('span');
    status.textContent = product.status;
    const arrow = document.createElement('span');
    arrow.textContent = '↗';
    arrow.setAttribute('aria-hidden','true');
    foot.append(status,arrow);
    link.append(head,mark,title,description,foot);
    return link;
  }
  function fillCards(element, list) {
    if (!element) return;
    element.replaceChildren(...list.map(buildCard));
  }
  // Deux liens distincts au catalogue : un véritable aperçu d'offre et un atelier public.
  // Jamais d'ancre imbriquée : clavier et lecteur d'écran peuvent choisir chaque action.
  function buildCatalogueCard(product) {
    const item = document.createElement('article');
    item.className = 'catalogue-product';
    item.dataset.type = product.type;
    item.dataset.productId = product.id;

    const presentation = buildCard(product);
    presentation.classList.add('catalogue-product__presentation');
    presentation.setAttribute('aria-label', 'Découvrir ' + product.title + ' : présentation et parcours clé/coffre en 3D');

    const actions = document.createElement('div');
    actions.className = 'catalogue-product__actions';
    const workshop = document.createElement('a');
    workshop.className = 'catalogue-product__workshop';
    workshop.href = './atelier-produit.html?id=' + encodeURIComponent(product.id);
    workshop.textContent = 'Essayer l’atelier gratuit';
    workshop.setAttribute('aria-label', 'Essayer gratuitement l’atelier : ' + product.title);

    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    workshop.appendChild(arrow);
    actions.appendChild(workshop);
    item.append(presentation,actions);
    return item;
  }
  function fillCatalogueCards(element,list) {
    if (!element) return;
    element.replaceChildren(...list.map(buildCatalogueCard));
  }
  function initMobileNav() {
    // L'accueil réutilise le contrôleur de Banque Outils IA (kinetic-hero.js).
    if (document.getElementById('kineticStage')) return;
    const toggle = document.querySelector('.mobile-menu-toggle');
    const menu = document.getElementById('mobile-menu');
    if (!toggle || !menu) return;
    function setOpen(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open ? 'Fermer le menu' : 'Ouvrir le menu');
      toggle.textContent = open ? 'FERMER ×' : 'MENU ☰';
    }
    toggle.addEventListener('click', () => setOpen(menu.hidden));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && !menu.hidden) {setOpen(false); toggle.focus();}
    });
  }
  function initHomepage() {
    const homeGrid = document.getElementById('featuredGrid');
    if (homeGrid) fillCards(homeGrid, ['conciergerie','redaction','formation-3d'].map(id => products.find(p => p.id === id)).filter(Boolean));
    const buttons = [...document.querySelectorAll('.selector-option')];
    if (!buttons.length) return;
    const title = document.getElementById('goalTitle');
    const description = document.getElementById('goalDescription');
    const link = document.getElementById('goalLink');
    function select(type) {
      const family = families[type];
      if (!family) return;
      buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.goal === type)));
      title.textContent = family.label;
      description.textContent = family.description;
      link.href = './catalogue.html?type=' + encodeURIComponent(type);
    }
    buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.goal)));
    select('procedures');
  }
function normalizeSearch(value) {
  return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('fr').replace(/œ/g,'oe').replace(/æ/g,'ae').replace(/[^a-z0-9]+/g,' ').trim();
}
function matchesSearch(product, family, query) {
  const terms=normalizeSearch(query).split(' ').filter(Boolean);
  const aliases={redaction:'mail email e-mail courrier relance',visuels:'graphisme affiche image logo',web:'site internet page web landing page',video:'montage storyboard voix off sous titres',automatisation:'workflow flux de travail',analyse:'comparatif veille sources',conciergerie:'location saisonniere airbnb menage', 'formation-3d':'three js threejs webgl','formation-agents':'assistant chatbot agent personnalise','formation-auto':'workflow automatiser','formation-quotidien':'productivite organisation'};
  const text=normalizeSearch([product.title,product.short,product.summary,product.audience,product.detail,product.result,...(product.features||[]),family?.label,aliases[product.id]||''].join(' '));
  return terms.every(term=>text.includes(term));
}
  function initCatalogue() {
    const grid = document.getElementById('catalogueGrid');
    if (!grid) return;
    const search = document.getElementById('catalogSearch');
    const count = document.getElementById('catalogCount');
    const empty = document.getElementById('emptyState');
    const buttons = [...document.querySelectorAll('[data-filter]')];
    let filter='all';
    count.setAttribute('aria-live','polite');
    count.setAttribute('aria-atomic','true');
    function render() {
      const filtered = products.filter(p => {
        const matchType = filter === 'all' || p.type === filter;
        return matchType && matchesSearch(p,families[p.type],search.value);
      });
      fillCatalogueCards(grid,filtered);
      empty.hidden = filtered.length !== 0;
      count.textContent = filtered.length + (filtered.length === 1 ? ' offre' : ' offres');
      buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.filter === filter)));
    }
    const reset=document.getElementById('catalogReset');
    function restore(){
      const type=new URLSearchParams(location.search).get('type');
      filter=Object.prototype.hasOwnProperty.call(families,type)?type:'all';
      const saved=history.state?.catalogSearch;
      search.value=typeof saved==='string'?saved.slice(0,160):'';
      render();
    }
    function remember(){
      try{
        history.replaceState({...history.state,catalogSearch:search.value},'',location.href);
      }catch{ /* Les résultats restent disponibles en navigation restreinte. */ }
    }
    function navigate(next,clear=false){
      if(next===filter&&!clear)return;
      remember();
      filter=next;
      if(clear)search.value='';
      const url=new URL(location.href);
      if(filter==='all')url.searchParams.delete('type');
      else url.searchParams.set('type',filter);
      try{
        history.pushState({...history.state,catalogSearch:search.value},'',url);
      }catch{ /* Filtrage local si l’historique est indisponible. */ }
      render();
    }
    buttons.forEach(button=>button.addEventListener('click',()=>navigate(button.dataset.filter||'all')));
    reset?.addEventListener('click',()=>{navigate('all',true);search.focus();});
    search.addEventListener('input',()=>{render();remember();});
    window.addEventListener('popstate',restore);
    restore();
  }
  function initProductDetail() {
    const root = document.getElementById('detailRoot');
    if (!root) return;
    const id = new URLSearchParams(location.search).get('id');
    const product = products.find(p => p.id === id);
    if (!product) {
      root.innerHTML = '<div class="detail-error"><span class="small-eyebrow">FICHE INTROUVABLE</span><h1>Ce produit n’est pas disponible.</h1><p>Retrouvez l’ensemble des produits dans le catalogue.</p><a class="detail-back" href="./catalogue.html">← Voir toutes les offres</a></div>';
      document.title = 'Produit introuvable — Studio IA';
      return;
    }
    const family = families[product.type];
    document.title = product.title + ' — Studio IA / prototype';
    root.innerHTML = '<div class="detail-layout"><div class="detail-main"><div class="breadcrumb"><a href="./index.html">ACCUEIL</a> / <a href="./catalogue.html">PRODUITS</a> / <span id="crumbFamily"></span></div><span class="small-eyebrow" id="detailEyebrow" style="display:block;margin-top:55px"></span><h1 id="detailTitle"></h1><p class="detail-lead" id="detailLead"></p><p class="detail-copy" id="detailCopy"></p><div class="detail-bullets"><h2>Ce que vous y trouverez</h2><ul id="detailFeatures"></ul></div><div class="detail-result"><span class="small-eyebrow">OBJECTIF</span><p id="detailResult"></p></div><a class="detail-back" id="detailBack" href="./catalogue.html">← Retour à cette collection</a></div><aside class="detail-aside"><span class="small-eyebrow">FICHE / APERÇU</span><div class="detail-symbol" id="detailSymbol" aria-hidden="true"></div><h2 id="asideTitle"></h2><div class="detail-fact"><span>Collection</span><b id="asideFamily"></b></div><div class="detail-fact"><span>Format</span><b id="asideFormat"></b></div><div class="detail-fact"><span>Public</span><b id="asideAudience"></b></div><div class="detail-fact"><span>Disponibilité</span><b id="asideStatus"></b></div><p class="detail-notice">Prototype de présentation : aucun achat ni inscription n’est possible depuis cette page.</p><a class="detail-action" id="detailCTA" href="./catalogue.html">Explorer la collection ↗</a></aside></div>';
    const set = (id,value) => { document.getElementById(id).textContent = value; };
    set('crumbFamily',family.label);
    set('detailEyebrow',product.number + ' / ' + family.singular.toUpperCase());
    set('detailTitle',product.title);
    set('detailLead',product.short);
    set('detailCopy',product.summary);
    set('detailResult',product.result);
    set('detailSymbol',typeNumber[product.type]);
    set('asideTitle',product.detail);
    set('asideFamily',family.label);
    set('asideFormat',product.detail);
    set('asideAudience',product.audience);
    set('asideStatus',product.status);
    const familyUrl = './catalogue.html?type=' + encodeURIComponent(product.type);
    document.getElementById('detailBack').href = familyUrl;
    document.getElementById('detailCTA').href = familyUrl;

    const complete = (window.TESTIA_DEEP || {})[product.id];
    if (complete) {
      const cta = document.getElementById('detailCTA');
      cta.href = complete.page;
      cta.textContent = complete.pageLabel + ' ↗';
      const description = document.querySelector('.detail-main .detail-copy');
      const explore = document.createElement('a');
      explore.className = 'detail-open';
      explore.href = complete.page;
      explore.textContent = complete.pageLabel + ' ↗';
      description.after(explore);
      const links = document.createElement('div');
      links.className = 'detail-extra-links';
      if (complete.demo) {
        const example = document.createElement('a');
        example.href = complete.demo;
        example.textContent = complete.demoLabel + ' ↗';
        links.append(example);
      }
      if (complete.secondary) {
        const secondary = document.createElement('a');
        secondary.href = complete.secondary;
        secondary.textContent = complete.secondaryLabel + ' ↗';
        links.append(secondary);
      }
      if (links.childElementCount) cta.after(links);
    }
    const ul = document.getElementById('detailFeatures');
    product.features.forEach(feature => {
      const li = document.createElement('li');
      li.textContent = feature;
      ul.appendChild(li);
    });
    const related = products.filter(p => p.type === product.type && p.id !== product.id).slice(0,3);
    if (related.length) {
      document.getElementById('relatedSection').hidden = false;
      fillCards(document.getElementById('relatedGrid'),related);
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    initMobileNav();
    initHomepage();
    initCatalogue();
    initProductDetail();
  });
})();
