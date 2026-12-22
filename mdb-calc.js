// Moteur de calcul du simulateur marchand de biens (aucun accès à la page : testable seul).
// Montants en euros, taux en %. Prix de vente des lots : TTC, honoraires d'agence à la charge du vendeur.
(function(root){
'use strict';
const TVA=20;                       // taux normal, appliqué aux ventes, honoraires et frais annexes
// Droits de mutation : engagement de revendre (CGI 1115), droit commun majoré (la plupart des départements) ou non.
const DMTO={reduit:0.715,normal:6.32,ancien:5.81};
const CSI=0.10;                     // contribution de sécurité immobilière
const IS={taux:25,reduit:15,plafond:42500};
// Émoluments de vente du notaire, barème par tranches (HT).
const BAREME=[[6500,3.870],[17000,1.596],[60000,1.064],[Infinity,0.799]];
function emoluments(prix){
 let bas=0,s=0;
 for(const [haut,t] of BAREME){if(prix>bas)s+=(Math.min(prix,haut)-bas)*t/100;bas=haut}
 return s;
}
function fraisNotaire(prix,regime,debours){
 if(!(prix>0))return {droits:0,csi:0,emol:0,tva:0,debours:0,total:0};
 const droits=prix*DMTO[regime]/100,csi=Math.max(15,prix*CSI/100),emol=emoluments(prix),tva=emol*TVA/100;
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
function compute(d){
 const not=fraisNotaire(d.prix,d.regimeDroits,d.debours);
 const {parts:cles,parSurface}=parts(d.lots,d.cle);
 const travHT=d.travaux*(1+d.imprevus/100),travTVA=travHT*d.tvaTravaux/100;
 const annHT=d.annexes,annTVA=annHT*TVA/100;
 // TVA par lot. Lot exonéré : pas de TVA collectée, mais la TVA des dépenses du lot reste à charge.
 let collectee=0,deductible=0,ventes=0,agHT=0,agTVA=0;
 const lots=d.lots.map((l,i)=>{
  const achat=d.prix*cles[i],marge=l.prix-achat;
  const col=l.tva==='total'?l.prix*TVA/(100+TVA):l.tva==='marge'?Math.max(0,marge)*TVA/(100+TVA):0;
  const agTTC=l.prix*d.agence/100,aHT=agTTC/(1+TVA/100),aTVA=agTTC-aHT;
  const amont=(travTVA+annTVA+not.tva)*cles[i]+aTVA,ded=l.tva==='exo'?0:amont;
  collectee+=col;deductible+=ded;ventes+=l.prix;agHT+=aHT;agTVA+=aTVA;
  return {nom:l.nom,surface:l.surface,prix:l.prix,tva:l.tva,part:cles[i],achat,collectee:col,deductible:ded,perdue:amont-ded};
 });
 const perdue=travTVA+annTVA+not.tva+agTVA-deductible;
 // Financement : prêt in fine, débloqué en totalité dès l'achat (hypothèse prudente), intérêts payés chaque mois.
 const besoin=d.prix+d.agenceAchat+not.total+travHT+travTVA+annHT+annTVA;
 const apport=Math.min(d.apport,besoin),pret=besoin-apport;
 const interets=pret*d.taux/100*d.duree/12,fraisBq=pret*d.fraisBanque/100;
 const portage=d.tf*d.duree/12+d.charges*d.duree;
 const achat=d.prix+d.agenceAchat+not.total-not.tva;
 const revient=achat+travHT+annHT+perdue+agHT+portage+interets+fraisBq;
 const caHT=ventes-collectee;
 const marge=caHT-revient,is=impot(marge,d.impot),net=marge-is;
 const cash=apport+interets+fraisBq+portage;
 return {not,achat,travHT,travTVA,annHT,annTVA,agHT,agTVA,lots,parSurface,collectee,deductible,perdue,tvaNette:collectee-deductible,
  besoin,apport,pret,interets,fraisBq,portage,revient,ventes,caHT,marge,is,net,cash,
  apportPct:besoin?apport/besoin*100:0,
  margeRev:revient?marge/revient*100:0,margeCA:caHT?marge/caHT*100:0,
  roi:cash?net/cash*100:null,roiAn:cash&&d.duree?net/cash*100*12/d.duree:null,
  coutMois:pret*d.taux/1200+d.tf/12+d.charges};
}
const avec=(d,o)=>Object.assign({},d,o);
const ventesX=(d,k)=>avec(d,{lots:d.lots.map(l=>Object.assign({},l,{prix:l.prix*k}))});
function bissection(f,lo,hi){ // f croissante, f(lo)<0<=f(hi)
 for(let i=0;i<80;i++){const m=(lo+hi)/2;if(f(m)<0)lo=m;else hi=m}
 return hi;
}
// Prix d'achat maximal pour atteindre la marge visée (avant impôt, en % du prix de revient). null si impossible.
// Apport maintenu au même pourcentage du besoin.
function prixMax(d){
 const p0=compute(d).apportPct/100;
 const f=p=>{
  let x=avec(d,{prix:p});x=avec(x,{apport:compute(x).besoin*p0});
  return d.cible-compute(x).margeRev;
 };
 if(f(0)>0)return null;
 const hi=Math.max(1,d.lots.reduce((s,l)=>s+l.prix,0)*2);
 return bissection(f,0,hi);
}
// Baisse des prix de vente supportable avant de perdre de l'argent (en %, négatif si l'opération est déjà en perte).
function seuilVente(d){
 const f=k=>compute(ventesX(d,k)).marge;
 if(!d.lots.some(l=>l.prix>0)||f(20)<0)return null;
 const k=bissection(f,0,20),v=d.lots.reduce((s,l)=>s+l.prix,0);
 return {k,prix:v*k,coussin:(1-k)*100};
}
const SCENARIOS=[
 {k:'prudent',vente:-10,travaux:15,mois:6},
 {k:'central',vente:0,travaux:0,mois:0},
 {k:'optimiste',vente:5,travaux:0,mois:-2}
];
const stress=(d,s)=>avec(ventesX(d,1+s.vente/100),{travaux:d.travaux*(1+s.travaux/100),duree:Math.max(1,d.duree+s.mois)});
const scenarios=d=>SCENARIOS.map(s=>Object.assign({},s,{r:compute(stress(d,s))}));
const prixPrudent=d=>prixMax(stress(d,SCENARIOS[0]));
// Supplément de droits dû si l'engagement de revendre n'est pas tenu, hors intérêts de retard.
const rappel=d=>d.prix*(DMTO.normal-DMTO.reduit)/100;
const regimes=d=>['exo','marge','total'].map(tva=>({tva,r:compute(avec(d,{lots:d.lots.map(l=>Object.assign({},l,{tva}))}))}));
const SV=[-15,-10,-5,0,5],ST=[0,10,20,30];
const sensibilite=d=>ST.map(t=>({travaux:t,cells:SV.map(v=>({vente:v,marge:compute(stress(d,{vente:v,travaux:t,mois:0})).marge}))}));
root.MDB={TVA,DMTO,IS,SV,emoluments,fraisNotaire,impot,compute,prixMax,prixPrudent,rappel,seuilVente,scenarios,regimes,sensibilite};
if(typeof module!=='undefined')module.exports=root.MDB;
})(typeof window!=='undefined'?window:globalThis);
