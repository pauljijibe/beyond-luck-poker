# Beyond Luck Poker

Application web gratuite d'entraînement au Texas Hold'em, en français et en anglais, sans argent réel.
Un coach explique la qualité de chaque décision, indépendamment du résultat de la main.

**Jouer :** https://pauljijibe.github.io/beyond-luck-poker/

**Installer sur téléphone :** Android, dans Chrome, menu ⋮ puis « Installer l'application ». iPhone, dans Safari, Partager puis « Sur l'écran d'accueil ».

Version : V12.9

## Contenu

- `public/index.html` : le jeu complet, en un seul fichier.
- `firebase.json`, `firestore.rules`, `firestore.indexes.json` : configuration Firebase (Hosting, Authentication, Firestore, offre Spark).
- `Publier.command` et `DEMARRER.txt` : publication sur Firebase, étape par étape.

## Limites

Sur GitHub Pages, le jeu, les exercices et le multi (pair à pair, PeerJS/WebRTC) fonctionnent, et les progrès restent sur l'appareil.
Les comptes et la synchronisation demandent Firebase Hosting (voir `DEMARRER.txt`).
Certains réseaux peuvent bloquer les connexions du multi.
