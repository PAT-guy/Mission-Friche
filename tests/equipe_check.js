// V1.80 : bilan d'équipe. Quatre appareils jouent chacun un métier du même site, les codes se réunissent sur un cinquième.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const U='file://'+path.resolve(__dirname,'..',f);
(async()=>{const b=await chromium.launch(),o=[],errs=[];
const neuf=async q=>{const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+(q||''));return p};
const N=4321,lien=m=>'?site=SITE-3-'+N+'&metier='+m,code=(p,k)=>p.inputValue('#eqMien-'+k);
const remplit=async(p,v)=>{for(const [i,x] of Object.entries(v))await p.fill('#'+i,String(x))};
const joueHyd=async()=>{const p=await neuf(lien('hyd')),ok=async()=>{await p.click('[data-hy="ok"]');await p.click('[data-hy="next"]')};
  const g=await p.evaluate(()=>({d:HY.g.beta/45,i:HY.g.i*1000,T:HY.g.TE*1000,S:HY.g.SE*1000,va:HY.g.va,R:HY.g.R,tt:HY.g.tt,r:HY.g.r50,x:HY.g.xa,q:HY.g.Qneed}));
  for(const i of [0,1,3])await p.click(`[data-hy="pz"][data-i="${i}"]`);await p.click(`[data-hy="dir"][data-i="${g.d}"]`);await remplit(p,{hyG:g.i});await ok();
  await remplit(p,{hyT:g.T,hyS:g.S});await ok();await remplit(p,{hyV:g.va,hyR:g.R,hyY:g.tt});
  // rechargement au milieu : les saisies des missions déjà notées doivent rester dans le code
  await p.click('[data-hy="ok"]');await p.goto(U);await p.evaluate(()=>hyOpen());await p.click('[data-hy="reprise"]');await p.click('[data-hy="next"]');
  await remplit(p,{hyP:g.r,hyX:g.x});await p.click('[data-hy="in"][data-i="1"]');await p.click('[data-hy="act"][data-i="2"]');await ok();
  for(let q=0;q<3;q++)await p.locator(`[data-hy="eq"][data-q="${q}"]`).first().click();await ok();
  const c=await code(p,'hyd');return {p,c,g}};
const joueGth=async()=>{const p=await neuf(lien('gth')),ok=async()=>{await p.click('[data-gt="ok"]');await p.click('[data-gt="next"]')};
  const g=await p.evaluate(()=>({d:GT.g.beta/45,Q:GT.g.Q}));
  await remplit(p,{gtPb:100,gtPs:70,gtE:100});await ok();await remplit(p,{gtQ:60,gtL:2});await ok();
  await p.locator('[data-gt="H"]').first().click();await p.locator('[data-gt="e"]').first().click();await p.fill('#gtN','10');await ok();
  await p.click(`[data-gt="dir"][data-i="${(g.d+4)%8}"]`);await remplit(p,{gtDq:g.Q,gtDL:100});await ok();
  await p.click('[data-gt="sol"][data-i="doublet"]');for(let q=0;q<3;q++)await p.locator(`[data-gt="eq"][data-q="${q}"]`).first().click();await ok();
  return {p,c:await code(p,'gth'),g}};
const joueGeo=async()=>{const p=await neuf(lien('geo')),cl=s=>p.locator(s).first().click();
  if(await p.evaluate(()=>GEOMODE)!=='dossier')o.push('le lien géotechnicien n’ouvre pas le dossier complet');
  await cl('[data-geo^="dss"]');await p.fill('#dsTxt','La nappe est haute et le remblai récent peut tasser');await cl('[data-geo^="d1:"]');await cl('[data-geo^="d1ok"]');await cl('[data-geo^="dn"]');
  await p.evaluate(()=>{geoAct('os:1-1');geoAct('op:0');geoAct('os:3-2');geoAct('ook:0')});await cl('[data-geo="d2i:rien"]');await cl('[data-geo="d2m:prof"]');await cl('[data-geo^="d2ok"]');await cl('[data-geo^="dn"]');
  await cl('[data-geo="cm:purge"]');await cl('[data-geo^="cgo"]');const s=p.locator('[data-geo^="ce:"]').first();if(await s.count())await s.click();await cl('[data-geo^="dn"]');
  return {p,c:await code(p,'geo')}};
const joueSsp=async()=>{const p=await neuf(lien('ssp'));
  const r=await p.evaluate(()=>{BRIEF=false;startOn=false;const s=G.T.sources[0],cid=Object.keys(s.emit)[0];G.hyp.push({id:'H1',x:s.x,y:s.y,cid,r:20});conclure();return [G.match.filter(Boolean).length,G.T.sources.length,Math.round(G.lastEv.total)]});
  return {p,c:await p.inputValue('#eqMien-ssp'),r}};
const [H,T,G_,P]=await Promise.all([joueHyd(),joueGth(),joueGeo(),joueSsp()]);
const re=k=>new RegExp('^RES-3-'+N+'-'+k+'-[\\d.]+-[0-9A-Z]{2}$');
for(const [k,x] of [['HYD',H],['GTH',T],['GEO',G_],['SSP',P]])if(!re(k).test(x.c))o.push('code '+k+' : '+x.c);
const vh=H.c.split('-')[4].split('.').map(Number);if(vh[1]!==H.g.d||vh[2]!==Math.round(H.g.va)||vh[3]!==Math.round(H.g.R*10)||vh[4]!==1||vh[5]!==2)o.push('contenu du code HYD : '+H.c);
const vt=T.c.split('-')[4].split('.').map(Number);if(vt[1]!==(T.g.d+4)%8||vt[2]!==1)o.push('contenu du code GTH : '+T.c);
const vg=G_.c.split('-')[4].split('.').map(Number);if(vg[1]!==3||vg[2]!==1||vg[3]!==2||!(vg[4]>=2&&vg[4]<=45))o.push('contenu du code GEO : '+G_.c);
const vs=P.c.split('-')[4].split('.').map(Number);if(vs[0]!==P.r[2]||vs[1]!==P.r[0]||vs[2]!==P.r[1]||P.r[0]<1)o.push('contenu du code SSP : '+P.c+' / '+P.r);
// du dossier d'hydrogéologue au bilan : son résultat y est déjà
await H.p.click('[data-st^="bilan:"]');let t=await H.p.innerText('#sitB');if(!/1 métier sur 4 a rendu son résultat/.test(t)||!/Il manque : géothermicien/.test(t)||await H.p.evaluate(()=>!$('hyd').hidden))o.push('bilan ouvert depuis le dossier');
// cinquième appareil : codes collés en vrac dans un message, en minuscules pour l'un d'eux
const q=await neuf('?site=SITE-3-'+N);await q.click('[data-st="bilan"]');
await q.fill('#eqCode','Salut ! '+H.c+', '+T.c.toLowerCase()+'\nlà : '+G_.c+'.\n'+P.c);await q.click('[data-st="eqaj"]');t=await q.innerText('#sitB');
if((t.match(/Résultat ajouté/g)||[]).length!==4||!/4 métiers sur 4 ont rendu leurs résultats/.test(t))o.push('réunion des quatre codes : '+t.slice(0,500));
if(!/Désaccord/.test(t)||!/Résultat juste : l’hydrogéologue/.test(t))o.push('désaccord de sens non signalé');
const moy=Math.round([vh,vt,vg,vs].reduce((a,x)=>a+x[0],0)/4);if(!t.includes(moy+' / 100'))o.push('moyenne absente');
// rechargement, texte, impression ; le texte libre est échappé
await q.fill('#eqDec','Un <img src=x onerror=alert(1)> parc & un champ de sondes');await q.fill('#eqInc','La profondeur du gypse');await q.reload();await q.evaluate(()=>{if($('sit').hidden)stOpen()});await q.click('[data-st="bilan"]');
if(await q.inputValue('#eqDec')!=='Un <img src=x onerror=alert(1)> parc & un champ de sondes'||!/4 métiers sur 4/.test(await q.innerText('#sitB')))o.push('bilan perdu au rechargement');
const tx=await q.evaluate(()=>eqTexte(SITE_CUR));for(const m of ['La profondeur du gypse','SITE-3-'+N,'Désaccord'.toLowerCase(),'Moyenne'])if(!tx.includes(m))o.push('texte sans « '+m+' »');
await q.evaluate(()=>{window.__n=0;window.print=()=>{window.__n++}});await q.click('[data-st="eqimp"]');await q.emulateMedia({media:'print'});
const im=await q.evaluate(()=>({n:window.__n,v:$('impr').offsetHeight>200,autres:[...document.body.children].filter(e=>e.id!=='impr'&&e.offsetHeight>0).length,dlg:$('sit').offsetHeight,img:$('impr').querySelectorAll('img').length,t:$('impr').innerText}));
if(im.n!==1||!im.v||im.autres||im.dlg||im.img||!/parc & un champ/.test(im.t))o.push('impression : '+JSON.stringify(im).slice(0,300));
const pdf=await q.pdf({format:'A4'});const pages=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;if(pages<1||pages>2)o.push('impression sur '+pages+' pages');if(process.env.PDF)fs.writeFileSync(process.env.PDF,pdf);
await q.emulateMedia({media:'screen'});await q.evaluate(()=>window.dispatchEvent(new Event('afterprint')));if(await q.evaluate(()=>document.body.classList.contains('impr')||!$('sitB').offsetHeight))o.push('écran non rétabli après impression');
if(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1||$('sit').scrollWidth>$('sit').clientWidth+1))o.push('débordement horizontal');
// codes refusés : faute de copie, autre site, ancienne version, texte quelconque
const faute=H.c.replace(/HYD-(\d)/,(m,d)=>'HYD-'+(+d+1)%10);
for(const [c,m] of [[faute,/mal recopié/],[await q.evaluate(()=>eqCode(siteGen(5555),'hyd',[50,1,2,3,0,0])),/autre site/],['bonjour',/Aucun code/],['RES-3-4321-HYD-999.1.1.1.1.1-AA',/mal recopié/]]){await q.fill('#eqCode',c);await q.click('[data-st="eqaj"]');const z=await q.innerText('#eqMsg');if(!m.test(z)||/ajouté/.test(z))o.push('code refusé sans bon message : '+c+' → '+z)}
if(!/4 métiers sur 4/.test(await q.innerText('#sitB')))o.push('un code refusé efface le bilan');
// croisements : jugement recalculé indépendamment sur 400 sites
o.push(...await q.evaluate(()=>{const out=[],V=x=>gtVers(x);for(let s=1000;s<1400;s++){const S=siteGen(s),h=hyGen(s,S),d=S.beta/45,x=(d+1+s%7)%8,cr=(a,b,sol,va)=>eqCroise(S,{hyd:[50,a,va===undefined?Math.round(h.va):va,Math.round(h.R*10),0,0],gth:[50,b,sol]});
 let c=cr(d,d,0);if(c[0].etat!=='Accord')out.push('sens juste jugé '+c[0].etat+' '+s);
 c=cr(x,x,0);if(c[0].etat!=='Désaccord avec le terrain'||!c[0].txt.includes(V(d)))out.push('sens faux partagé non signalé '+s);
 c=cr(x,d,1);if(c[0].etat!=='Désaccord'||!/Résultat juste : le géothermicien\./.test(c[0].txt))out.push('mauvais arbitrage '+s);
 if((c[2].etat==='Désaccord')!==S.pol)out.push('doublet et pollution '+s);if(/conclusion fausse/.test(c[2].txt))out.push('valeurs justes, conclusion jugée fausse '+s);
 if(!c[2].txt.includes(S.pol?'est polluée sous':'n’est pas polluée sous'))out.push('conclusion de pollution '+s);
 if(S.pol&&!/conclusion fausse/.test(cr(d,d,0,1)[2].txt))out.push('vitesse fausse non relevée '+s);
 const p=n=>eqCroise(S,{ssp:[50,n,3,null,null],geo:[50,0,1,3,null]})[3];if(p(1).etat!=='À surveiller'||!/2 sources de pollution sur 3/.test(p(1).txt)||p(3).etat!=='Compatible sous conditions')out.push('sources manquées '+s);
 // trois directions, puis profondeur de la nappe
 const tr=(a,b,z)=>eqCroise(S,{hyd:[50,a,1,10,0,0],gth:[50,b,0],ssp:[50,1,3,z,null]})[0];if(tr(d,d,d).etat!=='Accord'||tr(d,d,x).etat!=='Désaccord'||!/diagnostic du site pollué trouve/.test(tr(d,d,x).txt)||eqCroise(S,{ssp:[50,1,3,d,null],hyd:[50,d,1,10,0,0]})[0].etat!=='Accord')out.push('sens à trois métiers '+s);
 const pf=i=>eqCroise(S,{ssp:[50,1,3,null,Math.round(S.zn*10)],geo:[50,i,1,3,Math.round(S.zn*10)]})[1].etat;if((pf(2)==='Accord')!==S.haute||(pf(3)==='Accord')===S.haute)out.push('profondeur de nappe '+s);
 if(eqCroise(S,{}).some(z=>z.etat!=='En attente'))out.push('confrontation sans données '+s)}
 return out.slice(0,5)}));
// site pollué : de vrais piézomètres retrouvent le sens et la profondeur de la nappe commune, et passent dans le code
o.push(...await q.evaluate(()=>{const out=[];let prof=0;for(let s=3000;s<3040;s++){const S=siteGen(s);stPose(S);nouvelle(s,{niveau:3,diff:'expert',fam:S.fam,terr:S.terr,site:SITE_VER});
 [[40,50],[260,60],[150,190]].forEach(([x,y],i)=>G.mes.push({id:'P'+(i+1),type:'piezo',x,y,vals:mesurer('piezo',x,y)}));conclure();
 const c=eqLit(S).res.ssp;if(!c){out.push('pas de code sur le site '+s);continue}const v=eqParse(c).v;if(v[3]!==S.beta/45)out.push('sens du site pollué '+s+' : '+v[3]+' / '+S.beta/45);
 if(v[4]!==null){prof++;if(Math.abs(v[4]/10-S.zn)>0.25)out.push('profondeur du site pollué '+s+' : '+v[4]/10+' / '+S.zn)}}
 if(prof<40)out.push('profondeur absente du code : '+prof+' / 40');G=null;return out.slice(0,5)}));
// hors site commun : pas de code ; mémoire bornée et abîmée supportée
o.push(...await q.evaluate(()=>{const out=[];hyNew(1234);HY.step=5;hyEnd();if($('eqMien-hyd'))out.push('code affiché hors site commun');hyClose();
 for(let s=2000;s<2020;s++)eqPose(siteGen(s),'hyd',[1,1,1,1,1,1]);if(Object.keys(eqTout()).length>8)out.push('mémoire non bornée');
 for(const v of ['{','[]','null','{"SITE-3-4321":{"res":{"hyd":"<b>x</b>","geo":3}}}']){lsSet(EQ_KEY,v);stPose(siteGen(4321));stOpen();eqVue();if(!/0 métier sur 4/.test($('sitB').innerText))out.push('mémoire abîmée : '+v)}return out}));
if(errs.length)o.push('erreurs JS : '+errs.slice(0,3).join(' | '));
await b.close();if(o.length){console.log('ÉCHECS :\n'+o.join('\n').slice(0,3500));process.exit(1)}console.log('équipe : OK')})().catch(e=>{console.log('ÉCHEC : '+String(e.message).slice(0,600));process.exit(1)});
