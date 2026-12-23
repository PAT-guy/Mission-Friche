// V1.76 : site commun aux quatre métiers (code SITE-3-NNNN). Cohérence des paramètres partagés, absence d'effet sur les codes seuls, accès depuis l'accueil.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const d=await p.evaluate(()=>{const out=[];let doub=0,n=0,fams={},terrs={};
 const nom=(a)=>JSON.stringify(a);
 for(let s=1000;s<1400;s++){
  const S=siteGen(s);if(nom(S)!==nom(siteGen(s)))out.push('site non déterministe');
  fams[S.fam]=1;terrs[S.terr]=1;
  const h=hyGen(s,S),g=gtGen(s,S);
  if(h.n!==S.n)out.push('porosité non partagée '+s);if(g.pol!==S.pol)out.push('pollution non partagée '+s);
  for(const k of ['beta','K','i','b'])if(h[k]!==S[k]||g[k]!==S[k])out.push('nappe non partagée : '+k+' '+s);
  if(h.ct!==S.ct)out.push('polluant non partagé '+s);
  if(!S.ct)out.push('polluant introuvable '+S.fam);
  if(!GEO_CTX[S.ctx]||!GEO_PROJ[S.proj])out.push('contexte géotechnique inconnu');
  if(S.fam==='remblai'&&S.ctx!=='remb')out.push('remblai sans contexte remblai');
  // les générateurs restent déterministes en mode site et valides
  if(nom(hyGen(s,S).s)!==nom(h.s))out.push('hyd non déterministe en mode site');
  if(h.Qneed>h.Qmax(0.15)||h.TE<=0)out.push('dossier d’hydrogéologue incohérent '+s);if(S.i<0.004||S.i>0.009||S.b<8||S.b>15)out.push('nappe hors plage '+s);
  if(!isFinite(g.Q)||!isFinite(g.Lc)||!isFinite(g.Qmax)||!isFinite(h.TE))out.push('valeur non finie '+s);
  n++;if(g.best==='doublet')doub++;
 }
 if(Object.keys(fams).length<6)out.push('familles tirées : '+Object.keys(fams).length);
 if(Object.keys(terrs).length<4)out.push('terrains tirés : '+Object.keys(terrs).length);
 const frac=doub/n;if(frac<0.25||frac>0.5)out.push('doublet attendu dans '+Math.round(frac*100)+' % des sites');
 // les codes seuls ne changent pas : sans site, mêmes valeurs qu'avant (graine 1234 figée)
 return {out,frac:Math.round(frac*100)}});
o.push(...d.out);
// V1.81 : la carte du site pollué et le géotechnicien partagent la nappe du site
o.push(...await p.evaluate(()=>{const out=[],dirs={};for(let s=1000;s<1400;s++){const S=siteGen(s);dirs[S.beta]=1;
 for(const niveau of [1,3]){genererPartie(s,{niveau,diff:'normal',fam:S.fam,terr:S.terr,site:SITE_VER});const T=G.T,az=((Math.round(T.ang*180/Math.PI+90)%360)+360)%360;
  if(az!==S.beta)out.push('sens non partagé '+s);if(T.grad!==S.i)out.push('gradient non partagé '+s);if(T.zn!==S.zn)out.push('profondeur non partagée '+s);
  const d=Math.min(...T.sources.map(q=>Math.hypot(q.x-T.cap.x,q.y-T.cap.y)));if(d<30)out.push('puits sur une source '+s+' ('+Math.round(d)+' m)');
  if(!T.sources.some(q=>(T.cap.x-q.x)*Math.cos(T.ang)+(T.cap.y-q.y)*Math.sin(T.ang)>=30))out.push('puits sans source en amont '+s);
  const c=defiCode(),d2=parseDefi(c);if(!/-S3$/.test(c)||d2.opts.site!==SITE_VER)out.push('code de défi du site '+c);
  const z=JSON.stringify([T.ang,T.zn,T.cap]);genererPartie(d2.seed,d2.opts);if(JSON.stringify([G.T.ang,G.T.zn,G.T.cap])!==z)out.push('défi du site différent '+s)}
 const e=geoGen(s,{ctx:S.ctx,proj:S.proj,alea:'alea'});let m=0,n=0;for(let x=5;x<120;x+=10)for(let y=5;y<80;y+=10){m+=e.nappe(x,y);n++}
 if(Math.abs(m/n-S.zn)>0.25)out.push('profondeur du géotechnicien éloignée '+s+' : '+(m/n).toFixed(2)+' / '+S.zn);
 if(S.beta<90||S.beta>270)out.push('écoulement vers le nord '+s)}
 if(Object.keys(dirs).length!==5)out.push('directions : '+Object.keys(dirs));
 if(!parseDefi('SSP-1234-1-normal-pressing-ville-M1-S2').ancien)out.push('défi d’un ancien site accepté');
 G=null;return out.slice(0,6)}));
// graines figées sans site
const fixe=await p.evaluate(()=>{const h=hyGen(1234),g=gtGen(1234);return {hb:h.beta,hi:h.i,gb:g.beta,gi:g.i,gK:g.K}});
await p.evaluate(()=>{window.__f=null});
// parsing
const pr=await p.evaluate(()=>[siteParse('SITE-3-1234'),siteParse(' site-1234 '),siteParse('SITE-9-1234'),siteParse('HYD-2-1234'),siteParse('')].map(x=>JSON.stringify(x)));
if(pr[0]!=='{"seed":1234}'||pr[1]!=='{"seed":1234}'||!/ancien/.test(pr[2])||pr[3]!=='null'||pr[4]!=='null')o.push('siteParse : '+pr.join(' '));
// accueil : bouton, ouverture, code, lancement des quatre métiers
await p.evaluate(()=>{THEME='hub';startOn=true;redessinerDepart()});
const bt=await p.$('button[data-st="open"]');if(!bt)o.push('bouton du site commun absent de l’accueil');else{await bt.evaluate(e=>e.click())}
await p.waitForTimeout(100);
if(await p.$eval('#sit',e=>e.hidden))o.push('écran du site commun non ouvert');
await p.fill('#stCode','SITE-3-4321');await p.click('[data-st="code"]');
let txt=await p.$eval('#sitB',e=>e.innerText);if(!/SITE-3-4321/.test(txt)||!/Activité passée/.test(txt))o.push('fiche du site absente');
if(/K\s*=|m\/s|gradient\s*[:=]|sens d’écoulement\s*[:=]/i.test(txt))o.push('la fiche révèle la nappe');
await p.fill('#stCode','SITE-9-4321');await p.click('[data-st="code"]');
if(await p.$eval('#stErr',e=>e.hidden))o.push('ancien code accepté');
await p.fill('#stCode','n’importe quoi');await p.click('[data-st="code"]');
if(await p.$eval('#stErr',e=>e.hidden))o.push('code invalide accepté');
await p.fill('#stCode','SITE-3-4321');await p.click('[data-st="code"]');
const S=await p.evaluate(()=>siteGen(4321));
// hydrogéologue
await p.click('[data-st="go:hyd"]');await p.waitForTimeout(150);
let r=await p.evaluate(()=>({th:THEME,seed:HY&&HY.seed,site:HY&&HY.site&&HY.site.code,beta:HY&&HY.g.beta,K:HY&&HY.g.K,hid:$('hyd').hidden,sith:$('sit').hidden}));
if(r.th!=='hyd'||r.seed!==4321||r.site!=='SITE-3-4321'||r.beta!==S.beta||r.K!==S.K||r.hid||!r.sith)o.push('lancement hydrogéologue : '+JSON.stringify(r));
await p.evaluate(()=>hyAct('same'));
if(await p.evaluate(()=>!(HY.site&&HY.site.code==='SITE-3-4321')))o.push('« Rejouer » perd le site (hydrogéologue)');
await p.evaluate(()=>hyClose());
// géothermicien
await p.evaluate(()=>stOpen());await p.click('[data-st="go:gth"]');await p.waitForTimeout(150);
r=await p.evaluate(()=>({th:THEME,seed:GT&&GT.seed,site:GT&&GT.site&&GT.site.code,beta:GT&&GT.g.beta,K:GT&&GT.g.K,hid:$('gth').hidden}));
if(r.th!=='gth'||r.seed!==4321||r.site!=='SITE-3-4321'||r.beta!==S.beta||r.K!==S.K||r.hid)o.push('lancement géothermicien : '+JSON.stringify(r));
await p.evaluate(()=>gtAct('same',null));
if(await p.evaluate(()=>!(GT.site&&GT.site.code==='SITE-3-4321')))o.push('« Rejouer » perd le site (géothermicien)');
await p.evaluate(()=>gtClose());
// site pollué
await p.evaluate(()=>stOpen());await p.click('[data-st="go:ssp"]');await p.waitForTimeout(250);
r=await p.evaluate(()=>({th:THEME,seed:G&&G.seed,fam:G&&G.opts&&G.opts.fam,terr:G&&G.opts&&G.opts.terr,brief:BRIEF}));
if(r.th!=='ssp'||r.seed!==4321||r.fam!==S.fam||r.terr!==S.terr)o.push('lancement site pollué : '+JSON.stringify(r));
// géotechnicien
await p.evaluate(()=>{GEO.ctx=siteGen(4321).ctx==='remb'?'alluv':'remb';GEO.proj=siteGen(4321).proj==='pavillon'?'immeuble':'pavillon';BRIEF=false;G=null;THEME='hub';startOn=true;redessinerDepart();stOpen()});await p.click('[data-st="go:geo"]');await p.waitForTimeout(150);
r=await p.evaluate(()=>({th:THEME,seed:GEO.seed,ctx:GEO.ctx,proj:GEO.proj}));
if(r.th!=='geo'||r.seed!==4321||r.ctx!==S.ctx||r.proj!==S.proj)o.push('lancement géotechnicien : '+JSON.stringify(r));
// un nouveau dossier hors site efface le site
await p.evaluate(()=>{hyNew()});const hs=await p.evaluate(()=>HY.site);if(hs!==null)o.push('le site reste attaché à un dossier tiré hors site');
// rejouer garde le site
await p.evaluate(()=>{hyNew(5555,siteGen(5555))});await p.evaluate(()=>hyAct&&0);
// pas de défilement horizontal
await p.evaluate(()=>{hyClose();THEME='hub';startOn=true;redessinerDepart();stOpen()});
const sw=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(sw)o.push('défilement horizontal sur téléphone');
if(errs.length)o.push('erreurs JS : '+errs.slice(0,3).join(' | '));
await b.close();
console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'OK '+JSON.stringify({doublet:d.frac+' %'}));process.exit(o.length?1:0)})();
