// Chantier géotechnique : notation bornée, jeu parfait à 100, précautions qui évitent les surprises, adaptation monotone.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={n:0,strat:0,ev:0,evites:0,types:{}};
  const attendues=['lentille/purge','poche/sup','poche/prof','nappe/sup','nappe/purge','nappe/prof'];
  if(JSON.stringify(Object.keys(CH_EV).sort())!==JSON.stringify(attendues.slice().sort()))pb.push('surprises définies : '+Object.keys(CH_EV).join(', '));
  const run=(o,m,opts,evo)=>{const C=chGen(o);C.o=Object.assign({m,tub:false,rab:false,comp:false},opts||{});CH=C;chAct('cgo','0');if(C.ev){if(!evo)return {C,ev:true};chAct('ce',evo)}return {C,ev:false}};
  const tot=(o,m,opts,evo)=>{const x=run(o,m,opts,evo);return x.C.fini?chScore(x.C):null};
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(const alea of ['alea',...GEO_CTX[ctx].aleas,'aucun'])for(let seed=1000;seed<1020;seed++){
    const o={seed,ctx,proj,alea},A=chGen(o),B=chGen(o);st.n++;const al=A.A.type;st.types[al]=(st.types[al]||0)+1;
    if(JSON.stringify(A.au.claims)!==JSON.stringify(B.au.claims)||A.code!==B.code){pb.push('non déterministe '+A.code);continue}
    const best=geoMeilleure(al);
    // jeu parfait : méthode adaptée, sans précaution inutile
    const P=tot(o,best);if(!P||P.total!==100)pb.push('jeu parfait différent de 100 ('+(P?P.total:'surprise')+') '+al+' '+best+' '+A.code);
    for(const m of Object.keys(GEO_METH))for(const tub of [false,true])for(const rab of [false,true])for(const comp of [false,true]){
      const x=run(o,m,{tub,rab,comp},null);st.strat++;
      const evt=GEO_CAUS[al][m]&&CH_EV[al+'/'+m];
      if(x.ev){st.ev++;const ev=x.C.ev,ts=ev.opts.map(q=>{const y=run(o,m,{tub,rab,comp},q.id);return chScore(y.C)});
        for(const t of ts)if(t.total<0||t.total>100||!Number.isInteger(t.total))pb.push('score hors bornes '+A.code);
        for(let i=1;i<ts.length;i++)if(ts[i].total>ts[i-1].total)pb.push('adaptation non monotone '+al+'/'+m+' '+A.code);
        if(!evt)pb.push('surprise sans définition '+al+'/'+m);
      } else {const t=chScore(x.C);if(t.total<0||t.total>100||!Number.isInteger(t.total))pb.push('score hors bornes '+A.code);
        if(evt&&!(evt.evite&&evt.evite({tub,rab,comp})))pb.push('surprise attendue absente '+al+'/'+m);
        if(evt&&evt.evite&&evt.evite({tub,rab,comp})){st.evites++;if(!x.C||chRun(x.C).g!==1)pb.push('précaution sans effet '+al+'/'+m)}}
    }
    // un mauvais choix non corrigé reste mauvais
    if(al==='lentille'||al==='poche'){const t=tot(o,'sup',null,'continuer');if(t&&t.total>40)pb.push('semelles non corrigées trop bien notées '+t.total+' '+A.code)}
    if(al==='aucun'){const t=tot(o,'prof');if(!t||t.total>75)pb.push('sur-conception trop bien notée '+(t&&t.total)+' '+A.code)}
    // sondage complémentaire : texte non vide, cohérent avec l'aléa
    const I=chIndice(A);if(!I||(al==='nappe'&&!/eau à/.test(I))||(al==='poche'&&!/remblai lâche/.test(I)))pb.push('indice incohérent '+al+' '+A.code);
    // le budget couvre la meilleure méthode
    const rb=chRun(Object.assign(chGen(o),{o:{m:best,tub:false,rab:false,comp:false}}));if(rb.cout>rb.budget)pb.push('budget insuffisant '+A.code);
  }
  return {pb:[...new Set(pb)].slice(0,8),n:pb.length,st}});
const st=r.st,probs=r.pb.slice();
for(const k of ['lentille','poche','nappe','aucun'])if(!st.types[k])probs.push('aléa jamais tiré : '+k);
if(!st.ev||!st.evites)probs.push('aucune surprise ou aucune précaution testée');
if(r.n||probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+st.n+' chantiers, '+st.strat+' stratégies, '+st.ev+' surprises, '+st.evites+' précautions efficaces ;',f);await b.close()})();
