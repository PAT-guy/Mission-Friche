// Le tableau des valeurs à valider doit refléter exactement les constantes du jeu, et le bouton « Copier mon bilan » doit fonctionner sans fuite.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const {genere,OUT}=require('../tools/gen_valeurs.js');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const pb=[];
 const t=await genere();const cur=fs.readFileSync(OUT,'utf8');
 if(t!==cur)pb.push('docs/Valeurs_a_valider_geotechnique_V0.1.md diffère du code : régénérer avec node tools/gen_valeurs.js');
 // chaque constante numérique citée dans le code doit figurer dans le document
 const b=await chromium.launch();const ctx=await b.newContext({permissions:['clipboard-read','clipboard-write']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',f));
 const miss=await p.evaluate((doc)=>{const m=[],v=x=>String(x).replace('.',',');
  for(const [k,s] of Object.entries(GEO_SOL))for(const [q,r] of Object.entries(s)){if(q==='nom')continue;if(!doc.includes(`| ${s.nom} | `)||!doc.includes(`${v(r[0])} à ${v(r[1])} |`))m.push('sol '+k+' '+q)}
  for(const [k,s] of Object.entries(TS_SADM))if(!doc.includes(`| ${GEO_PROJ[k].nom} | ${GEO_PROJ[k].q} | ${v(s*100)} |`))m.push('projet '+k);
  for(const [k,r] of Object.entries(GEO_QC))if(!doc.includes(`| ${(GEO_SOL[k]||{nom:k}).nom} | ${v(r[0])} à ${v(r[1])} |`))m.push('qc '+k);
  for(const [a,t] of Object.entries(GEO_CAUS))for(const [s,x] of Object.entries(t))if(!doc.includes(`| ${a} | ${s} | ${x.liv} | ${x.dix} | ${x.gl} | ${x.sl} | ${v(x.g)} | ${v(x.s)} |`))m.push('caus '+a+s);
  return m},cur);
 if(miss.length)pb.push('valeurs absentes du document : '+miss.slice(0,5).join(', '));
 // bouton bilan
 const r=await p.evaluate(async()=>{const o=[];setTheme('geo');
  for(const m of ['carotte','forer','audit','tassement','dossier','campagne']){geoAct('mode:'+m);
   if(!document.querySelector('[data-geo="bil:0"]'))o.push(m+' : bouton absent');
   const tx=geoBilanTexte();
   if(!tx.startsWith('Sous nos pieds '+GEO_VER+' | mode : '+m))o.push(m+' : en-tête du bilan incorrect');
   if(tx.length<80)o.push(m+' : bilan vide');
   if(/Glossaire|Définitions simplifiées/.test(tx))o.push(m+' : glossaire dans le bilan');
   if(/Copier mon bilan/.test(tx))o.push(m+' : boutons dans le bilan')}
  GEO_GLOS=true;redessinerDepart();if(/Définitions simplifiées/.test(geoBilanTexte()))o.push('glossaire ouvert recopié dans le bilan');GEO_GLOS=false;
  // pas de fuite en dossier
  GEO={seed:7,ctx:'alluv',proj:'pavillon',alea:'lentille'};geoAct('mode:dossier');const tx=geoBilanTexte();if(/lentille|Lentille d’argile molle/i.test(tx.split('Hypothèse')[0]||''))o.push('dossier : fuite possible de l’aléa');
  return o});
 pb.push(...r);
 // clic réel : copie ou repli
 await p.evaluate(()=>{setTheme('geo');geoAct('mode:carotte')});
 await p.click('[data-geo="bil:0"]');await p.waitForTimeout(300);
 const lab=await p.evaluate(()=>document.querySelector('[data-geo="bil:0"]').textContent);
 if(!/Bilan copié|Copie impossible/.test(lab))pb.push('pas de retour visuel après clic : '+lab);
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC valeurs_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : tableau identique au code ('+cur.split('\n').length+' lignes), bilan copiable dans 6 modes ; '+f)})();
