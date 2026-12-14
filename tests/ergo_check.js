// Ergonomie téléphone, menu des modes, hub et glossaire (écran de 390 px de large).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],txt=()=>document.body.innerText;
  // hub
  setTheme('hub');document.querySelectorAll('details.cpDet').forEach(d=>d.open=true);if(!/Pour débuter/.test(txt())||/Le reste est en conception/.test(txt()))pb.push('hub : parcours conseillé absent ou texte périmé');
  setTheme('geo');
  // menu des modes
  GEO_MENU=true;geoAct('mode:accueil');GEO_MENU=true;redessinerDepart();
  if(document.querySelectorAll('[data-geo^="mode:"]').length!==5)pb.push('menu replié : 5 modes attendus, un seul bouton Mini-jeux');
  geoAct('mj:0');
  const bm=[...document.querySelectorAll('[data-geo^="mode:"]')];
  if(bm.length!==10)pb.push('menu ouvert : '+bm.length+' modes au lieu de 10');
  if(bm.some(x=>!/min|outil/.test(x.innerText)))pb.push('un mode sans durée ni niveau');
  if(!/Pour débuter/.test(txt()))pb.push('menu : parcours conseillé absent');
  geoAct('mode:forer');
  if(document.querySelectorAll('[data-geo^="mode:"]').length!==0||document.querySelectorAll('[data-geo="menu:0"]').length!==1)pb.push('menu non replié après le choix d’un mode');
  geoAct('menu:0');if(document.querySelectorAll('[data-geo^="mode:"]').length!==10)pb.push('menu non rouvert');
  geoAct('mode:forer');geoAct('dt:0');geoAct('dt:0');geoAct('om:carot');
  // cases tactiles
  const larg=sel=>{const e=document.querySelector(sel);return e?e.getBoundingClientRect().width:0};
  if(!GEO_ZOOM)pb.push('zoom du plan inactif par défaut sur téléphone');
  const wf=larg('[data-geo^="os:"]');if(wf<24)pb.push('case de « Où forer ? » trop petite : '+wf.toFixed(1)+' px');
  geoAct('zm:0');const wr=larg('[data-geo^="os:"]');if(!(wr<wf*0.7))pb.push('le bouton de zoom n’a aucun effet');geoAct('zm:0');
  GEO.seed=4242;geoAct('mode:sinistre');const ws=larg('[data-geo^="xs:"]');if(ws<24)pb.push('case de l’expertise trop petite : '+ws.toFixed(1)+' px');
  // pas de débordement horizontal de la page
  const sw=()=>document.documentElement.scrollWidth;
  const textes={};
  const garde=(nom)=>{if(sw()>innerWidth+1)pb.push('débordement horizontal ('+sw()+' px) dans '+nom);textes[nom]=txt()};
  for(const m of ['audit','duel','sinistre','chantier','forer','carotte','tassement','apercu']){geoAct('mode:'+m);if(m==='apercu')geoAct('apok:0');garde(m)}
  geoAct('mode:forer');geoAct('dt:0');geoAct('dt:0');geoAct('om:carot');for(const c of ['3-3','10-3','18-10'])geoAct('os:'+c);geoAct('op:0');geoAct('os:20-5');garde('forer, phase 2');
  geoAct('mode:tassement');for(let i=0;i<5;i++){geoAct('tv:0');geoAct('to:0');geoAct('to:double');geoAct('tn:0')}garde('tassement, étapes');
  geoAct('mode:campagne');geoAct('cps:0');garde('campagne');geoAct('cpx:0');
  geoAct('mode:dossier');geoAct('dss:0');garde('dossier');geoAct('dsx:0');
  // Cc affiché avec deux décimales
  geoAct('mode:tassement');if(!/Cc = 0,10\b/.test(txt()))pb.push('format de Cc : '+(txt().match(/Cc = [\d,]+/)||[''])[0]);
  // glossaire
  const gb=document.querySelector('[data-geo="gl:0"]');if(!gb)pb.push('bouton glossaire absent');
  geoAct('gl:0');const g=document.getElementById('geoGlossaire');if(!g)pb.push('glossaire non ouvert');
  const gt=g?g.innerText:'';
  const termes=[[/emprise/i,/Emprise/],[/\bmaille\b/i,/Maille/],[/\bqc\b/,/qc/],[/\bCc\b/,/Cc/],[/\bcu\b/,/cu/],[/\be0\b/,/e0/],[/\bcv\b/,/cv/],[/σ'0/,/σ'0/],[/\bt90\b/,/t90/],[/\bG1\b/,/G1/],[/\bG2\b/,/G2/],[/\bG3\b/,/G3/],[/\blogs?\b/i,/log/],[/aléa/i,/Aléa/],[/\bnappe\b/i,/Nappe/],[/substratum/i,/Substratum/],[/précharg/i,/Préchargement/],[/tassement différentiel/i,/différentiel/],[/consolidation/i,/Consolidation/]];
  const tout=Object.values(textes).join('\n');
  let couverts=0;for(const [rv,rg] of termes){if(rv.test(tout)){couverts++;if(!rg.test(gt))pb.push('terme du jeu absent du glossaire : '+rv)}}
  if(couverts<12)pb.push('trop peu de termes détectés dans les écrans ('+couverts+') : le test ne contrôle plus rien');
  geoAct('gl:0');if(document.getElementById('geoGlossaire'))pb.push('glossaire non refermé');
  return {pb:[...new Set(pb)].slice(0,8),wf,ws,couverts}});
if(r.pb.length||errs.length){console.error('ÉCHEC',r.pb,errs);process.exit(1)}
console.log('OK : cases de '+r.wf.toFixed(0)+' px (forer) et '+r.ws.toFixed(0)+' px (expertise) sur téléphone ; '+r.couverts+' termes du jeu couverts par le glossaire ;',f);await b.close()})();
