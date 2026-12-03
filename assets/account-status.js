/* Vérification de disponibilité, sans identifiants ni données personnelles. */
(()=>{'use strict';
const button=document.getElementById('account-check'),status=document.getElementById('account-status'),title=document.getElementById('account-status-title');
if(!button||!status||!title)return;
async function check(){
 if(button.disabled)return;
 button.disabled=true;title.textContent='Vérification';status.textContent='Contrôle du service en cours…';
 const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const res=await fetch('./api/account',{method:'GET',cache:'no-store',credentials:'omit',signal:controller.signal});
  const data=await res.json();
  if(res.status===503&&data.status==='unavailable'&&data.authentication===false&&data.library===false&&data.checkout===false){title.textContent='Service fermé';status.textContent='Le serveur confirme que les comptes, les accès premium et les achats sont désactivés.';}
  else{title.textContent='Service non confirmé';status.textContent='La disponibilité n’est pas confirmée. Aucun accès ni achat possible depuis cette page.';}
 }catch{title.textContent='Vérification indisponible';status.textContent='Impossible de joindre le service. Aucun accès ni achat possible depuis cette page.';}
 finally{clearTimeout(timer);button.disabled=false;}
}
button.addEventListener('click',check);button.disabled=false;
})();