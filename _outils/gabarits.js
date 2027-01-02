// Écrit le même en-tête, le même pied de page et les valeurs de config.js dans toutes les pages du site.
// Usage : node _outils/gabarits.js                  -> met les pages à jour
//         node _outils/gabarits.js --verifier       -> ne modifie rien, signale les pages à mettre à jour (code 1)
//         node _outils/gabarits.js --racine <dossier>  -> travaille dans un autre dossier (utilisé par publier.js)
// Relancer le script ne change rien si tout est à jour.
const fs = require('fs'), path = require('path');
const args = process.argv.slice(2), VERIFIER = args.includes('--verifier');
const RACINE = path.resolve(args.includes('--racine') ? args[args.indexOf('--racine') + 1] : path.join(__dirname, '..'));
const C = require(process.env.IP_CONFIG ? path.resolve(process.env.IP_CONFIG) : './config.js');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

if (!/^[^@\s'"<>]+@[^@\s'"<>]+\.[a-z]{2,}$/.test(C.email)) throw new Error('config.js : e-mail invalide');
if (!/^\+33\d{9}$/.test(C.telephone)) throw new Error('config.js : téléphone attendu sous la forme +33650318532');
if (C.envoiRapport && !/^https:\/\/[^\s'"<>;]+$/.test(C.envoiRapport)) throw new Error('config.js : envoiRapport doit être une adresse https');

// ——— Valeurs centralisées ———
// valeurs.json garde ce qui est écrit dans les pages : un changement dans config.js remplace l'ancienne valeur partout.
const valeurs = c => {
  const n = c.telephone.slice(3), g = n[0] + ' ' + n.slice(1).match(/../g).join(' ');
  const v = { email: c.email, tel: '33' + n, telFr: '0' + g, telInt: '+33 ' + g };
  for (const [e, p] of Object.entries(c.paiement)) for (const [m, u] of Object.entries(p)) v[e + '.' + m] = u.replace(/^https:\/\//, '');
  return v;
};
const FICHIER_VALEURS = path.join(__dirname, 'valeurs.json');
const NEUVES = { ...valeurs(C), prixEtude: C.prixEtude };
const POSEES = fs.existsSync(FICHIER_VALEURS) ? JSON.parse(fs.readFileSync(FICHIER_VALEURS, 'utf8')) : NEUVES;
// Le prix n'est remplacé que dans les pages commerciales : ailleurs, « 149 € » pourrait être un simple exemple de calcul.
const COMMERCIALES = new Set(['index.html', 'cgv.html', 'i18n.js', 'i18n-legal.js', 'simulateur.js', 'assistant/assistant.js', 'promoteur/index.html', 'promoteur/promoteur.js', 'marchand-de-biens/index.html', 'marchand-de-biens/marchand.js']);
function poser(h, f) {
  for (const k of Object.keys(NEUVES)) if (k !== 'prixEtude' && POSEES[k] && POSEES[k] !== NEUVES[k]) h = h.split(POSEES[k]).join(NEUVES[k]);
  const a = POSEES.prixEtude, b = NEUVES.prixEtude;
  if (a !== b && COMMERCIALES.has(f)) h = h.replace(new RegExp('(?<![\\d\\u00a0\\u202f])' + a + '(?=(?:[ \\u00a0\\u202f]|&nbsp;)€)|(?<=€)' + a + '(?!\\d)|(?<="price": ")' + a + '(?=")', 'g'), String(b));
  return h;
}

// ——— En-tête et pied de page ———
const ESPACES = {
  inv: { dir: '', nom: 'Investissement locatif' },
  mdb: { dir: 'marchand-de-biens/', nom: 'Marchand de biens' },
  pro: { dir: 'promoteur/', nom: 'Promoteur immobilier' },
};
const SIMU = { inv: 'Rentabilité, cash-flow, trois scénarios', mdb: 'Achat-revente : marge et scénarios', pro: 'Bilan, marge et point mort' };
const ETUDE = { inv: 'Étude locative', mdb: 'Étude marchand de biens', pro: 'Étude promoteur' };
const RUBRIQUES = [['financement.html', 'Financement'], ['strategie.html', 'Stratégie et travaux'], ['fiscalite.html', 'Fiscalité'], ['marchands-de-biens.html', 'Marchands de biens'], ['promotion.html', 'Promotion immobilière']];
const SOCIAL = fs.readFileSync(path.join(__dirname, 'reseaux.html'), 'utf8').trim();
const LANGUES = '<select class="lang" aria-label="Langue · Language" title="Langue · Language · Idioma · Sprache · Lingua"><option value="fr" lang="fr">Français</option><option value="en" lang="en">English</option><option value="es" lang="es">Español</option><option value="de" lang="de">Deutsch</option><option value="it" lang="it">Italiano</option></select>';

function contexte(f, h) {
  const r = '../'.repeat(f.split('/').length - 1);
  const couleur = (h.match(/<meta name="theme-color" content="([^"]+)"/) || [])[1];
  const e = f.startsWith('promoteur/') || couleur === '#35432A' ? 'pro' : f.startsWith('marchand-de-biens/') || couleur === '#4A1F2A' ? 'mdb' : 'inv';
  const accueil = f === ESPACES[e].dir + 'index.html';
  const i18n = /<script src="[^"]*i18n\.js"/.test(h);
  const T = (cle, txt) => i18n ? ` data-i18n="${cle}">${txt}` : '>' + txt;
  // Adresse d'un espace depuis cette page ; une ancre simple quand on y est déjà.
  const vers = (x, a) => f === ESPACES[x].dir + 'index.html' ? a || './' : (r + ESPACES[x].dir || './') + (a || '');
  return { f, r, e, accueil, i18n, T, vers };
}
function entete({ f, r, e, accueil, T, vers }) {
  const ici = x => accueil && x === e ? ' aria-current="page"' : '';
  const page = u => f === u ? ' aria-current="page"' : '';
  const o = ['inv', 'mdb', 'pro'];
  return `<header class="ipm ip-${e}"><div class="ipm-l">
<a class="ipm-logo" href="${r || './'}"><img src="${r}logo/logo-96.png" alt="" width="40" height="40"><span>INVESTIMMO PRO<small${T('tagline', "Chiffrez l'avenir avant de signer le présent.")}</small></span></a>
<nav class="ipm-nav" id="ipm-nav" aria-label="Menu principal">
<details class="ipm-d" name="ipm"><summary${T('nv.sim', 'Simulateurs')}</summary><div class="ipm-p">${o.map(x => `<a class="ip-${x}" href="${vers(x, '#simulateur')}"${ici(x)}><b${T('nv.' + x, ESPACES[x].nom)}</b><span${T('nv.' + x + 'd', SIMU[x])}</span></a>`).join('')}</div></details>
<details class="ipm-d" name="ipm"><summary${T('nv.etu', 'Études et tarifs')}</summary><div class="ipm-p">${o.map(x => `<a class="ip-${x}" href="${vers(x, '#offres')}"><b${T('nv.e' + x, ETUDE[x])}</b><span>${C.prixEtude} €</span></a>`).join('')}</div></details>
<details class="ipm-d" name="ipm"><summary${T('nv.gui', 'Guides et Sam')}</summary><div class="ipm-p"><a href="${r}guides.html"${page('guides.html')}><b${T('nv.tous', 'Tous les guides')}</b></a>${RUBRIQUES.filter(([u]) => fs.existsSync(path.join(RACINE, u))).map(([u, n]) => `<a href="${r}${u}"${page(u)}>${n}</a>`).join('')}<a href="${vers(e, '#heros')}"><b${T('nv.bd', 'La série BD')}</b><span>Sam, Sofia, Marc</span></a></div></details>
<a class="ipm-q" href="${vers(e, '#faq')}"${T('nav.faq', 'Questions')}</a>
</nav>
<a class="ipm-cta" href="${vers(e, '#simulateur')}"><span class="ipm-long"${T('nv.cta', 'Lancer un simulateur')}</span><span class="ipm-court"${T('nv.ctac', 'Simuler')}</span></a>
<button class="ipm-b" type="button" aria-expanded="false" aria-controls="ipm-nav" aria-label="Menu"><i></i></button>
</div></header>`;
}
const AVERTIR = {
  inv: 'Simulations indicatives, avant impôts, qui ne valent ni offre de prêt, ni conseil en investissement, juridique ou fiscal. À faire valider par les professionnels compétents (banque, expert-comptable, notaire).',
  mdb: 'Simulations indicatives, qui ne valent ni offre de prêt, ni conseil en investissement, juridique ou fiscal. À faire valider par votre notaire, votre expert-comptable et votre banque.',
};
AVERTIR.pro = AVERTIR.inv;
function pied({ r, e, i18n, T, vers }) {
  const o = ['inv', 'mdb', 'pro'];
  return `<footer class="ipf ip-${e}"><div class="ipf-l">
<div class="ipf-c"><p class="ipf-m">INVESTIMMO PRO</p><p${T('foot.tag', "Chiffrez l'avenir avant de signer le présent.")}</p>${SOCIAL}</div>
<div class="ipf-c"><p class="ipf-t"${T('nv.sim', 'Simulateurs')}</p>${o.map(x => `<a href="${vers(x, '#simulateur')}"${T('nv.' + x, ESPACES[x].nom)}</a>`).join('')}</div>
<div class="ipf-c"><p class="ipf-t"${T('nv.res', 'Ressources')}</p><a href="${vers(e, '#offres')}"${T('nv.etu', 'Études et tarifs')}</a><a href="${r}guides.html"${T('nv.tous', 'Tous les guides')}</a><a href="${vers(e, '#faq')}"${T('nav.faq', 'Questions')}</a></div>
<div class="ipf-c"><p class="ipf-t">Contact</p><a href="tel:${C.telephone}"${T('foot.tel', NEUVES.telFr)}</a><a href="mailto:${C.email}">${C.email}</a><a href="${r}mentions-legales.html"${T('foot.legal', 'Mentions légales')}</a><a href="${r}cgv.html"${T('foot.cgv', 'Conditions de vente')}</a></div>
</div>
<div class="ipf-b"><p class="ipf-fr"><b${T('nv.fr', 'Marché français')}</b><span${T('nv.frd', 'Calculs, fiscalité et règles valables en France.')}</span>${i18n ? LANGUES : ''}</p><p${T('foot.disc', AVERTIR[e])}</p></div></footer>`;
}

// ——— Fondateur, avis et études de cas (accueil) : rien n'est écrit tant que config.js est vide ———
function preuves() {
  const { fondateur: F, avis, etudesDeCas: E } = C, b = [];
  if (F.nom && F.parcours.length) b.push(`<div class="ipp-f">${F.photo ? `<img src="${esc(F.photo)}" alt="${esc(F.nom)}" width="120" height="120" loading="lazy">` : ''}<div><h3>${esc(F.nom)}</h3>${F.parcours.map(p => `<p>${esc(p)}</p>`).join('')}</div></div>`);
  if (E.length) b.push(`<h3>Études de cas</h3><div class="ipp-g">${E.map(x => `<article><b>${esc(x.chiffre)}</b><h4>${esc(x.titre)}</h4><p>${esc(x.texte)}</p></article>`).join('')}</div>`);
  if (avis.length) b.push(`<h3>Avis de clients</h3><div class="ipp-g">${avis.map(x => `<figure><blockquote>${esc(x.texte)}</blockquote><figcaption>${esc(x.auteur)}${x.contexte ? ' · ' + esc(x.contexte) : ''}</figcaption></figure>`).join('')}</div>`);
  return b.length ? `<section class="band ipp" lang="fr"><div class="wrap">${b.join('\n')}</div></section>` : '';
}

const SIMULATEURS = new Set(['index.html', 'promoteur/index.html', 'marchand-de-biens/index.html']);
const bloc = (n, x) => `<!--ip:${n}-->${x}<!--/ip:${n}-->`;
const reBloc = n => new RegExp(`<!--ip:${n}-->[\\s\\S]*?<!--/ip:${n}-->`);
function remplacer(h, n, x, secours, f) {
  const re = reBloc(n).test(h) ? reBloc(n) : secours;
  if (!re.test(h)) throw new Error(`${f} : emplacement « ${n} » introuvable`);
  return h.replace(re, () => bloc(n, x));
}
function page(h, f) {
  const c = contexte(f, h);
  h = poser(h, f);
  h = remplacer(h, 'entete', entete(c), /<header[\s>][\s\S]*?<\/header>(?:\s*<div class="spacebar">[\s\S]*?<\/div>)?/, f);
  h = remplacer(h, 'pied', pied(c), /<footer[\s>][\s\S]*?<\/footer>/, f);
  if (reBloc('preuves').test(h)) h = h.replace(reBloc('preuves'), () => bloc('preuves', preuves()));
  h = h.replace(/[ \t]*<link rel="stylesheet" href="[^"]*commun\/commun\.css">\n/g, '').replace('</head>', () => `<link rel="stylesheet" href="${c.r}commun/commun.css">\n</head>`);
  h = h.replace(/<script src="[^"]*commun\/(?:menu|rapport-email)\.js"[^>]*><\/script>\n/g, '');
  const env = SIMULATEURS.has(f) && C.envoiRapport;
  h = h.replace('</body>', () => `<script src="${c.r}commun/menu.js" defer></script>\n${env ? `<script src="${c.r}commun/rapport-email.js" data-envoi="${esc(C.envoiRapport)}" defer></script>\n` : ''}</body>`);
  // La politique de sécurité n'autorise l'envoi que vers ce service, et seulement sur les simulateurs.
  if (SIMULATEURS.has(f)) h = h.replace(/connect-src 'self' https:\/\/investimmopro\.goatcounter\.com[^;]*;/, () => "connect-src 'self' https://investimmopro.goatcounter.com" + (env ? ' ' + new URL(C.envoiRapport).origin : '') + ';');
  return h;
}

// ——— Parcours du site ———
const liste = (d = '') => fs.readdirSync(path.join(RACINE, d), { withFileTypes: true }).flatMap(x =>
  /^[._]|^node_modules$/.test(x.name) ? [] : x.isDirectory() ? liste(d + x.name + '/') : /\.(html|js)$/.test(x.name) ? [d + x.name] : []);
const change = [], envoi = [];
const resultat = liste().map(f => {
  const p = path.join(RACINE, f), brut = fs.readFileSync(p, 'utf8'), crlf = brut.includes('\r\n'), h = brut.replace(/\r\n/g, '\n');
  const n = f.endsWith('.js') ? poser(h, f) : /^google[0-9a-f]+\.html$/.test(f) ? h : page(h, f);
  if (C.envoiRapport && /rien n'est envoy|aucune donnée saisie n'est transmise|ne sont-ils envoy|reste dans votre navigateur/i.test(n)) envoi.push(f);
  if (n !== h) change.push(f);
  return [p, n !== h && (crlf ? n.replace(/\n/g, '\r\n') : n)];
});
// Tout est calculé avant la première écriture : une erreur ne laisse pas le site à moitié modifié.
if (!VERIFIER) {
  for (const [p, n] of resultat) if (n) fs.writeFileSync(p, n);
  if (RACINE === path.resolve(__dirname, '..')) fs.writeFileSync(FICHIER_VALEURS, JSON.stringify(NEUVES, null, 1) + '\n');
}
if (envoi.length) console.log('ATTENTION, envoi par e-mail activé. Textes à corriger :\n  ' + envoi.join('\n  '));
console.log(change.length ? `${change.length} fichier(s) ${VERIFIER ? 'à mettre à jour' : 'mis à jour'}.` : 'Tout est à jour.');
if (VERIFIER && change.length) { console.log('  ' + change.join('\n  ')); process.exit(1); }
