// V1.54 : menu regroupé par niveau, lien ?mode=, coches des modes terminés, redirection d'index qui garde la requête.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const pb=[];
 const idx=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
 if(!/location\.replace\('SSP_Diagnostic_V\d+\.\d+\.html'\+location\.search/.test(idx))pb.push('index.html ne transmet pas la requête ?mode=');
 const b=await chromium.launch();const url='file://'+path.resolve(__dirname,'..',f);
 const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 // liens ?mode=
 let cx=await b.newContext({viewport:{width:390,height:844}}),pl=await cx.newPage();pl.on('pageerror',e=>errs.push(e.message));
 for(const [q,att] of [['audit','audit'],['tassement','tassement'],['dossier','dossier'],['carotte','carotte'],['apercu',null],['nimporte',null],['',null]]){
  await cx.close();cx=await b.newContext({viewport:{width:390,height:844}});pl=await cx.newPage();await pl.goto(url+(q!==''?'?mode='+q:''));await pl.waitForTimeout(150);
  const m=await pl.evaluate(()=>({th:THEME,mode:GEOMODE,start:startOn}));
  if(att){if(m.th!=='geo'||m.mode!==att)pb.push('?mode='+q+' n’ouvre pas '+att+' : '+JSON.stringify(m))}
  else if(m.th==='geo'&&(q==='apercu'||q==='nimporte'))pb.push('?mode=apercu ne doit pas être accepté (outil de travail)');
  }
 // menu regroupé
 await p.goto(url);
 const r=await p.evaluate(()=>{const o=[];setTheme('geo');GEO_MENU=true;redessinerDepart();
  const ids=GEO_MINI.concat(GEO_GROUPES.flatMap(g=>g[1]));
  if(ids.length!==GEO_MODES.length||new Set(ids).size!==ids.length||GEO_MODES.some(m=>!ids.includes(m[0])))o.push('groupes : un mode manque ou est en double');
  const cq=()=>{GEO_MJ=true;redessinerDepart();return [...document.querySelectorAll('[data-geo^="mode:"]')].map(x=>x.innerText).join('\n')};const t=document.body.innerText,pos=['Mini-jeux','Missions longues','Être évalué'].map(x=>t.indexOf(x));
  if(pos.some(x=>x<0)||pos.some((x,i)=>i&&x<pos[i-1]))o.push('groupes absents ou dans le désordre');
  const ess=GEO_GROUPES.find(g=>g[0]==='Missions longues')[1].sort().join();if(ess!=='campagne,chantier,sinistre')o.push('modes à l’essai : '+ess);
  if(/✓/.test(cq()))o.push('coche présente avant toute partie');
  // terminer l'audit pour de bon
  localStorage.removeItem(GEO_FAITS_KEY);
  geoAct('mode:audit');ADT.claims.forEach((c,i)=>ADT.rep[i]='ok');
  GEO_MENU=true;redessinerDepart();if(/✓ Audit/.test(cq()))o.push('coche avant la fin de l’audit');
  GEO_MENU=false;geoAct('auok');GEO_MENU=true;redessinerDepart();
  const t2=cq();if(!/✓ Audit d’un rapport/.test(t2))o.push('pas de coche après l’audit rendu');
  if((t2.match(/✓/g)||[]).length!==1)o.push('une seule coche attendue, '+(t2.match(/✓/g)||[]).length);
  // un mode seulement ouvert n'est pas coché
  geoAct('mode:forer');GEO_MENU=true;redessinerDepart();if(/✓ Où forer/.test(cq()))o.push('Où forer coché sans être terminé');
  return o});
 pb.push(...r);
 // persistance
 await p.reload();const c=await p.evaluate(()=>JSON.stringify(geoFaits()));if(c!=='["audit"]')pb.push('persistance : '+c);
 // stockage corrompu
 await p.evaluate(()=>localStorage.setItem(GEO_FAITS_KEY,'{pas du json'));const c2=await p.evaluate(()=>{try{return JSON.stringify(geoFaits())}catch(e){return 'EXC'}});if(c2!=='[]')pb.push('stockage corrompu mal géré : '+c2);
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC parcours_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : menu en 4 niveaux, ?mode= (4 modes valides, apercu et inconnu refusés), coche seulement après rendu, persistance ; '+f)})();
