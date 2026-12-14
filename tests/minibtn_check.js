// V1.69 : un seul bouton « Mini-jeux » par thème, plus de légende sur l'illustration d'accueil.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1400,height:900}});const o=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const hub=await p.evaluate(()=>{setTheme('hub');return document.getElementById('start').innerHTML+JSON.stringify(COUPE)+JSON.stringify(COUPEO)});
if(/LÉGENDE|Légende/.test(hub))o.push('légende encore présente sur l’illustration');
const ssp=await p.evaluate(()=>{setTheme('ssp');const s=document.getElementById('start');return {mj:s.querySelectorAll('[data-mj="open"]').length,au:s.querySelectorAll('[data-au="open"]').length,txt:s.querySelector('[data-mj="open"]').innerText}});
if(ssp.mj!==1)o.push('SSP : '+ssp.mj+' bouton(s) mini-jeux');if(ssp.au!==0)o.push('SSP : bouton Audit encore sur l’accueil');if(!/Mini-jeux/.test(ssp.txt))o.push('SSP : libellé '+ssp.txt);
await p.click('[data-mj="open"]');await p.waitForTimeout(150);
if(!await p.$('#mini [data-mj="audit"]'))o.push('SSP : audit absent du menu des mini-jeux');
await p.click('#mini [data-mj="audit"]');await p.waitForTimeout(200);
if(!await p.evaluate(()=>document.getElementById('mini').hidden))o.push('SSP : menu mini-jeux resté ouvert après l’audit');
const geo=await p.evaluate(()=>{setTheme('geo');geoAct('mode:accueil');GEO_MENU=true;GEO_MJ=false;redessinerDepart();return {m:document.querySelectorAll('[data-geo^="mode:"]').length,b:document.querySelectorAll('[data-geo="mj:0"]').length}});
if(geo.m!==5||geo.b!==1)o.push('Géotechnique : '+JSON.stringify(geo));
const hy=await p.evaluate(()=>{setTheme('hyd');return document.getElementById('start').innerText});
if(/Mini-jeux/.test(hy))o.push('Hydrogéologue : un bouton Mini-jeux apparaît sans exercices');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'minibtn_check OK ('+f+')');process.exit(o.length?1:0)})();
