// V1.75 : mini-jeux de géothermie (Horner, Vingt hivers, Zonage express). Physique des générateurs, notation, accès depuis le thème et le dossier.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const fr=v=>String(Math.round(v*1000)/1000).replace('.',',');
(async()=>{const b=await chromium.launch();const o=[];const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
// 1. générateurs
const d=await p.evaluate(()=>{const out=[];let sav=[],dr=[];
 for(let s=1000;s<1300;s++){
  const h=gmHornerGen(s);if(JSON.stringify(h)!==JSON.stringify(gmHornerGen(s)))out.push('Horner non déterministe');
  if(Math.abs(h.Tfit-h.Tinf)>0.1)out.push('Horner : droite loin de T∞ '+s);
  for(let k=1;k<h.T.length;k++)if(h.T[k]<=h.T[k-1])out.push('Horner : température non croissante '+s);
  if(!(h.T[h.T.length-1]<h.Tinf))out.push('Horner : dernière mesure non sous-estimée '+s);
  if(h.Ts<10.5||h.Ts>13||h.G<2.5||h.G>4)out.push('Horner hors registre '+s);
  const g=gmFriseGen(s);if(g.nmin<6||g.nmin>40)out.push('Vingt hivers : champ minimal hors 6 à 40 '+s+' '+g.nmin);
  if(g.nminC>g.nmin)out.push('le rafraîchissement allonge le champ '+s);
  const T=gmFrise(g,g.nmin,false),T2=gmFrise(g,g.nmin-1,false);
  if(!T.every(t=>t>=GT_TLIM))out.push('champ minimal qui ne tient pas '+s);if(T2.every(t=>t>=GT_TLIM)&&g.nmin>1)out.push('champ plus court qui tient '+s);
  for(let y=1;y<20;y++)if(T[y]>T[y-1])out.push('le sol se réchauffe sans recharge '+s);
  sav.push(g.nmin-g.nminC);dr.push(T[0]-T[19]);
  const c=gmZoneGen(s);const ks=c.map(x=>gmZoneRep(x)[0]);for(const k of [0,1,2])if(!ks.includes(k))out.push('zonage : réponse '+k+' absente '+s);
 }
 sav.sort((a,b)=>a-b);dr.sort((a,b)=>a-b);if(sav[150]<2)out.push('le rafraîchissement économise trop peu de sondes (médiane '+sav[150]+')');
 if(dr[150]<3)out.push('dérive sur vingt ans trop faible (médiane '+dr[150].toFixed(1)+' °C)');
 const R=gmZoneRep;
 if(R({zone:'vert',type:'sondes',H:150,P:90,Q:0})[0]!==0||R({zone:'orange',type:'sondes',H:150,P:90,Q:0})[0]!==1||R({zone:'rouge',type:'sondes',H:80,P:40,Q:0})[0]!==2||R({zone:'vert',type:'sondes',H:230,P:40,Q:0})[0]!==2||R({zone:'vert',type:'sondes',H:150,P:550,Q:0})[0]!==2||R({zone:'vert',type:'doublet',H:100,P:90,Q:90})[0]!==2||R({zone:'vert',type:'sondes',H:100,P:90,Q:90})[0]!==0)out.push('règle de zonage fausse');
 return {out,sav:sav[150],dr:dr[150].toFixed(1)}});
o.push(...d.out);
// 2. accès depuis le thème
await p.evaluate(()=>setTheme('gth'));if((await p.$$('#start .gtC [data-gt^="m:"]')).length!==4)o.push('quatre cartes de mini-jeux attendues dans le thème');await p.click('#start [data-gt="open"]');await p.click('#gthB [data-gt="mini"]');
if(await p.evaluate(()=>$('gth').hidden||!/Vingt hivers/.test($('gthB').innerText)))o.push('menu des mini-jeux non ouvert');
// 3. Horner juste puis faux
await p.click('#gthB [data-gt="m:horner"]');let g=await p.evaluate(()=>GM.g);
await p.fill('#gmT',fr(g.Tfit));await p.fill('#gmG',fr(g.Gfit));await p.click('#gthB [data-gt="hok"]');
if(!/20\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Horner juste mal noté');
if(await p.evaluate(()=>gmBest('horner'))!==20)o.push('meilleur score Horner non enregistré');
await p.click('#gthB [data-gt="m:horner"]');g=await p.evaluate(()=>GM.g);
await p.fill('#gmT',fr(g.T[g.T.length-1]-1));await p.fill('#gmG',fr(g.Gfit/100));await p.click('#gthB [data-gt="hok"]');
if(!/\b0\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Horner faux (dernière mesure brute, gradient par mètre) noté au-dessus de 0');
// 4. Vingt hivers : champ minimal avec rafraîchissement si possible = 20 ; trop court = moins de 7
const jouerF=async(mode)=>{await p.click('#gthB [data-gt="mini"]');await p.click('#gthB [data-gt="m:frise"]');const g=await p.evaluate(()=>GM.g);
 let cible=mode==='juste'?(g.froid?g.nminC:g.nmin):mode==='court'?Math.max(1,g.nmin-3):g.nmin*2;
 if(mode==='juste'&&g.froid)await p.click('#gthB [data-gt="fc"]');
 for(let k=0;k<80;k++){const n=await p.evaluate(()=>GM.n);if(n===cible)break;await p.click(`#gthB [data-gt="fn:${n<cible?1:-1}"]`)}
 await p.click('#gthB [data-gt="fgo"]');return p.evaluate(()=>parseInt(document.querySelector('#gthB .score').textContent))};
const fj=await jouerF('juste'),fc=await jouerF('court'),fl=await jouerF('long');
if(fj!==20)o.push('Vingt hivers juste noté '+fj);if(fc>6)o.push('Vingt hivers trop court noté '+fc);if(fl>12||fl<10)o.push('Vingt hivers deux fois trop long noté '+fl);
// 5. Zonage express juste
await p.click('#gthB [data-gt="mini"]');await p.click('#gthB [data-gt="m:zonage"]');
for(let i=0;i<8;i++){const k=await p.evaluate(()=>gmZoneRep(GM.cas[GM.i])[0]);await p.click(`#gthB [data-gt="z:${k}"]`);await p.click('#gthB [data-gt="znext"]')}
if(!/20\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Zonage express juste mal noté');
// 5 bis. V1.82, Forage test : générateur, partie juste, partie fausse
const so=await p.evaluate(()=>{const out=[],acc={},lam=[];for(let s=1000;s<2000;s++){const g=gmSondeGen(s);GM={id:'sonde',seed:s};acc[g.acc]=1;
 if(JSON.stringify(g)!==JSON.stringify(gmSondeGen(s)))out.push('non déterministe '+s);
 g.c.forEach((c,i)=>{if(c.b-c.a<(i?20:10))out.push('couche trop mince '+s);if(i){if(g.c[i-1].b!==c.a)out.push('trou entre deux couches '+s);if(g.c[i-1].r===c.r)out.push('deux couches identiques '+s);
  if(c.a<g.Dh+1&&c.a<g.fin&&Math.abs(g.v[c.a/10]-g.v[c.a/10-1])<=3)out.push('limite invisible sur la vitesse '+s+' '+c.a)}});
 const f=g.c.find(c=>g.Dh>=c.a&&g.Dh<c.b).r;if(f!=={gyp:'gyp',cav:'cal',art:'gre'}[g.acc])out.push('accident dans la mauvaise roche '+s);
 if(g.acc==='art'&&g.c.find(c=>c.b===g.Dh).r!=='arg')out.push('nappe captive sans argile au-dessus '+s);
 if(g.Hs>g.Dh-10||g.fin>200)out.push('sonde trop longue '+s);if(!(g.lam>=1.6&&g.lam<=3.2))out.push('λ '+s+' '+g.lam);lam.push(g.lam)}
 const bruts=g=>g;let gratuit=0;for(const l of lam)if(Math.abs(2.2-l)/l<=0.02)gratuit++;if(gratuit>250)out.push('une réponse passe-partout suffit : '+gratuit);
 if(Object.keys(acc).length!==3)out.push('accidents : '+Object.keys(acc));for(const k in GM_ACC)if(GM_ACC[k].o.filter(x=>x[1]).length!==1||!GM_ACC[k].o[0][1])out.push('bonne réponse mal placée '+k);return out.slice(0,6)});
o.push(...so);
const jouerS=async(juste,seed)=>{await p.click('#gthB [data-gt="mini"]');await p.click('#gthB [data-gt="m:sonde"]');await p.evaluate(s=>{GM.seed=s;GM.g=gmSondeGen(s);gmSondeView()},seed);
 for(let k=0;k<60;k++){const e=await p.evaluate(()=>({ph:GM.ph,r:GM.ph==='id'?GM.g.c[GM.rep.length].r:''}));
  if(e.ph==='fore')await p.click('#gthB [data-gt="'+(k%2?'sf':'sj')+'"]');
  else if(e.ph==='id'){const n=await p.$$eval('#gthB [data-gt^="sr:"]',x=>x.map(y=>y.dataset.gt.slice(3)));if(n.length!==4||new Set(n).size!==4||!n.includes(e.r))o.push('choix de roches '+n);await p.click('#gthB [data-gt="sr:'+(juste?e.r:n.find(x=>x!==e.r))+'"]')}
  else if(e.ph==='acc')await p.click('#gthB [data-gt="sd:'+(juste?0:2)+'"]');
  else{await p.fill('#gmL',fr(await p.evaluate(j=>Math.round(GM.g.lam*(j?1:1.2)*100)/100,juste)));await p.click('#gthB [data-gt="sl"]');break}}
 return p.evaluate(()=>parseInt(document.querySelector('#gthB .score').textContent))};
const sn={juste:[],faux:[]};for(const s of [1000,1001,1002,1003,1004,1005]){sn.juste.push(await jouerS(true,s));sn.faux.push(await jouerS(false,s))}
if(sn.juste.some(x=>x!==20))o.push('Forage test juste noté '+sn.juste);if(sn.faux.some(x=>x!==0))o.push('Forage test faux noté '+sn.faux);if(await p.evaluate(()=>gmBest('sonde'))!==20)o.push('meilleur score du Forage test non enregistré');
// 5 ter. depuis le thème, un clic sur une carte ouvre le mini-jeu
await p.evaluate(()=>{gtClose();setTheme('gth')});await p.click('#start [data-gt="m:sonde"]');if(await p.evaluate(()=>$('gth').hidden||!GM||GM.id!=='sonde'))o.push('la carte du thème n’ouvre pas le Forage test');
// encart COP : 35 °C et 5 °C donnent 10,3 en limite de Carnot
if(await p.evaluate(()=>gtCarnot(5,35).toFixed(2))!=='10.27')o.push('COP de Carnot');
await p.evaluate(()=>{gtHome();gtNew(1234)});await p.click('#gthB .gtPlus summary');const c0=await p.textContent('#gthB .gtCo');await p.evaluate(()=>{const e=document.querySelector('.gtCe');e.value=60;e.dispatchEvent(new Event('input',{bubbles:true}))});if(await p.textContent('#gthB .gtCo')===c0)o.push('les curseurs du COP ne changent rien');
// 6. lien depuis le menu du dossier
await p.evaluate(()=>gtHome());if(!await p.$('#gthB [data-gt="mini"]'))o.push('lien Mini-jeux absent du menu du dossier');
const large=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);if(large)o.push('défilement horizontal sur téléphone');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'geothermie_mini_check OK ('+f+') '+JSON.stringify({economie_mediane:d.sav,derive_mediane:d.dr,notes:{juste:fj,court:fc,long:fl}}));process.exit(o.length?1:0)})();
