export type Item = { id: string; title: string; hint: string };
export type Category = { id: string; name: string; items: Item[] };

const it = (id: string, title: string, hint: string): Item => ({ id, title, hint });

export const CATEGORIES: Category[] = [
  { id: 'id', name: 'Identité et papiers', items: [
    it('cni', "Carte d'identité et passeport", 'Où sont rangés les originaux ?'),
    it('livret', 'Livret de famille, acte de naissance', 'Tiroir, classeur, mairie de naissance.'),
    it('secu', 'Carte Vitale et sécurité sociale', "Où trouver l'attestation de droits."),
    it('impots', 'Espace impôts et dernier avis', 'Où sont les avis papier.'),
  ]},
  { id: 'sante', name: 'Santé', items: [
    it('medecin', 'Médecin traitant', 'Nom, cabinet, téléphone.'),
    it('traitement', 'Traitements et allergies', 'Ordonnances, pharmacie habituelle.'),
    it('mutuelle', 'Mutuelle et prévoyance', "Organisme, numéro d'adhérent."),
    it('directives', 'Directives anticipées', 'Vos choix de fin de vie, et où est le document signé.'),
  ]},
  { id: 'argent', name: 'Argent', items: [
    it('banques', 'Banques et comptes', 'Chaque banque, agence, type de compte.'),
    it('av', 'Assurances-vie', 'Assureur, bénéficiaires. Souvent oubliées par les familles.'),
    it('credits', 'Crédits en cours', 'Prêt immobilier, auto, assurance emprunteur.'),
    it('epargne', 'Épargne, retraite, placements', 'PEE, PER, actions, crypto (où sont les clés, pas les clés).'),
  ]},
  { id: 'maison', name: 'Logement', items: [
    it('bail', 'Titre de propriété ou bail', 'Notaire, propriétaire, gestionnaire.'),
    it('habitation', 'Assurance habitation', 'Assureur, numéro de contrat.'),
    it('cles', 'Doubles des clés', 'Qui en a un, où se trouvent-ils.'),
    it('energie', 'Électricité, gaz, eau', 'Fournisseurs et numéros de client.'),
  ]},
  { id: 'contrat', name: 'Abonnements et contrats', items: [
    it('tel', 'Téléphone et internet', 'Opérateur, engagement.'),
    it('auto', 'Véhicule', 'Carte grise, assurance, crédit ou location.'),
    it('abos', 'Abonnements à résilier', 'Streaming, presse, salle de sport.'),
    it('employeur', 'Employeur ou caisse de retraite', 'Contact RH, numéro de pension.'),
  ]},
  { id: 'num', name: 'Vie numérique', items: [
    it('mdp', 'Gestionnaire de mots de passe', 'Lequel, et où est le code de secours.'),
    it('telephone', 'Déverrouiller votre téléphone', 'Où est noté le code, ou qui le connaît.'),
    it('email', 'Messagerie principale', "Adresse, ce qu'il faut en faire."),
    it('reseaux', 'Réseaux sociaux et photos', 'Supprimer, mémorialiser, récupérer les photos ?'),
  ]},
  { id: 'proches', name: 'Personnes et animaux à charge', items: [
    it('enfants', 'Enfants mineurs', "Qui doit s'en occuper en premier, tuteur souhaité."),
    it('aides', 'Proches que vous aidez', 'Parent âgé, personne en situation de handicap.'),
    it('animaux', 'Animaux', 'Vétérinaire, alimentation, qui les accueille.'),
    it('prevenir', 'Personnes à prévenir', 'Qui appeler, avec leur numéro.'),
  ]},
  { id: 'volonte', name: 'Volontés', items: [
    it('notaire', 'Notaire et testament', "Étude, existence d'un testament."),
    it('obseques', 'Obsèques', 'Inhumation ou crémation, contrat obsèques, cérémonie.'),
    it('organes', "Don d'organes", 'Votre choix, dit à vos proches.'),
    it('message', 'Un mot pour vos proches', "Facultatif. Ce que vous aimeriez qu'ils sachent."),
  ]},
];

export const ALL_IDS = CATEGORIES.flatMap((c) => c.items.map((i) => i.id));
