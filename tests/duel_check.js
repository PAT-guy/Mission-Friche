// Duel de rapports : un seul rapport fiable, une seule erreur grave dans l'autre, nommée sans ambiguïté, ordre équilibré.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={n:0,aBon:0,mains:{},types:{}};
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(const alea of ['alea',...GEO_CTX[ctx].aleas,'aucun'])for(let seed=1000;seed<1030;seed++){
    const o={seed,ctx,proj,alea};let D,E;
    try{D=duelGen(o);E=duelGen(o)}catch(e){pb.push('échec de génération '+e.message+' '+JSON.stringify(o));continue}
    st.n++;const al=D.g.alea.type;st.types[al]=(st.types[al]||0)+1;st.mains[D.main]=(st.mains[D.main]||0)+1;
    if(JSON.stringify([D.A.claims,D.B.claims,D.bonId,D.main])!==JSON.stringify([E.A.claims,E.B.claims,E.bonId,E.main])){pb.push('non déterministe '+D.code);continue}
    if(D.A.g.code!==D.B.g.code)pb.push('sites différents '+D.code);
    if(!D.good.claims.every(c=>c.ok))pb.push('rapport fiable avec affirmation fausse '+D.code);
    const k=D.bad.claims.map(c=>c.ok);if([0,1,3].filter(i=>!k[i]).length!==1)pb.push('le mauvais rapport n’a pas exactement une erreur grave '+D.code);
    if(!k[2])pb.push('cohésion fausse dans le mauvais rapport '+D.code);
    const idx={nappe:0,anom:1,maille:3}[D.main];if(k[idx])pb.push('erreur principale incohérente '+D.code);
    if((D.bonId==='A'?D.A:D.B)!==D.good)pb.push('rapport fiable mal désigné '+D.code);
    if(D.bonId==='A')st.aBon++;
    if(al==='aucun')pb.push('aléa nul dans un duel '+D.code);
    if(ctx===Object.keys(GEO_CTX)[0]&&proj===Object.keys(GEO_PROJ)[0]&&alea==='alea'){for(let q=5000;q<5600;q++){st.nq=(st.nq||0)+1;if(duelGen({seed:q,ctx,proj,alea}).bonId==='A')st.aq=(st.aq||0)+1}}
    DU=D;D.choix=D.bonId;D.err=D.main;if(duelScore().total!==100)pb.push('jeu parfait différent de 100 '+D.code);
    D.err='cu';if(duelScore().total!==60)pb.push('bonne pioche, mauvaise erreur : attendu 60 '+D.code);
    D.choix=D.bonId==='A'?'B':'A';D.err=D.main;if(duelScore().total!==0)pb.push('mauvais choix doit valoir 0 '+D.code);
    DU=duelGen(o);duelAct('dok','0');if(DU.rendu)pb.push('rendu sans choix '+D.code);
  }
  return {pb:[...new Set(pb)].slice(0,8),n:pb.length,st}});
const st=r.st,probs=r.pb.slice();const part=st.aq/st.nq;
if(part<0.35||part>0.65)probs.push('ordre déséquilibré : le bon rapport est le A dans '+(100*part).toFixed(0)+' % des duels');
for(const m of ['nappe','anom','maille'])if(!st.mains[m])probs.push('erreur jamais tirée : '+m);
if(r.n||probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+st.n+' duels cohérents ; le bon rapport est le A dans '+(100*part).toFixed(0)+' % des cas ; erreurs '+JSON.stringify(st.mains)+' ;',f);await b.close()})();
