// Génère docs/Valeurs_a_valider_site_pollue_V0.1.md depuis les constantes du jeu (types de mission, usages, seuils de jeu, règles de verdict).
// Usage : node tools/gen_valeurs_ssp.js [--check]   (--check : échoue si le document diffère du code)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const f=fs.readdirSync(root).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const OUT=path.join(root,'docs','Valeurs_a_valider_site_pollue_V0.1.md');
(async()=>{
 const b=await chromium.launch();const p=await b.newPage();await p.goto('file://'+path.join(root,f));
 const D=await p.evaluate(()=>({ver:GEO_VER,miss:MISSIONS,us:USAGES,comp:Object.fromEntries(Object.entries(COMPOSES).map(([k,c])=>[k,{nom:c.nom,court:c.court,S:c.seuils.S}])),
  z:{reconv:missionDe(1).id,},zones:{reconv:[40,30],cession:[70,50]},techs:TECHS,cq:CONSEQ,fr:FRAIS,res:{c1:1500,j1:1,c2:5000,j2:3}}));
 await b.close();
 const n=x=>String(x).replace('.',',');const col='| Correct | À corriger (valeur proposée) | À supprimer |';
 const L=['# Valeurs à valider : mode Diagnostic de site pollué','',
 'Document généré par tools/gen_valeurs_ssp.js à partir du code du jeu ('+D.ver+'). Ne pas le modifier à la main : toute correction passe par le code, puis le document est régénéré. Toutes les valeurs ci-dessous sont des valeurs de jeu, pas des références réglementaires.','',
 '## 1. Types de mission (tirés avec la graine)','','| Type | Contexte | Question posée au joueur | '+col.slice(2),'|---|---|---|---|---|---|'];
 for(const m of Object.values(D.miss))L.push(`| ${m.nom} | ${m.ctx} | ${m.q} | | | |`);
 L.push('','## 2. Usages de la reconversion et seuil de sol retenu','','Le seuil de jeu d\'un usage est l\'un des trois seuils de sol de chaque composé (bas, intermédiaire, haut). Unité : mg/kg.','',
 '| Usage | Sensibilité | Niveau de seuil | '+col.slice(2),'|---|---|---|---|---|---|');
 for(const u of Object.values(D.us))L.push(`| ${u.nom} | ${u.note} | ${['bas','intermédiaire','haut'][u.idx]} | | | |`);
 L.push('','## 3. Seuils de sol de jeu par composé (mg/kg)','','| Composé | Bas | Intermédiaire | Haut | '+col.slice(2),'|---|---|---|---|---|---|---|');
 for(const c of Object.values(D.comp))L.push(`| ${c.nom} (${c.court}) | ${n(c.S[0])} | ${n(c.S[1])} | ${n(c.S[2])} | | | |`);
 L.push('','## 4. Règles de verdict','',
 '| Règle | Valeur actuelle | '+col.slice(2),'|---|---|---|---|---|',
 '| Reconversion : compatible tel quel | concentration maximale sous l\'emprise inférieure ou égale au seuil de l\'usage | | | |',
 '| Reconversion : dépollution ciblée | dépassement jusqu\'à 10 fois le seuil de l\'usage | | | |',
 '| Reconversion : dépollution lourde, projet à revoir | dépassement de plus de 10 fois le seuil | | | |',
 '| Cession : pollution au-delà du seuil | un composé dépasse le seuil intermédiaire sous la parcelle vendue | | | |',
 '| Suivi : puits menacé | une concentration dans l\'eau au puits dépasse la limite de potabilité de jeu | | | |',
 '| Emprise du projet (reconversion) | '+D.zones.reconv.map(n).join(' m × ')+' m | | | |',
 '| Parcelle vendue (cession) | '+D.zones.cession.map(n).join(' m × ')+' m | | | |','',
 'Le verdict de mission n\'entre pas encore dans la note : il est comparé à la réalité au bilan.','',
 '## 5. Techniques de dépollution proposées (reconversion)','',
 'Règle de la technique adaptée, appliquée à l\'emprise : composé dominant volatil, alors venting ; sinon nappe au-dessus de la limite, alors pompage ; sinon dépassement de plus de 10 fois le seuil, alors confinement ; sinon excavation.','',
 '| Technique | Coût indicatif (€ par m²) | Quand elle convient | '+col.slice(2),'|---|---|---|---|---|---|');
 for(const t of Object.values(D.techs))L.push(`| ${t.nom} | ${n(t.eurM2)} | ${t.pq} | | | |`);
 L.push('','## 6. Conséquences d\'un verdict faux (montants de jeu provisoires)','',
 'Clé = verdict rendu, puis réalité. Les montants de cession sont une part du prix (valeur du terrain nu : '+n(D.cq.valeurTerrain.eurM2)+' € par m²) ou un coût par m² de parcelle.','',
 '| Mission | Rendu, réalité | Conséquence | Montant | '+col.slice(2),'|---|---|---|---|---|---|---|');
 for(const [m,tab] of Object.entries(D.cq)){if(m==='valeurTerrain')continue;for(const [k,ls] of Object.entries(tab))for(const d of ls)L.push(`| ${m} | ${k.replace('|',', ')} | ${d[1]} | ${d[2]==='prix'?n(d[0]*100)+' % du prix':d[2]==='m2'?n(d[0])+' € par m²':n(d[0])+' €'} | | | |`)}
 L.push('','## 7. Réseaux enterrés et aériens','','| Règle | Valeur actuelle | '+col.slice(2),'|---|---|---|---|---|',
 '| Plan DT et DICT | '+n(D.fr.dict)+' € | | | |','| Plan des lignes aériennes | '+n(D.fr.air)+' € | | | |',
 '| Classes de précision | A : ± 1 m, B : ± 2 m, C : ± 3 m | | | |',
 '| Réseau ordinaire endommagé | '+n(D.res.c1)+' € et '+n(D.res.j1)+' jour | | | |',
 '| Réseau sensible ou ligne aérienne touchés | '+n(D.res.c2)+' € et '+n(D.res.j2)+' jours, chantier arrêté | | | |','');
 const txt=L.join('\n');
 if(process.argv.includes('--check')){const cur=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8'):'';if(cur!==txt){console.log('ÉCHEC : '+path.basename(OUT)+' diffère du code, régénérer avec node tools/gen_valeurs_ssp.js');process.exit(1)}console.log('valeurs SSP à jour');return}
 fs.writeFileSync(OUT,txt);console.log('écrit '+path.basename(OUT)+' ('+L.length+' lignes)');
})();
