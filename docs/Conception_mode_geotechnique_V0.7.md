# Mode Géotechnicien de « Sous nos pieds » : document de conception (V0.7)

Statut : conception, plus un générateur de site et trois modes jouables, l'Audit d'un rapport G2 (V1.41), l'Expertise d'un sinistre (V1.43) et un premier jet du Chantier (V1.44), à valeurs et règles provisoires. Les autres modes ne sont pas codés. Les normes et les valeurs citées sont à faire vérifier par un géotechnicien avant toute publication comme contenu validé. Public visé : licence et master, usage pédagogique et scientifique.

## Thèmes, modes et paramètres

Vocabulaire : « thème » pour l'écran d'entrée (Site pollué, Hydrogéologue, Géotechnicien), « mode » pour la façon de jouer dans un thème, « paramètres » pour les réglages d'un mode. Socle commun aux trois thèmes : budget et délais, niveau (Initiation, Diagnostic, Expertise) et difficulté, code de partage versionné, glossaire, sauvegarde, bilan à points perdus.

Paramètres propres au thème Géotechnicien : projet (pavillon, entrepôt, immeuble, remblai routier), contexte géologique (alluvions argileuses avec nappe haute, remblai sur limon), aléa (au hasard, ou lentille d'argile molle, ancienne fouille remblayée, nappe plus haute qu'annoncée, ou aucun), niveau, difficulté.

Niveaux : le niveau 1 se limite au choix des sondages et des essais ; le niveau 2 ajoute l'interprétation de la coupe avec sa bande de confiance ; le niveau 3 ajoute les calculs de tassement et de portance et le choix de fondation.

Modes envisagés : Dossier complet (G1 puis G2) ; Chantier et pose des fondations (voir plus bas) ; Expertise d'un sinistre (on part d'un désordre, fissures ou affaissement, et l'élève remonte à l'aléa par des sondages ciblés, mission de type G5) ; Campagne de trois projets avec budget commun ; Audit d'un rapport G2 contenant des erreurs réalistes (nappe oubliée, corrélation hors plage), prioritaire car il enseigne la critique et demande peu de moteur physique ; Entraînement par exercices de lecture (pénétrogramme, granulométrie, oedomètre).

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

## Audit d'un rapport G2 (codé en V1.41, à faire valider)

L'élève voit le plan avec les emprises et 2 à 9 sondages, les logs (couches, niveau d'eau, cohésion non drainée mesurée au laboratoire) et les documents consultés. Le rapport contient cinq affirmations : niveau de la nappe, anomalie sous l'emprise, cohésion retenue, suffisance de la maille de reconnaissance (25 m, valeur indicative à valider), méthode de fondation retenue. Pour chacune il valide ou conteste, 20 points chacune, qu'il se trompe en validant un faux ou en contestant un vrai. La correction donne l'explication de chaque affirmation, les conséquences du rapport lues dans la table de causalité (à la livraison, dix ans après, gravité, surcoût), puis la réalité cachée (plan et coupe).

Trois saveurs de rapport : sain ; anomalie niée alors qu'un sondage la voit (ou nappe oubliée, le rapport reprenant le niveau ancien des documents) ; lacune (les sondages sont tous loin de l'anomalie, la maille est dépassée, et l'affirmation « aucune anomalie dans les sondages » est vraie au sens strict : l'absence de preuve n'est pas la preuve de l'absence). La vérité de chaque affirmation est calculée à partir des faits du site (logs, distances), pas de la saveur.

Contrôle automatique (`tests/audit_check.js`, 1 280 parties) : table de causalité complète, déterminisme, sondages dans le site, vérité des affirmations cohérente avec les logs, score parfait à 100 et score inversé à 0, part d'affirmations fausses dans des bornes. Quatre mutations volontaires sont détectées.

Limites : une seule couche citée pour la cohésion, pas de corrélation hors plage ni de nappe oubliée dans un seul sondage, sondages posés sans choix de l'élève, table de causalité provisoire.

## Expertise d'un sinistre (codé en V1.43, à faire valider)

Un bâtiment présente des désordres dix ans après sa livraison, posé sur des semelles. Le constat décrit les symptômes (fissures en escalier, tassement localisé, humidité du sous-sol) et leur côté d'apparition sur le bâtiment. L'élève pose jusqu'à 5 sondages en touchant le plan, lit leurs logs et compare avec l'étude initiale, qui n'avait qu'un sondage (E0) loin de la cause et un niveau de nappe ancien. Il choisit ensuite le diagnostic (lentille d'argile molle, ancienne fouille mal remblayée, nappe plus haute que prévu, défaut d'exécution) et la réparation (micropieux, injection, drainage et cuvelage, surveillance).

Notation sur 100 : diagnostic 50, reconnaissance 25 (un sondage a traversé la cause ; pour la nappe, au moins un sondage), sobriété 10 (3 sondages ou moins si le diagnostic est juste), adéquation de la réparation 15 (coefficients provisoires). La correction rappelle pourquoi l'étude initiale a raté la cause, le symptôme attendu dans la table de causalité et la méthode qui aurait convenu, puis montre la réalité cachée.

Contrôle (`tests/expertise_check.js`, 960 sinistres) : cause toujours sous le bâtiment, E0 hors de portée de la cause, un sondage sur la cause la voit, argile plus épaisse que dans E0 pour les lentilles, nappe lisible contre le niveau annoncé, jeu parfait à 100, mauvais diagnostic plafonné à 50, plafond de 5 sondages, rendu impossible sans diagnostic. Cinq mutations volontaires sont détectées.

Limites : le sinistre a toujours la même origine (fondations superficielles posées sur un aléa non vu), pas de défaut d'exécution réel derrière l'option correspondante, pas de coût de réparation chiffré, cellules de 5 m peu précises sur téléphone.

## Générateur (état dans la V1.39)

Fonction `geoGen(graine, {contexte, projet, aléa})`, déterministe, version de moteur `MOTEUR.geo` inscrite dans le code de partage `GEO-M1-graine-contexte-projet-aléa`. Site de 120 m sur 80 m. Il produit : les emprises du projet et leur charge, un empilement de couches dont les épaisseurs varient par bruit lissé, une nappe, une topographie, un aléa placé sous une emprise, les paramètres de chaque couche tirés dans des plages, et l'étude documentaire (qui peut taire l'aléa ou annoncer une nappe trop basse). Un aperçu non jouable affiche le plan, la coupe et le tableau des paramètres.

Contrôle automatique (`tests/geo_check.js`, 1 920 sites) : déterminisme, emprises dans le domaine et disjointes, couches jointives et d'épaisseur positive, nappe dans le profil, paramètres dans leurs plages, aléa sous une emprise et visible dans le profil, nappe réelle plus haute que l'annonce quand l'aléa est la nappe. Le contrôle échoue sur trois mutations volontaires du générateur.

Limites du générateur actuel : couches continues sans variabilité à petite échelle, un seul aléa par site, pas de talus, plages de paramètres tirées de ma connaissance et à faire valider, pas encore de réponses d'essais ni d'incertitude de coupe.

## Chantier et pose des fondations (mode ajouté en V0.3)

Principe : après l'étude, on construit. L'élève choisit la méthode de fondation et la conduit, et le sol réel (celui du générateur) se révèle par surprises là où la reconnaissance n'a pas porté. On note la sécurité, le coût, le délai et la conformité de l'ouvrage. Ce mode s'insère à la fin du Dossier complet (missions de type G3 et G4, étude et supervision d'exécution) et se joue aussi seul : on remet à l'élève un rapport G2, bon ou discutable, et il l'exécute. Couplé à l'Audit, il montre les conséquences d'une erreur de rapport sur le chantier.

Familles de méthodes proposées pour la première version, à faire valider :

| Famille | Exemples | Conditions d'emploi à modéliser |
|---|---|---|
| Fondations superficielles | Semelles filantes ou isolées, radier | Couche porteuse proche, nappe sous le fond de fouille ou pompage, stabilité des parois |
| Purge et substitution | Remplacement d'un remblai ou d'une argile molle par un matériau compacté | Profondeur limitée, nappe, évacuation des terres (coût, pollution éventuelle) |
| Amélioration de sol | Colonnes ballastées, inclusions rigides, compactage dynamique, préchargement avec drains verticaux | Nature du sol, épaisseur compressible, délai disponible (le préchargement demande du temps) |
| Fondations profondes | Pieux forés (tarière creuse, tubés), pieux battus, micropieux | Ancrage suffisant dans la couche porteuse, frottement négatif dans une couche qui tasse, voisinage (vibrations), traversée d'une couche polluée |

Aléas de chantier à simuler : venues d'eau (nappe plus haute qu'annoncée), instabilité d'une fouille, refus de pénétration ou ancrage insuffisant, éboulement d'un forage non tubé sous la nappe, tassement ou vibration chez les voisins, découverte d'une poche de remblai ou d'une lentille molle non reconnue.

Moteur : par règles, pas par simulation physique. Chaque méthode a des conditions d'emploi (sol, nappe, charge, voisinage, délai) et des modes de défaillance dont la probabilité dépend du sol réel caché ; un aléa non reconnu déclenche l'événement correspondant. L'élève peut adapter en cours de chantier (changer de méthode, prolonger un pieu, ajouter une purge) à un coût en argent et en jours. Notation proposée : sécurité et absence de désordre 35, adéquation de la méthode au sol réel 30, coût 15, délai 10, qualité de l'adaptation face à la surprise 10.

Points sensibles : les règles de choix de méthode sont du savoir de praticien, pas des formules ; elles doivent être validées par quelqu'un qui conduit des chantiers de fondations (géotechnicien d'exécution ou entreprise de fondations spéciales). Un pieu qui traverse une couche polluée jusqu'à la nappe est un cas à lier avec le thème Site pollué. Limites assumées : pas de calcul de dimensionnement structural, pas de variabilité de mise en œuvre, pas de coûts réels (ordres de grandeur fictifs), méthodes limitées à quatre familles.

## Chantier : premier jet codé en V1.44 (à faire valider par un praticien)

Le rapport G2 du mode Audit (bon ou discutable) est remis à l'élève, qui le suit ou non. Il choisit une des quatre familles de méthodes, des précautions facultatives (rabattement préventif, forages tubés, un sondage complémentaire qui révèle l'aléa sous le bâtiment) puis lance le chantier. Six surprises sont définies, chacune évitée par la précaution correspondante : argile plus épaisse que la purge (purge et substitution sur lentille), tassement à la mise en charge (semelles sur poche), éboulement du forage (pieux sur poche sans tubage), venues d'eau (semelles sur nappe sans rabattement), fouille noyée (purge sur nappe sans rabattement), béton lessivé (pieux sur nappe sans tubage). Chaque surprise propose trois réponses (la bonne, une demi-mesure, ne rien faire) avec leur surcoût, leur délai et la gravité résultante.

Notation sur 100 : sécurité 35 (gravité résiduelle faible ou nulle donne tous les points), adéquation de la méthode au sol réel 30 (réduite de 30 % pour une sur-conception), coût 15 (par rapport à un budget de 125 % de la méthode adaptée), délai 10 (130 % du délai de la méthode adaptée plus 3 jours), adaptation 10. Un risque latent qui ne se manifeste pas pendant le chantier (semelles sur lentille) ne rapporte aucun point d'adaptation sans sondage complémentaire.

Contrôle (`tests/chantier_check.js`, 640 chantiers, 20 480 stratégies) : jeu parfait à 100, scores bornés et entiers, adaptation monotone, précautions qui évitent la surprise qu'elles visent, ensemble des surprises figé, semelles non corrigées sur un aléa à 40 ou moins, sur-conception à 75 ou moins. Cinq mutations volontaires sont détectées.

Limites : prix et délais fictifs en k€ et en jours, un seul événement par chantier, pas de changement de méthode en cours de route, pas de voisinage ni de vibrations, aucune de ces règles n'a été relue par un géotechnicien d'exécution.

## Table de causalité (premier jet, à valider en priorité)

Principe : tous les modes parcourent la même chaîne (reconnaissance, décision, chantier, conséquence) et ne diffèrent que par le point d'entrée. L'Audit part d'une décision contenant des erreurs, l'Expertise d'un sinistre part du désordre et remonte à la cause, le Chantier part de la décision et joue la suite. La table ci-dessous est le cœur commun : pour chaque aléa et chaque famille de méthode, le résultat, le symptôme à deux dates (à la livraison, dix ans après), la gravité et le surcoût. Elle est aussi le contenu pédagogique : après chaque partie, le jeu en tire l'arbre des causes.

Hypothèse de lecture : projet à charge modérée (pavillon, entrepôt). Pour une charge forte (immeuble, remblai routier), les semelles ne conviennent jamais avec une lentille ou une poche, et seule l'amélioration par inclusions rigides remplace les pieux. Gravité : nulle, faible, moyenne, élevée. Surcoût : référence, faible, moyen, élevé, par rapport à la méthode la moins chère adaptée. Tout est provisoire et à corriger par le relecteur.

| Aléa | Méthode | Résultat | À la livraison | Dix ans après | Gravité | Surcoût |
|---|---|---|---|---|---|---|
| Lentille d'argile molle | Superficielle | Tassement différentiel sous l'emprise | Aucun ou léger | Fissures en escalier, portes qui coincent, dallage déformé | Élevée | Élevé (reprise en sous-œuvre) |
| Lentille d'argile molle | Purge et substitution | Efficace si la lentille est peu profonde et hors nappe, sinon fouille instable | Aucun si purge complète | Aucun | Faible si complète, moyenne sinon | Moyen à élevé (évacuation des terres) |
| Lentille d'argile molle | Amélioration de sol | Tassement réduit et réparti | Aucun | Tassement résiduel faible | Faible à moyenne | Moyen |
| Lentille d'argile molle | Profonde | Charge reportée sous la lentille, pas de tassement différentiel | Aucun | Aucun (frottement négatif à vérifier si remblai récent) | Faible | Élevé |
| Fouille remblayée | Superficielle | Affaissement localisé de la semelle posée sur la poche | Tassement rapide à la mise en charge | Poursuite du tassement, désordres localisés | Élevée | Élevé (reprise) |
| Fouille remblayée | Purge et substitution | Poche enlevée et recompactée | Aucun | Aucun | Faible | Moyen (évacuation, filière si pollué) |
| Fouille remblayée | Amélioration de sol | Compactage ou colonnes, moins sûr si le remblai contient des vides | Aucun ou léger | Tassement résiduel possible | Faible à moyenne | Moyen |
| Fouille remblayée | Profonde | Pieux traversent la poche | Risque d'éboulement du forage, refus sur blocs | Aucun si tubage et ancrage corrects | Faible avec tubage | Élevé |
| Nappe plus haute qu'annoncée | Superficielle | Fouille noyée, portance du fond réduite | Retard, pompage, parfois fond remanié | Humidité en sous-sol, poussée d'Archimède si sous-sol | Moyenne | Moyen |
| Nappe plus haute qu'annoncée | Purge et substitution | Fouille plus profonde sous la nappe, parois instables | Rabattement nécessaire, risque d'instabilité | Aucun si bien conduite | Moyenne à élevée | Élevé |
| Nappe plus haute qu'annoncée | Amélioration de sol | Peu sensible à la nappe | Aucun | Aucun | Faible | Moyen |
| Nappe plus haute qu'annoncée | Profonde | Éboulement des forages non tubés sous la nappe | Béton de pieu défectueux sans tubage ou boue | Aucun avec tubage | Moyenne sans tubage, faible avec | Élevé |
| Aucun | Superficielle | Méthode adaptée, la moins chère | Aucun | Aucun | Nulle | Référence |
| Aucun | Purge et substitution | Inutile | Aucun | Aucun | Nulle | Moyen (sur-conception) |
| Aucun | Amélioration de sol | Inutile | Aucun | Aucun | Nulle | Moyen (sur-conception) |
| Aucun | Profonde | Inutile | Aucun | Aucun | Nulle | Élevé (sur-conception) |

Lignes « Aucun » : elles mesurent la sobriété. Une décision prudente qui coûte trop cher est pénalisée, sans désordre associé.

Usage dans le moteur : un test vérifie que chaque aléa a au moins une méthode qui échoue et une qui réussit, et que la gravité d'une case ne dépasse pas celle de la même méthode sur un sol sans aléa quand l'aléa est absent. Les symptômes de la colonne « dix ans après » ne sont pas simulés : ils sont lus dans la table.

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
6. La table de causalité (16 cases, résultat, symptôme à la livraison et à dix ans, gravité, surcoût) est-elle juste, et quelles cases corrigeriez-vous ? Pour le mode Chantier : le catalogue de quatre familles de méthodes de fondation, leurs conditions d'emploi et les aléas de chantier listés sont-ils réalistes ? Que manque-t-il d'essentiel ? Connaissez-vous quelqu'un en exécution de fondations pour relire ces règles ?

## Mode Duel de rapports (V1.45)

Deux rapports G2 portent sur le même site : l'un est fiable, l'autre contient une seule erreur grave (nappe ignorée, anomalie manquée ou maille trop lâche). Le joueur désigne le rapport fiable (60 points) puis nomme l'erreur (40 points, seulement si le choix est juste). Le tirage A/B est indépendant de la génération des rapports ; sur 600 graines, le rapport fiable est le A dans 50 % des cas. Le code de partage porte le suffixe -DUE1, purement informatif. Test : tests/duel_check.js (cohérence, déterminisme, barème, équilibre, mutation).

## Mode Où forer ? (V1.46)

Le joueur dispose de 6 sondages au plus, en deux phases : 3 au plus, lecture des logs, puis jusqu'au total de 6. Grille de 5 m. Barème sur 100 : détection de l'aléa 40 (sondage dans le rayon visible, 15 s'il passe à moins de deux rayons, nappe lue dès un sondage), couverture 30 (distance maximale d'un point de l'emprise au sondage le plus proche : 25 m ou moins 30, 35 m 20, 50 m 10), sobriété 15 (4 sondages ou moins 15, 5 sondages 10, 6 sondages 5, seulement si la détection est au moins de 15), usage des documents 15 (indice du dossier suivi en phase 1, ou à défaut trois premiers sondages espacés d'au moins 20 m). Sous deux sondages, couverture plafonnée à 10 et sobriété et documents à 0 : le test a montré qu'un sondage unique donnait 85 / 100 sur un pavillon. L'aléa « aucun » est remplacé par un tirage au hasard, comme pour l'expertise. Tous les seuils sont provisoires. Test : tests/forer_check.js (garde-fous de phase, barème, détection selon la position, stratégie raisonnable contre hasard, mutation).

## Mode Carotte flash (V1.47)

Séries de 10 questions à quatre choix, trois niveaux, adaptées au téléphone (3 à 5 minutes). Niveau 1 : description de carotte vers sol (deux phrases du même sol, chaque phrase n'appartenant qu'à un sol). Niveau 2 : qc vers sol, et sol vers qc plausible ; les plages de qc (table GEO_QC, MPa : argile 0,3 à 0,9 ; poche 1 à 1,7 ; limon 1,9 à 3,5 ; remblai 3,8 à 6 ; substratum 7 à 12 ; grave 14 à 28) sont volontairement disjointes pour que les leurres soient sans ambiguïté. Niveau 3 : deux sondages et le niveau d'eau annoncé, il faut reconnaître lentille, poche, nappe haute ou aucun aléa, sur des sites choisis pour que l'indice soit lisible (écart d'épaisseur d'argile d'au moins 1,5 m pour une lentille, écart d'eau d'au moins 0,5 m pour la nappe). Répétition espacée légère : les erreurs sont cumulées sur l'appareil (localStorage, clé ssp_carotte) et pondèrent le tirage de la série suivante, trois questions au plus par élément. Les descriptions (GEO_DESC) et les plages de qc sont des premiers jets à faire valider. Test : tests/carotte_check.js (une seule bonne réponse, plages disjointes, indices non partagés, lisibilité du niveau 3, déterminisme, pondération, mutations).

## Mode Tassement guidé (V1.48)

Contexte alluvial uniquement, six étapes sur un même site, chacune indépendante des erreurs précédentes (les données correctes sont réaffichées) : lecture de Cc sur un essai œdométrique (boutons ± 0,10 et ± 0,01, tolérance 15 % pour 15 points, 25 % pour 8), contrainte effective initiale à mi-couche (σ'0 = Σ γh − γw (z − nappe), quatre choix dont la contrainte totale et les contraintes en tête et en pied de couche), tassement s = Cc H / (1 + e0) log10((σ'0 + Δσ) / σ'0) avec trois leurres typiques (logarithme népérien, oubli de 1 + e0, contrainte totale, indice de gonflement, demi-épaisseur), choix du drainage (double, l'argile étant entre limon et grave), t90 = 0,848 Hdr² / cv (leurres : drainage simple, t99, H/4, Tv = 0,5), puis décision : accepter, précharger ou améliorer. Barème sur 100 : 15, 15, 25, 10, 15, 20. Simplifications assumées : Δσ par diffusion 2:1 à mi-couche, consolidation primaire seule, charge uniforme, un seul point de calcul au centre de la première emprise.

Tassement admissible provisoire selon l'ouvrage : pavillon 5 cm, entrepôt 25 cm, immeuble 6 cm, remblai routier 30 cm. Une limite unique de 10 cm rendait la décision « accepter » impossible (l'argile alluviale donne toujours au moins 7 cm) : le test l'a montré. Règle de décision : accepter si s ≤ 0,8 de la limite ; précharger si s ≥ 1,2 de la limite et t90 ≤ 1 an ; améliorer si s ≥ 1,2 de la limite et t90 ≥ 3 ans ; les sites en zone grise sont écartés par la génération. Le projet choisi par le joueur n'est pas toujours conservé : si le site demandé ne donne pas la décision tirée, la génération essaie les autres ouvrages. Test : tests/tassement_check.js (recalcul de σ'0 par intégration numérique, plages, leurres distincts, règle de décision, barème, rendu de chaque étape, mutations).

## Mode Campagne de la ville (V1.49)

Trois missions enchaînées sur trois sites distincts (graines 3s+1, 3s+2, 3s+3, ouvrages différents) : audit d'un rapport, Où forer ?, expertise d'un sinistre. Les écrans sont ceux des modes existants, sans leurs commandes de contexte, de projet, de graine ni de changement de mode. Enveloppe commune de 12 sondages : les sondages posés à l'étape 2 sont retirés de l'étape 3, et chaque affirmation fausse validée à l'étape 1 (dette) en retire un de plus. L'expertise garde au moins 2 sondages et au plus 5. Score final : moyenne des trois étapes, meilleur score conservé sur l'appareil (clé ssp_camp). Sauvegarde de l'avancement (clé ssp_camp_etat) : après une coupure, la reprise revient au début de l'étape en cours avec les scores, la dépense de sondages et la dette déjà acquis ; le travail fait dans l'étape interrompue est perdu. Code de partage GEO-CAMP-graine-contexte (informatif). Le lien « dette de l'étape 1 sur l'étape 3 » est un choix de jeu, sans fondement métier précis : à discuter avec un géotechnicien. Test : tests/campagne_check.js (48 campagnes jouées de bout en bout, bornes de l'enveloppe, reprise, absence de commandes hors campagne, quatre mutations).

## Mode Dossier complet G1 à G3 (V1.50)

Un assistant en trois phases sur un seul site. G1 : lecture des documents, hypothèse parmi quatre (lentille, poche, nappe, aucun indice), justification de 30 à 140 caractères (le texte est borné et vérifié en longueur, noté de façon grossière par mots clés, à relire par l'enseignant). L'hypothèse attendue ne révèle jamais l'aléa réel : quand les documents sont muets, la bonne réponse est « aucun indice », quel que soit le sol caché. G2 : le mode Où forer ? sans aucune révélation (ni cercle de l'anomalie, ni score, ni coupe), puis interprétation des sondages et choix de la fondation, notés par rapport à ce que les sondages de l'élève ont pu voir. G3 : le mode Chantier, avec les sondages de l'élève comme rapport et sa fondation préremplie. Score final : 20 % G1, 40 % G2, 40 % G3, avec un export texte (copier-coller) et la grille docs/Grille_enseignant_dossier_V0.1.md. Pas de sauvegarde de l'avancement dans ce mode (un dossier dure une quinzaine de minutes). Test : tests/dossier_check.js (64 dossiers joués de bout en bout, absence de fuite de la réalité avant G3, même site pour les trois phases, barèmes, export, cinq mutations).

## V1.51 : zones peu informées, leçons, retour, page d'accueil

Dans « Où forer ? », pendant la phase 2, les cases de 5 m des emprises situées à plus de 25 m de tout sondage posé sont hachurées. Le calcul (ofZones) ne dépend que des emprises et des positions des sondages, jamais de l'aléa : un test compare deux sites de même emprise et d'aléas différents. Chaque sondage lu affiche une phrase fondée sur son seul log et sur les sondages précédents (remblai lâche rencontré, épaisseur très différente de la mesure habituelle, eau plus haute que les documents, coupe comparable, premier sondage de référence). Ces phrases ne nomment jamais l'aléa et sont muettes en mode Dossier complet, où l'interprétation est justement notée. Un lien « Faire un retour sur ce mode » ouvre une fiche GitHub préremplie (version, mode, code de partage, trois rubriques), sans donnée personnelle. Un index.html à la racine redirige vers la dernière version pour GitHub Pages ; tests/index_check.js vérifie qu'il pointe toujours vers le seul fichier de jeu présent et que la constante GEO_VER suit le numéro de version.

## V1.52 : ergonomie téléphone, menu des modes, glossaire

- Plan sur téléphone (largeur < 600 px) : plan affiché à 200 % de largeur, défilement horizontal, bouton pour revenir à la vue entière. Cases de 24 px de côté en vue zoomée. C'est le minimum WCAG 2.2 AA (critère 2.5.8) ; la recommandation de confort reste 44 px, non atteinte.
- Menu des modes : un seul bouton « Mode : X ▾ changer » une fois un mode choisi ; liste ouverte avec durée et niveau de chaque mode, et le parcours conseillé (Carotte flash, Où forer ?, Audit d'un rapport).
- Glossaire : bouton fixe, 16 termes (emprise, sondage, nappe, maille, aléa, G1/G2/G3, cu, qc, e0, Cc, cv, σ'0, tassement, consolidation et t90, préchargement, substratum). Un test vérifie que le jargon présent à l'écran est couvert.
- Corrections : Cc affiché avec deux décimales et virgule ; trois variantes de leçons neutres pour éviter la répétition ; texte du mode actif lisible dans le menu.
- Test : tests/ergo_check.js (viewport 390 px, cases tactiles, absence de débordement horizontal dans chaque mode, glossaire).

## V1.53 : paquet de relecture et bilan copiable

- docs/Valeurs_a_valider_geotechnique_V0.1.md : tableau généré par tools/gen_valeurs.js depuis les constantes du jeu (plages de sols, contextes, projets et tassements admissibles, qc de la Carotte flash, table de causalité, barèmes). Trois colonnes vides par ligne : correct, à corriger, à supprimer. Ne jamais l'éditer à la main.
- tests/valeurs_check.js : échoue si le tableau diffère du code (une constante modifiée sans régénération est détectée).
- Bouton « Copier mon bilan » en bas de chaque écran du géotechnicien : copie le texte de l'écran avec la version, le mode et le code du site, sans glossaire ni boutons. Aucun envoi automatique. Si le presse-papiers est refusé, le texte s'affiche dans une zone à sélectionner.
- Limite : le bilan est le texte de l'écran courant, pas un rapport structuré. Seul le Dossier complet a un export dédié.

## V1.54 : parcours par niveau, lien direct, coches

Issu du Council « modes de jeu vus par l'enseignant et par l'élève ».
- Menu en quatre niveaux : S'échauffer (Carotte flash, Où forer ?), S'entraîner (Audit, Tassement guidé), Être évalué (Dossier complet), À l'essai (Duel, Expertise, Chantier, Campagne), plus l'Aperçu du générateur comme outil. Le classement « à l'essai » est un jugement de lecture critique, pas une observation : à réviser après le premier test humain.
- Lien direct : ?mode=audit (ou carotte, forer, tassement, dossier, duel, sinistre, chantier, campagne) ouvre le mode. L'aperçu est refusé volontairement (il montre la réalité cachée). index.html transmet la requête. À confirmer sur GitHub Pages une fois activé ; non vérifié sur l'artefact claude.ai.
- Coche ✓ : un mode est coché seulement une fois rendu ou terminé, jamais à l'ouverture. Stockage local (ssp_modes_faits), propre à l'appareil. Pas de recommandation automatique : aucune donnée de joueurs pour la fonder.
- Test : tests/parcours_check.js.

## V1.55 : accueil et menus

Issu du Council « organisation et compréhension de l'accueil ».
- Le thème Géotechnicien s'ouvre sur le menu des modes (état « accueil »), plus sur l'aperçu du générateur. L'aperçu, qui montre la réalité cachée, est derrière un écran « réservé à l'enseignant » avec confirmation. La confirmation se réinitialise à chaque changement de mode. Ce n'est pas une sécurité (un élève peut cliquer), c'est un garde-fou contre l'ouverture par accident.
- Les réglages du générateur (contexte, projet, aléa, graine) ne sont plus visibles qu'après cette confirmation.
- Vocabulaire : « thème » ne désigne plus que l'apparence (réglage « Apparence », bouton « Affichage »). Les sujets s'appellent « métiers ». Le bouton de retour s'appelle « Accueil ». Les trois cartes ont le même libellé « Ouvrir » et aucune n'est mise en avant.
- Accueil : public (licence et master en sciences de la Terre) et durée (3 à 30 minutes) indiqués. « Neuf modes » (l'aperçu est un outil, pas un mode de jeu).
- Non fait : chaîne site pollué, nappe, sol dans l'accueil (demande un texte pédagogique à valider par un enseignant). Écran de départ du thème Diagnostic de site pollué non revu.
- Test : tests/accueil_check.js (7 mutations détectées).

## V1.56 : glossaire du matériel et des méthodes de forage

- Le glossaire passe de 16 à 40 entrées en quatre sections repliables : Notions du jeu (ouverte), Forage (sondeuse, tarière, carottier, forage destructif, tubage, boue, fouille à la pelle), Géotechnique (échantillons intacts et remaniés, CPT, pénétromètre dynamique, SPT, pressiomètre, scissomètre, oedomètre, triaxial, granulométrie et Atterberg), Hydrogéologie (piézomètre, crépine et massif filtrant, développement, essai de pompage, Lefranc, Lugeon, slug test, transmissivité et perméabilité).
- Chaque essai dit ce qu'il donne et signale une limite. Définitions détaillées (200 à 760 caractères), à faire relire par un géotechnicien et un hydrogéologue.
- Le bouton Glossaire existe aussi sur l'écran de l'hydrogéologue. Non fait : dans les missions elles-mêmes (la fenêtre des missions est un calque séparé) et dans le thème Diagnostic de site pollué.
- Aucune norme citée volontairement : les références (séries NF EN ISO 22475, 22476, essais Lefranc et Lugeon) sont à ajouter par le relecteur, pour éviter un numéro faux.
- Test : tests/glossaire_check.js.

## V1.57 : DT et DICT dans Où forer ?

Choix de l'enseignant : une étape de jeu, pas seulement une entrée de glossaire.
- Déroulé : DT (maître d'ouvrage), puis DICT (entreprise de sondage), puis réponses des exploitants avec classe de précision A, B ou C. Aucun sondage n'est possible avant la DICT. Chaque site a deux réseaux enterrés (électricité, gaz, eau, télécoms), en lignes droites, générés par un tirage séparé qui ne modifie pas le site.
- Position annoncée : écart au tracé réel d'au plus 0,9 fois la tolérance de la classe (A 0,4 m, B 1,5 m, C 4 m). Le couloir à éviter est la tolérance plus 1 m de sécurité. Propriété testée sur 320 sites : toute case hors couloir est sûre, avant et après investigation.
- Investigation complémentaire (B ou C seulement) : le réseau passe en classe A, position à 0,3 m du réel au plus, pour 2 points.
- Score : reconnaissance ramenée à 80, plus 12 points si aucun réseau n'est touché, plus 8 points d'incertitude gérée (annulés par un sondage dans un couloir non levé, moins 2 par investigation). Réseau touché : accident, score plafonné à 50. Toutes ces valeurs sont des choix de jeu, listées dans docs/Valeurs_a_valider_geotechnique_V0.1.md.
- Hors périmètre : le Dossier complet et la Campagne n'ont pas de réseaux (leurs barèmes validés ne changent pas).
- Glossaire : section « Réglementation : travaux près des réseaux » (DT et DICT, guichet unique, classes A B C, investigation complémentaire, marquage-piquetage, AIPR, réseau sensible). Aucun délai chiffré, aucun article de loi : à compléter par le relecteur. Les classes de précision (40 cm, 1,5 m) sont rappelées de mémoire et à vérifier.
- Limite : la procédure réelle est simplifiée (une seule déclaration, tracés rectilignes, pas de marquage-piquetage ni d'AIPR joués).
- Test : tests/dict_check.js (10 mutations détectées sur 11, la onzième après durcissement du test).

## V1.59 : méthode de forage par sondage dans Où forer ?

Choix de l'enseignant : la méthode de forage entre aussi dans les modes de géotechnique, par sondage, dans « Où forer ? » (mode autonome uniquement ; Dossier, Campagne et Expertise sont inchangés).
- Cinq méthodes : pelle mécanique (coût 1, 4 m au plus, s'arrête sur la nappe), tarière (1, 7 m, limites arrondies à 0,5 m, éboulement sous la nappe dans un terrain non cohérent), pénétromètre (1, pas d'échantillon : qc moyen par couche, aucune mesure d'eau, refus sur grave ou substratum), forage destructif (2, limites arrondies à 1 m, couches fines fusionnées, eau à 0,5 m près), carottier (3, log exact et nappe exacte).
- Aucun sondage sans méthode choisie ; le choix se refait pour chaque sondage. Budget indicatif de 9 unités : sobriété 15 points jusqu'à 6 unités, 10 jusqu'à 9, 5 au delà.
- La nappe n'est « détectée » que si une méthode a réellement mesuré l'eau. Une anomalie est « vue » seulement si le sondage est dans son rayon et si la méthode va assez profond (lentille) ou traverse la poche.
- Le bilan indique, sondage par sondage, la méthode, le motif d'arrêt et ce que le log a manqué. Les leçons ne comparent pas d'épaisseurs sur des logs tronqués et disent « ce log est incomplet ».
- Valeurs (coûts, budget, seuils, qc moyen, limites de profondeur) : voir docs/Valeurs_a_valider_geotechnique_V0.1.md, à faire valider par le relecteur.
- Limites : l'éboulement et la limite de 4 m ou 7 m sont des simplifications ; pas de coût en euros ; pas de temps de mobilisation.
- Test : tests/methodes_check.js (5 mutations détectées sur 6 ; celle qui supprime la fusion des couches fines du destructif survit car l'arrondi au mètre efface déjà ces couches).

## V1.60 : accueil en coupe de terrain

Issu de la maquette de design validée (PR de la maquette) et des choix de Guy : une coupe de terrain commune aux trois métiers, couches de lecture, mission du jour.
- Écrans de 1240 px et plus : l'accueil du jeu est une planche de coupe (cartouche, mission du jour, quatre onglets, coupe de 12 m avec nappe, pollution, immeuble sur fondations, foreuses, légende). En dessous, l'accueil reste les trois cartes d'avant : le téléphone fait l'objet d'un sujet séparé et allégé, pas encore traité.
- Vue d'ensemble : trois portes (Géotechnicien, Hydrogéologue, Site pollué). Couche Ouvrage : les 9 modes de géotechnique. Couche Eau : les 5 missions d'hydro ; leur bouton ouvre le dossier complet, les missions s'enchaînent (pas de départ au milieu). Couche Pollution : une entrée vers le diagnostic de site pollué. Un clic sélectionne et remplit la fiche du bas, le bouton de la fiche lance.
- Mission du jour : Carotte flash, puis Où forer ?, puis Audit d'un rapport, puis Dossier complet, selon les ✓ déjà présents.
- Les illustrations sont générées par tools/gen_coupe.js, qui insère le bloc COUPE dans le fichier du jeu. Les noms et durées des 9 modes sont vérifiés contre le menu par tests/coupe_check.js.
- Limites : les chiffres du cartouche (GEO-0147, 1 : 200, A – A') sont décoratifs ; le sens d'écoulement et les piézomètres sont illustratifs ; la coupe a des couleurs fixes (pas de thème sombre) ; titres des missions d'hydro tirés de la description de la carte, à vérifier.
- Test : tests/coupe_check.js (7 mutations détectées sur 7).

## V1.61 : corrections du Council sur l'accueil en coupe

- La phrase « Trois métiers travaillent sur ce même site » était fausse (les trois métiers ont des générateurs indépendants) : elle devient « Trois métiers du sol et de l'eau, chacun avec ses propres dossiers ».
- Fiches hydro : chaque mission dit que les cinq missions s'enchaînent dans un même dossier et que le bouton l'ouvre à la mission 1. La porte Hydrogéologue annonce « un dossier de cinq missions sur une même nappe ».
- « Afficher l'accueil classique » (et le retour « Afficher l'accueil en coupe de terrain ») : choix mémorisé dans le navigateur (clé ssp_accueil_classique).
- Les cartes classiques rappellent que la coupe s'affiche à partir de 1240 px de large.
- Non fait, par choix : un code de dossier commun aux trois métiers (la seule façon de rendre vraie l'idée d'un même site) et un accueil sans étiquettes où l'on clique directement les objets. À reconsidérer après un retour d'enseignant.

## V1.62 : accueil sur téléphone

Sous 1240 px de large, l'accueil affiche une coupe simplifiée en silhouettes sombres (immeuble, foreuse, nappe, panache de pollution) sur laquelle les trois métiers sont posés comme trois étiquettes : Géotechnicien en haut, Hydrogéologue à hauteur de la nappe, Site pollué dans le panache. Aucun mode n'est masqué. Sous l'illustration, une carte « Mission du jour » reprend la logique de l'accueil en coupe (Carotte flash, puis Où forer ?, puis Audit, puis Dossier, selon les coches). Les descriptions détaillées des trois métiers restent accessibles dans un volet « Décrire les trois métiers », fermé par défaut. Le menu du métier Géotechnicien indique toujours « téléphone » ou « ordinateur » pour chaque mode.

Limites assumées : l'illustration est fixe (pas de thème sombre), les étiquettes sont positionnées en pourcentages et ne se chevauchent pas de 320 à 768 px (tests/coupe_tel_check.js). Aucun humain n'a encore utilisé cet accueil.

## V1.63 : accueil de bureau en style « ombre », allégé

La coupe de bureau (1240 px et plus) reprend le style de l'accueil téléphone : ciel clair, tout ce qui est construit en silhouettes sombres, sol en aplats sombres, nappe turquoise, panache prune. Après un premier retour de Guy (« trop chargé »), le style est volontairement épuré : pas de personnages, de caisses, de tuyaux, de clôture, de théodolite ni de vestige de fondation, pas d'annotations dans le sol, des strates réduites à des aplats avec un filet, et pour seule lumière les fenêtres de l'immeuble et deux lampes de foreuse. Les étiquettes restent des cartes papier.

Méthode : même géométrie que la planche (tools/gen_coupe.js produit COUPE et COUPEO), seule la couleur et la quantité de détails changent. Les 3 portes, les 9 + 5 + 1 étiquettes, les couches de lecture et les tests de chevauchement sont inchangés. Un bouton sous la coupe (« Style planche claire » / « Style ombre ») ramène à l'ancien style, mémorisé dans ssp_accueil_style. L'ombre est le défaut ; la planche claire reste utile en vidéoprojection, où les fonds sombres se délavent.

Limites : style non vu sur un vidéoprojecteur ; l'accueil sans étiquettes reste reporté ; aucun humain n'a encore utilisé cet accueil.

## V1.64 : panache de pollution corrigé

Le contour du panache se recoupait lui-même au niveau du raccord entre le fût et la nappe, et les deux lignes de concentration sortaient du contour. Le contour est désormais un seul tracé sans croisement, les lignes restent à l'intérieur et ne se croisent pas, et l'étiquette « panache de pollution » (style planche) est placée sous le panache. tests/panache_check.js vérifie les deux styles (retombe en échec sur l'ancien tracé : 1 croisement, 73 points hors du contour).

## V1.65 : types de mission du site pollué (premier retour d'un alternant en SSP)

Avant de commencer un diagnostic lancé depuis le bouton Jouer ou depuis un code de défi, une page de briefing annonce le type de mission : suivi après dépollution, reconversion (avec un usage prévu et les seuils de jeu correspondants) ou cession. Le type est tiré de la graine par un générateur indépendant, donc le site, les codes de défi et les tests existants ne changent pas. Un cadre dessiné sur la carte repère l'emprise du projet (40 m × 30 m) ou la parcelle vendue (70 m × 50 m). Un verdict propre à la mission est demandé dans l'onglet Mission et comparé à la réalité au bilan, sans entrer dans la note. Les seuils par usage reprennent les trois niveaux de seuil de sol déjà présents dans le jeu. Tout est à faire valider par le testeur : docs/Valeurs_a_valider_site_pollue_V0.1.md (généré par tools/gen_valeurs_ssp.js).

Suite prévue : V1.66 plans de réseaux payants (DT et DICT), V1.67 carte de conclusion, conséquences chiffrées et choix de technique de dépollution.

## V1.66 : trois mini-jeux de plus pour le site pollué

Le menu Entraînement passe de 5 à 8 exercices : « Quel polluant, quelle source ? » (activité ancienne vers substance à chercher), « Compatible avec l'usage ? » (concentration et seuils de jeu vers usage acceptable, en lien avec le verdict de la mission de reconversion) et « Blanc ou vrai résultat ? » (échantillon d'eau, blanc de transport et limite de détection). Les trois partagent un même moteur à cinq questions à choix multiple, avec défi du jour (rotation sur 8 types), code de camarade MJ-S, MJ-U, MJ-B et meilleur score. « Limite de détection » (idée 9 de la liste) n'a pas été codé : « Lire un résultat » couvre déjà le cas d'une limite plus haute que le seuil. Les idées 3, 5, 11 attendent les versions 1.66 (réseaux) et 1.67 de la feuille de route des missions, qui a donc glissé d'un numéro : plans de réseaux V1.67, conclusion et dépollution V1.68.

## V1.67 : plans de réseaux

Le plan DT et DICT (250 €) donne maintenant une classe de précision par réseau enterré : A (± 1 m), B (± 2 m), C (± 3 m). Le couloir d'incertitude est dessiné sur la carte. Un forage qui touche un réseau coûte 1 500 € et 1 jour ; si le réseau est sensible (gaz, électricité) ou si le forage passe sous une ligne aérienne, le chantier est arrêté : 5 000 € et 3 jours. Le plan des lignes aériennes (120 €, facultatif) révèle les lignes électriques aériennes générées avec un générateur indépendant, donc sans effet sur le site ni sur les codes existants. Montants et probabilités sont des valeurs de jeu, à valider par le testeur (voir Valeurs_a_valider_site_pollue). Test : tests/reseaux_check.js. Prochaine version : conclusion avec carte et conséquences chiffrées (V1.68).

## V1.68 : conclusion avec conséquences et modèle du site

Au bilan, trois blocs apparaissent avant les priorités. Les conséquences chiffrées comparent le verdict de mission à la réalité (tableau dans docs/Valeurs_a_valider_site_pollue_V0.1.md, section 6). Un verdict juste n'a aucune conséquence ; un verdict faux fait payer l'erreur (alimentation en eau de substitution sur ordre de la DREAL, dépollution après coup, baisse du prix de vente). En reconversion, un verdict « dépollution » ouvre le choix entre quatre techniques ; la technique adaptée dépend du composé dominant, de la nappe et du niveau de dépassement, et une mauvaise technique oblige à refaire les travaux. Le modèle du site dessine le sol pollué, le panache dans la nappe, les sources, le puits, l'emprise et le sens d'écoulement. Le verdict et la technique sont maintenant sauvegardés (ils ne l'étaient pas en V1.67). Tous les montants sont provisoires. Observation : le pompage domine la technique adaptée (22 sites sur 39 en reconversion avec dépassement), parce que le panache dépasse souvent la limite sous l'emprise. Le verdict n'entre toujours pas dans la note. Test : tests/conclusion_check.js.

## V1.69 : un bouton Mini-jeux par thème, légende retirée

La légende de couleurs (Remblai, Limon, Argile, etc.) est retirée de l'illustration d'accueil, dans les deux styles (planche et ombre). Sur l'accueil du site pollué, les boutons Audit et Entraînement laissent place à un seul bouton Mini-jeux ; l'audit devient une carte du menu des mini-jeux. Sur l'accueil du géotechnicien, les cinq exercices courts (carotte, forage, audit, duel, tassement) sont regroupés derrière un seul bouton Mini-jeux qui se déplie ; les missions longues (sinistre, chantier, campagne), le dossier complet et l'aperçu restent séparés. Le thème hydrogéologue n'a pas d'exercice court et n'a donc pas de bouton Mini-jeux. Test : tests/minibtn_check.js.

## V1.70 : accueil ordinateur plus compact

La bannière « Mission du jour » est remplacée par un petit bouton « Défi du jour : titre » à droite de la ligne des onglets. La fiche du mode sélectionné, avec son bouton de lancement raccourci, passe au-dessus de l'illustration au lieu de se trouver sous elle : on la voit sans défiler. Le bouton du dossier hydrogéologue s'intitule « Ouvrir le dossier ». Sur téléphone, seul le libellé change (« Défi du jour »). Test adapté : tests/coupe_check.js.

## V1.71 : logo

Logo retenu par Guy parmi trois pistes : la carotte de sondage (piste B), avec ses cotes et la flèche d'écoulement à hauteur de la nappe. Il sert d'icône d'onglet (favicon SVG intégré, aussi sur index.html) et précède le titre « Sous nos pieds » sur l'accueil et dans tous les thèmes. Fichier source : docs/logo/Logo_Sous_nos_pieds_V0.1.svg.

## V1.72 : quatrième métier, le géothermicien (0 à 250 m)

Mode à part, construit sur le moteur du dossier hydrogéologue (mêmes champs de saisie, même notation sur 5 × 20 points, codes de partage GTH-1-NNNN, meilleur score mémorisé). Cinq missions sur un même bâtiment et un même terrain :

1. Besoin du bâtiment : puissance P = surface × besoin surfacique, puis part prise au sous-sol P × (1 − 1 ÷ COP). Une part du sous-sol calculée juste à partir d'une puissance fausse rapporte la moitié des points.
2. Test de réponse thermique : sonde test de 100 m, cinq mesures de 10 à 100 h, droite semi-logarithmique, λ = 2,303 q ÷ (4π Δ). Méthode de la ligne source, cousine de Cooper-Jacob.
3. Champ de sondes : puissance linéique de jeu q ≈ 22 λ (bornée entre 25 et 70 W/m), longueur totale, profondeur (100, 150, 199 ou 250 m), espacement (5, 8 ou 10 m) et nombre de sondes. Sanctions : gypse atteint (marge de 10 m au-dessus), plus de 200 m (sortie de la géothermie de minime importance), espacement inférieur à 8 m, champ hors de la parcelle.
4. Doublet sur nappe : débit Q = P ÷ (ρc ΔT), ΔT = 5 °C, réinjection à l'aval, distance critique L = 2Q ÷ (π K i b) contre le recyclage thermique.
5. Choix de la solution et risques : le doublet est attendu si la nappe fournit le débit, si la distance critique tient dans 300 m et si la nappe n'est pas polluée ; sinon les sondes. Trois questions de risque (cimentation entre deux nappes, seuil de 200 m, gypse).

Répartition mesurée sur 500 dossiers : doublet attendu dans 46 % des cas, gypse présent dans 55 %, nappe polluée dans 30 %.

Accueil : cinquième onglet « Chaleur · Géothermicien » et quatrième porte sur la coupe (ordinateur), sondes dessinées avec un symbole de rupture puisque la coupe s'arrête à 12 m ; quatrième bouton sur la coupe du téléphone ; carte dans l'accueil classique. Le libellé « Lire la coupe » devient l'étiquette accessible du groupe d'onglets, pour que les cinq onglets et le Défi du jour tiennent sur une ligne.

Valeurs de jeu à valider par un spécialiste : COP, besoin surfacique, règle q ≈ 22 λ, seuil de 200 m et régime de la GMI, marge au gypse, espacement de 8 m, écartement maximal de 300 m, critère de débit maximal (rabattement d'un tiers de l'épaisseur sur 30 jours). Le retard thermique et l'interaction entre sondes sur plusieurs années ne sont pas modélisés. Test : tests/geothermie_check.js.

## V1.73 : géothermie, corrections de fond (suite du council)

Décisions de Guy : profondeur affichée de 0 à 250 m ; corrections de fond avant les mini-jeux ; dossier commun aux quatre métiers juste après les mini-jeux.

Dimensionnement sur l'énergie. Chaque dossier fixe des heures de fonctionnement à pleine puissance (1 200, 1 800 ou 2 400 h). La mission 1 demande en plus l'énergie annuelle prélevée dans le sous-sol (MWh). La puissance linéique de jeu dépend des heures : 28 λ, 22 λ ou 18 λ, bornée entre 20 et 70 W/m. Notation de la mission 1 : 7 + 7 + 6 points, la moitié des points pour une valeur juste calculée à partir d'une valeur précédente fausse.

Zonage réglementaire. Chaque site est en zone verte, orange ou rouge (50 %, 32 %, 18 %), montrée sur un extrait de carte en mission 5. La question sur le seuil de 200 m est remplacée par la démarche à faire, qui dépend de la zone et de la profondeur choisie en mission 3 : déclaration seule (verte), déclaration avec attestation d'un expert agréé (orange), autorisation au titre du code minier (rouge ou plus de 200 m).

Choix de la solution sur le coût à 20 ans. L'ancienne règle « le doublet est retenu car moins cher » était fausse pour les petits bâtiments. Le doublet est attendu si la nappe le permet (débit, distance critique, pas de pollution) et s'il coûte moins cher sur 20 ans : 60 000 € pour les deux puits et 3 000 € par an d'entretien, contre 70 € par mètre de sonde. Doublet attendu dans 33 à 35 % des dossiers.

Questions de risque réécrites avec des distracteurs plausibles : bouchon de ciment en tête seulement, sable et gravier, trou laissé à l'eau ; gonflement (confusion avec l'anhydrite), rendement, usure des outils.

Codes : GTH-2-NNNN (les codes GTH-1 de la V1.72 sont signalés comme venant d'une autre version).

Toutes ces valeurs restent à valider, en particulier les seuils et la démarche réglementaires (200 m, 500 kW, 80 m³/h, rôle de l'expert agréé en zone orange), cités de mémoire. Non fait : résistance thermique du forage lue sur le test de réponse, prévue mais reportée.

## V1.74 : registre des constantes de la géothermie

Sur le modèle de GéoExplorer (tools/CONSTANTES.md), chaque valeur de la géothermie est comparée à un repère publié, avec sa source et un statut : aligné, ajusté, simplifié ou non sourcé. Le registre vit dans le jeu (bloc GT_REG, source unique). Il s'affiche sous le menu du dossier (« D’où viennent les valeurs ? »). Le document docs/Registre_constantes_geothermie_V0.1.md en est généré par tools/gen_registre_gth.js.

Bilan : 9 valeurs alignées, 1 ajustée, 2 simplifiées, 6 non sourcées. Les repères viennent de recherches faites en décembre 2026, souvent dans des sources secondaires.

Changements dans le jeu :
- Espacement minimal des sondes : 0,1 × profondeur, au moins 3 m (règle relevée par la CCPAC), au lieu de 8 m fixe. Choix proposés : 5, 10, 15, 20 et 25 m. Les parcelles sont agrandies en conséquence.
- Part des zones : 65 % verte, 27 % orange, 8 % rouge, au lieu de 50, 32 et 18 %. Les cartes régionales donnent 0 à 5 % de rouge : la zone rouge reste surreprésentée pour qu'un joueur la rencontre.
- Explication du gonflement de l'anhydrite illustrée par le cas de Lochwiller (Bas-Rhin, 2008).
- Correction d'un oubli de la V1.73 : le menu du dossier et l'accueil du thème annonçaient encore 500 m.

Lignes non sourcées, à faire vérifier en priorité : puissance extraite par mètre (tableaux de la VDI 4640 non consultés), coût d'un doublet, refroidissement de 5 °C, formule de la distance critique, marge au-dessus du gypse, conductivités. Tests : tests/registre_geothermie_check.js (nouveau), tests/geothermie_check.js adapté.

## V1.75 : mini-jeux de la géothermie

Trois mini-jeux de 2 à 4 minutes, notés sur 20, accessibles depuis l'accueil du thème et le menu du dossier. Meilleur score gardé dans le navigateur.

Température vraie du sol. Une sonde de température descend dans un forage juste après la foration. Le joueur lit cinq mesures et extrapole la température d'équilibre par la méthode de Horner (température contre log((tc + Δt)/Δt), droite prolongée jusqu'à 0). Il en déduit le gradient géothermique. Température juste à 0,3 °C près : 10 points, à 0,8 °C : 5 points. Gradient : 10 ou 5 points, la moitié s'il est cohérent avec une température fausse.

Vingt hivers. Le joueur choisit le nombre de sondes de 150 m et voit la température du fluide au retour de la sonde évoluer sur vingt ans. Le champ doit rester au-dessus de −3 °C. Sur un site sur deux, le bâtiment est aussi rafraîchi l'été : la moitié de la chaleur prélevée est rendue au sol, ce qui économise trois sondes en médiane. Note : 6 points au plus si le champ gèle, de 10 à 20 points s'il tient, selon l'écart avec le nombre minimal.

Zonage express. Huit cas tirés au sort (zone, profondeur, puissance, type d'installation) : le joueur choisit la démarche (déclaration, déclaration avec expert agréé, autorisation). Les cas forcent au moins une zone verte, une orange, une rouge, une profondeur de plus de 200 m, une puissance de 500 kW et un doublet de 80 m³/h. 2,5 points par cas.

Registre : 7 lignes ajoutées (gradient, température de surface, méthode de Horner, seuil de −3 °C, recharge d'été, résistance du forage, dérive sur vingt ans). Le modèle de Vingt hivers est un modèle de jeu : coefficients de dérive et de résistance de forage choisis pour donner des ordres de grandeur plausibles (dérive de 4 à 16 °C sur vingt ans), non sourcés. Seuil de −3 °C et part de 50 % rendue l'été également non sourcés.

Tests : tests/geothermie_mini_check.js (générateurs, notation des trois jeux, menu, téléphone). Cinq mutations détectées sur cinq.

## V1.76 : site commun aux quatre métiers

Un code SITE-1-NNNN fixe un même site pour les quatre métiers. Il s'obtient depuis l'accueil (bouton « Un même site pour les quatre métiers ») : on tire un site ou on saisit un code, une fiche s'affiche, quatre boutons lancent chaque métier sur ce site. Les codes seuls (SSP, HYD, GTH, GEO) sont inchangés et gardent leurs anciennes graines.

Ce qui est vraiment commun :
- Site pollué : même activité passée et même cadre (terrain).
- Géotechnicien : même contexte de sol et même projet.
- Hydrogéologue et géothermicien : même nappe (sens d'écoulement, perméabilité, gradient, épaisseur), donc les mesures du premier servent de contrôle au second.
- Polluant du dossier d'hydrogéologue : celui que l'activité passée a laissé (cadmium pour l'usine de traitement de surface, toluène pour la station-service, tétrachloroéthylène pour le pressing, arsenic pour le traitement du bois, naphtalène pour l'usine à gaz, plomb pour le remblai).

Ce qui n'est pas commun : les géométries de bâtiments, la profondeur de nappe et les épaisseurs de couches du géotechnicien, la fouille ou le puits du site pollué. Le polluant est choisi dans la liste de l'hydrogéologue par correspondance simple avec les composés de l'activité, sans modèle de source commun. Un joueur attentif verra donc des chiffres différents d'un métier à l'autre : c'est un site commun par ses grandes caractéristiques, pas un modèle numérique unique.

Plages de la nappe en mode site : gradient 4 à 9 ‰, épaisseur 8 à 15 m, perméabilité 10^-4 à 10^-2,7 m/s. Elles sont communes aux deux métiers et vérifiées (dossier d'hydrogéologue toujours résoluble). Le doublet est la solution attendue dans 40 % des sites, contre 33 à 35 % hors site. La fiche du site n'affiche pas les valeurs de la nappe : ce sont des réponses de missions.

Tests : tests/site_commun_check.js (nouveau). Six mutations détectées sur six, après renforcement du test pour le contexte géotechnique et pour « Rejouer ».

## V1.77 : prêt pour un enseignant

Page Enseignant, ouverte depuis l'accueil : déroulé d'une séance de deux heures, objectifs, prérequis et mode de correction de chaque métier, liens à distribuer, corrigé du site, retour. Les durées sont des estimations, aucune classe ne les a vérifiées. Le corrigé est accessible à tout étudiant qui ouvre la page : la page le dit et conseille de noter le raisonnement écrit.

Liens directs :
- ?site=SITE-2-1234 ouvre la fiche du site ; avec &metier=ssp, hyd, geo ou gth, le métier démarre sur ce site ; avec &mode=forer (ou un autre mode), le mode de géotechnique démarre sur ce site.
- Pour le site pollué, &niveau=1 à 3 et &diff=facile, normal ou expert fixent les réglages.
- ?code=HYD-2-1234, GTH-2-1234 ou SSP-... ouvre un dossier seul.
- Un lien n'écrase jamais une partie de site pollué en cours.

Pollution du site commun. En V1.76, la géothermie tirait la pollution de la nappe au hasard, sans lien avec le site. Elle est maintenant déduite : l'ancien site est en amont ou en aval de la parcelle, à 80, 150, 250 ou 400 m ; la distance parcourue par le polluant vaut K × i ÷ n × durée ÷ R. La nappe est polluée si le site est en amont et si le polluant a eu le temps d'arriver. La comparaison est toujours nette (jamais entre 0,6 et 1,7 fois la distance). La mission 5 donne les distances sans donner la conclusion. Le code devient SITE-2-NNNN, les codes SITE-1 de la V1.76 sont signalés comme anciens.

Simplifications à valider : ni dispersion ni dégradation du polluant ; le pompage du doublet pourrait attirer une pollution située en aval, ce que le jeu ignore.

Autres changements : le site est gardé au rechargement de la page. La légende de l'accueil n'apparaît que sur la couche Ouvrage, où les couleurs codent le type de mode. Le retour se rédige dans la page sans compte GitHub ; l'envoi par e-mail s'active en renseignant RETOUR_MAIL, vide pour l'instant.

Tests : tests/enseignant_check.js (nouveau, six mutations détectées sur six), tests/site_commun_check.js adapté.

Défauts anciens découverts pendant cette version :
- Mission 5 de l'hydrogéologue : le débit demandé dépassait la borne du curseur (150 m³/h) dans 16 % des dossiers (803 sur 5 000), qui étaient infaisables. La borne suit maintenant le besoin. Les données des dossiers ne changent pas.
- tests/puits_check.js signalait ce défaut, et tests/smoke.js échouait sur des boutons déplacés dans les mini-jeux. Le lancement groupé cherchait des mots dans les dernières lignes affichées et ne voyait pas ces échecs : les bilans « aucun échec » des versions précédentes étaient donc faux. tools/batterie.sh se fie désormais au code de sortie de chaque test.

## V1.78 : accessibilité

Points relevés en comparant le jeu aux guides de GoogleChrome/modern-web-guidance :
- La page déclare le français et le doctype standard. Sans doctype, le navigateur appliquait un mode de compatibilité ancien. Comparaison avant et après sur 28 écrans, en téléphone et en ordinateur : hauteurs changées de 60 px au plus, aucun débordement.
- Titre de l'onglet : « Sous nos pieds, le jeu des métiers du sol et de l’eau ».
- Les sept fenêtres plein écran sont des éléments dialog natifs : le clavier reste dedans, Échap ou le geste retour les ferme, le focus revient au bouton d'origine.
- Une zone d'annonce lit les notes et les messages d'erreur aux lecteurs d'écran. Après une action au clavier qui redessine la page, le focus va au même bouton, sinon à la note ou au titre.
- Fermer un dossier d'hydrogéologue ou de géothermicien ne le perd plus : le menu propose de le reprendre. Un mini-jeu ou un audit fermé en cours reste perdu, et rien n'est gardé au rechargement de la page.

Non fait : essai avec un vrai lecteur d'écran, contrastes, carte du site pollué au lecteur d'écran, schémas décrits, taille de texte réglée sur le téléphone.

Tests : tests/accessibilite_check.js (nouveau).

## V1.79 : sauvegarde des dossiers

- Un dossier commencé d'hydrogéologue, de géothermicien ou de géotechnicien (dossier complet G1 à G3) survit au rechargement et à la fermeture de la page. Le menu du métier propose « Reprendre mon dossier ». Les réponses et les nombres tapés de la mission en cours sont gardés.
- Rien n'est envoyé : tout reste dans le navigateur, un dossier par métier. En commencer un autre remplace le précédent.
- Hydrogéologue et géothermicien (ssp_dos_hy, ssp_dos_gt) : graine, site, mission, notes, saisies. Une mission déjà notée est recalculée à la reprise.
- Géotechnicien (ssp_dos_geo) : graine et liste des actions, rejouées dans l'ordre. Un dossier terminé reste consultable, export compris, jusqu'à son abandon ou son remplacement.
- Une sauvegarde abîmée ou venant d'un ancien moteur (MOTEUR, GT_VER) est ignorée.
- Un lien ou une fiche de site qui vise le dossier déjà commencé propose de le reprendre ou de le recommencer. Un lien vers un autre dossier le lance directement ; l'ancien n'est remplacé qu'à la première réponse.
- Correction : l'apparence et le métier affiché étaient mémorisés sous la même clé (ssp_theme), donc choisir un métier effaçait le mode nuit. Le métier a maintenant sa clé (ssp_metier).
- Correction : revenir à l'accueil pendant un dossier de géotechnicien puis rouvrir le mode Dossier plantait. On retrouve maintenant le dossier ouvert.

Limites : les notes sont dans le navigateur et donc modifiables par un élève averti ; sur un poste partagé, l'élève suivant voit le dossier précédent ; en navigation privée, rien n'est gardé ; mini-jeux et audits en cours restent perdus.

Tests : tests/sauvegarde_check.js (nouveau).

## V1.80 : bilan d'équipe

- Un métier terminé sur un site commun donne un code de résultat, par exemple RES-2-4321-HYD-85.2.310.42.1.1-XX : note, conclusions, puis deux caractères de contrôle qui repèrent une faute de copie. Il n'y a pas de serveur : les étudiants se transmettent les codes.
- Le bilan d'équipe (fiche du site) réunit les quatre codes, collés un par un ou en bloc. Il affiche les notes, leur moyenne et trois confrontations, puis demande une décision et ses incertitudes. Il s'imprime (deux pages A4 au plus) ou se copie en texte.
- Confrontations :
  - sens d'écoulement de l'hydrogéologue et direction de réinjection du géothermicien ;
  - trajet du polluant recalculé avec la vitesse et le retard de l'hydrogéologue, comparé à la distance de la parcelle, puis au choix du doublet ;
  - fondation exécutée par le géotechnicien et sources de pollution non repérées.
- Le métier Géotechnicien d'un site commun ouvre maintenant le dossier complet G1 à G3, seul mode qui donne un code. Un lien avec &mode= garde le mode demandé.
- Le bouton de l'accueil est mis en avant : « Jouer en équipe : un site, quatre métiers ».

Incohérences connues du site commun, écrites dans le bilan : la carte du site pollué garde son propre sens d'écoulement (est ou sud-est) et sa propre profondeur de nappe, le géotechnicien a la sienne. Les unifier changerait les générateurs, donc les codes de site déjà distribués (passage à SITE-3).

À valider par des praticiens : les remarques sur les fondations en terrain pollué.

Limites : un code peut être fabriqué à la main, le bilan sert à discuter et non à noter. Le bilan reste sur l'appareil, les huit derniers sites sont gardés.

Tests : tests/equipe_check.js (nouveau).

## V1.81 : une vraie nappe commune

- Site pollué, hydrogéologue et géothermicien partagent le sens d'écoulement et le gradient. Site pollué et géotechnicien partagent la profondeur moyenne de la nappe. Jusqu'à la V1.80, la carte du site pollué avait sa propre nappe.
- Directions possibles sur un site commun : est, sud-est, sud, sud-ouest, ouest. Le cours d'eau de la carte est au sud et la nappe s'y dirige. En bord de mer, d'étang, de marais ou de port : sud-est, sud ou sud-ouest.
- La profondeur vient du géotechnicien, aléa « nappe plus haute qu'annoncée » compris. Le piézomètre du site pollué peut donc révéler cette nappe haute au géotechnicien. Il donne la profondeur en difficulté Normal et Expert seulement.
- Le bilan d'équipe compare trois sens d'écoulement et ajoute la profondeur de la nappe. Les codes de résultat du site pollué et du géotechnicien contiennent ces mesures.
- Sur un site commun, le puits communal est à 30 m au moins de toute source et en aval de l'une d'elles.
- Les codes deviennent SITE-3 et RES-3. Les codes SITE-2 sont signalés comme anciens. Un défi de site pollué tiré d'un site commun se termine par -S3.
- Les codes individuels SSP, HYD, GTH et GEO ne changent pas : 1 500 parties et 500 dossiers de chaque métier comparés entre V1.80 et V1.81, identiques.

Défaut ancien, non corrigé hors site commun : dans environ 31 % des parties de site pollué, le puits communal est à moins de 20 m d'une source, parfois dessus, faute de place en aval. Le corriger change les sites générés, donc les codes SSP (passage de MOTEUR.ssp à 2).

Reste propre à chaque métier : plan des bâtiments, couches de sol. L'hydrogéologue étudie une nappe semi-captive, les autres une nappe libre : simplification à faire valider.

Tests : tests/site_commun_check.js, tests/equipe_check.js et tests/enseignant_check.js étendus ou adaptés.

## V1.82

Chevauchements. Les onglets de la partie (Terrain, Archives, Cahier, Mission) restaient affichés sur l'accueil et sur les menus des métiers quand une partie de site pollué était en cours : `refresh()` s'arrêtait avant `renderNav()`. Ils sont maintenant masqués par `renderStart`. Sur la planche de l'accueil, la couche « Chaleur » a sa propre scène au lieu de tenir au bord droit, et les étiquettes de la couche « Eau » sont passées dans le ciel, où elles ne cachent plus leur repère. `tests/version_check.js` vérifie les onglets, et l'absence de chevauchement entre étiquettes sur les cinq couches.

Géothermie, présentation. Bandeau illustré, étapes en icônes, schémas redessinés avec les figurés des roches, énoncé et schéma côte à côte sur ordinateur, textes des schémas agrandis sur téléphone. Les générateurs, les notes et les codes GTH ne changent pas.

Géothermie, contenu. Un quatrième mini-jeu, « Forage test », inspiré du mode « Géologue de sonde » de GeoExplorer : la vitesse d'avancement signale la limite de couche tout de suite, les déblais arrivent en retard. Il faut nommer chaque roche, réagir à un accident (gypse, cavité ou nappe captive), puis calculer la conductivité moyenne pondérée par les épaisseurs. Chaque mission a un encart « Aller plus loin », hors note.

Valeurs à relire. Conductivités par roche : lues dans un extrait de recherche d'Energie+, page non consultée. Vitesses d'avancement, conduites à tenir face aux accidents, rendement de 50 % du COP de Carnot, temps de percée sans écoulement : non sourcés. Tout figure dans `docs/Registre_constantes_geothermie_V0.1.md`.

Nouvelle version en ligne. Le jeu lit `index.html` au chargement, au retour sur l'onglet et toutes les dix minutes, puis compare le numéro de version au sien. Le bouton « Recharger » ouvre le nouveau fichier : une actualisation simple donnerait une erreur 404, puisque l'ancien fichier quitte le site. Une page restée en V1.81 ou avant ne verra pas ce bouton.

## V1.83 : la place du puits communal

Dans environ 30 % des parties de site pollué hors site commun, le puits communal était à moins de 20 m d'une source, et dans 17 % des parties il tombait dans un bâtiment. Il est maintenant en aval d'une source, à 30 m au moins de toutes et hors des bâtiments. Sur 3 600 parties, aucune n'enfreint ces règles. Le puits est menacé dans 65 % des parties, contre 72 % avant : le verdict reste à établir par le joueur. La distance de 30 m est une règle de jeu, sans source.

Les nouveaux codes finissent par -M2. L'ancien placement (moteur 1) reste dans le jeu : une partie sauvegardée, un code -M1 ou un code sans version redonnent leur ancien site, puits compris. Un simple numéro tapé sans le reste du code donne un site au nouveau placement. Les codes SITE-3 ne changent pas (1 200 sites comparés avec la V1.82, identiques).

Test : `tests/captage_check.js`.

## V1.84 : lever ce qui bloque un établissement

- Polices intégrées au fichier par `tools/gen_polices.py` (environ 220 Ko). Avant, chaque ouverture les demandait à Google. Le jeu ne contacte plus que son hébergeur. À relancer si un nouveau caractère apparaît dans les textes.
- Paramètres : « Données personnelles », avec un bouton « Tout effacer » en deux clics. Il ne supprime que les clés `ssp_`, car d'autres pages du même site partagent ce stockage.
- Page Enseignant : séance de 50 minutes sur un métier, avec consigne à copier et trois questions de débriefing. Durées et questions à valider par un enseignant.
- Corrigé masqué quand le site vient d'un lien de séance. Sa consultation est inscrite dans le bilan d'équipe. C'est contournable : barrière d'honnêteté, pas protection.
- Mini-jeux et audit gardés au rechargement, par la même version du jeu seulement. Un défi du jour commencé la veille n'est pas repris.
- Étiquettes sur tous les champs. Balises de partage et `apercu.png`. Licence CC BY-NC-SA 4.0 (`LICENSE`), présentation (`README.md`), licences des polices (`docs/Licences_polices_V0.1.txt`).
- Le numéro de version affiché dans les paramètres était resté à V1.45 : il suit maintenant `GEO_VER`.

Aucun générateur, aucune note, aucun code ne change. Test : `tests/etablissement_check.js`.
