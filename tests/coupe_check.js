// V1.60 : accueil en coupe de terrain (bureau, à partir de 1240 px) ; en dessous, les trois cartes.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const url='file://'+path.resolve(__dirname,'..',f);
(async()=>{const b=await chromium.launch();const pb=[];const errs=[];
 const neuf=async(w,h,init)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.evaluate(()=>localStorage.clear());if(init)await p.evaluate(init);await p.reload();await p.waitForTimeout(250);return p};
 let p=await neuf(1340,900);
 // 1. données cohérentes avec le jeu
 const d=await p.evaluate(()=>{const o=[];const ids=GEO_MODES.map(m=>m[0]);
  const ouv=COUPE.pins.filter(x=>x.layer==='ouvrage');
  for(const x of ouv){const m=GEO_MODES.find(q=>q[0]===x.id);if(!m)o.push('étiquette sans mode : '+x.id);else{if(m[1]!==x.nom)o.push('nom différent du menu : '+x.id+' '+x.nom+' / '+m[1]);if(m[2]!==x.d)o.push('durée différente du menu : '+x.id)}}
  for(const m of ids)if(m!=='apercu'&&!ouv.some(x=>x.id===m))o.push('mode absent de la coupe : '+m);
  if(ouv.some(x=>x.id==='apercu'))o.push('l’aperçu du générateur ne doit pas être sur la coupe');
  if(COUPE.pins.filter(x=>x.layer==='eau').length!==5)o.push('5 missions d’hydro attendues');
  if(COUPE.pins.filter(x=>x.layer==='pollution').length!==1)o.push('1 entrée pollution attendue');
  if(COUPE.pins.filter(x=>x.layer==='chaleur').length!==5)o.push('5 entrées géothermie attendues');
  for(const k of ['carotte','forer','audit','dossier'])if(!COUPE.obj[k])o.push('objet absent : '+k);
  for(const x of COUPE.pins){if(!document.getElementById('ic-'+x.id)&&!COUPE.sym.includes('id="ic-'+x.id+'"'))o.push('icône absente : '+x.id)}
  for(const x of COUPE.doors)if(!COUPE.sym.includes('id="ic-'+x.icon+'"'))o.push('icône de porte absente : '+x.id);
  if(/—/.test(JSON.stringify(COUPE)))o.push('tiret cadratin dans la coupe');
  const idsSvg=(COUPE.defs.match(/id="([^"]+)"/g)||[]).map(s=>s.slice(4,-1));
  for(const i of idsSvg){if(!i.startsWith('cp'))o.push('id SVG non préfixé : '+i)}
  return o});
 pb.push(...d);
 // 2. vue d'ensemble : quatre portes (V1.72 : Géothermicien), aucune étiquette de mode
 const nb=async s=>p.locator(s).count();
 if(!(await p.locator('.cpScene').isVisible()))pb.push('coupe invisible à 1340 px');
 if((await nb('.cpDoor'))!==4)pb.push('4 portes attendues en vue d’ensemble : '+await nb('.cpDoor'));
 if((await nb('.cpPin'))!==0)pb.push('étiquettes visibles en vue d’ensemble');
 if(await p.locator('.cpOff').first().isVisible())pb.push('cartes classiques visibles en même temps que la coupe');
 if((await nb('.cpTab'))!==5)pb.push('5 onglets attendus');
 if(!/Défi du jour/i.test(await p.locator('.cpJour').innerText())||!/Carotte flash/.test(await p.locator('.cpJour').innerText()))pb.push('mission du jour absente ou différente de Carotte flash');
 if(!/COMMENCE ICI/.test(await p.locator('.cpDoor').first().innerText()))pb.push('« Commence ici » absent de la porte Géotechnicien');
 // 3. couches
 const att={ouvrage:9,eau:5,pollution:1,chaleur:5};
 for(const l of Object.keys(att)){
  await p.click('[data-cp="layer:'+l+'"]');await p.waitForTimeout(80);
  const n=await nb('.cpPin');if(n!==att[l])pb.push('couche '+l+' : '+n+' étiquettes au lieu de '+att[l]);
  if((await nb('.cpDoor'))!==0)pb.push('portes encore visibles dans la couche '+l);
  const r=await p.evaluate(()=>{const s=document.querySelector('.cpScene').getBoundingClientRect(),bx=[...document.querySelectorAll('.cpPin')].map(e=>e.getBoundingClientRect()),o=[];
   bx.forEach((a,i)=>{if(a.left<s.left||a.right>s.right||a.top<s.top||a.bottom>s.bottom)o.push('étiquette hors de la scène');if(a.height<44)o.push('étiquette trop basse : '+Math.round(a.height)+' px');bx.forEach((c,j)=>{if(j>i&&a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)o.push('étiquettes qui se chevauchent '+i+' '+j)})});
   return o});
  pb.push(...r.map(x=>l+' : '+x));
  const sel=await p.locator('.cpPin[aria-pressed="true"]').count();if(sel!==1)pb.push('couche '+l+' : '+sel+' étiquette(s) sélectionnée(s)');
 }
 // 4. sélection : fiche, focus conservé
 await p.click('[data-cp="layer:ouvrage"]');await p.click('[data-cp="sel:tassement"]');await p.waitForTimeout(80);
 let fi=await p.locator('.cpFiche').innerText();if(!/Tassement guidé/.test(fi)||!/calcul/.test(fi))pb.push('fiche non mise à jour après sélection');
 const foc=await p.evaluate(()=>document.activeElement&&document.activeElement.dataset.cp);if(foc!=='sel:tassement')pb.push('focus perdu après sélection : '+foc);
 // 5. lancement
 await p.click('.cpFiche button');await p.waitForTimeout(150);
 let st=await p.evaluate(()=>[THEME,GEOMODE,startOn]);
 if(st[0]!=='geo'||st[1]!=='tassement')pb.push('Commencer ne lance pas le mode choisi : '+st);
 await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(100);
 await p.click('[data-cp="layer:eau"]');await p.click('[data-cp="sel:h3"]');
 if(!/Ouvrir le dossier/.test(await p.locator('.cpFiche button').innerText()))pb.push('libellé du bouton hydro');
 await p.click('.cpFiche button');await p.waitForTimeout(150);
 st=await p.evaluate(()=>[THEME,!$('hyd').hidden]);if(st[0]!=='hyd'||!st[1])pb.push('le dossier d’hydro ne s’ouvre pas : '+st);
 await p.evaluate(()=>{hyClose&&hyClose();setTheme('hub')});await p.waitForTimeout(100);
 await p.click('[data-cp="layer:pollution"]');await p.click('.cpFiche button');await p.waitForTimeout(150);
 st=await p.evaluate(()=>THEME);if(st!=='ssp')pb.push('le diagnostic de site pollué ne se lance pas : '+st);
 // 5b. honnêteté du texte : pas de site partagé promis, fiche hydro claire
 await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(100);
 {const t=await p.locator('.cpW').innerText();if(/ce même site|même site/i.test(t))pb.push('le texte de la coupe promet un site partagé entre les métiers');
  if(!/chacun avec ses propres dossiers/.test(t))pb.push('phrase de présentation absente');}
 await p.click('[data-cp="layer:eau"]');
 for(const h of ['h1','h2','h3','h4','h5']){await p.click('[data-cp="sel:'+h+'"]');
  const t=await p.locator('.cpFiche').innerText();if(!/s’enchaînent dans un même dossier/.test(t)||!/mission 1/.test(t))pb.push('la fiche hydro '+h+' ne dit pas que les missions s’enchaînent');}
 // 5c. accueil classique : bascule mémorisée
 await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(100);
 await p.click('[data-cp="classique:1"]');await p.waitForTimeout(100);
 if(await p.locator('.cpScene').isVisible())pb.push('la coupe reste visible après « accueil classique »');
 if(!(await p.locator('[data-theme="geo"]').first().isVisible()))pb.push('cartes absentes en accueil classique');
 if(!(await p.locator('[data-cp="classique:0"]').isVisible()))pb.push('bouton de retour à la coupe absent');
 await p.reload();await p.waitForTimeout(250);
 if(await p.locator('.cpScene').isVisible())pb.push('le choix classique n’est pas mémorisé');
 await p.click('[data-cp="classique:0"]');await p.waitForTimeout(100);
 if(!(await p.locator('.cpScene').isVisible()))pb.push('retour à la coupe impossible');
 // 6. mission du jour avance avec les ✓
 await p.close();
 p=await neuf(1340,900,()=>localStorage.setItem('ssp_modes_faits',JSON.stringify(['carotte'])));
 let jt=await p.locator('.cpJour').innerText();if(!/Où forer/.test(jt))pb.push('la mission du jour n’avance pas après Carotte flash : '+jt.slice(0,60));
 await p.click('[data-cp="layer:ouvrage"]');
 if(!/✓ Carotte flash/.test(await p.locator('.cpPin').filter({hasText:'Carotte'}).innerText()))pb.push('✓ absent sur Carotte flash');
 if(/✓/.test(await p.locator('.cpPin').filter({hasText:'Où forer'}).innerText()))pb.push('✓ sur un mode non fait');
 await p.close();
 p=await neuf(1340,900,()=>localStorage.setItem('ssp_modes_faits',JSON.stringify(['carotte','forer','audit'])));
 jt=await p.locator('.cpJour').innerText();if(!/Dossier complet/.test(jt))pb.push('après les trois premiers modes, la mission du jour devrait être le dossier : '+jt.slice(0,60));
 // 7. pas de débordement, thème sombre lisible
 pb.push(...(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?['débordement horizontal à 1340 px : '+(document.documentElement.scrollWidth-innerWidth)]:[])));
 await p.close();
 for(const w of [1239,1024,390]){p=await neuf(w,800);
  if(await p.locator('.cpScene').isVisible())pb.push('coupe visible à '+w+' px');
  if(!(await p.locator('[data-theme="geo"]').first().isVisible()))pb.push('carte Géotechnicien invisible à '+w+' px');
  pb.push(...(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?['débordement horizontal à '+innerWidth+' px']:[])));await p.close()}
 p=await neuf(1280,800);if(!(await p.locator('.cpScene').isVisible()))pb.push('coupe invisible à 1280 px');
 pb.push(...(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1?['débordement horizontal à 1280 px']:[])));
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC coupe_check :\n - '+[...new Set(pb)].slice(0,12).join('\n - '));process.exit(1)}
 console.log('OK : coupe de l’accueil (4 portes, 9+5+1+1 étiquettes sans chevauchement, lancement des métiers, mission du jour, repli sous 1240 px) ; '+f)})();
