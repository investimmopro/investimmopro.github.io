// Menu principal : ouverture sur mobile, un seul volet à la fois, fermeture au clic dehors, à la touche Échap et après un choix.
(()=>{
const m=document.querySelector('.ipm');if(!m)return;
const b=m.querySelector('.ipm-b'),n=m.querySelector('.ipm-nav'),ds=[...m.querySelectorAll('.ipm-d')];
const volets=sauf=>ds.forEach(d=>{if(d!==sauf)d.open=false});
const menu=o=>{n.classList.toggle('ouvert',o);b.setAttribute('aria-expanded',o);if(!o)volets()};
b.addEventListener('click',()=>menu(b.getAttribute('aria-expanded')!=='true'));
ds.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)volets(d)}));
n.addEventListener('click',e=>{if(e.target.closest('a'))menu(false)});
document.addEventListener('click',e=>{if(!m.contains(e.target))menu(false)});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return;
 const d=ds.find(d=>d.open);
 if(d){d.open=false;d.querySelector('summary').focus()}
 else if(n.classList.contains('ouvert')){menu(false);b.focus()}
});
})();
