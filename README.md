# Sous nos pieds

Jeu pédagogique sur les métiers du sol et de l'eau : diagnostic de site pollué, hydrogéologie, géotechnique et géothermie jusqu'à 250 m. Il vise la licence et le master en sciences de la Terre.

**Jouer : https://pat-guy.github.io/Mission-Friche/**

![Aperçu du jeu](apercu.png)

## Pour un enseignant

- Aucun compte, aucune installation, ordinateur ou téléphone.
- Le bouton « Enseignant : préparer une séance », sur l'accueil, donne un déroulé de 50 minutes ou de deux heures, les liens à distribuer et le corrigé.
- Les réponses et les scores restent sur l'appareil de l'étudiant.
- Le jeu tient dans un seul fichier HTML, qui fonctionne aussi sans connexion une fois téléchargé.

## À savoir

Une partie des valeurs (sols, coûts, géothermie) sont des valeurs de jeu, pas encore relues par des praticiens. Les listes à vérifier sont dans le dossier `docs`. Le jeu entraîne un raisonnement, il ne remplace ni une norme ni un cours.

## Développement

Le jeu est le fichier `SSP_Diagnostic_VX.Y.html` à la racine. Les tests demandent Node.js et Playwright : `tools/batterie.sh 4`.

## Licence

Code, textes et illustrations : [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.fr). Tu peux utiliser et adapter le jeu en citant « Sous nos pieds, PAT-guy », sans usage commercial, et en partageant tes adaptations sous la même licence. Texte complet dans `LICENSE`.

Les polices intégrées ont leur propre licence, SIL OFL 1.1 : `docs/Licences_polices_V0.1.txt`.
