// V1.72 : mode Géothermicien (0 à 250 m). V1.73 : énergie annuelle, zonage, coûts sur 20 ans. Générateur, notation des cinq missions, codes GTH, accès depuis l'accueil.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const gtEspOptN=H=>[5,10,15,20,25].find(v=>v>=Math.max(3,0.1*H)-1e-9);
const fr=v=>String(Math.round(v*1000)/1000).replace('.',',');
(async()=>{const b=await chromium.launch();const o=[];const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
// 1. générateur : déterminisme, physique, répartition des solutions
const d=await p.evaluate(()=>{const out=[];let dbl=0,gy=0,pol=0,n=0;
 for(let s=1000;s<1500;s++){const g=gtGen(s),h=gtGen(s);n++;
  if(JSON.stringify(g)!==JSON.stringify(h))out.push('non déterministe '+s);
  if(Math.abs(g.Ps-g.Pb*(1-1/g.COP))>1e-6)out.push('part du sous-sol fausse '+s);
  if(!(g.Ps<g.Pb))out.push('le sous-sol fournit plus que le bâtiment '+s);
  if(Math.abs(g.lamE-g.lam)/g.lam>0.12)out.push('λ du test trop loin de λ vrai '+s+' '+g.lamE.toFixed(2)+'/'+g.lam);
  for(let k=1;k<5;k++)if(g.T[k]<=g.T[k-1])out.push('température non croissante '+s);
  if(g.ql<20||g.ql>70||g.ql!==Math.max(20,Math.min(70,Math.round(GT_KH[g.h]*g.lam))))out.push('puissance linéique hors bornes '+s);
  if(!g.Hok.length)out.push('aucune profondeur possible '+s);
  if(g.Hok.some(h=>h>GT_GMI||(g.zg&&h>g.zg-GT_GYPSE_MARGE)))out.push('profondeur admise interdite '+s);
  const Hb=Math.max(...g.Hok);if(gtCap(g.W,g.Dp,gtEspOpt(Hb))<Math.ceil(g.L/Hb))out.push('parcelle trop petite '+s);
  if(Math.abs(g.Q-g.Ps*3600/(GT_RHOC*g.dT))>1e-6)out.push('débit faux '+s);
  if(Math.abs(g.Lc-2*(g.Q/3600)/(Math.PI*g.K*g.i*g.b))>1e-6)out.push('distance critique fausse '+s);
  if(Math.abs(g.E-g.Ps*g.h/1000)>1e-9)out.push('énergie annuelle fausse '+s);
  const Hb2=Math.max(...g.Hok);if(g.cs!==Math.ceil(g.L/Hb2)*Hb2*70)out.push('coût des sondes faux '+s);
  const att=(g.Q<=g.Qmax&&!g.pol&&g.Lc<=GT_LMAX&&g.cd<=g.cs)?'doublet':'sondes';if(g.best!==att)out.push('solution attendue incohérente '+s);
  if(g.best==='doublet')dbl++;if(g.zg)gy++;if(g.pol)pol++}
 if(dbl<n*0.3||dbl>n*0.7)out.push('répartition doublet/sondes déséquilibrée '+dbl+'/'+n);
 if(gy<n*0.3||gy>n*0.8)out.push('gypse trop rare ou trop fréquent '+gy);
 const cp=[gtParse('GTH-2-1234'),gtParse('gth-1234'),gtParse('GTH-1-1234'),gtParse('HYD-2-1234')];
 if(gtProc('vert',150)!==0||gtProc('orange',150)!==1||gtProc('rouge',100)!==2||gtProc('vert',250)!==2)out.push('démarche réglementaire fausse');
 if(!cp[0]||cp[0].seed!==1234||!cp[1]||cp[1].seed!==1234||!cp[2]||!cp[2].ancien||cp[3])out.push('lecture des codes GTH fausse');
 const v=[0,1,2,3,4,5,6,7].map(gtVers);if(v[2]!=='vers l’est'||v[6]!=='vers l’ouest'||v[0]!=='vers le nord')out.push('article des directions faux '+v.join('/'));
 if(!(GT_KH[1200]>GT_KH[1800]&&GT_KH[1800]>GT_KH[2400]))out.push('la puissance linéique ne baisse pas avec les heures de fonctionnement');
 return {out,dbl,n,gy,pol}});
o.push(...d.out);
// 2. accès depuis l'accueil téléphone
await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(150);
const tb=await p.$('.cpTb[data-theme="gth"]');if(!tb)o.push('bouton Géothermicien absent de l’accueil téléphone');else{await tb.click();await p.waitForTimeout(100)}
if(await p.evaluate(()=>THEME)!=='gth')o.push('le thème gth ne s’ouvre pas');
await p.click('[data-gt="open"]');if(await p.evaluate(()=>$('gth').hidden))o.push('dossier non ouvert');
// 3. dossier joué juste : 100 / 100
const jouer=async(seed,juste)=>{await p.evaluate(s=>gtNew(s),seed);const g=await p.evaluate(()=>GT.g);
 await p.fill('#gtPb',fr(juste?g.Pb:g.Pb*1.5));await p.fill('#gtPs',fr(juste?g.Ps:g.Pb*1.5));await p.fill('#gtE',fr(juste?g.E:g.Ps*g.h));await p.click('[data-gt="ok"]');await p.click('[data-gt="next"]');
 await p.fill('#gtQ',fr(g.q));await p.fill('#gtL',fr(juste?g.lamE:g.lamE*2));await p.click('[data-gt="ok"]');await p.click('[data-gt="next"]');
 const H=juste?Math.max(...g.Hok):250,n=juste?Math.ceil(g.L/H):Math.max(1,Math.ceil(g.L/H/3));
 await p.click(`[data-gt="H"][data-i="${H}"]`);await p.click(`[data-gt="e"][data-i="${juste?gtEspOptN(H):5}"]`);await p.fill('#gtN',String(n));await p.click('[data-gt="ok"]');await p.click('[data-gt="next"]');
 await p.fill('#gtDq',fr(g.Q));const dir=juste?g.beta/45:((g.beta/45)+4)%8;await p.click(`[data-gt="dir"][data-i="${dir}"]`);await p.fill('#gtDL',String(Math.ceil(juste?g.Lc*1.2:g.Lc*0.5)));await p.click('[data-gt="ok"]');await p.click('[data-gt="next"]');
 const sol=juste?g.best:(g.best==='doublet'?'sondes':'doublet');await p.click(`[data-gt="sol"][data-i="${sol}"]`);
 for(let i=0;i<3;i++){const k=await p.evaluate(([i,j])=>gtQs()[i].o.findIndex(o=>!!o[1]===j),[i,juste]);await p.click(`[data-gt="eq"][data-q="${i}"][data-i="${k}"]`)}
 await p.click('[data-gt="ok"]');const sc=await p.evaluate(()=>GT.sc.slice());await p.click('[data-gt="next"]');return {sc,g,txt:await p.evaluate(()=>$('gthB').innerText)}};
const ok=await jouer(4321,true);
if(ok.sc.join()!=='20,20,20,20,20')o.push('dossier juste mal noté '+ok.sc.join());
if(!/GTH-2-4321/.test(ok.txt))o.push('code de partage absent du bilan');
if(await p.evaluate(()=>gtBest())!==100)o.push('meilleur score non enregistré');
const ko=await jouer(4321,false);const tot=ko.sc.reduce((a,b)=>a+b,0);
if(tot>30)o.push('dossier faux trop bien noté '+ko.sc.join());
if(ko.sc[0]!==0)o.push('mission 1 fausse notée '+ko.sc[0]);if(ko.sc[2]>2)o.push('champ de sondes faux trop bien noté '+ko.sc[2]);if(ko.sc[3]>6)o.push('doublet faux trop bien noté '+ko.sc[3]);
// 4. le gypse est bien sanctionné même avec une longueur juste
const gy=await p.evaluate(()=>{for(let s=1000;s<1500;s++){const g=gtGen(s);if(g.zg&&g.zg-GT_GYPSE_MARGE<199&&g.zg-GT_GYPSE_MARGE>=150)return s}return 0});
if(gy){await p.evaluate(s=>{gtNew(s);GT.step=2;gtView()},gy);const g=await p.evaluate(()=>GT.g);await p.click('[data-gt="H"][data-i="199"]');await p.click('[data-gt="e"][data-i="20"]');await p.fill('#gtN',String(Math.ceil(g.L/199)));await p.click('[data-gt="ok"]');const s=await p.evaluate(()=>GT.sc[2]);if(s>14)o.push('sondes à 199 m dans le gypse notées '+s);}
// 4 bis. la démarche attendue suit la zone et la profondeur choisie en mission 3
const zr=await p.evaluate(()=>{const o=[];for(const [z,H,k] of [['vert',150,0],['orange',150,1],['vert',250,2],['rouge',100,2]]){gtNew(1234);GT.g.zone=z;GT.H3=H;const q=gtQs()[1];if(q.o.findIndex(x=>x[1])!==k)o.push(z+' '+H);if(!q.q.includes(H+' m'))o.push('profondeur absente de la question')}return o});
if(zr.length)o.push('zonage : '+zr.join(', '));
// 5. code partagé depuis le menu
await p.evaluate(()=>gtHome());await p.fill('#gtCode','GTH-2-777');await p.click('[data-gt="code"]');if(await p.evaluate(()=>GT&&GT.seed)!==777)o.push('code GTH-2-777 non ouvert');
await p.evaluate(()=>gtHome());await p.fill('#gtCode','xyz');await p.click('[data-gt="code"]');if(await p.evaluate(()=>$('gtErr').hidden))o.push('code faux sans message');
// 6. accueil ordinateur : onglet Chaleur, fiche et porte
const q=await b.newPage({viewport:{width:1300,height:900}});q.on('pageerror',e=>errs.push(e.message));await q.goto('file://'+path.resolve(__dirname,'..',f));await q.evaluate(()=>{localStorage.clear();setTheme('hub')});await q.waitForTimeout(150);
if(!await q.$('.cpDoor[data-cp="layer:chaleur"]'))o.push('porte Géothermicien absente');
await q.click('.cpTab[data-cp="layer:chaleur"]');const fi=await q.evaluate(()=>document.querySelector('.cpFiche').innerText);if(!/géothermie/i.test(fi))o.push('fiche de la couche chaleur absente');
const ty=await q.evaluate(()=>{const t=[...document.querySelectorAll('.cpTab')].map(e=>e.getBoundingClientRect().top);return new Set(t.map(Math.round)).size});const jy=await q.evaluate(()=>Math.round(document.querySelector('.cpJour').getBoundingClientRect().top)===Math.round(document.querySelector('.cpTab').getBoundingClientRect().top));if(ty!==1||!jy)o.push('onglets et Défi du jour sur plusieurs lignes');
await q.click('.cpFiche button[data-cp^="go:"]');if(await q.evaluate(()=>THEME!=='gth'||$('gth').hidden))o.push('le bouton de la fiche n’ouvre pas le dossier de géothermie');
if(/500 m/.test(await q.evaluate(()=>{gtHome();return $('gthB').innerText+gthTheme()})))o.push('profondeur annoncée de 500 m (décision : 0 à 250 m)');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'geothermie_check OK ('+f+') '+JSON.stringify({doublet:d.dbl+'/'+d.n,gypse:d.gy,pollution:d.pol,faux:ko.sc}));process.exit(o.length?1:0)})();
