# Valeurs à valider : mode géotechnicien

Document généré par tools/gen_valeurs.js à partir du code du jeu (V1.59). Ne pas le modifier à la main : toute correction passe par le code, puis le document est régénéré. Toutes les valeurs sont provisoires. Pour chaque ligne, cocher une des trois colonnes.

## 1. Paramètres des sols (plages tirées au hasard, indépendamment les unes des autres)

Unités : γ en kN/m³, φ' en degrés, c' et cu en kPa, Em et pl en MPa, cv en m²/an. Cc et e0 sans unité.

| Sol | Paramètre | Plage | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Remblai | γ | 17 à 20 | | | |
| Remblai | φ' | 25 à 35 | | | |
| Remblai | c' | 0 à 5 | | | |
| Remblai | Em | 2 à 8 | | | |
| Remblai | pl | 0,2 à 0,6 | | | |
| Remblai lâche (ancienne fouille) | γ | 16 à 18 | | | |
| Remblai lâche (ancienne fouille) | φ' | 20 à 28 | | | |
| Remblai lâche (ancienne fouille) | c' | 0 à 3 | | | |
| Remblai lâche (ancienne fouille) | Em | 0,5 à 1,5 | | | |
| Remblai lâche (ancienne fouille) | pl | 0,1 à 0,3 | | | |
| Limon sableux | γ | 18 à 20 | | | |
| Limon sableux | φ' | 27 à 32 | | | |
| Limon sableux | c' | 0 à 10 | | | |
| Limon sableux | cu | 40 à 80 | | | |
| Limon sableux | Em | 4 à 10 | | | |
| Limon sableux | pl | 0,4 à 0,9 | | | |
| Argile molle alluvionnaire | γ | 15,5 à 18 | | | |
| Argile molle alluvionnaire | φ' | 18 à 24 | | | |
| Argile molle alluvionnaire | c' | 0 à 10 | | | |
| Argile molle alluvionnaire | cu | 15 à 35 | | | |
| Argile molle alluvionnaire | Cc | 0,3 à 0,8 | | | |
| Argile molle alluvionnaire | e0 | 1 à 1,8 | | | |
| Argile molle alluvionnaire | cv | 1 à 10 | | | |
| Argile molle alluvionnaire | Em | 1 à 3 | | | |
| Argile molle alluvionnaire | pl | 0,15 à 0,4 | | | |
| Sables et graviers compacts | γ | 19 à 21 | | | |
| Sables et graviers compacts | φ' | 35 à 42 | | | |
| Sables et graviers compacts | c' | 0 à 0 | | | |
| Sables et graviers compacts | Em | 20 à 60 | | | |
| Sables et graviers compacts | pl | 1,5 à 4 | | | |
| Substratum | γ | 20 à 22 | | | |
| Substratum | φ' | 28 à 35 | | | |
| Substratum | c' | 20 à 50 | | | |
| Substratum | Em | 30 à 80 | | | |
| Substratum | pl | 2,5 à 5 | | | |

Point à examiner avec le relecteur : Cc, e0, cv et γ de l'argile sont tirés indépendamment, alors qu'ils sont corrélés dans la réalité.

## 2. Contextes de site

| Contexte | Couche | Épaisseur (m) | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Alluvions argileuses, nappe haute | Remblai | 0,4 à 1,5 | | | |
| Alluvions argileuses, nappe haute | Limon sableux | 1,5 à 3 | | | |
| Alluvions argileuses, nappe haute | Argile molle alluvionnaire | 3 à 7 | | | |
| Alluvions argileuses, nappe haute | Sables et graviers compacts | 5 à 8 | | | |
| Alluvions argileuses, nappe haute | Niveau de la nappe | 1 à 2 m sous le terrain | | | |
| Alluvions argileuses, nappe haute | Substratum | Marne | | | |
| Remblai sur limon | Remblai | 2,5 à 5 | | | |
| Remblai sur limon | Limon sableux | 3 à 6 | | | |
| Remblai sur limon | Sables et graviers compacts | 3 à 6 | | | |
| Remblai sur limon | Niveau de la nappe | 2 à 4 m sous le terrain | | | |
| Remblai sur limon | Substratum | Calcaire altéré | | | |

## 3. Projets (charge uniforme à la base des fondations) et tassement admissible

| Projet | q (kPa) | Tassement admissible (cm) | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|
| Pavillon | 60 | 5 | | | |
| Entrepôt | 40 | 25 | | | |
| Immeuble | 150 | 6 | | | |
| Remblai routier | 70 | 30 | | | |

Règle de décision du mode Tassement guidé : accepter si s ≤ 0,8 × admissible ; précharger si s ≥ 1,2 × admissible et t90 ≤ 1 an ; améliorer si s ≥ 1,2 × admissible et t90 ≥ 3 ans. Entre les deux, le jeu accepte les deux réponses voisines.

## 4. Résistances de pointe qc du mode Carotte flash (MPa, plages disjointes par construction)

| Sol | qc | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|
| Argile molle alluvionnaire | 0,3 à 0,9 | | | |
| Remblai lâche (ancienne fouille) | 1 à 1,7 | | | |
| Limon sableux | 1,9 à 3,5 | | | |
| Remblai | 3,8 à 6 | | | |
| Substratum | 7 à 12 | | | |
| Sables et graviers compacts | 14 à 28 | | | |

## 5. Table de causalité aléa, solution (notes g = gravité du risque, s = surcoût, de 0 à 3)

| Aléa | Solution | Conséquence en livraison | Désordres à dix ans | Gravité | Surcoût | g | s | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|---|---|---|---|---|---|
| lentille | sup | Aucun ou léger | Fissures en escalier, portes qui coincent, dallage déformé | élevée | élevé (reprise en sous-œuvre) | 3 | 3 | | | |
| lentille | purge | Aucun si la purge est complète | Aucun | faible si complète, moyenne sinon | moyen à élevé (évacuation des terres) | 1,5 | 2,5 | | | |
| lentille | amel | Aucun | Tassement résiduel faible | faible à moyenne | moyen | 1,5 | 2 | | | |
| lentille | prof | Aucun | Aucun (frottement négatif à vérifier si remblai récent) | faible | élevé | 1 | 3 | | | |
| poche | sup | Tassement rapide à la mise en charge | Poursuite du tassement, désordres localisés | élevée | élevé (reprise) | 3 | 3 | | | |
| poche | purge | Aucun | Aucun | faible | moyen (évacuation, filière si pollué) | 1 | 2 | | | |
| poche | amel | Aucun ou léger | Tassement résiduel possible | faible à moyenne | moyen | 1,5 | 2 | | | |
| poche | prof | Risque d’éboulement du forage, refus sur blocs | Aucun si tubage et ancrage corrects | faible avec tubage | élevé | 1 | 3 | | | |
| nappe | sup | Retard, pompage, parfois fond remanié | Humidité en sous-sol, poussée d’Archimède si sous-sol | moyenne | moyen | 2 | 2 | | | |
| nappe | purge | Rabattement nécessaire, risque d’instabilité | Aucun si bien conduite | moyenne à élevée | élevé | 2,5 | 3 | | | |
| nappe | amel | Aucun | Aucun | faible | moyen | 1 | 2 | | | |
| nappe | prof | Béton de pieu défectueux sans tubage ou boue | Aucun avec tubage | moyenne sans tubage, faible avec | élevé | 1,5 | 3 | | | |
| aucun | sup | Aucun | Aucun | nulle | référence | 0 | 0 | | | |
| aucun | purge | Aucun | Aucun | nulle | moyen (sur-conception) | 0 | 2 | | | |
| aucun | amel | Aucun | Aucun | nulle | moyen (sur-conception) | 0 | 2 | | | |
| aucun | prof | Aucun | Aucun | nulle | élevé (sur-conception) | 0 | 3 | | | |

## 6. Barèmes et constantes de jeu

| Élément | Valeur | Correct | À corriger (valeur proposée) | À supprimer |
|---|---|---|---|---|
| Maille de reconnaissance (m) | 25 | | | |
| Profondeur de reconnaissance (m) | 12 | | | |
| Points du tassement : cc, s0, s, dr, t, dec | 15 / 15 / 25 / 10 / 15 / 20 | | | |
| Poids volumique de l'eau γw (kN/m³) pris dans σ'0 | 10 | | | |
| Facteur de temps Tv pour 90 % de consolidation | 0.848 | | | |
| Dossier complet : pondération G1 / G2 / G3 | 20 % / 40 % / 40 % | | | |
| Campagne : sondages au total pour trois projets | 12 | | | |
| Où forer : sondages au plus | 6 dont 3 en première phase | | | |
| Expertise : sondages au plus | 5 | | | |
| Où forer ? réseaux : incertitude de position classe A / B / C (m) | 0,4 / 1,5 / 4 | | | |
| Où forer ? réseaux : rayon de sécurité autour du tracé réel (m) | 1 | | | |
| Où forer ? réseaux : incertitude après investigation complémentaire (m) | 0,4 | | | |
| Où forer ? réseaux : reconnaissance ramenée à | 80 points sur 100 (facteur 0,8) | | | |
| Où forer ? réseaux : aucun réseau touché | 12 points | | | |
| Où forer ? réseaux : incertitude gérée | 8 points, moins 2 par investigation complémentaire | | | |
| Où forer ? réseaux : plafond du score en cas de réseau touché | 50 | | | |
| Où forer ? méthodes : coût (pelle / tarière / pénétromètre / destructif / carottier) | 1 / 1 / 1 / 2 / 3 | | | |
| Où forer ? méthodes : budget indicatif (unités) | 9 | | | |
| Où forer ? méthodes : sobriété 15 points jusqu’à 6 unités, 10 jusqu’au budget, 5 au delà | 6 / 9 | | | |

Notes : les prix et barèmes des modes hydrogéologue et sols pollués font l'objet de documents séparés.
