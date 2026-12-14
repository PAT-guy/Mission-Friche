# Valeurs à valider : mode Diagnostic de site pollué

Document généré par tools/gen_valeurs_ssp.js à partir du code du jeu (V1.67). Ne pas le modifier à la main : toute correction passe par le code, puis le document est régénéré. Toutes les valeurs ci-dessous sont des valeurs de jeu, pas des références réglementaires.

## 1. Types de mission (tirés avec la graine)

| Type | Contexte | Question posée au joueur | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Suivi après dépollution | L'exploitant d'un site pollué a déjà traité une partie du terrain. Le préfet lui demande de prouver que ce qui reste ne menace plus l'eau du hameau. | Le puits est-il encore menacé ? | | | |
| Reconversion du site | Une collectivité veut transformer l'ancien site en quartier. Avant le permis, il faut savoir si les sols sont compatibles avec l'usage prévu. | Le site est-il compatible avec cet usage ? | | | |
| Cession ou arrêt d’activité | L'entreprise cesse son activité et vend le terrain. L'acheteur exige un état des lieux : y a-t-il une pollution significative, d'où vient-elle ? | Le sol de la parcelle vendue est-il pollué au-delà du seuil ? | | | |

## 2. Usages de la reconversion et seuil de sol retenu

Le seuil de jeu d'un usage est l'un des trois seuils de sol de chaque composé (bas, intermédiaire, haut). Unité : mg/kg.

| Usage | Sensibilité | Niveau de seuil | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Logements avec jardins | usage sensible : enfants, potager | bas | | | |
| École ou crèche | usage sensible : enfants de moins de 6 ans | bas | | | |
| Bureaux ou commerces | usage intermédiaire : sols recouverts | intermédiaire | | | |
| Entrepôt ou parking | usage peu sensible : sols recouverts, peu de présence | haut | | | |

## 3. Seuils de sol de jeu par composé (mg/kg)

| Composé | Bas | Intermédiaire | Haut | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|---|
| Cadmium (Cd) | 1 | 10 | 50 | | | |
| Plomb (Pb) | 50 | 200 | 1000 | | | |
| Toluène (Toluène) | 1 | 10 | 100 | | | |
| BTEX (BTEX) | 1 | 10 | 100 | | | |
| Hydrocarbures C10-C40 (HCT) | 100 | 500 | 5000 | | | |
| Arsenic (As) | 25 | 60 | 300 | | | |
| HAP (16) (HAP) | 1 | 10 | 50 | | | |
| Tétrachloroéthylène (PCE) | 0,5 | 5 | 50 | | | |

## 4. Règles de verdict

| Règle | Valeur actuelle | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|
| Reconversion : compatible tel quel | concentration maximale sous l'emprise inférieure ou égale au seuil de l'usage | | | |
| Reconversion : dépollution ciblée | dépassement jusqu'à 10 fois le seuil de l'usage | | | |
| Reconversion : dépollution lourde, projet à revoir | dépassement de plus de 10 fois le seuil | | | |
| Cession : pollution au-delà du seuil | un composé dépasse le seuil intermédiaire sous la parcelle vendue | | | |
| Suivi : puits menacé | une concentration dans l'eau au puits dépasse la limite de potabilité de jeu | | | |
| Emprise du projet (reconversion) | 40 m × 30 m | | | |
| Parcelle vendue (cession) | 70 m × 50 m | | | |

Le verdict de mission n'entre pas encore dans la note : il est comparé à la réalité au bilan.
