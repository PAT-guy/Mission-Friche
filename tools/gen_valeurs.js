// Génère docs/Valeurs_a_valider_geotechnique_V0.1.md depuis les constantes du jeu.
// Usage : node tools/gen_valeurs.js [--check]   (--check : échoue si le document diffère du code)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const f=fs.readdirSync(root).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const OUT=path.join(root,'docs','Valeurs_a_valider_geotechnique_V0.1.md');
async function genere(){
  const b=await chromium.launch();const p=await b.newPage();
  await p.goto('file://'+path.join(root,f));
  const D=await p.evaluate(()=>({ver:GEO_VER,sol:GEO_SOL,ctx:GEO_CTX,proj:GEO_PROJ,qc:GEO_QC,sadm:TS_SADM,tsp:TS_PTS,tgw:TS_GW,tv90:TS_TV90,caus:GEO_CAUS,maille:GEO_MAILLE,prof:GEO_PROF,dsp:DS_PTS,env:CP_ENV,expmax:EXP_MAX,ofmax:OF_MAX,ofp1:OF_P1,rem:EXP_REM,tol:OF_TOL,strike:OF_STRIKE,ictol:OF_IC_TOL,rp:OF_RES_PTS,meth:OF_METH,budget:OF_BUDGET}));
  await b.close();
  const r=a=>String(a[0]).replace('.',',')+' à '+String(a[1]).replace('.',',');
  const L=[];const col='| Correct | À corriger (valeur proposée) | À supprimer |';
  L.push('# Valeurs à valider : mode géotechnicien','');
  L.push('Document généré par tools/gen_valeurs.js à partir du code du jeu ('+D.ver+'). Ne pas le modifier à la main : toute correction passe par le code, puis le document est régénéré. Toutes les valeurs sont provisoires. Pour chaque ligne, cocher une des trois colonnes.','');
  L.push('## 1. Paramètres des sols (plages tirées au hasard, indépendamment les unes des autres)','');
  L.push('Unités : γ en kN/m³, φ\' en degrés, c\' et cu en kPa, Em et pl en MPa, cv en m²/an. Cc et e0 sans unité.','');
  L.push('| Sol | Paramètre | Plage | '+col.slice(2));L.push('|---|---|---|---|---|---|');
  const nom={g:'γ',phi:'φ\'',c:'c\'',cu:'cu',Cc:'Cc',e0:'e0',cv:'cv',Em:'Em',pl:'pl'};
  for(const [k,s] of Object.entries(D.sol))for(const [q,v] of Object.entries(s)){if(q==='nom')continue;L.push(`| ${s.nom} | ${nom[q]||q} | ${r(v)} | | | |`)}
  L.push('','Point à examiner avec le relecteur : Cc, e0, cv et γ de l\'argile sont tirés indépendamment, alors qu\'ils sont corrélés dans la réalité.','');
  L.push('## 2. Contextes de site','');
  L.push('| Contexte | Couche | Épaisseur (m) | '+col.slice(2));L.push('|---|---|---|---|---|---|');
  for(const [k,c] of Object.entries(D.ctx)){for(const [id,a,bb] of c.couches)L.push(`| ${c.nom} | ${D.sol[id].nom} | ${String(a).replace('.',',')} à ${String(bb).replace('.',',')} | | | |`);L.push(`| ${c.nom} | Niveau de la nappe | ${r(c.nappe)} m sous le terrain | | | |`);L.push(`| ${c.nom} | Substratum | ${c.subs} | | | |`)}
  L.push('','## 3. Projets (charge uniforme à la base des fondations) et tassement admissible','');
  L.push('| Projet | q (kPa) | Tassement admissible (cm) | '+col.slice(2));L.push('|---|---|---|---|---|---|');
  for(const [k,v] of Object.entries(D.proj))L.push(`| ${v.nom} | ${v.q} | ${String(D.sadm[k]*100).replace('.',',')} | | | |`);
  L.push('','Règle de décision du mode Tassement guidé : accepter si s ≤ 0,8 × admissible ; précharger si s ≥ 1,2 × admissible et t90 ≤ 1 an ; améliorer si s ≥ 1,2 × admissible et t90 ≥ 3 ans. Entre les deux, le jeu accepte les deux réponses voisines.','');
  L.push('## 4. Résistances de pointe qc du mode Carotte flash (MPa, plages disjointes par construction)','');
  L.push('| Sol | qc | '+col.slice(2));L.push('|---|---|---|---|---|');
  for(const [k,v] of Object.entries(D.qc))L.push(`| ${(D.sol[k]||{nom:k}).nom} | ${r(v)} | | | |`);
  L.push('','## 5. Table de causalité aléa, solution (notes g = gravité du risque, s = surcoût, de 0 à 3)','');
  L.push('| Aléa | Solution | Conséquence en livraison | Désordres à dix ans | Gravité | Surcoût | g | s | '+col.slice(2));L.push('|---|---|---|---|---|---|---|---|---|---|---|');
  for(const [al,t] of Object.entries(D.caus))for(const [so,v] of Object.entries(t))L.push(`| ${al} | ${so} | ${v.liv} | ${v.dix} | ${v.gl} | ${v.sl} | ${String(v.g).replace('.',',')} | ${String(v.s).replace('.',',')} | | | |`);
  L.push('','## 6. Barèmes et constantes de jeu','');
  L.push('| Élément | Valeur | '+col.slice(2));L.push('|---|---|---|---|---|');
  const B=[['Maille de reconnaissance (m)',D.maille],['Profondeur de reconnaissance (m)',D.prof],['Points du tassement : '+Object.keys(D.tsp).join(', '),Object.values(D.tsp).join(' / ')],['Poids volumique de l\'eau γw (kN/m³) pris dans σ\'0',D.tgw],['Facteur de temps Tv pour 90 % de consolidation',D.tv90],['Dossier complet : pondération G1 / G2 / G3',[D.dsp.g1,D.dsp.g2,D.dsp.g3].map(x=>x*100+' %').join(' / ')],['Campagne : sondages au total pour trois projets',D.env],['Où forer : sondages au plus',D.ofmax+' dont '+D.ofp1+' en première phase'],['Expertise : sondages au plus',D.expmax],['Où forer ? réseaux : incertitude de position classe A / B / C (m)',[D.tol.A,D.tol.B,D.tol.C].join(' / ').replace(/\./g,',')],['Où forer ? réseaux : rayon de sécurité autour du tracé réel (m)',String(D.strike).replace('.',',')],['Où forer ? réseaux : incertitude après investigation complémentaire (m)',String(D.ictol).replace('.',',')],['Où forer ? réseaux : reconnaissance ramenée à',Math.round(D.rp.rec*100)+' points sur 100 (facteur '+String(D.rp.rec).replace('.',',')+')'],['Où forer ? réseaux : aucun réseau touché',D.rp.sans+' points'],['Où forer ? réseaux : incertitude gérée',D.rp.incert+' points, moins '+D.rp.ic+' par investigation complémentaire'],['Où forer ? réseaux : plafond du score en cas de réseau touché',D.rp.plafond],['Où forer ? méthodes : coût (pelle / tarière / pénétromètre / destructif / carottier)',Object.values(D.meth).map(m=>m.cout).join(' / ')],['Où forer ? méthodes : budget indicatif (unités)',D.budget],['Où forer ? méthodes : sobriété 15 points jusqu’à 6 unités, 10 jusqu’au budget, 5 au delà','6 / '+D.budget]];
  for(const [a,v] of B)L.push(`| ${a} | ${v} | | | |`);
  L.push('','Notes : les prix et barèmes des modes hydrogéologue et sols pollués font l\'objet de documents séparés.','');
  return L.join('\n');
}
module.exports={genere,OUT};
if(require.main===module)(async()=>{const t=await genere();if(process.argv.includes('--check')){const cur=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8'):'';if(cur!==t){console.log('ÉCART : le document diffère du code. Lancer node tools/gen_valeurs.js');process.exit(1)}console.log('OK : document identique au code');return}fs.writeFileSync(OUT,t);console.log('écrit',OUT,t.split('\n').length,'lignes')})();
