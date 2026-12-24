#!/bin/zsh
set -eu
cd "${0:A:h}"
echo "Beyond Luck Poker · Publication sur Firebase Hosting"
echo "Utilise un projet dédié à Beyond Luck, sur le forfait gratuit Spark."
echo "Lance ce script après avoir suivi les étapes de DEMARRER.txt."
if command -v npx >/dev/null; then
  cli=(npx --yes firebase-tools@16.0.1)
elif command -v pnpm >/dev/null; then
  cli=(pnpm dlx firebase-tools@16.0.1)
else
  echo "Installe Node.js 24 LTS depuis https://nodejs.org puis relance ce fichier."
  exit 1
fi
read "project?Identifiant du projet Firebase (sans .web.app) > "
if ! [[ "$project" =~ '^[a-z][a-z0-9-]{4,28}[a-z0-9]$' ]]; then
 echo "Identifiant de projet incorrect."
 exit 1
fi
echo "Publication sur https://$project.web.app"
echo "Le site et les règles de base de données de ce projet seront remplacés."
read "ok?Confirme que le projet est dédié à ce site et en offre Spark en tapant PUBLIER > "
[[ "$ok" == PUBLIER ]] || exit 0
"${cli[@]}" login
"${cli[@]}" deploy --project "$project" --only firestore:rules,firestore:indexes
"${cli[@]}" deploy --project "$project" --only hosting
echo "Ouvre https://$project.web.app et teste un premier compte."

# Seul l'identifiant public est nécessaire pour proposer la version connectée sur GitHub Pages.
if grep -q '"turn"' public/connexion.json 2>/dev/null; then
  sed -i '' "s/\"projectId\"[[:space:]]*:[[:space:]]*\"[^\"]*\"/\"projectId\":\"$project\"/" public/connexion.json
else
  printf '{"projectId":"%s"}\n' "$project" > public/connexion.json
fi
echo "Si tu utilises GitHub Pages, remplace connexion.json à la racine du dépôt par le fichier public/connexion.json qui vient d’être préparé."
