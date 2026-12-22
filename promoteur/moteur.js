// Moteur de calcul du simulateur promoteur. Mêmes formules que le classeur Excel de l'étude :
// bilan HT, échéancier sur 48 mois (travaux en courbe en S, appels de fonds VEFA), intérêts sur la dette réelle.
// p : hypothèses (taux en décimal) · s : écarts du scénario (prix, coûts, retard, taux, ventes).
const NM=48;
function model(p,s){
 const v=1+p.tva, caTTC=p.surf*p.prix*(1+s.dPrix), caHT=caTTC/v;
 const trav=(p.sdp*p.cout+p.ssol*p.coutS)*(1+s.dCout);
 const nego=10000, notaire=p.terrain*0.025, copro=1250;
 const pc=0.03*trav, thon=Math.max(0,p.hon-0.054)*trav, dotrc=0.024*trav, taxe=0.025*(trav+p.vrd), com=0.045*caTTC/v;
 const L={foncier:p.terrain+nego+notaire, amen:p.etudes+p.vrd+taxe, constr:trav, adm:pc+thon+dotrc+copro, com:com};
 const ht0=L.foncier+L.amen+L.constr+L.adm+L.com;
 const ph={t0:p.terrain+nego*v+notaire, e:(p.etudes+pc+copro)*v, s:taxe+dotrc, t:(p.vrd+trav+thon)*v, c:com*v};
 const cost0=ph.t0+ph.e+ph.s+ph.t+ph.c, travTTC=trav*v, fp=p.fpPct*cost0;
 const dE=p.durE, durT=p.durT+s.retard, durV=18+s.dVentes, taux=Math.max(0,p.taux+s.dTaux);
 const D=[],Ec=[],dV=[];let pA=0,pV=0;
 for(let m=1;m<=NM;m++){
  const t=Math.max(0,Math.min(1,(m-dE)/durT)),A=3*t*t-2*t*t*t;
  const V=m<=dE?p.precom*m/dE:p.precom+(1-p.precom)*Math.min(1,(m-dE)/durV);
  const F=0.05+0.9*A+(m>=dE+durT?0.05:0);
  D.push((m==1?ph.t0:0)+(m<=dE?ph.e/dE:0)+(m==dE+1?ph.s:0)+ph.t*(A-pA)+ph.c*(V-pV));
  Ec.push(caTTC*V*F);pA=A;pV=V;
 }
 let cum=0,bes=0;for(let i=0;i<NM;i++){cum+=D[i];bes=Math.max(bes,cum-Ec[i]-fp)}
 const plaf=Math.min((1-p.fpPct)*cost0,Math.max(0,bes)*1.1), dossier=0.01*plaf, gfa=0.01*travTTC;
 let Bo=0,cumE=0,sumI=0,peak=0;const cf=[];
 for(let i=0;i<NM;i++){
  const m=i+1,Em=Ec[i]-(i?Ec[i-1]:0),fee=(m==1?dossier:0)+(m==dE+1?gfa:0),I=Bo*taux/12;
  const N=D[i]+fee+I-Em,E=Math.max(0,Math.min(N,fp-cumE)),Bc=Math.max(0,Bo+N-E),rel=Math.max(0,-(Bo+N-E));
  cumE+=E;sumI+=I;peak=Math.max(peak,Bc);cf.push(rel-E);Bo=Bc;
 }
 const fin=sumI+dossier+gfa, marge=caHT-ht0-fin;
 let lo=-0.5,hi=1,tri=null;const npv=r=>cf.reduce((a,x,i)=>a+x/Math.pow(1+r,i),0);
 if(npv(-0.5)>0&&npv(1)<0){for(let k=0;k<60;k++){const mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid}tri=Math.pow(1+lo,12)-1}
 return {caHT,caTTC,marge,pct:marge/caHT,fin,peak,fp:cumE,tri,L,totalHT:ht0+fin,cost0};
}
function breakeven(p,s){let lo=p.prix*0.3,hi=p.prix*3;for(let k=0;k<40;k++){const mid=(lo+hi)/2;if(model({...p,prix:mid},s).marge>0)hi=mid;else lo=mid}return hi}
if(typeof module!=='undefined')module.exports={model,breakeven};
