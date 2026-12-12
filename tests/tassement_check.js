// Tassement guidé : calculs recoupés par intégration numérique, leurres distincts, décision cohérente, barème.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={n:0,nul:0,dec:{},proj:{}};
  const play=(T,ok)=>{TS=T;for(let i=0;i<6;i++){const id=TS_ORDRE[T.step];if(typeof geoTassement()!=='string')pb.push('rendu vide');
    if(id==='cc'){tsAct('tv','0');if(ok)T.ans.cc=T.c.Cc}else if(id==='dr')tsAct('to',ok?'double':'simple');else if(id==='dec')tsAct('to',ok?T.dec:Object.keys(TS_DEC).find(k=>k!==T.dec));
    else tsAct('to',String(T.steps[id].findIndex(o=>ok?o.ok:!o.ok)));if(typeof geoTassement()!=='string')pb.push('rendu vide après réponse');tsAct('tn','0')}if(geoTassement().indexOf('Score')<0)pb.push('score absent du rendu final');return tsScore(T)};
  for(let seed=1;seed<=240;seed++)for(const proj of Object.keys(GEO_PROJ)){
    st.n++;const T=tsGen(seed,proj);if(!T){st.nul++;continue}
    const T2=tsGen(seed,proj);if(JSON.stringify([T.code,T.dec,T.steps.s.map(o=>o.lab)])!==JSON.stringify([T2.code,T2.dec,T2.steps.s.map(o=>o.lab)]))pb.push('non déterministe '+seed);
    st.dec[T.dec]=(st.dec[T.dec]||0)+1;st.proj[T.proj]=(st.proj[T.proj]||0)+1;
    const g=T.g,c=T.c,P=T.P;
    // σ'0 recalculée par intégration numérique du poids des terres jusqu'à mi-couche
    let sv=0,zm=c.zm;for(let z=0.005;z<zm;z+=0.01)sv+=g.sol[g.at(P.x,P.y,z)].g*0.01;
    const s0=sv-10*Math.max(0,zm-c.w);
    if(Math.abs(s0-c.s0)>0.04*c.s0+1)pb.push('σ’0 incohérente '+T.code+' : '+s0.toFixed(1)+' contre '+c.s0.toFixed(1));
    const sRef=g.sol.argile.Cc*c.H/(1+g.sol.argile.e0)*Math.log10((s0+c.dq)/s0);
    if(Math.abs(sRef-c.s)>0.05*c.s)pb.push('tassement incohérent '+T.code);
    if(c.s<0.01||c.s>1.5)pb.push('tassement hors plage '+c.s.toFixed(3)+' '+T.code);
    if(Math.abs(c.t90-0.848*(c.H/2)**2/g.sol.argile.cv)>1e-9)pb.push('t90 incohérent '+T.code);
    if(g.at(P.x,P.y,c.zm)!=='argile')pb.push('le milieu de couche n’est pas dans l’argile '+T.code);
    // règle de décision
    const A_=TS_SADM[T.proj];if(T.dec==='accepter'&&c.s>0.8*A_)pb.push('accepter alors que s='+c.s.toFixed(3));
    if(T.dec==='precharger'&&!(c.s>=1.2*A_&&c.t90<=1))pb.push('précharger incohérent '+T.code);
    if(T.dec==='ameliorer'&&!(c.s>=1.2*A_&&c.t90>=3))pb.push('améliorer incohérent '+T.code);
    // options
    for(const id of ['s0','s','t']){const o=T.steps[id];
      if(o.length!==4||o.filter(x=>x.ok).length!==1)pb.push('options '+id+' '+T.code);
      const labs=new Set(o.map(x=>x.lab));if(labs.size!==4)pb.push('libellés en double '+id+' '+T.code);
      const seuil=id==='s0'?1.15:1.3;
      for(let i=0;i<4;i++)for(let j=i+1;j<4;j++){const a=o[i].v,b2=o[j].v;if(Math.max(a,b2)/Math.min(a,b2)<seuil-1e-9)pb.push('options trop proches '+id+' '+T.code)}}
    if(T.pts.length!==4||Math.abs((T.pts[0].e-T.pts[3].e)/Math.log10(8)-c.Cc)>0.01)pb.push('œdomètre incohérent '+T.code);
    // barème
    let S=play(tsGen(seed,proj),true);if(S.tot!==100)pb.push('jeu parfait '+S.tot+' '+T.code);
    S=play(tsGen(seed,proj),false);if(S.tot>20)pb.push('jeu faux trop payé '+S.tot+' '+T.code);
    const T3=tsGen(seed,proj);TS=T3;T3.ans.cc=T3.c.Cc*1.1;if(tsScore(T3).det.cc!==15)pb.push('tolérance 15 % ');T3.ans.cc=T3.c.Cc*1.25;if(tsScore(T3).det.cc!==8)pb.push('tolérance 25 %');T3.ans.cc=T3.c.Cc*1.5;if(tsScore(T3).det.cc!==0)pb.push('Cc très faux payé');
  }
  return {pb:[...new Set(pb)].slice(0,8),st}});
const st=r.st,probs=r.pb.slice();
if(st.nul/st.n>0.05)probs.push('trop de sites introuvables : '+st.nul+' sur '+st.n);
for(const d of ['accepter','precharger','ameliorer'])if(!(st.dec[d]>=0.15*(st.n-st.nul)))probs.push('décision trop rare : '+d+' '+JSON.stringify(st.dec));
if(probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+(st.n-st.nul)+' sites ('+st.nul+' introuvables) ; décisions '+JSON.stringify(st.dec)+' ; projets '+JSON.stringify(st.proj)+' ;',f);await b.close()})();
