// Moteur de calcul du simulateur marchand de biens (aucun accès à la page : testable seul).
// Montants en euros, taux en %. Prix de vente des lots : TTC, honoraires d'agence à la charge du vendeur.
(function(root){
'use strict';
const TVA=20;                       // taux normal, appliqué aux ventes, honoraires et frais annexes
// Droits de mutation : engagement de revendre (CGI 1115), engagement de construire (CGI 1594-0 G), ou droit commun.
const REDUIT=0.715,FIXE=125;
// Droit commun, à partir du taux voté par le département : + 2,37 % de frais d'assiette, + 1,20 % pour la commune.
const droitCommun=dept=>dept*1.0237+1.2;
const CSI=0.10;                     // contribution de sécurité immobilière
const IS={taux:25,reduit:15,plafond:42500};
const PFU=31.4;                     // dividendes 2026 : 12,8 % d'impôt et 18,6 % de prélèvements sociaux
const RETARD=0.2;                   // intérêts de retard, % par mois (CGI 1727)
// Émoluments de vente du notaire, barème par tranches (HT).
const BAREME=[[6500,3.870],[17000,1.596],[60000,1.064],[Infinity,0.799]];
function emoluments(prix){
 let bas=0,s=0;
 for(const [haut,t] of BAREME){if(prix>bas)s+=(Math.min(prix,haut)-bas)*t/100;bas=haut}
 return s;
}
function fraisNotaire(prix,regime,debours,dept=5){
 if(!(prix>0))return {droits:0,csi:0,emol:0,tva:0,debours:0,total:0};
 const droits=regime==='reduit'?prix*REDUIT/100:regime==='construire'?FIXE:prix*droitCommun(dept)/100,csi=Math.max(15,prix*CSI/100),emol=emoluments(prix),tva=emol*TVA/100;
 return {droits,csi,emol,tva,debours,total:droits+csi+emol+tva+debours}; // émoluments HT, total TTC
}
function impot(benef,mode){
 if(mode==='aucun'||benef<=0)return 0;
 const r=mode==='pme'?Math.min(benef,IS.plafond):0;
 return r*IS.reduit/100+(benef-r)*IS.taux/100;
}
// Clé de répartition de l'achat et des travaux entre les lots (surface, ou prix de vente).
function parts(lots,cle){
 const parSurface=cle==='surface'&&lots.every(l=>l.surface>0);
 const v=lots.map(l=>parSurface?l.surface:l.prix),s=v.reduce((a,b)=>a+b,0);
 return {parts:v.map(x=>s?x/s:1/lots.length),parSurface};
}
// Champs facultatifs, neutres par défaut : une hypothèse absente ne change pas le résultat.
const DEFAUT={dept:5,copro:0,raccord:0,divers:0,doPct:0,ta:0,loyers:0,deblocage:'total',debutTrav:0,dureeTrav:1,crowd:0,crowdTaux:0,crowdFrais:0};
function compute(o){
 const d=Object.assign({},DEFAUT,o);
 const not=fraisNotaire(d.prix,d.regimeDroits,d.debours,d.dept);
 const {parts:cles,parSurface}=parts(d.lots,d.cle);
 const travHT=d.travaux*(1+d.imprevus/100),travTVA=travHT*d.tvaTravaux/100;
 const annHT=d.annexes+d.copro+d.raccord+d.divers,annTVA=annHT*TVA/100;
 const sansTVA=travHT*d.doPct/100+d.ta; // assurance dommages-ouvrage et taxe d'aménagement : pas de TVA à récupérer
 const agATVA=d.agenceAchat*TVA/(100+TVA);
 // TVA par lot. Lot exonéré : pas de TVA collectée, mais la TVA des dépenses du lot reste à charge.
 // Marge : le prix d'achat retenu comprend les droits de mutation (BOI-TVA-IMM-10-20-10).
 const fin=Math.max(...d.lots.map(l=>l.mois>0?Math.min(l.mois,d.duree):d.duree));
 let collectee=0,deductible=0,ventes=0,agHT=0,agTVA=0;
 const lots=d.lots.map((l,i)=>{
  const achat=d.prix*cles[i],marge=l.prix-achat-not.droits*cles[i];
  const col=l.tva==='total'?l.prix*TVA/(100+TVA):l.tva==='marge'?Math.max(0,marge)*TVA/(100+TVA):0;
  const agTTC=l.prix*d.agence/100,aHT=agTTC/(1+TVA/100),aTVA=agTTC-aHT;
  const amont=(travTVA+annTVA+not.tva+agATVA)*cles[i]+aTVA,ded=l.tva==='exo'?0:amont;
  collectee+=col;deductible+=ded;ventes+=l.prix;agHT+=aHT;agTVA+=aTVA;
  return {nom:l.nom,surface:l.surface,prix:l.prix,tva:l.tva,part:cles[i],achat,collectee:col,deductible:ded,perdue:amont-ded,
   mois:l.mois>0?Math.min(l.mois,d.duree):d.duree,recu:l.prix-agTTC-col};
 });
 const perdue=travTVA+annTVA+not.tva+agATVA+agTVA-deductible;
 // Financement : l'apport puis le financement complémentaire servent d'abord, la banque complète.
 const auDepart=d.prix+d.agenceAchat+not.total+annHT+annTVA+sansTVA,trav=travHT+travTVA;
 const besoin=auDepart+trav;
 const apport=Math.min(d.apport,besoin),crowd=Math.min(d.crowd,besoin-apport),pret=besoin-apport-crowd;
 const fraisBq=pret*d.fraisBanque/100,crowdFrais=crowd*d.crowdFrais/100,crowdInt=crowd*d.crowdTaux/100*fin/12;
 // Calendrier. Mois 0 : achat. Prêt in fine, remboursé au fil des ventes, intérêts payés chaque mois.
 // Votre trésorerie : l'apport et les frais sortent ; rien ne revient avant le remboursement de la banque, puis du complément.
 const t0=Math.min(Math.max(0,d.debutTrav),fin-1),t1=Math.min(fin,t0+Math.max(1,d.dureeTrav));
 let depense=auDepart,solde=d.deblocage==='total'?pret:Math.max(0,auDepart-apport-crowd),rembourse=0;
 let interets=0,portage=0,loyers=0,reste=1,dette=crowd,caisse=-apport-fraisBq-crowdFrais,creux=caisse,creuxMois=0;
 const flux=[{mois:0,caisse,solde}];
 for(let m=1;m<=fin;m++){
  if(m>t0&&m<=t1)depense+=trav/(t1-t0);
  if(d.deblocage!=='total'){
   const appel=Math.max(0,depense-apport-crowd);
   solde=Math.max(0,appel-rembourse);
  }
  const i=solde*d.taux/1200,p=(d.tf/12+d.charges)*reste,l=d.loyers*reste;
  interets+=i;portage+=p;loyers+=l;caisse+=l-i-p;
  if(caisse<creux-1e-6){creux=caisse;creuxMois=m}
  for(const [k,x] of lots.entries())if(x.mois===m){
   let e=x.recu;reste-=cles[k];
   // Déblocage par tranches : une vente anticipée réduit aussi les tranches à venir.
   const total=d.deblocage==='total'?solde:Math.max(0,pret-rembourse),b=Math.min(Math.max(0,e),total);
   rembourse+=b;solde=Math.max(0,solde-b);e-=b;
   const c=Math.min(Math.max(0,e),dette);dette-=c;caisse+=e-c;
  }
  if(Math.abs(reste)<1e-9)reste=0;
  flux.push({mois:m,caisse,solde});
 }
 const du=Math.max(0,pret-rembourse);
 const achat=d.prix+d.agenceAchat-agATVA+not.total-not.tva;
 const revient=achat+travHT+annHT+sansTVA+perdue+agHT+portage+interets+fraisBq+crowdInt+crowdFrais;
 const caHT=ventes-collectee;
 const marge=caHT+loyers-revient,is=impot(marge,d.impot),net=marge-is;
 // Solde final : prêt et complément soldés, intérêts du complément, TVA récupérée, impôt.
 caisse+=deductible-du-dette-crowdInt-is;
 flux[fin].caisse=caisse;flux[fin].solde=0;
 // Si les ventes ne remboursent pas tout, le solde à verser à la fin compte aussi.
 if(caisse<creux-1e-6){creux=caisse;creuxMois=fin}
 const cash=-creux;
 return {not,achat,travHT,travTVA,annHT,annTVA,sansTVA,agATVA,agHT,agTVA,lots,parSurface,collectee,deductible,perdue,tvaNette:collectee-deductible,
  besoin,apport,crowd,crowdInt,crowdFrais,pret,interets,fraisBq,portage,loyers,revient,ventes,caHT,marge,is,net,cash,creuxMois,flux,fin,finTrav:trav?t1:0,
  apportPct:besoin?apport/besoin*100:0,
  margeRev:revient?marge/revient*100:0,margeCA:caHT?marge/caHT*100:0,
  roi:cash>0?net/cash*100:null,roiAn:cash>0?net/cash*100*12/fin:null,
  coutMois:pret*d.taux/1200+crowd*d.crowdTaux/1200+d.tf/12+d.charges-d.loyers};
}
// TVA sur marge : nouveaux articles L. 231-18 à L. 231-20 du CIBS au 1er janvier 2027 (ordonnance n° 2026-671).
// Achat ou promesse signés avant : règle actuelle (réponse ministérielle n° 17488, JO du 22 décembre 2026).
// Ensuite : la marge suppose une TVA restée dans le prix d'achat. Sinon, calcul prudent sur le prix total.
// doctrine : date de publication des nouvelles explications du fisc (AAAA-MM-JJ), à renseigner dès leur parution.
const REFORME={debut:'2027-01-01',doctrine:null};
function regimeTVA(tva,date,tvaAchat){
 if(tva!=='marge')return {tva,cas:'autre'};
 if(date<REFORME.debut)return {tva:'marge',cas:'ancien'};
 if(tvaAchat==='oui')return {tva:'marge',cas:'remanente'};
 return {tva:'total',cas:REFORME.doctrine&&date>=REFORME.doctrine?'nouveau':'transition'};
}
const avec=(d,o)=>Object.assign({},d,o);
// Un lot déjà réservé garde son prix : seuls les autres subissent la baisse ou la hausse.
const ventesX=(d,k)=>avec(d,{lots:d.lots.map(l=>l.reserve?l:Object.assign({},l,{prix:l.prix*k}))});
const SCENARIOS=[
 {k:'prudent',vente:-10,travaux:15,mois:6},
 {k:'central',vente:0,travaux:0,mois:0},
 {k:'optimiste',vente:5,travaux:0,mois:-2}
];
const stress=(d,s)=>avec(ventesX(d,1+s.vente/100),{travaux:d.travaux*(1+s.travaux/100),duree:Math.max(1,d.duree+s.mois)});
// Un retard décale aussi les ventes datées.
const decale=(d,m)=>avec(d,{lots:d.lots.map(l=>l.mois>0?Object.assign({},l,{mois:Math.max(1,l.mois+m)}):l)});
const scenarios=d=>SCENARIOS.map(s=>Object.assign({},s,{r:compute(decale(stress(d,s),s.mois))}));
root.MDB={REFORME,regimeTVA,emoluments,fraisNotaire,impot,compute,scenarios};
if(typeof module!=='undefined')module.exports=root.MDB;
})(typeof window!=='undefined'?window:globalThis);
