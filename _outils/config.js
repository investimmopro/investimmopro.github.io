// Réglages communs du site. Après une modification : node _outils/gabarits.js
// Ce dossier commence par « _ » : GitHub Pages ne le publie pas.
module.exports = {
  // À remplacer par 'contact@investimmopro.fr' une fois la boîte créée chez OVH et testée en réception.
  email: 'investimmopro@outlook.fr',
  telephone: '+33650318532',

  // Prix des études, en euros. Le montant des liens de paiement ci-dessous se règle chez Revolut et PayPal.
  prixEtude: 149,

  paiement: {
    locatif: { carte: 'https://checkout.revolut.com/pay/0884cff3-2b2b-47c7-a6a1-479dade2dc42', paypal: 'https://www.paypal.com/ncp/payment/W7AM4DGTJJF76' },
    promoteur: { carte: 'https://checkout.revolut.com/pay/fe54ba74-0bf8-47b9-af3d-4491775db2a1', paypal: 'https://www.paypal.com/ncp/payment/4TE3E74J35CWG' },
    marchand: { carte: 'https://checkout.revolut.com/pay/f2ee0660-cbc2-4b02-af39-7b3d1123fe29', paypal: 'https://www.paypal.com/ncp/payment/KYJ7SYHC7H6BJ' },
  },

  // Envoi du rapport gratuit par e-mail : adresse https du webhook (Make, Brevo…). Vide = option absente du site.
  // AVANT d'activer : corriger les textes qui disent « rien n'est envoyé » (le script en donne la liste)
  // et nommer le service dans mentions-legales.html.
  envoiRapport: '',

  // Bloc « L'approche INVESTIMMO PRO » de l'accueil. Tant qu'une rubrique est vide, rien n'est écrit dans la page.
  // N'y mettre que de vrais avis et de vrais dossiers, avec l'accord écrit des personnes.
  fondateur: { nom: '', photo: '', parcours: [] },   // photo : chemin d'un fichier du site · parcours : une phrase par ligne
  avis: [],                                          // { texte: '', auteur: '', contexte: '' }
  etudesDeCas: [],                                   // { titre: '', chiffre: '', texte: '' }
};
