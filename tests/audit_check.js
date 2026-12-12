// Audit géotechnique : table de causalité complète et rapports cohérents avec le sol caché, sur 1 600 parties.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={n:0,tout:0,faux:[0,0,0,0,0],fl:{},al:{},nmax:0};
  for(const a of ['lentille','poche','nappe','aucun']){const t=GEO_CAUS[a];if(Object.keys(t).length!==4)pb.push('table incomplète '+a);
    const gs=Object.values(t).map(x=>x.g);if(a!=='aucun'&&!(Math.max(...gs)>=2))pb.push(a+' : aucune méthode n’échoue');if(a==='aucun'&&!(Math.max(...Object.values(t).map(x=>x.s))>=3))pb.push('aucun : la sur-conception doit coûter cher');if(!(Math.min(...gs)<=1))pb.push(a+' : aucune méthode ne réussit');
    for(const m of Object.values(t))if(!m.liv||!m.dix||!m.gl||!m.sl)pb.push('case vide '+a)}
  if(geoMeilleure('aucun')!=='sup')pb.push('sans aléa, la meilleure méthode doit être superficielle');
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(const alea of ['alea',...GEO_CTX[ctx].aleas,'aucun'])for(let seed=1000;seed<1040;seed++){
    const o={seed,ctx,proj,alea},A=auditGen(o),B=auditGen(o);st.n++;
    if(JSON.stringify(A.claims)!==JSON.stringify(B.claims)||JSON.stringify(A.sond)!==JSON.stringify(B.sond)){pb.push('non déterministe '+A.code);continue}
    const g=A.g,al=g.alea.type;st.al[al]=(st.al[al]||0)+1;st.fl[A.flavor]=(st.fl[A.flavor]||0)+1;st.nmax=Math.max(st.nmax,A.sond.length);
    if(A.sond.length<2||A.sond.length>12)pb.push('nombre de sondages '+A.sond.length+' '+A.code);
    for(const s of A.sond){if(s.x<0||s.y<0||s.x>g.dom.w||s.y>g.dom.h)pb.push('sondage hors site '+A.code);if(Math.abs(s.log[s.log.length-1].bottom-GEO_PROF)>0.11)pb.push('log incomplet '+A.code)}
    if(A.claims.length!==5||A.claims.some(c=>typeof c.ok!=='boolean'||!c.why||!c.txt))pb.push('affirmation invalide '+A.code);
    const lith=A.sond.some(s=>s.vu);
    if(A.flavor==='ignoree'&&(al==='lentille'||al==='poche')&&!(lith&&A.claims[1].ok===false))pb.push('ignorée sans preuve dans les logs '+A.code);
    if(A.flavor==='lacune'&&(lith||A.maxd<=GEO_MAILLE||A.claims[3].ok))pb.push('lacune incohérente '+A.code);
    if(A.flavor==='sain'&&al!=='aucun'&&al!=='nappe'&&(!lith||!A.claims[1].ok))pb.push('rapport sain mais anomalie mal signalée '+A.code);
    if(al==='nappe'&&A.flavor==='ignoree'&&A.claims[0].ok)pb.push('nappe oubliée non détectable '+A.code);
    if(al==='aucun'&&A.claims[0].ok===false)pb.push('nappe fausse sans aléa '+A.code);
    A.claims.forEach((c,i)=>{if(!c.ok)st.faux[i]++});if(A.claims.every(c=>c.ok))st.tout++;
    // une relecture parfaite donne 100, une relecture inversée donne 0
    ADT=A;A.rep={};A.claims.forEach((c,i)=>A.rep[i]=c.ok?'ok':'ko');if(auScore()!==100)pb.push('score parfait faux '+A.code);
    A.claims.forEach((c,i)=>A.rep[i]=c.ok?'ko':'ok');if(auScore()!==0)pb.push('score inversé faux '+A.code);
  }
  return {pb:pb.slice(0,8),n:pb.length,st};
});
const st=r.st;const pc=x=>x/st.n;
const probs=r.pb.slice();if(pc(st.tout)<0.03||pc(st.tout)>0.5)probs.push('part de rapports entièrement justes hors bornes : '+(100*pc(st.tout)).toFixed(0)+' %');
st.faux.forEach((x,i)=>{if(pc(x)<0.05)probs.push('l’affirmation '+(i+1)+' est fausse dans moins de 5 % des parties')});
if(!st.fl.sain||!st.fl.ignoree||!st.fl.lacune)probs.push('saveur manquante '+JSON.stringify(st.fl));
if(r.n||probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+st.n+' audits cohérents ; affirmations fausses '+st.faux.map(x=>(100*x/st.n).toFixed(0)+' %').join(' / ')+' ; rapports entièrement justes '+(100*pc(st.tout)).toFixed(0)+' % ; sondages au plus '+st.nmax+' ;',f);await b.close()})();
