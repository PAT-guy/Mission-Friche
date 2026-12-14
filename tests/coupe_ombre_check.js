// V1.63 : style « ombre » de l'accueil de bureau (même géométrie que la planche, silhouettes sombres, textes lisibles, bascule mémorisée).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];
const ctx=await b.newContext({viewport:{width:1340,height:900}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
const d=await p.evaluate(()=>{
 const lum=h=>{h=h.replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const v=[0,2,4].map(i=>parseInt(h.substr(i,2),16)/255).map(c=>c<=.03928?c/12.92:Math.pow((c+.055)/1.055,2.4));return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const zones=['base','eau','pol','ouv'],clairs=[],sombres=[];
 for(const z of zones){const re=/<text[^>]*?fill="(#[0-9A-Fa-f]{3,6})"[^>]*>([^<]*)/g;let m;while((m=re.exec(COUPEO[z]))){if(lum(m[1])<0.25&&!/^(lentille molle|Pz\d)$/.test(m[2]))clairs.push(z+':'+m[2]+' '+m[1])}}
 const pastel=['#EBDDBE','#EFE8D2','#C9AE7E','#FBF6E8','#86A15E'].filter(c=>COUPEO.ouv.includes('fill="'+c+'"'));
 const lit=(COUPEO.ouv.match(/fill="#F6D98B"/g)||[]).length;
 const dim=(COUPEO.ouv.match(/fill="#33454C"/g)||[]).length;
 return {clairs,pastel,lit,dim,
  pins:COUPE.pins.length,keys:Object.keys(COUPEO).sort().join(','),
  sceneOmbre:document.querySelector('.cpScene svg').innerHTML.includes('#3C4A4F'),
  btn:[...document.querySelectorAll('[data-cp^="style:"]')].map(x=>x.dataset.cp+'|'+x.innerText),
  stock:localStorage.getItem('ssp_accueil_style')}});
if(errs.length)o.push('erreur JS '+errs[0]);
if(d.clairs.length)o.push('textes trop sombres sur fond sombre : '+d.clairs.slice(0,4).join(' ; '));
if(d.pastel.length)o.push('objets restés en couleurs claires : '+d.pastel);
if(d.dim<3)o.push('fenêtres éteintes absentes ('+d.dim+')');
if(d.lit<3)o.push('fenêtres allumées absentes ('+d.lit+')');
if(d.keys!=='base,defs,eau,gth,ouv,pol,reg')o.push('clés du style ombre : '+d.keys);
if(!d.sceneOmbre)o.push('le style ombre n’est pas celui par défaut');
if(d.btn.length!==1||d.btn[0]!=='style:planche|Style planche claire')o.push('bouton de bascule : '+d.btn);
// bascule vers la planche
await p.click('[data-cp="style:planche"]');await p.waitForTimeout(200);
const e=await p.evaluate(()=>({om:document.querySelector('.cpScene svg').innerHTML.includes('#3C4A4F'),pl:document.querySelector('.cpScene svg').innerHTML.includes('#CDBB9A'),pins:document.querySelectorAll('.cpPin,.cpDoor').length,stock:localStorage.getItem('ssp_accueil_style'),btn:document.querySelector('[data-cp^="style:"]').dataset.cp,foc:document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.cp}));
if(e.om||!e.pl)o.push('la planche claire ne s’affiche pas');
if(e.stock!=='planche'||e.btn!=='style:ombre')o.push('bascule non enregistrée : '+JSON.stringify(e));
if(e.foc!=='style:ombre')o.push('focus perdu après la bascule : '+e.foc);
await p.reload();await p.waitForTimeout(300);
if(!await p.evaluate(()=>document.querySelector('.cpScene svg').innerHTML.includes('#CDBB9A')))o.push('le choix de la planche n’est pas conservé');
// géométrie identique entre les deux styles
const nb1=await p.evaluate(()=>document.querySelectorAll('.cpDoor').length);
await p.click('[data-cp="style:ombre"]');await p.waitForTimeout(200);
const nb2=await p.evaluate(()=>document.querySelectorAll('.cpDoor').length);
if(nb1!==4||nb2!==4)o.push('portes : '+nb1+' / '+nb2);
for(const l of ['ouvrage','eau','pollution']){await p.click('[data-cp="layer:'+l+'"]');
 const n=await p.evaluate(()=>document.querySelectorAll('.cpPin').length);if(n!==({ouvrage:9,eau:5,pollution:1})[l])o.push('couche '+l+' : '+n+' étiquettes');}
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'coupe_ombre_check OK ('+f+')');process.exit(o.length?1:0)})();
