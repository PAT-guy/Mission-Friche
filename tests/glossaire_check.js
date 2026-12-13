// V1.56 : glossaire du matériel et des méthodes de forage (géotechnique et hydrogéologie).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const pb=await p.evaluate(()=>{const o=[];
 const S=GEO_GLOS_SECTIONS;
 if(S.length!==5)o.push('5 sections attendues, '+S.length);
 const tous=S.flatMap(s=>s[1]),noms=tous.map(t=>t[0]);
 if(new Set(noms).size!==noms.length)o.push('terme en double');
 // termes de forage indispensables
 const need={'Sondeuse':/sondeuse/i,'Tarière':/tarière/i,'Carottier':/carottier/i,'Forage destructif':/destructif/i,'Tubage':/tubage/i,'Boue':/boue/i,
  'CPT':/statique/i,'dynamique':/dynamique/i,'SPT':/SPT/,'pressiomètre':/pressiom/i,'scissomètre':/scissom/i,'oedomètre':/oedom/i,'triaxial':/triaxial/i,
  'piézomètre':/piézom/i,'crépine':/crépine/i,'développement':/développement/i,'pompage':/essai de pompage/i,'Lefranc':/lefranc/i,'Lugeon':/lugeon/i,'slug':/slug|choc hydraulique/i};
 for(const [k,r] of Object.entries(need))if(!noms.some(n=>r.test(n)))o.push('terme absent : '+k);
 // qualité des définitions
 const neufs=S[1][1].concat(S[2][1],S[3][1],S[4][1]);
 for(const [n,d] of S[4][1])if(/\b\d+\s*(jours|mois|ans)\b|article\s+[LR]\s*\d/i.test(d))o.push('délai ou article non vérifié dans : '+n);
 for(const [n,d] of neufs){if(!d||d.length<200)o.push('définition trop courte : '+n+' ('+(d||'').length+')');if(d.length>760)o.push('définition trop longue : '+n)}
 for(const [n,d] of tous){
  if(/—/.test(n+d))o.push('tiret cadratin : '+n);
  if(/en effet|il convient de|de plus|notamment|il est important/i.test(d))o.push('formule interdite : '+n);
  if(/subsurface/i.test(d))o.push('mot interdit : '+n)}
 for(const [n,d] of S[1][1].concat(S[2][1],S[3][1]))if(!/\./.test(d))o.push('pas de phrase : '+n);
 // chaque essai dit ce qu'il donne et une limite
 for(const [n,d] of S[2][1].concat(S[3][1]).filter(x=>!/Transmissivité|Échantillon|Développement|Piézomètre|Crépine|Granulo/.test(x[0])))if(!/(Il ne |Elle ne |ne donne|ne convient|ne dit|ne teste|ne remplace|ne représente|fauss|biais|dépend|incertain|prudence|refus|n’est pas|seul|limite)/i.test(d))o.push('aucune limite signalée : '+n);
 // affichage : géotechnique
 setTheme('geo');GEO_GLOS=true;redessinerDepart();
 const g=document.getElementById('geoGlossaire');if(!g)o.push('glossaire géotechnique non ouvert');
 else{const dt=[...g.querySelectorAll('details')];if(dt.length!==5)o.push('5 sections affichées attendues, '+dt.length);
  if(dt.filter(d=>d.open).length!==1)o.push('une seule section ouverte par défaut');
  const tc=g.textContent;for(const n of noms)if(!tc.includes(n))o.push('non affiché : '+n);
  if(!/à faire valider/.test(tc))o.push('mention « à faire valider » absente')}
 GEO_GLOS=false;
 // affichage : hydrogéologue
 setTheme('hyd');if(!document.querySelector('[data-geo="gl:0"]'))o.push('bouton glossaire absent chez l’hydrogéologue');
 geoAct('gl:0');const gh=document.getElementById('geoGlossaire');if(!gh||!/Lugeon/.test(gh.textContent))o.push('glossaire non ouvert chez l’hydrogéologue');
 geoAct('gl:0');if(document.getElementById('geoGlossaire'))o.push('glossaire non refermé chez l’hydrogéologue');
 return o});
 // clic réel chez l'hydrogéologue
 await p.evaluate(()=>setTheme('hyd'));await p.click('[data-geo="gl:0"]');const ouvert=await p.evaluate(()=>!!document.getElementById('geoGlossaire'));if(!ouvert)pb.push('clic réel : glossaire non ouvert (hydro)');
 const dw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(dw>1)pb.push('débordement horizontal du glossaire : '+dw+' px');
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC glossaire_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : glossaire de forage complet, géotechnique et hydrogéologie, sans formule interdite ; '+f)})();
