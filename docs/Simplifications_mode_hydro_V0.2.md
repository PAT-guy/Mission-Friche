# Mode Hydrogéologue de « Sous nos pieds » : hypothèses et limites (V0.2)

Document à faire relire par un hydrogéologue. Il décrit ce que le code de la V1.34 calcule réellement, les chiffres viennent d'un tirage de 50 000 dossiers (graines 1 à 50 000) avec la fonction `hyGen`. Version décrite : V1.35 (la V0.1 de ce document décrivait la V1.34).

## Ce qui est calculé

| Mission | Méthode | Formule dans le code |
|---|---|---|
| 1. Sens d'écoulement | Plan de la nappe par trois piézomètres | h = h0 − i·(x·sin β + y·cos β), bruit de 8 mm |
| 2. Essai de pompage | Cooper-Jacob, droite semi-logarithmique | T = 0,183·Q/Δs ; S = 2,25·T·t0/r² |
| 3. Vitesse et transfert | Darcy, porosité cinématique, retard | v = K·i ; va = v/n ; R = 1 + ρb·Kd/n ; t = D·R/va |
| 4. Périmètre de protection | Rayon volumétrique, puis limite amont avec écoulement naturel | r50 = √(Q·50 j / (π·b·n)) ; limite amont x50 : t(x) = [x − (a/va)·ln(1 + va·x/a)] / va = 50 j, avec a = Q/(2π·b·n) |
| 5. Puits | Rabattement de Cooper-Jacob à 30 jours | s = Q/(4πT)·ln(2,25·T·t/(rw²·S)), limite s ≤ b/3 |

Plages tirées au hasard : K de 10⁻⁴ à 5·10⁻⁴ m/s, gradient 3 à 9 ‰, épaisseur 10 à 22 m, porosité 0,18 à 0,30, S de 5·10⁻⁴ à 3·10⁻³.

## Limites vérifiées par calcul

**1. Le périmètre est corrigé le long de l'axe amont-aval seulement (V1.35).** En V1.34, la source était « dedans » ou « dehors » selon sa distance au seul rayon volumétrique. Or le déplacement advectif en 50 jours valait en médiane 34 % de r50 (10e centile 15 %, 90e centile 75 %), plus de 25 % de r50 dans 68 % des dossiers. La V1.35 calcule la limite amont exacte en régime permanent (vitesse radiale a/x plus vitesse naturelle va, intégrée par dichotomie), qui retombe sur r50 quand va tend vers 0. Le verdict change pour 8,2 % des dossiers. Restent non traités : la largeur latérale et la limite aval de la zone d'appel, le caractère transitoire, la dispersion. L'élève dispose d'une règle approchée (x50 ≈ r50 + ½·va·50 j, comprise entre 1,03 et 1,13 fois la limite exacte du 10e au 90e centile) que je n'ai pas dérivée d'un résultat publié.

**2. Le temps de transfert est déterminé par le choix du polluant, pas par la géométrie.** Le toluène et le tétrachloroéthylène (Kd 0,15 et 0,4 L/kg) donnent toujours moins de 20 ans, le plomb (Kd 200) donne presque toujours plus de 200 ans, et seul le cadmium (Kd 4) produit des cas intermédiaires. Répartition sur 50 000 dossiers : 68 % sous 20 ans, 9 % entre 20 et 200 ans, 23 % au-delà de 200 ans. Le cas intermédiaire, le plus instructif pour décider d'une gestion, est donc rare.

**3. Les valeurs de Kd sont indicatives.** Toluène 0,15 et tétrachloroéthylène 0,4 correspondent à une fraction de carbone organique d'environ 0,1 %. Cadmium 4 et plomb 200 dépendent fortement du pH et de la nature du sol, la littérature donne des plages de plusieurs ordres de grandeur. Elles sont données à l'élève, pas mesurées.

**4. La masse volumique sèche est fixée à 1,8 kg/L.** Avec la porosité tirée, ρb = 2,65·(1 − n) vaut 5 % à 19 % de plus (médiane 12 %). R est donc sous-estimé d'autant pour les polluants retardés. C'est du second ordre devant l'incertitude sur Kd.

**5. Cooper-Jacob est appliqué hors de sa zone de validité aux temps courts.** Le paramètre u = r²S/(4Tt) dépasse 0,01 à t = 100 min dans 46 % des dossiers, et 0,05 dans 1 %. Les mesures sont générées avec la solution de Theis exacte, puis lues sur la droite de Cooper-Jacob entre 100 et 1000 min. Conséquence mesurée : T lu sur la droite diffère du T vrai de 0,9 % en médiane, 2,6 % au 90e centile, et S de 5 % en médiane, 13 % au 90e centile. Le biais est faible, il est noté ici pour transparence.

**6. Nappe supposée captive.** Le texte du jeu dit « semi-captive » mais la drainance est négligée, et pour une nappe libre le rabattement devrait être corrigé. La limite b/3 est une règle de prudence, pas une norme.

## Ce que ce document ne couvre pas

Les prix de laboratoire, du piézomètre, du prélèvement d'air et d'eau de rivière sont fictifs. La dilution dans la rivière est fixée à 0,2 et n'est pas notée. La coupe géologique avec aquitard est illustrative et ne modifie pas la physique.

## Questions à poser au relecteur

1. La limite amont par intégration de la vitesse radiale et de la vitesse naturelle est-elle admissible pour un usage pédagogique, et faut-il tracer la zone d'appel complète (solution en écoulement uniforme) ? La règle approchée donnée aux élèves est-elle acceptable ?
2. Quels Kd retiendriez-vous pour un usage pédagogique, et faut-il des polluants intermédiaires (arsenic, zinc, naphtalène) pour peupler la plage de 20 à 200 ans ?
3. Faut-il lever la mention « semi-captive » ou ajouter une correction de nappe libre ?

## V1.58 : méthode de forage et équipement du puits (mission 5)

- La mission 5 (dimensionner un puits) vaut toujours 20 points : dimensionnement ramené à 14 (même calcul qu'avant, multiplié par 0,7 et arrondi), plus 6 points pour trois questions de méthode de forage et d'équipement (2 points chacune) : méthode qui tient les parois dans des alluvions meubles sous la nappe, position de la crépine, développement avant l'essai de pompage.
- Les options sont mélangées selon la graine du dossier (même ordre pour un même code), une seule bonne réponse par question, chaque mauvaise réponse a une explication.
- Limite assumée : les bonnes réponses sont des principes généraux (tubage ou boue dans les alluvions, crépine face à l'aquifère, développement). Elles ne couvrent pas les cas particuliers (tarière creuse peu profonde, forage à l'air en roche) : à faire relire par un hydrogéologue.
- Correction d'une incohérence : la coupe du puits dessinait l'aquitard sous l'aquifère, alors que l'énoncé de la mission 1 parle d'une nappe semi-captive « recouverte par un aquitard ». La coupe montre maintenant l'aquitard limoneux au toit et le substratum au fond. Le calcul ne change pas.
- Les anciens scores de la mission 5 ne sont pas comparables à ceux de la V1.58 (barème modifié).
- Test : tests/puits_check.js (8 mutations détectées).
- Non fait : la méthode de forage dans les modes géotechniques (choix par sondage dans Où forer ?, ou mode dédié) reste à décider.
