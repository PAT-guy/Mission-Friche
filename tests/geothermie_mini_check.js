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
await p.evaluate(()=>setTheme('gth'));const bt=await p.$('[data-gt="openmini"]');if(!bt)o.push('bouton Mini-jeux absent du thème');else await bt.click();
if(await p.evaluate(()=>$('gth').hidden||!/Vingt hivers/.test($('gthB').innerText)))o.push('menu des mini-jeux non ouvert');
// 3. Horner juste puis faux
await p.click('[data-gt="m:horner"]');let g=await p.evaluate(()=>GM.g);
await p.fill('#gmT',fr(g.Tfit));await p.fill('#gmG',fr(g.Gfit));await p.click('[data-gt="hok"]');
if(!/20\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Horner juste mal noté');
if(await p.evaluate(()=>gmBest('horner'))!==20)o.push('meilleur score Horner non enregistré');
await p.click('[data-gt="m:horner"]');g=await p.evaluate(()=>GM.g);
await p.fill('#gmT',fr(g.T[g.T.length-1]-1));await p.fill('#gmG',fr(g.Gfit/100));await p.click('[data-gt="hok"]');
if(!/\b0\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Horner faux (dernière mesure brute, gradient par mètre) noté au-dessus de 0');
// 4. Vingt hivers : champ minimal avec rafraîchissement si possible = 20 ; trop court = moins de 7
const jouerF=async(mode)=>{await p.click('[data-gt="mini"]');await p.click('[data-gt="m:frise"]');const g=await p.evaluate(()=>GM.g);
 let cible=mode==='juste'?(g.froid?g.nminC:g.nmin):mode==='court'?Math.max(1,g.nmin-3):g.nmin*2;
 if(mode==='juste'&&g.froid)await p.click('[data-gt="fc"]');
 for(let k=0;k<80;k++){const n=await p.evaluate(()=>GM.n);if(n===cible)break;await p.click(`[data-gt="fn:${n<cible?1:-1}"]`)}
 await p.click('[data-gt="fgo"]');return p.evaluate(()=>parseInt(document.querySelector('#gthB .score').textContent))};
const fj=await jouerF('juste'),fc=await jouerF('court'),fl=await jouerF('long');
if(fj!==20)o.push('Vingt hivers juste noté '+fj);if(fc>6)o.push('Vingt hivers trop court noté '+fc);if(fl>12||fl<10)o.push('Vingt hivers deux fois trop long noté '+fl);
// 5. Zonage express juste
await p.click('[data-gt="mini"]');await p.click('[data-gt="m:zonage"]');
for(let i=0;i<8;i++){const k=await p.evaluate(()=>gmZoneRep(GM.cas[GM.i])[0]);await p.click(`[data-gt="z:${k}"]`);await p.click('[data-gt="znext"]')}
if(!/20\s*\/ 20/.test(await p.evaluate(()=>$('gthB').innerText)))o.push('Zonage express juste mal noté');
// 6. lien depuis le menu du dossier
await p.evaluate(()=>gtHome());if(!await p.$('#gthB [data-gt="mini"]'))o.push('lien Mini-jeux absent du menu du dossier');
const large=await p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);if(large)o.push('défilement horizontal sur téléphone');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'geothermie_mini_check OK ('+f+') '+JSON.stringify({economie_mediane:d.sav,derive_mediane:d.dr,notes:{juste:fj,court:fc,long:fl}}));process.exit(o.length?1:0)})();
