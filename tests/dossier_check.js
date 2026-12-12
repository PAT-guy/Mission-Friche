// Dossier complet G1 à G3 : même site, pas de fuite de la réalité avant le chantier, barèmes, export.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  setTheme('geo');const pb=[],st={n:0,exp:{},fin:[]};
  const txt=h=>{const d=document.createElement('div');d.innerHTML=h;return d.innerText||d.textContent};
  const cell=(x,y)=>Math.floor(x/OF_CELL)+'-'+Math.floor(y/OF_CELL);
  const horsDossier=(h,ph)=>{if(/data-geo="mode:|data-geo="ctx:|data-geo="proj:|data-geo="alea:|data-geo="new:|data-geo="load:|id="geoSeed"/.test(h))pb.push('commande hors dossier visible en phase '+ph)};
  const fuite=h=>{if(/La réalité cachée|Ce que ta campagne a vu|Aléa réel|stroke-dasharray="3 2"|Score : \d+ \/ 100/.test(h))pb.push('fuite de la réalité ou du score en G2')};
  for(const mode of ['parfait','faux'])for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(let seed=4000;seed<4004;seed++){
    GEO={seed,ctx,proj,alea:'alea'};DS=null;geoAct('mode:dossier');st.n++;
    if(!/Commencer le dossier/.test(document.body.innerText))pb.push('accueil absent');
    geoAct('dss:0');if(!DS||DS.phase!==1)pb.push('démarrage');
    horsDossier(geoDossier(),1);
    const exp=dsAttendu();st.exp[exp]=(st.exp[exp]||0)+1;
    if(OF.indice&&exp!==OF.A.type)pb.push('hypothèse attendue ≠ aléa signalé');
    if(!OF.indice&&exp!=='inconnu')pb.push('G1 révèle l’aléa réel alors que les documents sont muets');
    // validation de la justification
    geoAct('d1:'+exp);$('dsTxt').value='trop court';geoAct('d1ok:0');if(DS.g1.rendu)pb.push('justification trop courte acceptée');
    if(!/entre 30 et 140/.test(document.body.innerText))pb.push('message d’erreur absent');
    $('dsTxt').value='x'.repeat(200);geoAct('d1:'+exp);if(DS.g1.txt.length>140)pb.push('texte non borné à 140');
    const mot={lentille:'argile molle sous le bâtiment, risque de tassement différentiel',poche:'ancienne fouille remblayée, remblai lâche à traverser',nappe:'niveau de nappe ancien à vérifier par piézomètre en phase de sondage',inconnu:'aucun indice dans les documents, maille serrée par prudence'}[mode==='parfait'?exp:'lentille'];
    $('dsTxt').value=mode==='parfait'?mot:'je ne sais pas du tout ce qu’il y a sous ce terrain, désolé';
    geoAct('d1:'+(mode==='parfait'?exp:(exp==='lentille'?'poche':'lentille')));geoAct('d1ok:0');
    if(!DS.g1.rendu)pb.push('G1 non rendu');
    const s1=DS.g1.sc.total;if(mode==='parfait'&&s1!==100)pb.push('G1 parfait ≠ 100 : '+s1+' '+exp);if(mode==='faux'&&s1>20)pb.push('G1 faux trop payé '+s1);
    geoAct('dn:0');if(DS.phase!==2)pb.push('passage à G2');
    let h=geoDossier();horsDossier(h,2);
    // G2 : sondages en grille + un sur l'indice si fourni
    const e=OF.g.emprises[0],A=OF.A,pts=[[e.x+2,e.y+2],[e.x+e.w-2,e.y+e.h-2],[e.x+e.w-2,e.y+2],[A.x,A.y],[e.x+2,e.y+e.h-2]];
    const n=mode==='parfait'?5:2;for(let i=0;i<Math.min(3,n);i++)geoAct('os:'+cell(pts[i][0],pts[i][1]));geoAct('op:0');for(let i=3;i<n;i++)geoAct('os:'+cell(pts[i][0],pts[i][1]));geoAct('ook:0');
    if(!OF.rendu)pb.push('reconnaissance non rendue');
    h=geoDossier();fuite(h);horsDossier(h,2);
    if(!/Interprétation de tes sondages/.test(h))pb.push('interprétation absente');
    geoAct('d2ok:0');if(DS.g2.rendu)pb.push('G2 rendu sans choix');
    const ia=dsInterAttendue();geoAct('d2i:'+(mode==='parfait'?ia:(ia==='rien'?'lentille':'rien')));
    const ik=(mode==='parfait'?ia:DS.g2.interp)==='rien'?'aucun':(mode==='parfait'?ia:DS.g2.interp);
    geoAct('d2m:'+(mode==='parfait'?geoMeilleure(ik):'prof'));geoAct('d2ok:0');
    if(!DS.g2.rendu)pb.push('G2 non rendu');
    const S2=DS.g2.sc;if(S2.total!==Math.round(0.6*S2.of+0.2*S2.inter+0.2*S2.meth))pb.push('G2 incohérent');
    if(mode==='parfait'&&(S2.inter!==100||S2.meth!==100))pb.push('G2 parfait : interprétation '+S2.inter+' méthode '+S2.meth);
    if(mode==='faux'&&S2.inter!==0)pb.push('mauvaise interprétation payée');
    fuite(geoDossier());
    geoAct('dn:0');if(DS.phase!==3||!CH)pb.push('passage à G3');
    // G3 : même site, reconnaissance de l'élève, méthode préremplie
    if(CH.g.code!==OF.g.code||JSON.stringify(CH.A)!==JSON.stringify(OF.A))pb.push('G3 sur un autre site');
    if(CH.au.sond!==OF.sond)pb.push('G3 n’utilise pas les sondages de l’élève');
    if(CH.o.m!==DS.g2.meth)pb.push('méthode non reportée en G3');
    h=geoDossier();horsDossier(h,3);if(!/Ton propre rapport G2/.test(h)||/confrère/.test(h))pb.push('libellé G3');
    geoAct('cgo:0');if(CH.ev)geoAct('ce:'+CH.ev.opts[0].id);
    if(!CH.fini)pb.push('chantier non terminé');
    geoAct('dn:0');if(!DS.fin)pb.push('dossier non terminé');
    const tot=Math.round(0.2*s1+0.4*S2.total+0.4*chScore(CH).total);if(dsTotal()!==tot)pb.push('total '+dsTotal()+' ≠ '+tot);
    h=geoDossier();if(!new RegExp('Dossier terminé : '+tot+' / 100').test(h))pb.push('bilan absent');
    const ex=dsExport();if(/undefined|NaN|null/.test(ex))pb.push('export invalide');
    if(!ex.includes(DS.code)||!ex.includes('NOTE FINALE : '+tot)||!ex.includes(DS.g1.txt.trim())||!ex.includes('G3 · CHANTIER'))pb.push('export incomplet');
    if(mode==='parfait')st.fin.push(tot);
    geoAct('dsx:0');if(DS)pb.push('abandon sans effet');
  }
  return {pb:[...new Set(pb)].slice(0,8),st}});
const probs=r.pb.slice();
if(!r.st.exp.inconnu||(!r.st.exp.lentille&&!r.st.exp.poche))probs.push('G1 ne couvre pas tous les cas : '+JSON.stringify(r.st.exp));
if(probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+r.st.n+' dossiers joués de bout en bout ; hypothèses attendues '+JSON.stringify(r.st.exp)+' ; note moyenne en jeu parfait '+Math.round(r.st.fin.reduce((a,x)=>a+x,0)/r.st.fin.length)+' ;',f);await b.close()})();
