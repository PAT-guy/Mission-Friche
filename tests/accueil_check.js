// V1.55 : accueil et menus. Le thème Géotechnicien s'ouvre sur le menu, jamais sur la réalité cachée ; vocabulaire sans ambiguïté.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const pb=await p.evaluate(()=>{const o=[],T=()=>document.body.innerText;
 // accueil
 setTheme('hub');document.querySelectorAll('details.cpDet').forEach(d=>d.open=true);let t=T();
 if(!/licence et master/.test(t))o.push('accueil : public non indiqué');
 if(!/3 à 30 minutes/.test(t))o.push('accueil : durée non indiquée');
 if(/Ouvrir le thème|Changer de thème|Paramètres : affichage et thème|Dix modes/.test(t))o.push('accueil : ancien vocabulaire');
 if(/Choisis un thème/.test(t))o.push('accueil : « thème » employé pour un métier');
 if(!/Neuf modes/.test(t))o.push('accueil : nombre de modes incorrect');
 const nm=GEO_MODES.filter(m=>m[0]!=='apercu').length;if(nm!==9)o.push('9 modes jouables attendus, '+nm);
 if(document.querySelectorAll('#start .btn.pri[data-theme]').length)o.push('accueil : un métier est mis en avant sans raison');
 const lab=[...document.querySelectorAll('.dom [data-theme="ssp"],.dom [data-theme="hyd"],.dom [data-theme="geo"]')].map(x=>x.innerText.trim());
 if(lab.length!==3||lab.some(x=>x!=='Ouvrir'))o.push('libellés des boutons des métiers : '+lab.join('|'));
 // thème Géotechnicien : menu d'abord
 setTheme('geo');t=T();
 if(GEOMODE!=='accueil')o.push('ouverture sur le mode '+GEOMODE);
 if(/Plan du site|Étude documentaire|Paramètres des couches|Charger la graine/.test(t))o.push('la réalité cachée ou les réglages du générateur sont visibles à l’ouverture');
 if(document.querySelectorAll('[data-geo^="mode:"]').length!==5||document.querySelectorAll('[data-geo="mj:0"]').length!==1)o.push('menu non affiché à l’ouverture (5 modes et un bouton Mini-jeux attendus)');
 geoAct('mj:0');if(document.querySelectorAll('[data-geo^="mode:"]').length!==10)o.push('le bouton Mini-jeux ne déploie pas les 5 exercices');geoAct('mj:0');
 if(!/Pour débuter/.test(t))o.push('parcours conseillé absent à l’ouverture');
 if(!/Accueil/.test(t))o.push('bouton Accueil absent');
 // aperçu : confirmation
 geoAct('mode:apercu');t=T();
 if(!/réservé à l’enseignant/i.test(t))o.push('aperçu sans avertissement');
 if(/Plan du site|Paramètres des couches|Étude documentaire/.test(t))o.push('aperçu affiché sans confirmation');
 geoAct('apok:0');t=T();if(!/Plan du site/.test(t))o.push('aperçu non affiché après confirmation');
 geoAct('mode:carotte');geoAct('mode:apercu');if(/Plan du site/.test(T()))o.push('la confirmation de l’aperçu n’est pas réinitialisée');
 geoAct('mode:accueil');
 // affichage
 setTheme('hyd');t=T();if(!/Accueil/.test(t)||/Changer de thème/.test(t))o.push('hydrogéologue : bouton de retour mal nommé');
 return o});
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC accueil_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : accueil sans ambiguïté, thème Géotechnicien ouvert sur le menu, aperçu derrière confirmation ; '+f)})();
