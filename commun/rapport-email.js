// Option « recevoir mon rapport par e-mail », sous le rapport gratuit. L'affichage et l'impression restent libres.
// Ce fichier n'est chargé que si envoiRapport est rempli dans _outils/config.js.
(()=>{
const url=document.currentScript.dataset.envoi,barre=document.querySelector('.repbar');
if(!url||!barre)return;
const espace=/\/promoteur\//.test(location.pathname)?'promoteur':/\/marchand-de-biens\//.test(location.pathname)?'marchand':'locatif';
const racine=espace==='locatif'?'':'../';
const f=document.createElement('form');f.className='ipr noprint';f.lang='fr';
f.innerHTML='<strong>Recevoir aussi ce rapport par e-mail</strong><div class="ipr-l"><input type="email" required maxlength="200" autocomplete="email" placeholder="votre adresse e-mail" aria-label="Votre adresse e-mail"><button class="btn navy" type="submit">Recevoir mon rapport</button></div>'
+'<label><input type="checkbox"><span>J\'accepte aussi de recevoir des conseils et des offres d\'INVESTIMMO PRO. Facultatif, désinscription à tout moment.</span></label>'
+'<p class="small">Votre adresse et le contenu du rapport sont transmis pour cet envoi. <a href="'+racine+'mentions-legales.html">Vos données et vos droits</a></p><p role="status"></p>';
barre.append(f);
const mail=f.querySelector('[type=email]'),offres=f.querySelector('[type=checkbox]'),b=f.querySelector('button'),etat=f.querySelector('[role=status]');
f.addEventListener('submit',async e=>{
 e.preventDefault();b.disabled=true;etat.textContent='Envoi en cours…';
 try{
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:mail.value.trim(),accordOffres:offres.checked,espace,date:new Date().toISOString(),rapport:document.querySelector('.rep').innerText}),signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw 0;
  etat.textContent='C\'est demandé. Votre rapport arrive à l\'adresse indiquée.';mail.value='';
 }catch(x){etat.textContent='L\'envoi n\'a pas fonctionné. Vous pouvez imprimer le rapport ou l\'enregistrer en PDF avec le bouton ci-dessus.'}
 b.disabled=false;
});
})();
