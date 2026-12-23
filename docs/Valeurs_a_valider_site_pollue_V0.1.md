# Valeurs à valider : mode Diagnostic de site pollué

Document généré par tools/gen_valeurs_ssp.js à partir du code du jeu (V1.83). Ne pas le modifier à la main : toute correction passe par le code, puis le document est régénéré. Toutes les valeurs ci-dessous sont des valeurs de jeu, pas des références réglementaires.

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

## 5. Techniques de dépollution proposées (reconversion)

Règle de la technique adaptée, appliquée à l'emprise : composé dominant volatil, alors venting ; sinon nappe au-dessus de la limite, alors pompage ; sinon dépassement de plus de 10 fois le seuil, alors confinement ; sinon excavation.

| Technique | Coût indicatif (€ par m²) | Quand elle convient | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Excavation et évacuation des terres | 150 | Les terres polluées sont retirées puis traitées hors site. Adapté à une pollution non volatile, peu étendue, dans un sol hors nappe. | | | |
| Venting (extraction des gaz du sol) | 70 | On aspire les gaz du sol pour entraîner les composés volatils. Adapté dès que le composé dominant est volatil (solvants, BTEX), inutile pour les métaux. | | | |
| Pompage et traitement de la nappe | 110 | On pompe l'eau polluée et on la traite en surface. Adapté à un polluant non volatil quand la nappe sous l'emprise dépasse déjà la limite de l'eau potable. | | | |
| Confinement (couverture et barrière) | 50 | On isole la pollution sous une couverture étanche sans l'enlever. Adapté à une pollution très forte, non volatile, quand l'excavation coûterait trop. | | | |

## 6. Conséquences d'un verdict faux (montants de jeu provisoires)

Clé = verdict rendu, puis réalité. Les montants de cession sont une part du prix (valeur du terrain nu : 120 € par m²) ou un coût par m² de parcelle.

| Mission | Rendu, réalité | Conséquence | Montant | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|---|
| suivi | non, oui | La DREAL constate que le puits communal est resté contaminé alors que ton dossier le disait épargné : elle met l'exploitant en demeure et impose une alimentation en eau de substitution. | 350000 € | | | |
| suivi | oui, non | Un traitement de l'eau du puits est engagé sans qu'il soit nécessaire. | 80000 € | | | |
| reconv | ok, depol | Les logements sont déjà prévus sur un sol qui dépasse le seuil de l'usage : dépollution à engager après coup, sur un chantier arrêté. | 250000 € | | | |
| reconv | ok, lourd | Le sol est très au-dessus du seuil de l'usage : dépollution lourde après le permis, relogement des premiers occupants et recours contre le bureau d'études. | 900000 € | | | |
| reconv | depol, lourd | La dépollution ciblée prévue ne suffit pas : surcoût en cours de chantier. | 400000 € | | | |
| reconv | lourd, depol | Le projet est revu à tort : un an de retard et un manque à gagner pour l'aménageur. | 150000 € | | | |
| reconv | lourd, ok | Le projet est abandonné ou retardé à tort : le sol était compatible. | 150000 € | | | |
| reconv | depol, ok | Des travaux de dépollution inutiles sont engagés. | 60000 € | | | |
| cession | non, oui | L'acheteur découvre la pollution après la vente : le prix est renégocié à la baisse de 35 %. | 35 % du prix | | | |
| cession | non, oui | La dépollution de la parcelle reste à la charge du vendeur (60 € par m²). | 60 € par m² | | | |
| cession | oui, non | Ton dossier déclare une pollution qui n'existe pas : le prix de vente baisse de 20 % pour rien. | 20 % du prix | | | |

## 7. Réseaux enterrés et aériens

| Règle | Valeur actuelle | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|
| Plan DT et DICT | 250 € | | | |
| Plan des lignes aériennes | 120 € | | | |
| Classes de précision | A : ± 1 m, B : ± 2 m, C : ± 3 m | | | |
| Réseau ordinaire endommagé | 1500 € et 1 jour | | | |
| Réseau sensible ou ligne aérienne touchés | 5000 € et 3 jours, chantier arrêté | | | |
