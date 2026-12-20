// Point d'entrée unique pour les achats intégrés.
// Aujourd'hui : simulé. Pour la mise en vente, brancher RevenueCat (react-native-purchases)
// ou StoreKit / Google Play Billing ici, sans toucher aux écrans.
export type Plan = 'monthly' | 'yearly' | 'family';

export const PLANS: { id: Plan; name: string; price: string; detail: string }[] = [
  { id: 'yearly', name: 'Premium annuel', price: '29 € / an', detail: 'Soit 2,42 € par mois' },
  { id: 'monthly', name: 'Premium mensuel', price: '2,99 € / mois', detail: 'Sans engagement' },
  { id: 'family', name: 'Famille', price: '49 € / an', detail: "Jusqu'à 5 dossiers" },
];

export const FEATURES = [
  "Accès d'urgence : un proche demande l'accès, vous avez 72 h pour refuser, sinon il l'obtient",
  'Scans de documents chiffrés',
  'Export PDF daté, à remettre au notaire',
  'Sauvegarde chiffrée de bout en bout entre vos appareils',
];

export async function purchase(_plan: Plan): Promise<boolean> {
  // TODO : remplacer par l'appel au SDK d'achat. Retourne false tant que rien n'est branché.
  return false;
}
