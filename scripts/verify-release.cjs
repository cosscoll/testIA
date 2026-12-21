/* Exécution locale volontaire : node scripts/verify-release.cjs
   Aucun cron, aucune CI et aucun appel API. */
'use strict';
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const tests=[
 'tests/security-static.cjs',
 'tests/smoke-static.cjs',
 'tests/resource-integrity.cjs',
 'tests/resource-navigation.cjs',
 'tests/link-audit.cjs',
 'scripts/audit-local-links.cjs',
 'tests/offer-finder.cjs',
 'tests/catalogue-actions.cjs',
 'tests/catalogue-retour.cjs',
 'tests/atelier-reprise.cjs',
 'tests/message-studio.cjs',
 'tests/workflow-studio.cjs',
 'tests/visual-studio.cjs',
 'tests/web-builder.cjs',
 'tests/storyboard-studio.cjs',
 'tests/research-studio.cjs',
 'tests/beta-readiness.cjs',
 'tests/beta-offers.cjs',
 'tests/formation-transfer.cjs',
 'tests/formation-project.cjs',
 'tests/conciergerie-incidents.cjs',
 'tests/product-depth.cjs',
 'tests/vault-offer.cjs',
 'tests/chat-contract.cjs',
 'tests/advisor-contact.cjs',
 'tests/account-contract.cjs',
 'tests/account-status-ui.cjs',
 'tests/account-local.cjs',
 'tests/selection-contract.cjs',
 'tests/payment-contract.cjs',
 'tests/delivery-contract.cjs',
 'tests/customer-library.cjs',
 'tests/order-store.cjs',
 'tests/admin-contract.cjs'
];
for(const file of tests){
 console.log('\n> '+file);
 const proc=spawnSync(process.execPath,[path.join(root,file)],{
  cwd:root,stdio:'inherit',timeout:45000,env:{...process.env,NO_NETWORK:'1'}
 });
 if(proc.error||proc.status!==0){
  console.error('Échec : '+file+(proc.error?' — '+proc.error.message:''));
  process.exitCode=1;
  break;
 }
}
if(!process.exitCode)console.log('\nOK — contrôles locaux terminés. Ceci ne valide ni navigateur réel, ni secrets Git historiques, ni configuration GitHub/Vercel côté compte.');
