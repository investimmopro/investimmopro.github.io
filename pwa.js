// Installation du site comme application : enregistre le service worker, placé à côté de ce fichier.
if('serviceWorker' in navigator&&location.protocol==='https:'){
 const sw=new URL('sw.js',document.currentScript.src);
 addEventListener('load',()=>navigator.serviceWorker.register(sw));
}
