// Affiche une vidéo de la série à partir de sa date de sortie.
document.querySelectorAll('.video-ep').forEach(function (b) {
  if (Date.now() < Date.parse(b.dataset.sortie)) return;
  var v = b.querySelector('video');
  v.preload = 'metadata';
  v.src = v.dataset.src;
  b.hidden = false;
});
