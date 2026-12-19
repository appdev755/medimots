# MEDIMOTS
*Une image, un mot, un savoir pour la vie.*

Jeu éducatif médical bilingue (FR/EN) — React + Vite. Sons et musique générés dans le navigateur (aucun fichier audio).

## Lancer
`npm install && npm run dev`  |  Production : `npm run build`

## GitHub Pages
Poussez sur `main`, puis Settings → Pages → Source : **GitHub Actions**. Le workflow `.github/workflows/deploy.yml` construit et déploie.

## Ajouter des niveaux
Éditez `src/data.js` : `Q([réponses acceptées], indice FR, indice EN, explication FR, explication EN)`.

## Publicités (Google AdSense — H5 Games Ads)
1. Posséder son propre nom de domaine (un sous-domaine github.io seul est en général refusé) et le relier à GitHub Pages.
2. Créer un compte AdSense (majeur, contenu original), ajouter le site et attendre l'approbation, puis candidater à *H5 Games Ads*.
3. Dans `src/ads.js`, renseigner `client:'ca-pub-…'` (garder `test:true` pendant les essais, ne jamais cliquer sur ses propres pubs).
4. Ajouter à la racine du site (`public/ads.txt`) : `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
5. Prévoir le message de consentement pour l'Espace économique européen et le Royaume-Uni.

Page de confidentialité autonome : `public/confidentialite.html` (adresse : `<site>/confidentialite.html`, à donner à AdSense).
