// Petite fenêtre de questions. Réponses écrites à l'avance, choisies par mots-clés dans le navigateur : rien n'est envoyé ni enregistré.
(()=>{
const base=new URL('..',document.currentScript.src).href;
const P=location.pathname,E=P.includes('/promoteur/')?'pro':P.includes('/marchand-de-biens/')?'mdb':'loc';
const H={loc:['Sam','sam','l\'investissement locatif',''],pro:['Sofia','sofia','la promotion immobilière','promoteur/'],mdb:['Marc','marc','l\'activité de marchand de biens','marchand-de-biens/']}[E];
const page=base+H[3],simu=[page+'#simulateur','Tester mon projet gratuitement'],etude=[page+'#offres','Voir l\'étude à 149 €'];
const wa=t=>['https://wa.me/33650318532?text='+encodeURIComponent(t||'Bonjour, j\'ai une question sur INVESTIMMO PRO.'),'Écrire sur WhatsApp'];
const contenu={loc:'Un avis de viabilité sur 9 critères, le plan de financement et la trésorerie, les seuils de rupture, 1 000 cas simulés, les conditions à réunir et les pièces à demander. Le tout dans un rapport de 8 pages en PDF.',
 pro:'Le bilan détaillé, le financement mois par mois, les scénarios, les sensibilités, le point mort et un test de résistance. Le tout dans une note de synthèse en PDF.',
 mdb:'Le prix d\'achat maximum, le compte détaillé, la TVA, la trésorerie mois par mois, les scénarios, les risques, la comparaison des sorties, les conditions à réunir et les pièces à fournir. Le tout en PDF.'}[E];
// [identifiant, question affichée, mots-clés sans accent (le principal en premier), réponse, liens]
const Q=[
['gratuit','Le simulateur est-il gratuit ?','gratuit payant simulateur simulation simuler inscription tester essayer calculer calcul compte','Oui, le simulateur est gratuit et sans inscription. Vous entrez vos chiffres et vous voyez le résultat tout de suite.',[simu]],
['contenu','Que contient l\'étude à 149 € ?','etude contenu contient complete rapport premium pages recois recevoir pdf comprend',contenu,[etude]],
['prix','Combien coûte l\'étude ?','prix cout coute tarif cher combien 149 euros','L\'étude coûte 149 € net, pour un bien ou une opération. Le simulateur, lui, est gratuit. Un échange de 20 minutes est offert pour cadrer votre projet.',[etude,simu]],
['delai','En combien de temps ?','delai quand duree recevoir jours heures rapide vite urgent','delai',[etude]],
['payer','Comment payer ?','payer paiement carte bancaire paypal apple virement facture revolut securise','Par carte bancaire ou Apple Pay, ou avec PayPal, depuis la page de l\'étude. Vous recevez une facture. Ensuite, vous envoyez les informations du projet par WhatsApp ou par e-mail.',[etude]],
['donnees','Mes chiffres sont-ils enregistrés ?','donnee donnees enregistre confidentiel confidentialite rgpd prive vie envoye cookies securite','Non. Le simulateur calcule dans votre navigateur, rien n\'est envoyé. Cette fenêtre non plus n\'enregistre pas ce que vous écrivez.',[[base+'mentions-legales.html','Mentions légales']]],
['retract','Puis-je me rétracter ?','retractation retracter rembourse remboursement annuler annulation remboursez','Un particulier dispose de 14 jours pour se rétracter. Mais si vous demandez que l\'étude démarre sans attendre, ce droit prend fin une fois l\'étude entièrement remise.',[[base+'cgv.html','Lire les conditions de vente']]],
['banque','L\'étude suffit-elle pour ma banque ?','banque pret dossier credit financement emprunt emprunter banquier','L\'étude aide à préparer votre dossier : vos chiffres, vos marges et les pièces à réunir. Elle ne remplace pas la décision de la banque et ce n\'est pas une offre de prêt.',[etude]],
['france','Est-ce valable partout en France ?','france ville region reunion departement partout zone secteur commune distance paris lyon','Oui, l\'étude se fait entièrement à distance, partout en France.',[simu]],
['rent','Comment calculer la rentabilité ?','rentabilite rendement brute nette rentable rapporte','Rentabilité brute : loyers annuels ÷ prix d\'achat × 100. Pour la nette, on retire les charges, la taxe foncière, l\'assurance et la gestion, et on divise par le coût total : prix, notaire et travaux.',[[base+'rentabilite-locative.html','Lire le guide'],[base+'#simulateur','Calculer la mienne']]],
['cash','Qu\'est-ce que le cash-flow ?','cash flow cashflow autofinance autofinancement tresorerie reste','C\'est ce qui reste chaque mois une fois le loyer encaissé, et le crédit, l\'assurance et les charges payés. S\'il est négatif, vous complétez de votre poche.',[[base+'cash-flow-investissement-locatif.html','Lire le guide']]],
['notaire','Combien prévoir pour le notaire ?','notaire frais mutation acte','Le simulateur locatif compte 8 % du prix : c\'est une estimation pour un logement ancien. Un marchand de biens peut, sous conditions, payer des droits réduits.',[[base+'frais-de-notaire-investissement-locatif.html','Guide locatif'],[base+'marchand-de-biens/frais-de-notaire-marchand-de-biens.html','Guide marchand de biens']]],
['travaux','Comment prévoir les travaux ?','travaux renovation renover devis chantier artisan dpe','Demandez des devis avant de signer et gardez une marge pour les imprévus. Le simulateur montre tout de suite l\'effet des travaux sur votre résultat.',[[base+(E==='mdb'?'marchand-de-biens/travaux-marchand-de-biens.html':E==='pro'?'promoteur/cout-de-construction-promoteur.html':'travaux-investissement-locatif-budget.html'),'Lire le guide'],simu]],
['impot','Et les impôts ?','impot impots fiscal fiscalite tva micro reel foncier lmnp taxe deficit','Cela dépend de votre situation. Nos guides expliquent les grandes règles. Pour votre cas, faites confirmer par un expert-comptable.',[[base+(E==='mdb'?'marchand-de-biens/fiscalite-marchand-de-biens.html':'guides.html'),'Lire les guides']]],
['mdb','Je veux acheter pour revendre','marchand revendre revente biens achat-revente flip division lots','Le simulateur marchand de biens calcule votre marge avant d\'acheter.',[[base+'marchand-de-biens/','Ouvrir le simulateur']]],
['pro','J\'ai un projet de construction','promoteur promotion construire construction terrain logements foncier programme permis','Le simulateur promoteur calcule la marge de votre opération, du terrain jusqu\'à la vente.',[[base+'promoteur/','Ouvrir le simulateur']]],
['locatif','Je veux acheter pour louer','louer locatif locataire location investir investissement premier appartement debuter debutant commencer','Commencez par tester le bien repéré : le simulateur locatif donne la rentabilité, le cash-flow et trois scénarios.',[[base+'#simulateur','Ouvrir le simulateur'],[base+'guides.html','Lire les guides']]],
['avis','Mon projet est-il bon ?','avis bon bonne affaire acheter signer conseil conseiller dois-je vaut projet','Je ne peux pas juger votre projet ici. Le simulateur gratuit donne un premier avis avec vos chiffres. L\'étude va plus loin, mais ce n\'est pas un conseil en investissement.',[simu,etude]],
['contact','Parler à quelqu\'un','contact contacter appeler telephone joindre parler humain quelqu\'un mail email whatsapp rappeler rendez-vous','Vous pouvez écrire sur WhatsApp, appeler le 06 50 31 85 32 ou envoyer un e-mail à investimmopro@outlook.fr.',[wa(),['tel:+33650318532','Appeler']]],
['serie','Qui sont Sam, Sofia et Marc ?','sam sofia marc heros serie bd video personnage episode robot qui','Ce sont les trois héros de notre série BD, des personnages fictifs. Ici, je vous donne des réponses préparées à l\'avance.',[[page+'#heros','Voir la série']]]
];
Q.find(q=>q[0]==='delai')[3]=E==='loc'?'72 heures ouvrées, une fois le paiement et toutes les informations du bien reçus.':'Le délai est confirmé par écrit au moment de votre commande.';
const D={loc:['gratuit','contenu','rent','contact'],pro:['gratuit','contenu','delai','contact'],mdb:['gratuit','contenu','notaire','contact']}[E];
const net=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’]/g,"'");
const vide=new Set('le la les un une des de du et est ce que qui quoi pour par sur dans avec mon ma mes votre vos je vous il elle on en au aux ou a l d c j qu s n m t y ne pas plus sont faut peut comment'.split(' '));
const pareil=(m,k)=>m===k||(m.length>4&&k.length>4&&(m.startsWith(k)||k.startsWith(m)));
function cherche(txt){
 if(/combien de temps/.test(net(txt)))return Q.find(q=>q[0]==='delai');
 const mots=net(txt).split(/[^a-z0-9]+/).filter(m=>m&&!vide.has(m));
 let best=null,sc=0;
 for(const q of Q){
  const ks=q[2].split(' ');
  // Les mots très courants (« étude », « projet ») pèsent moins ; le premier mot-clé de la liste pèse plus.
  const n=mots.reduce((s,m)=>{const i=ks.findIndex(k=>pareil(m,k));return i<0?s:s+(/^(etude|projet|rapport)s?$/.test(m)?.4:i?1:1.5)},0);
  if(n>sc){sc=n;best=q}
 }
 return best;
}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=el('button','as-b');btn.type='button';btn.setAttribute('aria-haspopup','dialog');
const img=()=>{const i=el('img');i.src=base+'serie/'+H[1]+'-tete.webp';i.alt='';i.width=i.height=44;return i};
btn.append(img(),el('span','','Une question ?'));
const p=el('div','as-p');p.hidden=true;p.lang='fr';p.setAttribute('role','dialog');p.setAttribute('aria-label','Questions fréquentes');
const h=el('div','as-h'),t=el('div');t.append(el('strong','',H[0]+' vous répond'),el('span','','Personnage fictif · réponses automatiques'));
const x=el('button','as-x','×');x.type='button';x.setAttribute('aria-label','Fermer');h.append(img(),t,x);
const l=el('div','as-l');l.setAttribute('aria-live','polite');l.tabIndex=0;l.setAttribute('aria-label','Conversation');
const f=el('form','as-f'),inp=el('input');inp.type='text';inp.maxLength=200;inp.autocomplete='off';inp.placeholder='Écrivez votre question…';inp.setAttribute('aria-label','Votre question');
f.append(inp,el('button','','Envoyer'));p.append(h,l,f);document.body.append(btn,p);
const dit=(x,moi)=>{const m=el('div','as-m'+(moi?' moi':''),x);l.append(m);return m};
function liens(a){const d=el('div','as-a');for(const [u,n] of a){const k=el('a','',n);k.href=u;if(/^https:\/\/wa\.me/.test(u)){k.target='_blank';k.rel='noopener'}k.addEventListener('click',()=>{if(!k.target&&!u.startsWith('tel:'))ferme()});d.append(k)}l.append(d)}
function choix(ids){const d=el('div','as-a');for(const id of ids){const q=Q.find(q=>q[0]===id),b=el('button','',q[1]);b.type='button';b.addEventListener('click',()=>repond(q[1],q));d.append(b)}l.append(d)}
function repond(txt,q){
 const m=dit(txt,true);
 if(q){dit(q[3]);liens(q[4])}
 else{dit('Je n\'ai pas de réponse préparée pour cette question. Le mieux est de la poser directement.');liens([wa('Bonjour, '+txt)]);choix(D.slice(0,2))}
 l.scrollTop=m.offsetTop-l.offsetTop-10;
}
function ouvre(){if(!l.childElementCount){dit('Bonjour ! Une question sur '+H[2]+' ? Choisissez-en une, ou écrivez la vôtre.');choix(D)}p.hidden=false;btn.hidden=true;x.focus()}
function ferme(){p.hidden=true;btn.hidden=false}
btn.addEventListener('click',ouvre);
x.addEventListener('click',()=>{ferme();btn.focus()});
p.addEventListener('keydown',e=>{if(e.key==='Escape'){ferme();btn.focus()}});
f.addEventListener('submit',e=>{e.preventDefault();const v=inp.value.trim();if(!v)return;inp.value='';repond(v,cherche(v))});
// Les réponses sont en français : la fenêtre se cache si le visiteur choisit une autre langue.
const langue=()=>{const fr=(document.documentElement.lang||'fr').startsWith('fr');if(!fr)p.hidden=true;btn.hidden=!fr||!p.hidden};
new MutationObserver(langue).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});langue();
})();
