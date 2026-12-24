// Lance la vidéo quand elle est visible, la met en pause sinon. Rien n'est téléchargé avant (preload="none").
(function(){
  var LIRE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  var calme=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.vid video').forEach(function(v){
    var b=document.createElement('button'),choix=calme?'pause':'';
    b.type='button';b.className='vid-b';v.removeAttribute('controls');v.muted=true;v.parentNode.appendChild(b);
    function maj(){b.innerHTML=v.paused?LIRE:PAUSE;b.setAttribute('aria-label',v.paused?'Lire la vidéo':'Mettre la vidéo en pause')}
    function lire(){var p=v.play();if(p&&p.catch)p.catch(maj)}
    b.addEventListener('click',function(){if(v.paused){choix='lire';lire()}else{choix='pause';v.pause()}});
    v.addEventListener('play',maj);v.addEventListener('pause',maj);maj();
    if('IntersectionObserver' in window)new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){if(choix!=='pause')lire()}else if(!v.paused)v.pause()})},{threshold:.35}).observe(v);
  });
})();
