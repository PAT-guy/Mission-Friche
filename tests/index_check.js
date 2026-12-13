// La page d'accueil du dépôt (GitHub Pages) doit pointer vers la dernière version du jeu.
const fs=require('fs'),path=require('path');
const racine=path.join(__dirname,'..');
const vers=fs.readdirSync(racine).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]});
const derniere=vers[vers.length-1],pb=[];
if(vers.length!==1)pb.push('un seul fichier de jeu attendu à la racine : '+vers.join(', '));
const idx=fs.readFileSync(path.join(racine,'index.html'),'utf8');
const cibles=[...idx.matchAll(/(?:url=|href=")(SSP_Diagnostic_V\d+\.\d+\.html)/g)].map(m=>m[1]);
if(!cibles.length)pb.push('aucune cible dans index.html');
for(const c of cibles){if(c!==derniere)pb.push('index.html pointe vers '+c+' au lieu de '+derniere);if(!fs.existsSync(path.join(racine,c)))pb.push('cible absente : '+c)}
const jeu=fs.readFileSync(path.join(racine,derniere),'utf8'),v=derniere.match(/V\d+\.\d+/)[0];
if(!jeu.includes("const GEO_VER='"+v+"'"))pb.push('GEO_VER ne correspond pas à '+v);
if(!/<title>/.test(idx)||!/http-equiv="refresh"/.test(idx))pb.push('index.html sans titre ou sans redirection');
if(pb.length){console.error('ÉCHEC',pb);process.exit(1)}
console.log('OK : index.html pointe vers',derniere,'; version interne',v);
