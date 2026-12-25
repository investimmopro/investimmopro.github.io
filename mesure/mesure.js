// Mesure des visites avec GoatCounter : pages vues et clics utiles, sans cookie.
// Aucune donnée saisie dans les simulateurs n'est envoyée.
(function(){
'use strict';
var URL_COMPTE='https://investimmopro.goatcounter.com/count',CLE='ip-ne-pas-compter';
function lire(){try{return localStorage.getItem(CLE)==='1'}catch(e){return false}}
var zone=document.getElementById('mesure-choix');
if(zone){
 var bouton=document.createElement('button');bouton.type='button';bouton.style.cssText='font:600 15px Inter,sans-serif;color:#0F1B2D;background:#fff;border:1px solid #0F1B2D;border-radius:8px;padding:12px 18px;min-height:44px;cursor:pointer;text-align:left';
 var etat=function(){bouton.textContent=lire()?'Visites non comptées sur cet appareil. Les compter à nouveau':'Ne pas compter mes visites sur cet appareil'};
 bouton.addEventListener('click',function(){try{lire()?localStorage.removeItem(CLE):localStorage.setItem(CLE,'1')}catch(e){}etat()});
 etat();zone.appendChild(bouton);
}
if(!/(^|\.)investimmopro\.fr$/.test(location.hostname))return;
function utm(){
 var q=[];new URLSearchParams(location.search).forEach(function(v,k){if(/^utm_(source|medium|campaign)$/.test(k))q.push(k+'='+encodeURIComponent(v))});
 return q.length?'?'+q.join('&'):'';
}
function envoyer(d){
 if(lire()||window!==window.parent)return;
 d.s=screen.width;d.b=navigator.webdriver?153:0;d.rnd=Math.random().toString(36).slice(2,7);
 var u=URL_COMPTE+'?'+Object.keys(d).filter(function(k){return d[k]!==''}).map(function(k){return k+'='+encodeURIComponent(d[k])}).join('&');
 try{if(!navigator.sendBeacon||!navigator.sendBeacon(u))new Image().src=u}catch(e){}
}
function page(){envoyer({p:location.pathname.replace(/index\.html$/,''),t:document.title,r:document.referrer,q:utm()})}
if(document.visibilityState==='visible')page();
else document.addEventListener('visibilitychange',function f(){if(document.visibilityState==='visible'){document.removeEventListener('visibilitychange',f);page()}});
var metier=/^\/promoteur\//.test(location.pathname)?'promoteur':/^\/marchand-de-biens\//.test(location.pathname)?'marchand':'locatif';
function action(a){
 if(a.id==='genbtn')return ['rapport-gratuit','Rapport gratuit demandé'];
 var h=a.getAttribute('href')||'';
 if(/checkout\.revolut\.com/.test(h))return ['paiement-carte','Clic paiement carte'];
 if(/paypal\.com/.test(h))return ['paiement-paypal','Clic paiement PayPal'];
 if(/wa\.me|whatsapp\.com/.test(h))return ['whatsapp','Clic WhatsApp'];
 if(/exemple-rapport-premium\.pdf/.test(h))return ['exemple-rapport','Exemple de rapport ouvert'];
 if(/^tel:/.test(h))return ['telephone','Clic téléphone'];
 if(/^mailto:/.test(h))return ['email','Clic e-mail'];
}
function clic(ev){
 if(ev.type==='auxclick'&&ev.button!==1)return;
 var a=ev.target.closest&&ev.target.closest('a,button');if(!a||a.disabled)return;
 var x=action(a);if(!x)return;
 // Un paiement bloqué faute de case cochée n'est pas compté.
 if(/^paiement/.test(x[0])&&ev.defaultPrevented)return;
 envoyer({p:x[0]+'/'+metier,t:x[1]+' ('+metier+')',e:'true'});
}
window.addEventListener('click',clic);window.addEventListener('auxclick',clic);
})();
