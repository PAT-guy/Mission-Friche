# Mode Hydrogéologue de « Sous nos pieds » : hypothèses et limites (V0.1)

Document à faire relire par un hydrogéologue. Il décrit ce que le code de la V1.34 calcule réellement, les chiffres viennent d'un tirage de 50 000 dossiers (graines 1 à 50 000) avec la fonction `hyGen` du fichier `SSP_Diagnostic_V1.34.html`.

## Ce qui est calculé

| Mission | Méthode | Formule dans le code |
|---|---|---|
| 1. Sens d'écoulement | Plan de la nappe par trois piézomètres | h = h0 − i·(x·sin β + y·cos β), bruit de 8 mm |
| 2. Essai de pompage | Cooper-Jacob, droite semi-logarithmique | T = 0,183·Q/Δs ; S = 2,25·T·t0/r² |
| 3. Vitesse et transfert | Darcy, porosité cinématique, retard | v = K·i ; va = v/n ; R = 1 + ρb·Kd/n ; t = D·R/va |
| 4. Périmètre de protection | Méthode volumétrique | r50 = √(Q·50 j / (π·b·n)) |
| 5. Puits | Rabattement de Cooper-Jacob à 30 jours | s = Q/(4πT)·ln(2,25·T·t/(rw²·S)), limite s ≤ b/3 |

Plages tirées au hasard : K de 10⁻⁴ à 5·10⁻⁴ m/s, gradient 3 à 9 ‰, épaisseur 10 à 22 m, porosité 0,18 à 0,30, S de 5·10⁻⁴ à 3·10⁻³.

## Limites vérifiées par calcul

**1. Le périmètre ignore le gradient régional, et ce n'est pas négligeable.** Dans la mission 4, la source est « dedans » ou « dehors » selon sa distance seule à r50, sans direction. Or le déplacement advectif en 50 jours vaut en médiane 34 % de r50 (10e centile 15 %, 90e centile 75 %), et dépasse 25 % de r50 dans 68 % des dossiers. Une source en amont, un peu au-delà de r50, est en réalité dans la zone d'appel des 50 jours. Le jeu la déclare dehors. C'est l'écart le plus important que j'ai trouvé, et il touche la note de la mission 4 (10 points sur 20 pour le rayon, 5 pour le dedans/dehors).

**2. Le temps de transfert est déterminé par le choix du polluant, pas par la géométrie.** Le toluène et le tétrachloroéthylène (Kd 0,15 et 0,4 L/kg) donnent toujours moins de 20 ans, le plomb (Kd 200) donne presque toujours plus de 200 ans, et seul le cadmium (Kd 4) produit des cas intermédiaires. Répartition sur 50 000 dossiers : 68 % sous 20 ans, 9 % entre 20 et 200 ans, 23 % au-delà de 200 ans. Le cas intermédiaire, le plus instructif pour décider d'une gestion, est donc rare.

**3. Les valeurs de Kd sont indicatives.** Toluène 0,15 et tétrachloroéthylène 0,4 correspondent à une fraction de carbone organique d'environ 0,1 %. Cadmium 4 et plomb 200 dépendent fortement du pH et de la nature du sol, la littérature donne des plages de plusieurs ordres de grandeur. Elles sont données à l'élève, pas mesurées.

**4. La masse volumique sèche est fixée à 1,8 kg/L.** Avec la porosité tirée, ρb = 2,65·(1 − n) vaut 5 % à 19 % de plus (médiane 12 %). R est donc sous-estimé d'autant pour les polluants retardés. C'est du second ordre devant l'incertitude sur Kd.

**5. Cooper-Jacob est appliqué hors de sa zone de validité aux temps courts.** Le paramètre u = r²S/(4Tt) dépasse 0,01 à t = 100 min dans 46 % des dossiers, et 0,05 dans 1 %. Les mesures sont générées avec la solution de Theis exacte, puis lues sur la droite de Cooper-Jacob entre 100 et 1000 min. Conséquence mesurée : T lu sur la droite diffère du T vrai de 0,9 % en médiane, 2,6 % au 90e centile, et S de 5 % en médiane, 13 % au 90e centile. Le biais est faible, il est noté ici pour transparence.

**6. Nappe supposée captive.** Le texte du jeu dit « semi-captive » mais la drainance est négligée, et pour une nappe libre le rabattement devrait être corrigé. La limite b/3 est une règle de prudence, pas une norme.

## Ce que ce document ne couvre pas

Les prix de laboratoire, du piézomètre, du prélèvement d'air et d'eau de rivière sont fictifs. La dilution dans la rivière est fixée à 0,2 et n'est pas notée. La coupe géologique avec aquitard est illustrative et ne modifie pas la physique.

## Questions à poser au relecteur

1. Le périmètre doit-il être corrigé avec un gradient régional (zone d'appel en écoulement uniforme), ou suffit-il de l'annoncer à l'élève ?
2. Quels Kd retiendriez-vous pour un usage pédagogique, et faut-il des polluants intermédiaires (arsenic, zinc, naphtalène) pour peupler la plage de 20 à 200 ans ?
3. Faut-il lever la mention « semi-captive » ou ajouter une correction de nappe libre ?
