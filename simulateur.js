// Simulateur et rapport de la page d'accueil. Tout est calculé dans le navigateur, rien n'est envoyé.
// Animation arrêtée si le visiteur a demandé moins de mouvements.
if(matchMedia('(prefers-reduced-motion: reduce)').matches){var v=document.querySelector('.hero-anim video');v.removeAttribute('autoplay');v.pause()}
{
const I=I18N,t=I.t;
const TEL='33650318532';
// [id, unité, minimum, maximum, nombre entier ?] · libellés et unités traduits dans i18n.js (f.<id>, u.<unité>)
const F=[
 ['g1',[['prix','eur',1000,20000000],['travaux','eur',0,10000000],['meuble','eur',0,1000000]]],
 ['g2',[['apport','eur',0,20000000],['taux','pct',0,15],['duree','ans',1,30,1],['assur','pct',0,2]]],
 ['g3',[['loyer','eurm',0,200000],['vac','mpa',0,12]]],
 ['g4',[['copro','eurm',0,20000],['recup','pct',0,100],['tf','eury',0,200000],['pno','eury',0,50000],['entretien','eury',0,200000]]]
];
const FL=F.flatMap(([,fs])=>fs);
const P={
 libre:{prix:85000,travaux:10000,meuble:0,apport:10000,taux:3.91,duree:25,assur:0.30,loyer:720,vac:1,copro:80,recup:50,tf:900,pno:150,entretien:500},
 exemple:{prix:60000,travaux:8000,meuble:0,apport:5000,taux:3.91,duree:25,assur:0.30,loyer:560,vac:1,copro:120,recup:60,tf:750,pno:150,entretien:300},
 ricamarie:{prix:180000,travaux:5000,meuble:0,apport:20000,taux:3.91,duree:25,assur:0.30,loyer:1050,vac:1,copro:0,recup:0,tf:1500,pno:250,entretien:900}
};
const $=id=>document.getElementById(id);
const form=$('form');
form.innerHTML=F.map(([g,fs])=>'<fieldset><legend data-g="'+g+'"></legend>'+fs.map(([id,u])=>'<div class="f"><label for="'+id+'"></label><div class="in"><input id="'+id+'" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" aria-describedby="e-'+id+'"><span class="u" data-u="'+u+'"></span></div><span class="err" id="e-'+id+'"></span></div>').join('')+'</fieldset>').join('');
const pr=$('presets');
let cur='libre',R=null;
pr.innerHTML=Object.keys(P).map(k=>'<button type="button" data-k="'+k+'"></button>').join('');
// Libellés du formulaire dans la langue choisie (les valeurs saisies sont conservées).
function labels(){
 form.querySelectorAll('legend').forEach(l=>l.textContent=t('f.'+l.dataset.g));
 form.querySelectorAll('label').forEach(l=>l.textContent=t('f.'+l.htmlFor));
 form.querySelectorAll('.u').forEach(s=>s.textContent=t('u.'+s.dataset.u));
 pr.querySelectorAll('button').forEach(b=>b.textContent=t('p.'+b.dataset.k));
}
// Formats de nombres, montants et pourcentages selon la langue.
const nloc=(n,o)=>n.toLocaleString(I.loc(),o);
const eur=n=>t('eur',nloc(Math.round(n)));
const sgn=n=>(n>=0?'+':'−')+t('eur',nloc(Math.abs(Math.round(n))));
const pct=n=>t('pct',nloc(n,{minimumFractionDigits:1,maximumFractionDigits:1}));
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const nfr=n=>nloc(n,{maximumFractionDigits:2});
const mv=v=>t('mv',v,nfr(v));
// Lecture d'un champ : accepte la virgule ou le point, ignore les espaces. NaN si vide ou invalide.
function parse(s){s=String(s).replace(/[\s  ]/g,'').replace(',','.');return /^-?(\d+\.?\d*|\.\d+)$/.test(s)?parseFloat(s):NaN}
function g(id){return parse($(id).value)}
// Contrôle de tous les champs : renvoie le nombre d'erreurs et les affiche sous chaque champ.
function validate(){
 let n=0;
 for(const [id,u,mi,ma,ent] of FL){
  const el=$(id),raw=el.value.trim(),x=parse(raw);let m='';
  if(raw==='')m=t('e.req');
  else if(!isFinite(x))m=t('e.nan');
  else if(x<mi||x>ma)m=t('e.range',nfr(mi),nfr(ma),t('u.'+u));
  else if(ent&&x!==Math.round(x))m=t('e.int');
  el.setAttribute('aria-invalid',m?'true':'false');
  $('e-'+id).textContent=m;
  if(m)n++;
 }
 return n;
}
// Les exemples s'affichent avec le séparateur décimal de la langue (virgule ou point : les deux sont acceptés).
function load(k){cur=k;const v=P[k],dec=I.lang()==='en'?'.':',';for(const [id] of FL)$(id).value=String(v[id]).replace('.',dec);pr.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));calc()}
function compute(){
 const prix=g('prix'),not=prix*0.08,trav=g('travaux'),meub=g('meuble'),cout=prix+not+trav+meub,apport=g('apport');
 const K=Math.max(0,cout-apport),r=g('taux')/1200,n=Math.max(1,g('duree'))*12;
 const mens=r?K*r/(1-(1+r)**-n):K/n,ass=K*g('assur')/1200,credit=mens+ass;
 const copNR=g('copro')*(1-g('recup')/100);
 const fixes=copNR+(g('tf')+g('pno')+g('entretien'))/12;
 const L=g('loyer'),vac=g('vac');
 const vP=Math.min(12,Math.max(vac,2)),vO=Math.max(0,vac-1);
 const sc=[['pess',L*0.9,vP],['base',L,vac],['opt',L*1.05,vO]]
  .map(([k,l,v])=>({k,v,cf:l*(12-v)/12-credit-fixes}));
 const enc=L*(12-vac)/12;
 const brut=prix?L*12/prix*100:0,net=cout?(L*(12-vac)-fixes*12)/cout*100:0;
 const dscr=credit?(enc-fixes)/credit:9;
 return {prix,not,trav,meub,cout,apport,K,mens,ass,credit,copNR,fixes,L,vac,sc,enc,brut,net,dscr,base:sc[1].cf,duree:g('duree'),taux:g('taux'),tf:g('tf'),pno:g('pno'),ent:g('entretien')};
}
// Une colonne de scénario (simulateur et rapport).
const scCol=(s,i,h3style)=>'<div class="col'+(i===1?' base':'')+'"><h3'+(h3style||'')+'>'+t('sc.'+s.k)+'</h3><div class="big '+(s.cf>=0?'pos':'neg')+'">'+sgn(s.cf)+'</div><div class="hint">'+t('sc.per')+' · '+t('sc.h.'+s.k,mv(s.v))+'</div></div>';
function calc(){
 const nErr=validate();
 if(nErr){
  R=null;
  $('verdict').textContent=nErr>1?t('v.errN',nErr):t('v.err1');
  $('sub').textContent=t('v.errSub');
  $('sc').innerHTML=$('kpi').innerHTML=$('bars').innerHTML='';
  $('genbtn').disabled=true;
  $('rapport').hidden=true;
  links();
  return;
 }
 $('genbtn').disabled=false;
 R=compute();
 $('verdict').textContent=R.base>=0?t('v.pos',sgn(R.base)):t('v.neg',eur(-R.base));
 $('sub').textContent=R.K>0?t('sub.loan',eur(R.cout),eur(R.not),eur(R.K),R.duree):t('sub.cash',eur(R.cout),eur(R.not));
 $('sc').innerHTML=R.sc.map((s,i)=>scCol(s,i)).join('');
 $('kpi').innerHTML=[[pct(R.brut),t('k.brut')],[pct(R.net),t('k.net')],[eur(R.credit),t('k.mens')],[eur(R.base*12),t('k.year')]].map(([a,b])=>'<div><strong>'+a+'</strong><span>'+b+'</span></div>').join('');
 const rows=[[t('b.loyer'),R.enc,0],[t('b.credit'),R.credit,1],[t('b.charges'),R.copNR,1],[t('b.tf'),R.tf/12,1],[t('b.ass'),(R.pno+R.ent)/12,1]];
 const mx=Math.max(...rows.map(x=>x[1]),1);
 $('bars').innerHTML=rows.map(([tt,v,o])=>'<div class="bar"><span>'+tt+'</span><span class="t"><i class="'+(o?'out':'')+'" style="width:'+(v/mx*100).toFixed(1)+'%"></i></span><b>'+(o?'−':'+')+eur(v)+'</b></div>').join('');
 links();
 // Le rapport affiché reste toujours identique au simulateur.
 if(!$('rapport').hidden)report(false);
}
function links(){
 const adr=$('adr').value.trim();
 const msg=R?t('wa.sim',adr,eur(R.prix),eur(R.trav),eur(R.L),sgn(R.base)):t('wa.plain');
 const u='https://wa.me/'+TEL+'?text='+encodeURIComponent(msg);
 $('wa2').href=u;$('wa3').href=u;
}
// critères du rapport de 1er niveau
function grade(v,a,b){return v>=a?2:v>=b?1:0}
const TAG=['ko','wa','ok'];
function report(scroll=true){
 // Pas de rapport tant qu'une valeur est invalide.
 if(validate()){$('rapport').hidden=true;return}
 R=compute();
 const adr=$('adr').value.trim()||t('r.noAdr'),nom=$('nom').value.trim();
 const pess=R.sc[0].cf,apPct=R.cout?R.apport/R.cout*100:0;
 const C=[
  R.credit>0
   ?[t('c.dscr'),grade(R.dscr,1.2,1.0),t('c.dscrTxt',nloc(R.dscr,{minimumFractionDigits:2,maximumFractionDigits:2}),eur(R.credit))]
   :[t('c.dscr'),2,t('c.dscrNone')],
  [t('c.auto'),grade(R.base,50,-100),t('c.autoTxt',sgn(R.base))],
  [t('c.rend'),grade(R.brut,8,6),t('c.rendTxt',pct(R.brut),pct(R.net))],
  [t('c.res'),grade(pess,0,-100),t('c.resTxt',nfr(R.sc[0].v),sgn(pess))]
 ];
 const score=C.reduce((s,c)=>s+c[1],0),nKo=C.filter(c=>c[1]===0).length;
 const avis=score>=7&&nKo===0?'good':score>=4&&nKo<=1?'mid':'bad';
 const forts=C.filter(c=>c[1]===2).length,surv=C.filter(c=>c[1]===1).length;
 const date=new Date().toLocaleDateString(I.loc(),{day:'numeric',month:'long',year:'numeric'});
 const ref='R1-'+Date.now().toString(36).toUpperCase().slice(-6);
 const cfRow=(tt,v,o)=>'<tr><td>'+tt+'</td><td>'+(o?'−':'+')+eur(v)+'</td></tr>';
 $('rep').innerHTML=
 '<div class="run"><span>'+t('r.head')+' · '+esc(adr)+'</span><span>'+date+' · '+ref+'</span></div>'+
 '<div><h2>'+t('r.hello',nom?esc(nom):'')+'</h2><p class="small" style="margin:6px 0 0">'+t('r.auto')+'</p></div>'+
 '<div class="avis"><div class="l"><div class="k">'+t('r.avis')+'</div><div class="v">'+t('a.'+avis)+'</div><p>'+t('a.'+avis+'Txt')+'</p></div>'+
 '<div class="r"><div class="k">'+t('r.score')+'</div><div class="score">'+score+'<span> / 8</span></div><p style="font-size:12px">'+t('r.counts',forts,surv,nKo)+'</p></div></div>'+
 '<div><h3>'+t('r.crit')+'</h3>'+
 C.map(c=>'<div class="crit"><div class="lab">'+c[0]+'</div><div>'+c[2]+'</div><div class="tag '+TAG[c[1]]+'">'+t('tag.'+TAG[c[1]])+'</div></div>').join('')+
 t('lock').map(c=>'<div class="crit locked"><div class="lab">'+c[0]+'</div><div aria-hidden="true">'+c[1]+'</div><div class="tag lock">'+t('tag.lock')+'</div></div>').join('')+
 '</div>'+
 '<div class="cols2"><div><h3>'+t('r.proj')+'</h3><table class="tbl">'+
 '<tr><td>'+t('r.prix')+'</td><td>'+eur(R.prix)+'</td></tr><tr><td>'+t('r.not')+'</td><td>'+eur(R.not)+'</td></tr><tr><td>'+t('r.trav')+'</td><td>'+eur(R.trav)+'</td></tr><tr><td>'+t('r.meub')+'</td><td>'+eur(R.meub)+'</td></tr>'+
 '<tr class="tot"><td>'+t('r.cout')+'</td><td>'+eur(R.cout)+'</td></tr><tr><td>'+t('r.apport')+'</td><td>'+eur(R.apport)+' ('+pct(apPct)+')</td></tr>'+(R.K>0?'<tr><td>'+t('r.loan',R.duree,t('pct',nfr(R.taux)))+'</td><td>'+eur(R.K)+'</td></tr>':'<tr><td>'+t('r.noLoan')+'</td><td>'+t('r.noLoanV')+'</td></tr>')+'</table></div>'+
 '<div><h3>'+t('r.month')+'</h3><table class="tbl">'+cfRow(t('r.enc'),R.enc,0)+cfRow(t('r.credit'),R.credit,1)+cfRow(t('r.charges'),R.copNR,1)+cfRow(t('r.tf'),R.tf/12,1)+cfRow(t('r.pno'),(R.pno+R.ent)/12,1)+
 '<tr class="tot"><td>'+t('r.rest')+'</td><td class="'+(R.base>=0?'pos':'neg')+'">'+sgn(R.base)+'</td></tr></table></div></div>'+
 '<div><h3>'+t('r.three')+'</h3><div class="sc" style="margin:0">'+R.sc.map((s,i)=>scCol(s,i,' style="letter-spacing:0;text-transform:none;color:var(--soft);margin:0"')).join('')+'</div></div>'+
 '<div class="upsell"><strong style="font:600 20px Fraunces,serif">'+t('r.upT')+'</strong><p style="margin:0">'+t('r.upP',eur(R.cout))+'</p>'+
 '<ul>'+t('r.upL')+'</ul>'+
 '<p style="margin:0"><b>'+t('r.upB')+'</b><br>'+t('r.pay')+' <a class="pay" href="https://checkout.revolut.com/pay/0884cff3-2b2b-47c7-a6a1-479dade2dc42" style="color:inherit">checkout.revolut.com/pay/0884cff3-2b2b-47c7-a6a1-479dade2dc42</a><br>INVESTIMMO PRO · '+t('r.tel')+' · investimmopro@outlook.fr</p></div>'+
 '<div class="disc">'+t('r.disc')+'</div>';
 links();
 $('rapport').hidden=false;
 if(scroll)$('rapport').scrollIntoView({behavior:'smooth',block:'start'});
}
pr.addEventListener('click',e=>{const b=e.target.closest('button');if(b)load(b.dataset.k)});
form.addEventListener('input',()=>{
 // Dès qu'un chiffre est modifié, l'exemple n'est plus sélectionné.
 if(cur){cur=null;pr.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'))}
 calc();
});
form.addEventListener('submit',e=>e.preventDefault());
$('adr').addEventListener('input',()=>{if(!$('rapport').hidden&&R)report(false);else links()});
$('nom').addEventListener('input',()=>{if(!$('rapport').hidden&&R)report(false)});
// PayPal : collez ici le lien de paiement créé dans PayPal (ex. 'https://www.paypal.com/ncp/payment/XXXX').
// Tant que c'est vide, les boutons PayPal restent cachés.
const PAYPAL_LINK='https://www.paypal.com/ncp/payment/W7AM4DGTJJF76';
function paypal(){if(/^https:\/\/(www\.)?paypal\.(com|me)\//.test(PAYPAL_LINK)){document.querySelectorAll('a.paypal').forEach(a=>{a.href=PAYPAL_LINK;a.hidden=false});document.querySelectorAll('.pp-txt').forEach(t=>t.hidden=false)}}
paypal();
// Paiement : accord exprès demandé avant (CGV, article 5).
const oks=()=>document.querySelectorAll('.cgv-ok');
document.addEventListener('change',e=>{if(e.target.classList.contains('cgv-ok')){oks().forEach(c=>c.checked=e.target.checked);if(e.target.checked)document.querySelectorAll('.consent-msg').forEach(m=>m.textContent='')}});
document.addEventListener('click',e=>{
 const a=e.target.closest('a.pay');
 if(!a||[...oks()].some(c=>c.checked))return;
 e.preventDefault();
 const box=a.closest('.repbar,.offer,.upsell')||document;
 const c=(box.querySelector('.cgv-ok')||$('rapport').querySelector('.cgv-ok'));
 const m=(box.querySelector('.consent-msg')||$('rapport').querySelector('.consent-msg'));
 if(m)m.textContent=t('pay.msg');
 if(c){c.scrollIntoView({block:'center'});c.focus()}
});
$('genbtn').addEventListener('click',()=>report(true));
$('printbtn').addEventListener('click',()=>print());
// Changement de langue : textes de la page, libellés, résultats et rapport (les valeurs saisies sont gardées).
I.on(()=>{labels();paypal();document.querySelectorAll('.consent-msg').forEach(m=>{if(m.textContent)m.textContent=t('pay.msg')});calc()});
I.init();
load('libre');
// Budget travaux reçu par un lien : ?travaux=25000 (TTC) ou ?travaux=25000&base=ht. TVA de rénovation prise à 10 %.
function travauxRecus(){
 const q=new URLSearchParams(location.search),s=(q.get('travaux')||'').replace(',','.'),n=/^\d+(\.\d+)?$/.test(s)?+s:NaN;
 return n>=0&&n<=1e7?{n,ht:q.get('base')==='ht'}:null;
}
const recu=travauxRecus();
if(recu){
 const ttc=Math.round(recu.ht?recu.n*1.1:recu.n);
 $('travaux').value=String(ttc);cur=null;
 pr.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed','false'));
 const note=()=>{$('import').textContent=t('imp.ok',eur(ttc));$('import').hidden=false};
 note();I.on(note);calc();
}
}
