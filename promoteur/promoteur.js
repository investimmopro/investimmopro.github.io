// Interface du simulateur promoteur : formulaire, contrôles de saisie, résultats et verdict.
// Tout est calculé dans le navigateur, rien n'est envoyé. Le calcul est dans moteur.js.
{
const TEL='33650318532';
const PRE={
 ex:{surf:1313,prix:4447,terrain:1277000,sdp:1344,ssol:500,cout:1500,coutS:700,hon:25.4,vrd:100000,etudes:7500,durE:6,durT:18,taux:5.5,fpPct:20,precom:30,tva:20},
 pet:{surf:330,prix:4600,terrain:380000,sdp:360,ssol:0,cout:1750,coutS:700,hon:24,vrd:30000,etudes:5000,durE:5,durT:12,taux:5.5,fpPct:25,precom:30,tva:20},
 bon:{surf:1313,prix:5100,terrain:1150000,sdp:1344,ssol:500,cout:1650,coutS:700,hon:24,vrd:100000,etudes:7500,durE:6,durT:18,taux:5.0,fpPct:20,precom:40,tva:20}};
// [champ, libellé, unité, minimum, maximum, nombre entier ?]
// Durées : l'échéancier couvre 48 mois, avec un retard de 4 mois dans le scénario pessimiste (voir MAXDUR).
const FIELDS=[
 ['Programme',[['surf','Surface vendable pondérée','m²',10,200000],['prix','Prix de vente moyen','€ TTC/m²',300,50000],['precom','Précommercialisation à l’ouverture','%',0,100]]],
 ['Foncier',[['terrain','Prix du terrain','€',0,500000000]]],
 ['Construction',[['sdp','Surface construite (hors sous-sol)','m²',10,200000],['ssol','Surface de sous-sol','m²',0,200000],['cout','Coût de construction','€ HT/m²',100,20000],['coutS','Coût du sous-sol','€ HT/m²',0,20000],['vrd','VRD, espaces verts, branchements','€ HT',0,100000000],['etudes','Géomètre et étude de sol','€ HT',0,10000000],['hon','Honoraires, assurances et aléas','% travaux',6,60]]],
 ['Planning et financement',[['durE','Durée études, permis, purge','mois',1,24,1],['durT','Durée des travaux','mois',1,36,1],['taux','Taux du crédit promoteur','%/an',0,20],['fpPct','Fonds propres','% du coût',0,100],['tva','TVA','%',0,20]]]];
const FL=FIELDS.flatMap(g=>g[1]),MAXDUR=43;
const SCN={
 pess:{n:'Pessimiste',s:{dPrix:-.05,dCout:.10,retard:4,dTaux:.015,dVentes:6},h:'Prix −5 %, coûts +10 %, 4 mois de retard, taux +1,5 pt'},
 base:{n:'Central',s:{dPrix:0,dCout:0,retard:0,dTaux:0,dVentes:0},h:'Vos hypothèses'},
 opti:{n:'Optimiste',s:{dPrix:.03,dCout:-.03,retard:0,dTaux:-.005,dVentes:-3},h:'Prix +3 %, coûts −3 %, taux −0,5 pt'}};
const $=id=>document.getElementById(id);
const nf=(n,d=0)=>n.toLocaleString('fr-FR',{maximumFractionDigits:d,minimumFractionDigits:d}).replace(/[\u202f\u00a0]/g,'\u00a0').replace('-','−');
const eur=n=>nf(Math.round(n))+'\u00a0€';
const pct=(n,d=1)=>nf(n*100,d)+'\u00a0%';
const parse=s=>{s=String(s).replace(/\s/g,'').replace(',','.');return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?parseFloat(s):NaN};
const presets=[...document.querySelectorAll('#presets button')];
let res=null;

$('form').innerHTML=FIELDS.map(([g,fs])=>'<fieldset><legend>'+g+'</legend>'+fs.map(([id,l,u])=>'<div class="f"><label for="'+id+'">'+l+'</label><div class="in"><input id="'+id+'" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="e-'+id+'"><span class="u">'+u+'</span></div><span class="err" id="e-'+id+'"></span></div>').join('')+'</fieldset>').join('');

// Contrôle des champs : renvoie les valeurs, ou null si l'une d'elles est invalide.
function read(){
 const v={},err={};
 for(const [id,,u,mi,ma,ent] of FL){
  const raw=$(id).value.trim(),x=parse(raw);
  if(raw==='')err[id]='Champ à remplir.';
  else if(!isFinite(x))err[id]='Entrez un nombre.';
  else if(x<mi||x>ma)err[id]='Entre '+nf(mi)+' et '+nf(ma)+' '+u+'.';
  else if(ent&&x!==Math.round(x))err[id]='Entrez un nombre entier.';
  v[id]=x;
 }
 if(!err.durE&&!err.durT&&v.durE+v.durT>MAXDUR)err.durT='Études et travaux : '+MAXDUR+' mois au plus en tout.';
 for(const [id] of FL){$(id).setAttribute('aria-invalid',err[id]?'true':'false');$('e-'+id).textContent=err[id]||''}
 const n=Object.keys(err).length;
 return {n,p:n?null:{...v,...Object.fromEntries(['hon','taux','fpPct','precom','tva'].map(k=>[k,v[k]/100]))}};
}
const verdict=(pc,marge)=>
 pc>=.10?['Opération viable','La marge atteint l’objectif de 10 % du chiffre d’affaires HT.','ok']:
 pc>=.08?['Opération à optimiser','La marge dépasse le minimum bancaire mais reste sous l’objectif de 10 %.','wa']:
 marge>=0?['Marge insuffisante','La marge est inférieure au minimum bancaire de 8 % : non finançable en l’état.','ko']:
 ['Opération déficitaire','Les coûts dépassent le chiffre d’affaires : l’opération perd de l’argent.','ko'];

function calc(){
 const {n,p}=read();
 $('genbtn').disabled=!!n;$('rapport-band').hidden=!!n;
 if(n){
  res=null;
  $('verdict').textContent=n>1?n+' valeurs à corriger':'Une valeur à corriger';
  $('sub').textContent='Le verdict s’affiche dès que tous les champs sont valides.';
  $('sc').innerHTML=$('kpi').innerHTML=$('bars').innerHTML='';
  links();return;
 }
 const R={};for(const k in SCN)R[k]=model(p,SCN[k].s);
 const b=R.base,be=breakeven(p,SCN.base.s),vd=verdict(b.pct,b.marge);
 res={b,vd,p};
 $('verdict').innerHTML='<span class="'+(vd[2]==='ok'?'pos':vd[2]==='ko'?'neg':'')+'">'+vd[0]+'</span> · marge nette '+pct(b.pct);
 $('sub').textContent=vd[1];
 $('sc').innerHTML=['pess','base','opti'].map(k=>{const r=R[k];return '<div class="col'+(k==='base'?' base':'')+'"><h3>'+SCN[k].n+'</h3><div class="big '+(r.marge>=0?'pos':'neg')+'">'+(r.marge>=0?'+':'−')+nf(Math.abs(Math.round(r.marge/1000)))+'\u00a0k€</div><div class="hint">'+pct(r.pct)+' du CA HT</div><div class="hint">'+SCN[k].h+'</div></div>'}).join('');
 $('kpi').innerHTML=[[eur(b.caHT),'Chiffre d’affaires HT'],[eur(b.totalHT),'Prix de revient HT'],[eur(b.fp),'Fonds propres investis'],[eur(b.peak),'Pic d’endettement'],[eur(b.fin),'Frais financiers'],[nf(be)+'\u00a0€/m²','Prix de vente du point mort (TTC)']].map(([a,l])=>'<div><strong>'+a+'</strong><span>'+l+'</span></div>').join('');
 const items=[['Foncier',b.L.foncier],['Aménagement et taxes',b.L.amen],['Construction',b.L.constr],['Honoraires et assurances',b.L.adm],['Commercialisation',b.L.com],['Frais financiers',b.fin],['Marge nette',b.marge]];
 $('bars').innerHTML=items.map(([l,v],i)=>'<div class="bar"><span>'+l+'</span><span class="t"><i class="'+(i===6?'out':'')+'" style="width:'+Math.max(0,Math.min(100,v/b.caHT*100)).toFixed(1)+'%"></i></span><b>'+pct(v/b.caHT)+'</b></div>').join('');
 // Verdict de 1er niveau : 4 critères
 const f=b.L.foncier/b.caHT,note=(v,ok,wa)=>v>=ok?2:v>=wa?1:0;
 const crit=[
  ['Marge nette',pct(b.pct)+' · objectif 10 %, minimum bancaire 8 %',note(b.pct,.10,.08)],
  ['Fonds propres',pct(p.fpPct)+' · exigés par la banque : 15 % ou plus',note(p.fpPct,.15,.10)],
  ['Précommercialisation',pct(p.precom,0)+' · seuil usuel : 30 % avant ouverture du chantier',note(p.precom,.30,.20)],
  ['Charge foncière',pct(f)+' · recommandée : 25 % du CA HT au plus',f<=.25?2:f<=.30?1:0]];
 $('avisV').textContent=vd[0];$('avisP').textContent=vd[1];
 $('crits').innerHTML=crit.map(c=>'<div class="crit"><div class="lab">'+c[0]+'</div><div>'+c[1]+'</div><div class="tag '+['ko','wa','ok'][c[2]]+'">'+['KO','Vigilance','OK'][c[2]]+'</div></div>').join('');
 $('score').textContent=crit.filter(c=>c[2]===2).length;
 titre();links();
}
function titre(){
 const pr=$('programme').value.trim(),co=$('commune').value.trim(),k=presets.find(b=>b.getAttribute('aria-pressed')==='true');
 $('repTitle').textContent=pr||(k?k.textContent:'Votre opération');
 if(co)$('repTitle').textContent+=' · '+co;
 $('repDate').textContent=new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'});
}
function links(){
 const co=$('commune').value.trim();
 const msg='Bonjour INVESTIMMO PRO, je suis intéressé(e) par l’étude promoteur à 149 €.'+(res?' Opération'+(co?' à '+co:'')+' : '+nf(res.p.surf)+' m² vendables à '+nf(res.p.prix)+' € TTC/m², terrain '+eur(res.p.terrain)+', marge nette simulée '+pct(res.b.pct)+'.':'');
 document.querySelectorAll('a.wa').forEach(a=>a.href='https://wa.me/'+TEL+'?text='+encodeURIComponent(msg));
}
function press(k){presets.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===k)))}
function load(k){for(const [id] of FL)$(id).value=nf(PRE[k][id],Number.isInteger(PRE[k][id])?0:1);press(k);calc()}

presets.forEach(b=>b.addEventListener('click',()=>load(b.dataset.k)));
$('form').addEventListener('input',()=>{press(null);calc()});
$('form').addEventListener('submit',e=>e.preventDefault());
['commune','programme'].forEach(id=>$(id).addEventListener('input',()=>{titre();links()}));
$('genbtn').addEventListener('click',()=>$('rapport').scrollIntoView({behavior:'smooth',block:'start'}));
$('printbtn').addEventListener('click',()=>print());
// Paiement : accord exprès demandé avant (CGV, article 5).
const oks=[...document.querySelectorAll('.cgv-ok')],msgs=document.querySelectorAll('.consent-msg');
oks.forEach(c=>c.addEventListener('change',()=>{oks.forEach(o=>o.checked=c.checked);if(c.checked)msgs.forEach(m=>m.textContent='')}));
document.querySelectorAll('a.pay').forEach(a=>a.addEventListener('click',e=>{
 if(oks.some(c=>c.checked))return;
 e.preventDefault();
 const box=a.closest('.repbar,.offer'),c=box.querySelector('.cgv-ok');
 box.querySelector('.consent-msg').textContent='Cochez la case ci-dessus pour accéder au paiement.';
 c.scrollIntoView({block:'center'});c.focus();
}));
// Carte d'exemple en haut de page
load('ex');
$('hcMarge').textContent=pct(res.b.pct);$('hcVerdict').textContent=res.vd[0];
$('hcBE').textContent=nf(breakeven(res.p,SCN.base.s))+'\u00a0€/m²';$('hcFP').textContent=eur(res.b.fp);
}
