# Relais — application mobile (Expo / React Native)

Dossier de transmission : ce que vos proches doivent savoir si vous êtes hospitalisé ou si vous décédez.

## Ce qui marche déjà
- 8 rubriques, 32 éléments à remplir et cocher, progression globale
- Notes chiffrées sur le téléphone (trousseau iOS / Keystore Android via `expo-secure-store`), rien n'est envoyé sur internet
- Verrou Face ID / Touch ID / empreinte (`expo-local-authentication`)
- Personne de confiance
- Résumé partageable avec la feuille de partage native
- Rappel annuel de mise à jour (notification locale)
- Écran Premium (abonnement mensuel, annuel, famille), paiement simulé dans `src/premium.ts`

## Tester sur son téléphone
Il faut un ordinateur (Mac, Windows ou Linux) avec Node.js :

```
npm install
npx expo start
```

Puis scanner le QR code avec l'app **Expo Go** (iOS / Android). Le verrou biométrique et les notifications
se testent mieux dans une version de développement : `npx expo run:ios` ou `npx expo run:android`.

## Publier sur les stores
1. Remplacer `com.example.relais` dans `app.json` par votre identifiant.
2. Créer un compte Apple Developer (99 $/an) et Google Play Console (25 $ une fois).
3. `npm i -g eas-cli && eas build --platform all`, puis `eas submit`.

## Prochaines étapes pour la version payante
- Brancher RevenueCat (`react-native-purchases`) dans `src/premium.ts`
- Accès d'urgence : serveur + chiffrement de bout en bout (clé partagée avec le proche, délai de 72 h)
- Scans de documents chiffrés, export PDF (`expo-print`)
- Mentions RGPD : données de santé possibles, donc hébergement HDS si stockage serveur
