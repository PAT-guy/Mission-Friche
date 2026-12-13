// V1.59 : méthodes de forage dans Où forer ? (pelle, tarière, pénétromètre, destructif, carottier).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());
const r=await p.evaluate(()=>{const pb=[],st={n:0,ebo:0,refus:0,manque:0,vu:0,sites:0};
 const cell=(x,y)=>[Math.floor(x/OF_CELL),Math.floor(y/OF_CELL)];
 const poser=(x,y)=>{const c=cell(x,y);ofAct('os',c[0]+'-'+c[1])};
 const contigu=(L,lim,tag)=>{if(!L.length){pb.push('log vide '+tag);return}if(L[0].top!==0)pb.push('log qui ne commence pas à 0 '+tag);for(let i=0;i<L.length;i++){if(L[i].bottom<=L[i].top)pb.push('couche vide '+tag);if(i&&Math.abs(L[i].top-L[i-1].bottom)>1e-6)pb.push('trou dans le log '+tag)}if(Math.abs(L[L.length-1].bottom-lim)>0.051)pb.push('log qui ne finit pas à la limite '+tag+' '+L[L.length-1].bottom+' '+lim)};
 if(Object.keys(OF_METH).length!==5)pb.push('5 méthodes attendues');
 for(const ctx of Object.keys(GEO_CTX))for(const proj of ['pavillon','immeuble'])for(let seed=4000;seed<4030;seed++){
  const o={seed,ctx,proj,alea:'alea'};st.n++;
  const F0=ofGen(o);if(F0.meth!==undefined)pb.push('méthodes présentes hors du mode '+F0.code);
  OF=ofGen(o,false,true);const F=OF,g=F.g,A=F.A;
  // verrou : pas de sondage sans méthode
  poser(60,40);if(F.sond.length)pb.push('sondage posé sans méthode '+F.code);
  ofAct('om','inconnue');if(F.mc)pb.push('méthode inconnue acceptée');
  // propriétés des journaux sur 12 positions
  const r0=mulberry(seed*5+1);
  for(let i=0;i<12;i++){const x=+(r0()*118+1).toFixed(1),y=+(r0()*78+1).toFixed(1),nap=+g.nappe(x,y).toFixed(1),full=geoLog(g,x,y);st.sites++;
   for(const m of Object.keys(OF_METH)){const M=ofLogM(g,m,x,y),tag=m+' '+F.code+' '+x+','+y;
    contigu(M.log,M.lim,tag);
    if(m==='carot'){if(JSON.stringify(M.log)!==JSON.stringify(full.filter(l=>l.bottom-l.top>1e-9).map(l=>({id:l.id,top:l.top,bottom:l.bottom}))))pb.push('carottier infidèle '+tag);if(M.eau!==nap)pb.push('carottier : eau inexacte '+tag)}
    if(m==='pelle'){if(M.lim>4+1e-9||M.lim>nap+1e-9)pb.push('pelle : limite dépassée '+tag);if(nap>=4&&M.eau!==null)pb.push('pelle : eau mesurée sans l’atteindre '+tag);if(nap<4&&M.eau!==nap)pb.push('pelle : eau non lue '+tag)}
    if(m==='tariere'){if(M.lim>7+1e-9)pb.push('tarière : plus de 7 m '+tag);if(M.log.some(l=>Math.abs(l.top*2-Math.round(l.top*2))>1e-6))pb.push('tarière : limites non arrondies à 0,5 '+tag);
      if(M.arret==='eboulement'){st.ebo++;const sous=full.find(l=>l.top<=nap+0.5&&l.bottom>nap+0.5);if(!sous||!OF_NONCOH.includes(sous.id)||Math.abs(M.lim-(nap+0.5))>0.051)pb.push('éboulement injustifié '+tag)}
      if(M.arret==='prof'&&M.lim!==7)pb.push('tarière : arrêt prof à '+M.lim)}
    if(m==='cpt'){if(M.eau!==null)pb.push('pénétromètre : eau mesurée '+tag);if(M.log.some(l=>l.id==='grave'||l.id==='subs'))pb.push('pénétromètre : traverse la grave '+tag);
      if(M.log.some(l=>l.qc<GEO_QC[l.id][0]||l.qc>GEO_QC[l.id][1]))pb.push('pénétromètre : qc hors plage '+tag);
      const dur=full.find(l=>l.id==='grave'||l.id==='subs');if(dur){if(M.arret!=='refus'||M.lim!==dur.top)pb.push('pénétromètre : refus mal placé '+tag);st.refus++}}
    if(m==='destr'){if(M.log.some(l=>Math.abs(l.top-Math.round(l.top))>1e-6||(l.bottom<M.lim-1e-6&&Math.abs(l.bottom-Math.round(l.bottom))>1e-6)))pb.push('destructif : limites non rondes '+tag);if(M.log.slice(0,-1).some(l=>l.bottom-l.top<1-1e-6))pb.push('destructif : couche fine conservée '+tag);if(Math.abs(M.eau*2-Math.round(M.eau*2))>1e-6)pb.push('destructif : eau trop précise '+tag)}}}
  // visibilité de l'anomalie selon la méthode
  if(A.type==='lentille'||A.type==='poche'){
   for(const m of Object.keys(OF_METH)){OF=ofGen(o,false,true);ofAct('om',m);poser(A.x,A.y);const s=OF.sond[0];if(!s){pb.push('sondage non posé sur l’anomalie');continue}
    const M=ofLogM(OF.g,m,s.x,s.y),ab=M.full.filter(l=>l.id===OF.g.C.mesure).reduce((z,l)=>Math.max(z,l.bottom),0);
    const geom=s.d<OF.R,att=geom&&(A.type==='poche'?M.log.some(l=>l.id==='poche'):M.lim>=ab-1e-6);
    if(s.vu!==att)pb.push('visibilité incohérente '+m+' '+OF.code);if(s.vuG!==geom)pb.push('vuG incohérent');
    if(m==='carot'&&geom&&!s.vu)pb.push('le carottier doit voir l’anomalie '+OF.code);
    if(m==='carot'&&s.vu)st.vu++;if(geom&&!s.vu)st.manque++;
    if(m==='pelle'&&A.type==='lentille'&&s.vu)pb.push('la pelle ne devrait pas voir une lentille profonde '+OF.code)}}
  // score : nappe lue seulement par une méthode qui mesure l'eau
  if(A.type==='nappe'){OF=ofGen(o,false,true);ofAct('om','cpt');poser(50,40);ofAct('op','0');poser(70,40);ofAct('ook','0');if(ofScore().det!==0)pb.push('détection de nappe avec le seul pénétromètre '+OF.code);
   OF=ofGen(o,false,true);ofAct('om','carot');poser(50,40);ofAct('op','0');poser(70,40);ofAct('ook','0');if(ofScore().det!==40)pb.push('détection de nappe avec le carottier '+OF.code)}
  // sobriété selon le coût
  OF=ofGen(o,false,true);ofAct('om','tariere');poser(30,30);poser(60,30);poser(90,30);ofAct('op','0');ofAct('om','carot');poser(30,60);poser(60,60);ofAct('ook','0');
  const S=ofScore(),cout=ofCout(OF);if(cout!==9)pb.push('coût attendu 9, obtenu '+cout);if(S.det>=15&&S.sob!==10)pb.push('sobriété à coût 9 : '+S.sob);
  if(S.total!==S.det+S.cov+S.sob+S.doc)pb.push('total incohérent '+OF.code);
  OF=ofGen(o,false,true);ofAct('om','pelle');poser(30,30);poser(60,30);ofAct('op','0');ofAct('ook','0');const S2=ofScore();if(S2.det>=15&&S2.sob!==15)pb.push('sobriété à coût 2 : '+S2.sob);
  // leçons honnêtes
  OF=ofGen(o,false,true);ofAct('om','cpt');poser(30,30);if(!/pénétromètre/i.test(ofLecon(OF,0)))pb.push('leçon du pénétromètre');
  OF=ofGen(o,false,true);ofAct('om','pelle');poser(30,30);poser(60,50);for(let i=0;i<2;i++){const l=ofLecon(OF,i);if(/Épaisseur de/.test(l))pb.push('leçon sur l’épaisseur à partir de logs tronqués '+OF.code)}
  const ss=OF.sond[0];if(ss.arret==='eau'&&!/incomplet/.test(ofLecon(OF,0)))pb.push('log arrêté sur la nappe sans mention d’incomplétude');
 }
 if(st.ebo<20)pb.push('trop peu d’éboulements testés : '+st.ebo);if(st.refus<50)pb.push('trop peu de refus : '+st.refus);if(st.manque<10)pb.push('trop peu d’anomalies manquées par la méthode : '+st.manque);
 return {pb:[...new Set(pb)].slice(0,8),st}});
 const pb=[...r.pb];
 const u=await p.evaluate(()=>{const o=[];setTheme('geo');GEO={seed:4002,ctx:'alluv',proj:'pavillon',alea:'lentille'};geoAct('mode:forer');geoAct('dt:0');geoAct('dt:0');
  let t=document.body.innerText;
  if(!/Méthode de forage/.test(t)||!/Aucune méthode choisie/.test(t))o.push('panneau de méthode absent');
  if(document.querySelectorAll('[data-geo^="os:"]').length)o.push('cases accessibles sans méthode');
  if(document.querySelectorAll('[data-geo^="om:"]').length!==5)o.push('5 méthodes attendues à l’écran');
  geoAct('om:cpt');geoAct('os:12-8');const A=OF.A;geoAct('om:tariere');geoAct('os:6-4');
  t=document.getElementById('start').innerText;
  if(!/Pénétromètre/.test(t)||!/qc ≈/.test(t))o.push('log du pénétromètre sans qc');
  if(!/non mesurée/.test(t))o.push('eau « non mesurée » absente');
  // pas de fuite : les couches sous la limite d'arrêt ne sont pas nommées dans le log affiché
  const nom=id=>id==='subs'?OF.g.C.subs:GEO_SOL[id].nom;
  for(const s of OF.sond){if(s.m==='cpt')continue;const cell=[...document.querySelectorAll('tbody tr')].find(tr=>tr.innerText.includes(s.id+'\n')||tr.innerText.startsWith(s.id));if(!cell)continue;
   for(const l of s.full.filter(l=>l.top>=s.lim-1e-9))if(!s.log.some(q=>q.id===l.id)&&cell.innerText.includes(nom(l.id)))o.push('couche non atteinte nommée dans le log '+s.id+' '+l.id)}
  geoAct('op:0');geoAct('os:18-10');geoAct('ook:0');t=document.body.innerText;
  if(!/Ce que tes méthodes ont montré ou manqué/.test(t))o.push('bilan des méthodes absent');
  if(!/Coût total/.test(t))o.push('coût total absent du bilan');
  return o});
 pb.push(...u);
 const dw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(dw>1)pb.push('débordement horizontal : '+dw+' px');
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC methodes_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : '+r.st.n+' sites, '+r.st.sites+' positions, '+r.st.ebo+' éboulements, '+r.st.refus+' refus, '+r.st.manque+' anomalies manquées par la méthode ; '+f)})();
