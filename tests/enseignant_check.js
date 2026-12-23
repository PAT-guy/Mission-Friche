// V1.77 : page Enseignant, liens directs, site gardé au rechargement, pollution du site cohérente, retour sans compte, légende.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const U='file://'+path.resolve(__dirname,'..',f);
(async()=>{const b=await chromium.launch(),o=[],errs=[];
const neuf=async(q,vp)=>{const c=await b.newContext({viewport:vp||{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+(q||''));return p};
// 1. pollution : déduite de la position et du trajet, comparaison toujours nette
let p=await neuf();
o.push(...await p.evaluate(()=>{const out=[];let n=0,amNon=0;for(let s=1000;s<3000;s++){const S=siteGen(s),R=1+1.8*S.ct.Kd/S.n,fr=S.K*S.i*3.15576e7/S.n*S.ans/R;
 if(Math.abs(fr-S.front)/fr>1e-9)out.push('trajet du polluant faux '+s);
 if(!S.dist)out.push('distance absente '+s);const x=S.front/S.dist;if(x>=0.6&&x<=1.7)out.push('comparaison ambiguë '+s);
 if(S.pol!==(S.amont&&x>1))out.push('pollution incohérente '+s);if(S.pol)n++;if(S.amont&&!S.pol)amNon++;
 const g=gtGen(s,S);if(g.pol!==S.pol)out.push('géothermie en désaccord avec le site '+s);if(S.pol&&g.best!=='sondes')out.push('doublet retenu dans une nappe polluée '+s)}
 if(n<400||n>1000)out.push('part de sites pollués : '+n+' / 2000');if(amNon<100)out.push('le cas amont non atteint est trop rare');return out.slice(0,5)}));
const m5=await p.evaluate(()=>{const S=siteGen(1000);gtOpen();gtNew(1000,S);GT.step=4;GT.ph='q';gtView();const a=$('gthB').innerText;gtNew(1000);GT.step=4;gtView();return [a,$('gthB').innerText,S.dist]});
m5[0]=m5[0].replace(/\u00a0/g,' ');if(!m5[0].includes('à '+m5[2]+' m en ')||/station-service, à 120 m/.test(m5[0]))o.push('mission 5 : la pollution du site n’est pas décrite');
if(/L’ancien site du dossier/.test(m5[1]))o.push('mission 5 hors site modifiée');
// 2. liens directs
const etat=p=>p.evaluate(()=>({th:THEME,hy:HY&&[HY.seed,HY.site&&HY.site.code],gt:GT&&[GT.seed,GT.site&&GT.site.code],hyd:!$('hyd').hidden,gth:!$('gth').hidden,sit:!$('sit').hidden,geo:GEO.seed,mode:GEOMODE,G:G&&[G.seed,G.opts.niveau,G.opts.diff,G.opts.fam],err:!!$('stErr')&&!$('stErr').hidden}));
let e=await etat(await neuf('?site=SITE-3-4321'));if(!e.sit)o.push('lien de site : fiche fermée');
e=await etat(await neuf('?site=SITE-3-4321&metier=hyd'));if(!e.hyd||e.hy[0]!==4321||e.hy[1]!=='SITE-3-4321')o.push('lien hyd : '+JSON.stringify(e));
e=await etat(await neuf('?site=SITE-3-4321&metier=gth'));if(!e.gth||e.gt[1]!=='SITE-3-4321')o.push('lien gth : '+JSON.stringify(e));
e=await etat(await neuf('?site=SITE-3-4321&metier=geo'));if(e.th!=='geo'||e.geo!==4321)o.push('lien geo : '+JSON.stringify(e));
e=await etat(await neuf('?site=SITE-3-4321&mode=forer'));if(e.geo!==4321||e.mode!=='forer')o.push('lien geo avec mode : '+JSON.stringify(e));
e=await etat(await neuf('?site=SITE-3-4321&metier=ssp&niveau=2&diff=expert'));const fam=await p.evaluate(()=>siteGen(4321).fam);if(!e.G||e.G.join()!=='4321,2,expert,'+fam)o.push('lien ssp : '+JSON.stringify(e));
e=await etat(await neuf('?code=HYD-2-1234'));if(!e.hyd||e.hy[0]!==1234||e.hy[1])o.push('lien de code HYD');
e=await etat(await neuf('?code=GTH-2-1234'));if(!e.gth||e.gt[0]!==1234)o.push('lien de code GTH');
e=await etat(await neuf('?code=SSP-4321-1-normal-pressing-ville-M1'));if(!e.G||e.G[0]!==4321)o.push('lien de code SSP');
for(const q of ['?site=SITE-1-4321','?site=nimporte','?site=%3Cimg%20src=x%3E']){e=await etat(await neuf(q));if(!e.sit||!e.err)o.push('lien invalide sans message : '+q)}
// une partie de site pollué en cours n'est pas écrasée
let q=await neuf('?code=SSP-4321-1-normal-pressing-ville-M1');await q.evaluate(()=>{BRIEF=false;startOn=false;refresh()});
for(const l of ['?site=SITE-3-5555&metier=ssp','?code=SSP-7777-1-normal-pressing-ville-M1']){const sv=await q.evaluate(()=>!!G);await q.goto(U+l);const g=await q.evaluate(()=>G&&G.seed);if(!sv||g!==4321)o.push('partie en cours perdue par le lien '+l+' : '+g)}
// 3. site gardé au rechargement
q=await neuf();await q.evaluate(()=>{stOpen()});await q.click('[data-st="new"]');const c1=await q.evaluate(()=>SITE_CUR.code);await q.reload();if(await q.evaluate(()=>SITE_CUR&&SITE_CUR.code)!==c1)o.push('site perdu au rechargement');
await q.evaluate(()=>localStorage.setItem('ssp_site','SITE-1-1234'));await q.reload();if(await q.evaluate(()=>SITE_CUR))o.push('site d’une ancienne version restauré');
// 4. page Enseignant
q=await neuf();const bt=await q.$('[data-en="open"]');if(!bt||!await bt.isVisible())o.push('bouton Enseignant absent');else await bt.click();
await q.click('[data-en="new"]');const d=await q.evaluate(()=>{const S=SITE_CUR,t=$('ensB').innerText,h=hyGen(S.seed,S),g=gtGen(S.seed,S),l=$('enLiens').value;document.querySelector('#ensB details').open=true;const c=document.querySelector('#ensB details').innerText;return {ferme:!/Transmissivité/.test(t),l,code:S.code,c,sens:gtVers(S.beta/45),T:hyS(h.TE*1000,3),best:g.best==='doublet'?'doublet sur nappe':'champ de sondes',pol:S.pol?'polluée':'non polluée',w:$('ens').scrollWidth>innerWidth+1,mail:!!document.querySelector('[data-en="mail"]')}});
if(!d.ferme)o.push('corrigé visible sans clic');
for(const m of ['ssp','hyd','geo','gth'])if(!d.l.includes('https://pat-guy.github.io/Mission-Friche/?site='+d.code+'&metier='+m))o.push('lien de séance absent : '+m);
for(const x of [d.sens,d.T,d.best,d.pol])if(!d.c.includes(x))o.push('corrigé incomplet : '+x);
if(/undefined|NaN|null/.test(d.c+d.l))o.push('valeur invalide dans le corrigé');if(d.w)o.push('défilement horizontal');
if(d.mail)o.push('bouton e-mail affiché sans adresse');
const r=await q.evaluate(()=>{$('enR2').value='le logarithme & <b>';const t=enRetour();RETOUR_MAIL='a@exemple.fr';const u=enMailUrl();enHome();return [t,u,!!document.querySelector('[data-en="mail"]')]});
if(!r[0].includes('le logarithme')||!r[1].startsWith('mailto:a@exemple.fr?subject=')||!r[1].includes('%26')||!r[2])o.push('retour : '+r.join(' | '));
// corrigé calculable sur tous les cas
o.push(...await q.evaluate(()=>{const out=[];for(let s=1000;s<1200;s++){const c=enCorrige(siteGen(s));if(/undefined|NaN|null/.test(c))out.push('corrigé invalide '+s)}return out.slice(0,3)}));
// 5. légende : absente de la vue d'ensemble, présente dans l'ouvrage
q=await neuf('',{width:1280,height:900});const leg=()=>q.evaluate(()=>/Barème à valider/.test(document.querySelector('.cpW').innerText));
if(await leg())o.push('légende des modes affichée en vue d’ensemble');await q.click('[data-cp="layer:ouvrage"]');if(!await leg())o.push('légende absente de la couche Ouvrage');
if(errs.length)o.push('erreurs JS : '+errs.slice(0,3).join(' | '));
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'OK');process.exit(o.length?1:0)})();
