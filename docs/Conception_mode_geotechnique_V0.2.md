# Mode Géotechnicien de « Sous nos pieds » : document de conception (V0.2)

Statut : conception, plus un générateur de site non jouable dans la V1.39 (aperçu du sol caché, du projet et de l'aléa, valeurs provisoires). Aucun mode de jeu n'est codé. Les normes et les valeurs citées sont à faire vérifier par un géotechnicien avant toute publication comme contenu validé. Public visé : licence et master, usage pédagogique et scientifique.

## Thèmes, modes et paramètres

Vocabulaire : « thème » pour l'écran d'entrée (Site pollué, Hydrogéologue, Géotechnicien), « mode » pour la façon de jouer dans un thème, « paramètres » pour les réglages d'un mode. Socle commun aux trois thèmes : budget et délais, niveau (Initiation, Diagnostic, Expertise) et difficulté, code de partage versionné, glossaire, sauvegarde, bilan à points perdus.

Paramètres propres au thème Géotechnicien : projet (pavillon, entrepôt, immeuble, remblai routier), contexte géologique (alluvions argileuses avec nappe haute, remblai sur limon), aléa (au hasard, ou lentille d'argile molle, ancienne fouille remblayée, nappe plus haute qu'annoncée, ou aucun), niveau, difficulté.

Niveaux : le niveau 1 se limite au choix des sondages et des essais ; le niveau 2 ajoute l'interprétation de la coupe avec sa bande de confiance ; le niveau 3 ajoute les calculs de tassement et de portance et le choix de fondation.

Modes envisagés : Dossier complet (G1 puis G2) ; Campagne de trois projets avec budget commun ; Audit d'un rapport G2 contenant des erreurs réalistes (nappe oubliée, corrélation hors plage), prioritaire car il enseigne la critique et demande peu de moteur physique ; Entraînement par exercices de lecture (pénétrogramme, granulométrie, oedomètre).

Écarté pour l'instant : un paramètre « rôle » (bureau d'études, entreprise, maître d'ouvrage), qui demanderait trois barèmes à valider, et les contextes à argiles gonflantes ou à cavités, qui demandent chacun un domaine de validité propre.

## Idée

Un dossier de reconnaissance géotechnique. L'élève reçoit un projet sur plan (emprises de bâtiments, charges, un talus), un sol qu'il ne voit pas, un budget et des jours. Il lit les documents, pose des sondages, commande des essais de laboratoire, interprète une coupe, puis choisit la fondation. On note l'aléa trouvé avant le dimensionnement, pas la précision des chiffres. L'aléa est l'équivalent de la source de pollution cachée du jeu actuel.

## Ce que le jeu actuel fournit déjà

| Besoin | Élément existant dans la V1.37 |
|---|---|
| Études payantes avec délai | `ETUDES` (archives, visite, programme A130) |
| Types de sondages et packs d'analyses | `OUTILS`, `PACKS` |
| Frais fixes et réseaux enterrés | `FRAIS` (mobilisation, DICT) |
| Budget en euros et en jours | niveaux de difficulté, `DIFFS` |
| Coupe à couches | `coupeObs`, `coupeHtml` (remblai, limon, aquifère, aquitard) |
| Code de partage versionné | `MOTEUR`, `defiCode` |
| Bilan avec points perdus | `evaluer` |

À écrire : un modèle de sol caché avec paramètres mécaniques, les réponses des essais, l'incertitude de la coupe, le projet sur plan, le choix de fondation.

## Études (cadre de la norme NF P94-500, à vérifier)

| Mission | Rôle dans le jeu | Délai (fictif) |
|---|---|---|
| G1 étude de site (ES) | Étude documentaire : carte géologique, cavités connues, ancien usage, nappe. Peut mentir comme les archives. | 0,5 j |
| G2 phase avant-projet (AVP) | Programme de reconnaissance puis choix de fondation | 1 j |
| G2 phase projet (PRO) | Vérification des calculs de tassement et de portance | 1 j |

Les missions G3 à G5 (exécution, supervision, diagnostic) ne sont pas jouées.

## Sondages et essais

Les coûts sont fictifs et à caler. Les réponses sont des corrélations empiriques, étiquetées comme telles dans le jeu.

| Outil | Ce qu'il rend | Limite à afficher |
|---|---|---|
| Tarière | Coupe lithologique, niveau d'eau | Faible profondeur, refus sur sols grossiers |
| Pénétromètre dynamique | Résistance de pointe en fonction de la profondeur, refus | Pas d'échantillon, pas de nature du sol |
| Pressiomètre Ménard | Module Em et pression limite pl | Essai ponctuel, sensible à la mise en place |
| Sondage carotté | Coupe fiable, échantillons intacts | Cher, lent |

| Essai de laboratoire | Résultat | Limite à afficher |
|---|---|---|
| Teneur en eau, limites d'Atterberg | w, wL, wP, IP | Échantillon ponctuel |
| Granulométrie | Courbe, classe du sol | Pas de comportement mécanique |
| Oedomètre | Cc, Cs, contrainte de préconsolidation, cv | Échantillon remanié si prélèvement non intact |

Seconde version possible : cisaillement ou triaxial (c', φ').

## Générateur (état dans la V1.39)

Fonction `geoGen(graine, {contexte, projet, aléa})`, déterministe, version de moteur `MOTEUR.geo` inscrite dans le code de partage `GEO-M1-graine-contexte-projet-aléa`. Site de 120 m sur 80 m. Il produit : les emprises du projet et leur charge, un empilement de couches dont les épaisseurs varient par bruit lissé, une nappe, une topographie, un aléa placé sous une emprise, les paramètres de chaque couche tirés dans des plages, et l'étude documentaire (qui peut taire l'aléa ou annoncer une nappe trop basse). Un aperçu non jouable affiche le plan, la coupe et le tableau des paramètres.

Contrôle automatique (`tests/geo_check.js`, 1 920 sites) : déterminisme, emprises dans le domaine et disjointes, couches jointives et d'épaisseur positive, nappe dans le profil, paramètres dans leurs plages, aléa sous une emprise et visible dans le profil, nappe réelle plus haute que l'annonce quand l'aléa est la nappe. Le contrôle échoue sur trois mutations volontaires du générateur.

Limites du générateur actuel : couches continues sans variabilité à petite échelle, un seul aléa par site, pas de talus, plages de paramètres tirées de ma connaissance et à faire valider, pas encore de réponses d'essais ni d'incertitude de coupe.

## Sol caché

Pile de couches à paramètres tirés par graine (poids volumique, cohésion, angle de frottement, compressibilité). Aléas, un seul par dossier au départ : lentille d'argile molle sous une emprise, remblai hétérogène, cavité, nappe plus haute qu'annoncé. L'étude G1 peut annoncer un aléa faux ou en omettre un.

## Incertitude de la coupe

La coupe interprétée affiche une bande de confiance sur la profondeur de chaque limite de couche. Elle se calcule, elle ne se dessine pas : krigeage ordinaire de la profondeur de limite à partir des sondages, variogramme exponentiel à portée tirée par graine. La bande est l'écart type de krigeage multiplié par un facteur à choisir. Catégories d'affichage « reconnu » et « présumé » selon la variance, par analogie avec les catégories « indiquée » et « inférée » d'Ore N Co.

## Calculs

| Calcul | Formule retenue | Réserve |
|---|---|---|
| Tassement de consolidation | Δh = Cc·H/(1 + e0)·log10((σ'0 + Δσ)/σ'0), sol normalement consolidé | Sol surconsolidé et compression secondaire non traités |
| Temps de consolidation | t = Tv·H²/cv, Tv = 0,848 pour 90 % | Drainage supposé sur une face ou deux, à préciser |
| Portance d'une semelle | q_u = c·Nc + q·Nq + 0,5·γ·B·Nγ | Les facteurs Nq et Nγ diffèrent selon l'auteur (Meyerhof, Hansen, Vesic) |
| Sécurité | Coefficient global F = 3 | Méthode classique, différente de l'Eurocode 7 (NF EN 1997-1) et de la norme NF P94-261 qui raisonnent en facteurs partiels |

Ces quatre réserves sont écrites dans l'Aide du jeu et dans le bilan. Les valeurs de l'élève sont calculées à partir des mesures qu'il a payées, avec leur bruit.

## Bilan (barème à discuter, total 100)

| Critère | Points |
|---|---|
| Aléa trouvé avant la décision de fondation | 30 |
| Programme cohérent avec le risque (couverture des emprises et du talus) | 20 |
| Choix de fondation adapté (semelles, radier, pieux) | 20 |
| Calculs de tassement et de portance dans la tolérance | 15 |
| Sobriété (budget et jours restants) | 10 |
| Lecture correcte de l'incertitude de la coupe | 5 |

## Registre des constantes à créer

Sur le modèle du registre d'Ore N Co : chaque valeur avec un repère publié et un statut (aligné, ajusté, simplifié, non aligné, non sourcé). Entrées à instruire en priorité : plages de paramètres des couches, corrélations entre mesure d'essai et paramètre de calcul, coûts, durées.

## Limites assumées

Sol modélisé en couches continues, pas de variabilité à petite échelle ; aucune simulation de rupture ; méthode à coefficient global ; pas de séisme, de liquéfaction ni de gonflement ; un aléa par dossier ; coûts fictifs.

## Phasage

1. Sol caché, projet sur plan et coupe sans incertitude.
2. Sondages et essais avec réponses bruitées.
3. Bande de confiance calculée.
4. Bilan, choix de fondation, calculs.
5. Registre des constantes et audit des formules sur 50 000 dossiers, comme pour le mode hydro.
6. Couplage avec le diagnostic de pollution (mêmes sondages, même site), à décider après retours.

Chaque étape s'accompagne d'un test de fumée et d'un contrôle de cohérence sur les graines.

## Questions pour le relecteur géotechnicien

1. Les missions G1 et G2 sont-elles correctement décrites pour un usage pédagogique ?
2. Quel jeu de facteurs de portance retenir, et le coefficient global F = 3 est-il acceptable avec la mention explicite ?
3. Quelles corrélations entre essais et paramètres de calcul sont défendables, avec quelles plages de validité ?
4. Quel aléa, parmi lentille molle, remblai, cavité et nappe haute, est le plus instructif pour un premier dossier ?
5. La bande de confiance par krigeage d'une limite de couche est-elle un bon modèle pédagogique de l'incertitude de reconnaissance ?
