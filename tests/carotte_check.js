// Carotte flash : une seule bonne réponse sans ambiguïté, plages disjointes, déterminisme, répétition espacée.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={series:0,lec:{}};
  // plages disjointes deux à deux
  for(const a of CF_SOLS)for(const c of CF_SOLS)if(a<c){const x=GEO_QC[a],y=GEO_QC[c];if(!(x[1]<y[0]||y[1]<x[0]))pb.push('plages de qc qui se recouvrent : '+a+' et '+c)}
  // chaque phrase de description n'appartient qu'à un seul sol
  const toutes=[];for(const id of CF_SOLS)for(const d of GEO_DESC[id])toutes.push([id,d]);
  for(const [i,d] of toutes)if(toutes.filter(x=>x[1]===d).length!==1)pb.push('phrase partagée '+d);
  for(const id of CF_SOLS)if(GEO_DESC[id].length<3)pb.push('moins de trois phrases pour '+id);
  for(let niv=1;niv<=3;niv++)for(let seed=1000;seed<1060;seed++){
    let C;try{C=cfGen(niv,seed)}catch(e){pb.push('échec génération n'+niv+' '+seed+' '+e.message);continue}
    st.series++;const C2=cfGen(niv,seed);
    if(JSON.stringify(C.qs.map(q=>[q.txt,q.opts.map(o=>o.lab)]))!==JSON.stringify(C2.qs.map(q=>[q.txt,q.opts.map(o=>o.lab)])))pb.push('non déterministe n'+niv+' '+seed);
    if(C.qs.length!==10)pb.push('nombre de questions '+C.qs.length);
    const cnt={};C.qs.forEach(q=>cnt[q.cle]=(cnt[q.cle]||0)+1);if(Object.values(cnt).some(v=>v>3))pb.push('plus de trois questions sur le même élément n'+niv+' '+seed);
    C.qs.forEach((q,i)=>{
      if(q.opts.length!==4)pb.push('options ≠ 4');
      if(q.opts.filter(o=>o.ok).length!==1)pb.push('pas exactement une bonne réponse n'+niv+' '+seed+' q'+i);
      if(new Set(q.opts.map(o=>o.lab)).size!==4)pb.push('options en double n'+niv+' '+seed+' q'+i);
      if(q.t==='desc'){const mon=GEO_DESC[q.cle].filter(d=>q.txt.includes(d));if(mon.length!==2)pb.push('deux indices du bon sol attendus '+q.txt);
        for(const [id,d] of toutes)if(id!==q.cle&&q.txt.includes(d))pb.push('indice d’un autre sol dans la question '+q.txt)}
      if(q.t==='qc'){const v=parseFloat(q.txt.match(/qc = ([\d,]+) MPa/)[1].replace(',','.')),dans=CF_SOLS.filter(k=>v>=GEO_QC[k][0]&&v<=GEO_QC[k][1]);
        if(dans.length!==1||dans[0]!==q.cle)pb.push('qc ambigu '+v+' pour '+q.cle+' : '+dans)}
      if(q.t==='qcinv'){const dans=q.opts.map(o=>{const v=parseFloat(o.lab.match(/([\d,]+) MPa/)[1].replace(',','.'));return CF_SOLS.filter(k=>v>=GEO_QC[k][0]&&v<=GEO_QC[k][1])});
        dans.forEach((d,j)=>{if(d.length!==1||d[0]!==q.opts[j].k)pb.push('valeur de qc mal rattachée '+q.opts[j].lab)});
        if(q.opts.filter((o,j)=>dans[j][0]===q.cle).length!==1)pb.push('plusieurs valeurs plausibles')}
      if(q.t==='lec'){const L=q.L;if(!L){pb.push('lecture sans site');return}const t=L.g.alea.type;st.lec[t]=(st.lec[t]||0)+1;
        if(t!==q.cle||!q.opts.find(o=>o.ok&&o.k===t))pb.push('réponse de lecture incohérente '+q.cle);
        const ep=(l,id)=>l.filter(a=>a.id===id).reduce((z,a)=>z+a.bottom-a.top,0),idM=L.g.C.mesure,d=ep(L.l2,idM)-ep(L.l1,idM);
        if(t==='lentille'&&d<1.5-1e-6)pb.push('lentille peu lisible '+d);
        if(t==='nappe'&&!(L.e1<=L.doc-0.5&&L.e2<=L.doc-0.5))pb.push('nappe peu lisible');
        if((t==='aucun'||t==='lentille'||t==='poche')&&(Math.abs(L.e2-L.doc)>0.4||Math.abs(L.e1-L.doc)>0.4))pb.push('eau ambiguë pour '+t);
        if(t==='aucun'&&Math.abs(d)>1+1e-6)pb.push('coupes trop différentes sans aléa');
        if(t==='poche'&&!L.l2.some(a=>a.id==='poche'))pb.push('poche absente de S2')}
    });
    // jeu parfait
    CF=C;C.qs.forEach((q,i)=>{cfAct('fa',q.opts.findIndex(o=>o.ok));cfAct('fn','0')});
    if(!C.fin||cfScore()!==10)pb.push('jeu parfait ≠ 10 n'+niv+' '+seed);
  }
  // répétition espacée : un élément raté souvent revient plus souvent
  localStorage.removeItem(CF_KEY);
  let base=0,pondere=0;const faibles={argile:{ok:0,ko:9}};
  for(let s=0;s<200;s++){base+=cfGen(1,s).qs.filter(q=>q.cle==='argile').length;pondere+=cfGen(1,s,faibles).qs.filter(q=>q.cle==='argile').length}
  if(pondere<=base*1.25)pb.push('la pondération des erreurs ne change rien ('+base+' contre '+pondere+')');
  // mémoire locale
  localStorage.removeItem(CF_KEY);CF=cfGen(1,5);const q0=CF.qs[0];cfAct('fa',q0.opts.findIndex(o=>!o.ok));const m=cfMem();
  if(!m[q0.cle]||m[q0.cle].ko!==1)pb.push('erreur non mémorisée');
  const nb=CF.i;cfAct('fa','0');cfAct('fn','0');if(CF.i!==nb+1)pb.push('passage à la question suivante');
  const reps=CF.rep.length;cfAct('fa','0');if(CF.rep.length===reps&&CF.rep[CF.i-1]===undefined)pb.push('?');
  localStorage.removeItem(CF_KEY);
  return {pb:[...new Set(pb)].slice(0,8),st,base,pondere}});
if(r.pb.length||errs.length){console.error('ÉCHEC',r.pb,errs);process.exit(1)}
for(const t of ['lentille','poche','nappe','aucun'])if(!r.st.lec[t]){console.error('aléa jamais interrogé',t);process.exit(1)}
console.log('OK : '+r.st.series+' séries cohérentes ; lectures '+JSON.stringify(r.st.lec)+' ; argile '+r.base+' → '+r.pondere+' questions avec pondération ;',f);await b.close()})();
