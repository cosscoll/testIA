/* Simulation de recette : aucune action administrative, aucun appel réseau. */
(()=>{'use strict';
const $=id=>document.getElementById(id);if(!$('admin-run'))return;
const rules=new Map([['withdraw_product',['catalogue:withdraw','Produit fictif retiré']],['revoke_grant',['access:revoke','Droit fictif révoqué']],['disable_customer',['customer:disable','Compte fictif désactivé']]]);
const applied=new Set();
function run(){const action=$('admin-action').value,rule=rules.get(action);
 if(!rule){$('admin-result').textContent='Refus : cette opération ne fait pas partie du contrat administratif.';return;}
 if($('admin-role').value!==rule[0]){$('admin-result').textContent='Refus : permission insuffisante.';return;}
 if(!$('admin-confirm').checked){$('admin-result').textContent='Refus : confirmation nécessaire.';return;}
 if(applied.has(action)){$('admin-result').textContent='Refus : transition déjà appliquée.';return;}
 applied.add(action);const item=document.createElement('li');item.textContent=rule[1]+' — simulation uniquement.';$('admin-log').append(item);$('admin-count').textContent=applied.size+' décision(s) appliquée(s) en simulation.';$('admin-result').textContent='Décision simulée : '+rule[1]+'. Aucun changement réel.';$('admin-confirm').checked=false;
}
$('admin-run').addEventListener('click',run);$('admin-reset').addEventListener('click',()=>{applied.clear();$('admin-log').replaceChildren();$('admin-count').textContent='0 décision appliquée en simulation.';$('admin-result').textContent='Simulation réinitialisée.';$('admin-confirm').checked=false;$('admin-role').value='none';$('admin-action').value='withdraw_product';});
})();