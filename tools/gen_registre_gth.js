// Génère docs/Registre_constantes_geothermie_V0.1.md à partir du bloc GT_REG du jeu (source unique).
// Usage : node tools/gen_registre_gth.js [--check]  (--check : échoue si le document n'est pas à jour)
const fs=require('fs'),path=require('path');
const dir=path.join(__dirname,'..');
const f=fs.readdirSync(dir).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const h=fs.readFileSync(path.join(dir,f),'utf8');
const m=/\/\*GTREG-DEBUT[\s\S]*?\*\/([\s\S]*?)\/\*GTREG-FIN\*\//.exec(h);if(!m)throw new Error('bloc GTREG introuvable dans '+f);
const GT_REG=new Function(m[1]+';return GT_REG')();
const cell=s=>String(s).replace(/\|/g,'\\|');
const n=k=>GT_REG.filter(r=>r.st===k).length;
let md=`# Registre des constantes de la géothermie (V0.1)

Document généré par \`tools/gen_registre_gth.js\` à partir du bloc \`GT_REG\` de ${f} : ne pas le modifier à la main.

Chaque ligne compare une valeur du jeu à un repère publié. Les repères viennent de recherches faites en décembre 2026, souvent dans des sources secondaires (rapports régionaux, sites commerciaux) : un spécialiste doit les relire. Statuts : **aligné** (valeur du jeu dans la fourchette publiée), **ajusté** (modifiée pour s'aligner), **simplifié** (écart assumé et dit), **non sourcé** (aucun repère trouvé).

Bilan : ${n('aligné')} alignées, ${n('ajusté')} ajustées, ${n('simplifié')} simplifiées, ${n('non sourcé')} non sourcées.

| Constante | Valeur du jeu | Repère | Statut | Sources | Remarque |
|---|---|---|---|---|---|
`;
for(const r of GT_REG)md+=`| ${cell(r.nom)} | ${cell(r.jeu)} | ${cell(r.rep)} | ${r.st} | ${r.src.map(([t,u])=>`[${cell(t)}](${u})`).join(' ; ')||'aucune'} | ${cell(r.note||'')} |\n`;
md+=`\nLe même registre s'affiche dans le jeu, sous le menu du dossier de géothermie (« D’où viennent les valeurs ? »). Le test tests/registre_geothermie_check.js vérifie que les valeurs du jeu restent dans les fourchettes des lignes alignées ou ajustées.\n`;
const out=path.join(dir,'docs','Registre_constantes_geothermie_V0.1.md');
if(process.argv.includes('--check')){const cur=fs.existsSync(out)?fs.readFileSync(out,'utf8'):'';if(cur!==md){console.log('ÉCHEC : registre de la géothermie à régénérer (node tools/gen_registre_gth.js)');process.exit(1)}console.log('registre à jour');}
else{fs.writeFileSync(out,md);console.log('écrit : '+path.relative(dir,out)+' ('+GT_REG.length+' lignes)')}
