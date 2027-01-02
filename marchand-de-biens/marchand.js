'use strict';
// Simulateur marchand de biens : verdict gratuit. Les calculs sont dans moteur.js.
const $=id=>document.getElementById(id),TEL='33650318532',CIBLE=15;
// Champ : identifiant, libellé, unité (ou liste de choix), min, max.
const F=[['Achat et travaux',[['prix',"Prix d'achat",'€',1000,5e7],['travaux','Travaux hors taxes','€',0,5e7],['annexes','Études, division et divers HT','€',0,5e6]]],
 ['Revente',[['vente','Total des ventes TTC','€',1000,1e8],['tva','TVA sur les ventes',{exo:'Exonérées',marge:'TVA sur la marge',total:'TVA sur le prix total'}]]],
 ['Durée et financement',[['duree',"De l'achat à la dernière vente",'mois',1,120],['portage','Taxe foncière et charges','€/mois',0,1e5],['apport','Apport','€',0,5e7],['taux','Taux du prêt','%',0,20]]]];
const FL=F.flatMap(g=>g[1]),NUM=FL.filter(f=>typeof f[2]==='string');
const P={appart:['Appartement à rénover',{prix:120000,travaux:30000,annexes:1500,vente:215000,tva:'exo',duree:10,portage:200,apport:40000,taux:5.5}],
 immeuble:['Immeuble à découper',{prix:380000,travaux:110000,annexes:14000,vente:768000,tva:'exo',duree:18,portage:620,apport:130000,taux:5.5}],
 serre:['Achat trop cher',{prix:260000,travaux:60000,annexes:4000,vente:390000,tva:'exo',duree:14,portage:300,apport:60000,taux:5.5}]};
const nf=(n,o)=>n.toLocaleString('fr-FR',o),eur=n=>(Math.round(n)<0?'−':'')+nf(Math.abs(Math.round(n)))+' €',sgn=n=>(Math.round(n)>0?'+':'')+eur(n);
const pct=n=>(n<0?'−':'')+nf(Math.abs(n),{minimumFractionDigits:1,maximumFractionDigits:1})+' %';
// Accepte la virgule ou le point, ignore les espaces. NaN si vide ou invalide.
function parse(s){s=String(s).replace(/[\s\u00a0\u202f]/g,'').replace(',','.');return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?parseFloat(s):NaN}
$('form').innerHTML=F.map(([g,fs])=>'<fieldset><legend>'+g+'</legend>'+fs.map(([id,l,u])=>typeof u==='string'
 ?'<div class="f"><label for="'+id+'">'+l+'</label><div class="in"><input id="'+id+'" type="text" inputmode="decimal" aria-describedby="e-'+id+'"><span class="u">'+u+'</span></div><span class="err" id="e-'+id+'"></span></div>'
 :'<div class="f wide"><label for="'+id+'">'+l+'</label><select id="'+id+'">'+Object.entries(u).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')+'</select></div>').join('')+'</fieldset>').join('');
// TVA sur marge : date de l'achat (aujourd'hui par défaut) et TVA restée dans le prix d'achat.
const jour=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
$('tva').closest('.f').insertAdjacentHTML('afterend','<div class="f" id="f-date" hidden><label for="date">Date de l\'achat ou de la promesse</label><input id="date" type="date" min="2000-01-01" max="2099-12-31"></div><div class="f wide" id="f-tvaAchat" hidden><label for="tvaAchat">Le prix d\'achat contient-il une TVA que vous ne récupérez pas ?</label><select id="tvaAchat"><option value="non">Non, ou je ne sais pas</option><option value="oui">Oui, vérifié avec le notaire</option></select></div>');
$('date').value=jour();
$('presets').innerHTML=Object.entries(P).map(([k,[n]])=>'<button type="button" data-k="'+k+'" aria-pressed="false">'+n+'</button>').join('');
const press=k=>$('presets').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
let D=null,R=null,S=null;
function read(){
 let ok=true;const v={tva:$('tva').value,date:$('date').value||jour(),tvaAchat:$('tvaAchat').value};
 for(const [id,,u,mi,ma] of NUM){
  const x=parse($(id).value),m=$(id).value.trim()===''?'Champ à remplir':!isFinite(x)?'Nombre non reconnu':x<mi||x>ma?'Entre '+nf(mi)+' et '+nf(ma)+' '+u:id==='duree'&&x%1?'Nombre entier attendu':'';
  $(id).setAttribute('aria-invalid',!!m);$('e-'+id).textContent=m;if(m)ok=false;v[id]=x;
 }
 return ok?v:null;
}
// Les hypothèses fixes complètent la saisie : le lien envoyé sur WhatsApp ouvre ainsi une opération entière.
const operation=v=>({prix:v.prix,travaux:v.travaux,annexes:v.annexes,duree:v.duree,tf:0,charges:v.portage,apport:v.apport,taux:v.taux,agenceAchat:0,regimeDroits:'reduit',dept:5,deblocage:'total',debours:1200,imprevus:10,tvaTravaux:10,cle:'prix',agence:5,fraisBanque:2,vendeur:'particulier',occupe:'non',cible:CIBLE,impot:'pme',dateAchat:v.date,tvaAchat:v.tvaAchat,tvaChoisie:v.tva,lots:[{nom:'Ensemble des ventes',surface:0,prix:v.vente,tva:MDB.regimeTVA(v.tva,v.date,v.tvaAchat).tva}]});
// Champs et message propres à la TVA sur marge ; ils suivent la date, sans intervention.
function noteTVA(v){
 const m=$('tva').value==='marge',date=$('date').value||jour(),neuf=m&&date>=MDB.REFORME.debut,n=$('tvanote');
 $('f-date').hidden=!m;$('f-tvaAchat').hidden=!neuf;n.hidden=!m||!v;
 if(!m||!v)return;
 const cas=MDB.regimeTVA('marge',date,$('tvaAchat').value).cas,surMarge=()=>eur(MDB.compute({...D,lots:[{...D.lots[0],tva:'marge'}]}).marge);
 n.textContent={
  ancien:"Achat ou promesse avant le 1er janvier 2027 : TVA calculée sur la marge, selon la règle en vigueur avant la réforme.",
  remanente:"Règle applicable depuis le 1er janvier 2027 : la TVA reste calculée sur la marge, car une TVA non récupérée est restée dans votre prix d'achat. À confirmer par votre notaire.",
  transition:"Règle de 2027 : sans TVA restée dans votre prix d'achat, le calcul prudent retient la TVA sur le prix total. Tant que le fisc n'a pas publié ses nouvelles explications, l'ancienne règle peut encore être invoquée : la marge serait alors de "+surMarge()+". Faites trancher par votre notaire.",
  nouveau:"Règle de 2027 : sans TVA restée dans votre prix d'achat, la TVA est calculée sur le prix total."}[cas];
}
function calc(){
 const v=read();D=v&&operation(v);noteTVA(v);
 $('sc').hidden=$('kpi').hidden=!D;$('genbtn').disabled=!D;
 if(!D){R=null;$('bilan').hidden=true;$('verdict').className='verdict';$('verdict').textContent='Un champ est à corriger';$('sub').textContent='Le résultat revient dès que toutes les valeurs sont valides.';wa();return}
 R=MDB.compute(D);S=MDB.scenarios(D);
 const e=R.marge<0?0:R.margeRev<CIBLE?1:2;
 $('verdict').className='verdict '+['neg','','pos'][e];
 $('verdict').textContent=["L'opération perd de l'argent",'Rentable, mais marge insuffisante','Marge visée atteinte'][e];
 $('sub').textContent=["À ce prix d'achat, vos ventes ne couvrent pas vos coûts.","La marge est sous les "+CIBLE+" % visés : le prix d'achat est à renégocier.","La marge atteint les "+CIBLE+" % visés, avec vos hypothèses."][e];
 const T={prudent:['Prudent','Ventes −10 %, travaux +15 %, 6 mois de plus'],central:['Central','Vos hypothèses'],optimiste:['Optimiste','Ventes +5 %, 2 mois de moins']};
 $('sc').innerHTML=S.map(s=>'<div class="col'+(s.k==='central'?' base':'')+'"><h3>'+T[s.k][0]+'</h3><div class="big '+(s.r.marge>=0?'pos':'neg')+'">'+sgn(s.r.marge)+'</div><div class="hint">avant impôt · '+T[s.k][1]+'</div></div>').join('');
 $('kpi').innerHTML=[[eur(R.marge),'marge avant impôt'],[pct(R.margeRev),'du prix de revient']].map(([a,b])=>'<div><strong>'+a+'</strong><span>'+b+'</span></div>').join('');
 verdict();wa();
}
const TAG=[['ko','Insuffisant'],['wa','À surveiller'],['ok','Solide']],grade=(v,a,b)=>v>=a?2:v>=b?1:0;
function verdict(){
 const pr=S[0].r.marge,C=[
  ['Marge',R.marge<0?0:grade(R.margeRev,CIBLE,9),pct(R.margeRev)+' du prix de revient · notre seuil de prudence : 15 %'],
  ['Scénario prudent',pr>=0?2:pr>=-0.03*R.revient?1:0,pr>=0?"L'opération reste rentable":"L'opération devient perdante"],
  ['Apport',grade(R.apportPct,20,10),pct(R.apportPct)+' du besoin · notre seuil de prudence : 20 %'],
  ['Durée',D.duree<=18?2:D.duree<=36?1:0,D.duree+' mois · notre seuil de prudence : 18 mois']];
 const n=C.filter(c=>c[1]===2).length,ko=C.some(c=>c[1]===0);
 const a=R.marge<0?["À écarter en l'état","L'opération perd de l'argent avec vos propres hypothèses."]:n===4?['Opération prometteuse',"Les quatre critères tiennent. Reste à vérifier la TVA, les devis et les prix de vente avant de signer."]:n>=2&&!(ko&&C[0][1]===0)?['À renégocier ou à sécuriser','Au moins un critère est fragile. Ne signez pas avant de savoir lequel peut emporter la marge.']:['Opération trop fragile',"Trop de critères sont insuffisants pour s'engager à ce prix."];
 $('avisV').textContent=a[0];$('avisP').textContent=a[1];$('score').textContent=n;
 $('repTitle').textContent=$('adr').value.trim()||'Opération à préciser';$('repDate').textContent=new Date().toLocaleDateString('fr-FR');
 $('crits').innerHTML=C.map(c=>'<div class="crit"><div class="lab">'+c[0]+'</div><div>'+c[2]+'</div><div class="tag '+TAG[c[1]][0]+'">'+TAG[c[1]][1]+'</div></div>').join('');
}
function wa(){
 const n=$('adr').value.trim(),t='Bonjour INVESTIMMO PRO, je souhaite une étude marchand de biens'+(n?' ('+n+')':'')+'.'+(D?' Achat '+eur(D.prix)+', travaux '+eur(D.travaux)+' HT, ventes '+eur(D.lots[0].prix)+". Ma simulation : https://investimmopro.fr/marchand-de-biens/#op="+encodeURIComponent(JSON.stringify(D)):'');
 document.querySelectorAll('a.wa').forEach(a=>a.href='https://wa.me/'+TEL+'?text='+encodeURIComponent(t));
}
function fill(v){for(const [id] of NUM)$(id).value=Number.isFinite(v[id])?String(v[id]).replace('.',','):'';$('tva').value=['exo','marge','total'].includes(v.tva)?v.tva:'exo';$('date').value=/^20\d\d-\d\d-\d\d$/.test(v.date)?v.date:jour();$('tvaAchat').value=v.tvaAchat==='oui'?'oui':'non';calc()}
$('form').addEventListener('input',()=>{press('');calc()});
$('form').addEventListener('submit',e=>e.preventDefault());
$('adr').addEventListener('input',()=>{if(D)verdict();wa()});
$('presets').addEventListener('click',e=>{const b=e.target.closest('button');if(b){press(b.dataset.k);fill(P[b.dataset.k][1])}});
$('genbtn').addEventListener('click',()=>{$('bilan').hidden=false;$('bilan').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
$('print').addEventListener('click',()=>print());
// Paiement : accord exprès demandé avant (CGV, article 5).
const ok=document.querySelector('.cgv-ok'),msg=document.querySelector('.consent-msg');
ok.addEventListener('change',()=>{if(ok.checked)msg.textContent=''});
document.querySelectorAll('a.pay').forEach(a=>a.addEventListener('click',e=>{if(ok.checked)return;e.preventDefault();msg.textContent='Cochez la case ci-dessus pour accéder au paiement.';ok.scrollIntoView({block:'center'});ok.focus()}));
// Lien reçu : seuls les nombres et choix connus sont repris.
let lu=null;try{if(location.hash.startsWith('#op=')){const o=JSON.parse(decodeURIComponent(location.hash.slice(4)));if(o&&typeof o==='object'&&Array.isArray(o.lots))lu={...o,portage:o.charges,vente:o.lots.reduce((s,l)=>s+l.prix,0),tva:o.tvaChoisie||o.lots[0]?.tva,date:o.dateAchat}}}catch(e){}
// Budget travaux reçu par un lien : ?travaux=25000 (TTC) ou ?travaux=25000&base=ht. TVA de rénovation prise à 10 %.
function travauxRecus(){
 const q=new URLSearchParams(location.search),s=(q.get('travaux')||'').replace(',','.'),n=/^\d+(\.\d+)?$/.test(s)?+s:NaN;
 return n>=0&&n<=1e7?{n,ht:q.get('base')==='ht'}:null;
}
const recu=lu?null:travauxRecus();
if(lu)fill(lu);
else if(recu){
 // Ce simulateur compte les travaux hors taxes, puis ajoute la TVA à 10 %.
 const ht=Math.round(recu.ht?recu.n:recu.n/1.1);
 press('');fill({...P.appart[1],travaux:ht});
 $('import').textContent='Budget travaux importé : '+eur(ht)+' hors taxes. Les autres valeurs sont un exemple : remplacez-les par les vôtres.';
 $('import').hidden=false;
}
else{press('appart');fill(P.appart[1])}
