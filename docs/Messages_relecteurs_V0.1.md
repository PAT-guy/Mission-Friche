# Messages à envoyer aux relecteurs (V0.1)

Deux messages distincts : un hydrogéologue, un géotechnicien. Remplacer les crochets. Le jeu n'est pas présenté comme validé, et la demande tient en quelques réponses courtes.

---

## Message 1 : hydrogéologue

**Objet : Relecture de 3 hypothèses d'un jeu pédagogique sur les eaux souterraines (20 minutes)**

Bonjour [Nom],

Je développe « Sous nos pieds », un jeu pédagogique de diagnostic de site pollué pour des étudiants de niveau licence et master. Il contient un mode où l'élève joue l'hydrogéologue d'un syndicat d'eau (sens d'écoulement, essai de pompage, temps de transfert d'un polluant, périmètre de protection, dimensionnement d'un puits).

Je n'ai pas de validation scientifique et je ne veux pas diffuser d'erreur. Un document de deux pages décrit les formules, les plages de paramètres et les limites que j'ai chiffrées : https://github.com/PAT-guy/Mission-Friche/blob/main/docs/Simplifications_mode_hydro_V0.2.md

Trois questions précises, une réponse courte suffit :

1. Pour le périmètre de protection, la limite amont obtenue en additionnant la vitesse radiale du pompage et la vitesse naturelle, le long de l'axe source-captage, est-elle admissible pour un usage pédagogique ? Faut-il tracer la zone d'appel complète ? La règle approchée donnée aux élèves (x50 ≈ r50 + ½·va·50 j) est-elle acceptable ?
2. Quels coefficients de distribution Kd retiendriez-vous pour un usage pédagogique (toluène, tétrachloroéthylène, naphtalène, arsenic, cadmium, zinc, plomb) ?
3. Faut-il retirer la mention « nappe semi-captive » ou ajouter une correction de nappe libre ?

Je peux aussi vous envoyer le jeu pour que vous le jouiez dix minutes, sans obligation. Merci d'avance, même une réponse partielle m'aide beaucoup.

[Votre nom]

---

## Message 2 : géotechnicien

**Objet : Relecture de la conception d'un jeu pédagogique de reconnaissance géotechnique (9 questions)**

Bonjour [Nom],

Je développe « Sous nos pieds », un jeu pédagogique de diagnostic de site pollué pour des étudiants de niveau licence et master. J'envisage d'y ajouter un mode géotechnique : un projet sur plan, un sol caché, un budget, et l'élève choisit ses sondages et ses essais avant de choisir la fondation. Rien n'est encore codé. Je ne veux pas coder avant d'avoir votre avis, car je ne maîtrise pas ce domaine.

Le document de conception tient en quelques pages : https://github.com/PAT-guy/Mission-Friche/blob/claude/conception-geotechnique/docs/Conception_mode_geotechnique_V0.4.md

Neuf questions, une réponse par point (oui, non, ou à corriger) me suffit :

1. Les corrélations entre mesure d'essai et paramètre de calcul (résistance de pointe, module pressiométrique vers cohésion, angle de frottement, module) : lesquelles sont défendables en pédagogie, avec quelle plage de validité ?
2. Quel jeu de facteurs de portance retenir, et un coefficient de sécurité global de 3 est-il acceptable s'il est annoncé comme différent de l'Eurocode 7 et de la norme NF P94-261 ?
3. Les plages de paramètres des couches (remblai, limon, argile molle, alluvions) sont-elles réalistes ?
4. Les missions G1 et G2 et les essais sont-ils correctement décrits ?
5. Quel aléa rend le premier dossier le plus instructif : lentille molle, remblai hétérogène, cavité, nappe plus haute qu'annoncée ?
6. Une bande de confiance par krigeage de la profondeur d'une limite de couche est-elle un bon modèle de l'incertitude de reconnaissance, ou donne-t-elle une fausse précision ?
7. La notation (aléa trouvé avant le dimensionnement, couverture des emprises, choix de fondation, calculs, sobriété) reflète-t-elle ce qu'on attend d'un jeune ingénieur ?
8. Le document contient une table de causalité de 16 cases (quatre aléas contre quatre familles de méthodes de fondation, avec le symptôme à la livraison et dix ans après, la gravité et le surcoût). Pouvez-vous la corriger case par case ? C'est la réponse qui m'aiderait le plus.
9. J'envisage aussi un mode Chantier (choix et pose de la fondation, avec les surprises du sol réel). Les quatre familles de méthodes, leurs conditions d'emploi et les aléas de chantier décrits dans le document sont-ils réalistes, et auriez-vous un contact en exécution de fondations pour relire ces règles ?

Je ne vous demande ni de relire le code ni de tester le jeu. Merci d'avance, même une réponse partielle m'aide beaucoup.

[Votre nom]
