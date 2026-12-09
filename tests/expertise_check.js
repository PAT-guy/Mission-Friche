// Expertise d'un sinistre : cause toujours présente sous le bâtiment, découvrable par un sondage, indices cohérents, notation monotone.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={n:0,epais:0,epaisN:0,types:{}};
  const play=(E,x,y)=>{EXP=E;expAct('xs',Math.floor(x/EXP_CELL)+'-'+Math.floor(y/EXP_CELL))};
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(const alea of ['alea',...GEO_CTX[ctx].aleas,'aucun'])for(let seed=1000;seed<1030;seed++){
    const o={seed,ctx,proj,alea},E=expGen(o),F=expGen(o),A=E.A;st.n++;st.types[A.type]=(st.types[A.type]||0)+1;
    if(JSON.stringify([E.constat,E.fis,E.E0.log,E.bat])!==JSON.stringify([F.constat,F.fis,F.E0.log,F.bat])){pb.push('non déterministe '+E.code);continue}
    if(!['lentille','poche','nappe'].includes(A.type)){pb.push('pas de cause '+E.code);continue}
    if(!(A.x>=E.bat.x&&A.x<=E.bat.x+E.bat.w&&A.y>=E.bat.y&&A.y<=E.bat.y+E.bat.h))pb.push('cause hors du bâtiment '+E.code);
    if(A.type!=='nappe'&&(E.E0.vu||E.E0.d<E.R+12))pb.push('E0 voit ou frôle la cause '+E.code);
    if(A.type!=='nappe'&&E.fis.length!==6)pb.push('désordres non tracés '+E.code);
    if(A.type==='nappe'&&E.fis.length)pb.push('désordres localisés pour une nappe '+E.code);
    if(A.type!=='nappe'&&!E.fis.every(q=>q.x>=E.bat.x&&q.x<=E.bat.x+E.bat.w&&q.y>=E.bat.y&&q.y<=E.bat.y+E.bat.h))pb.push('désordre hors du bâtiment '+E.code);
    // jeu parfait : un sondage sur la cause, bon diagnostic, bonne réparation
    play(E,A.x,A.y);const s=E.sond[0];
    if(!s){pb.push('sondage non posé '+E.code);continue}
    if(A.type!=='nappe'&&!s.vu)pb.push('un sondage sur la cause ne la voit pas '+E.code);
    if(A.type==='poche'&&!s.log.some(l=>l.id==='poche'))pb.push('poche absente du log '+E.code);
    if(A.type==='nappe'&&!(E.g.doc.nappe-s.eau>=0.5))pb.push('nappe non lisible '+E.code);
    if(A.type==='lentille'){const ep=l=>l.filter(a=>a.id===E.g.C.mesure).reduce((q,a)=>q+a.bottom-a.top,0);st.epaisN++;if(ep(s.log)>=ep(E.E0.log)+0.3)st.epais++}
    expAct('xd',A.type);expAct('xr',Object.keys(EXP_REM[A.type]).sort((a,c)=>EXP_REM[A.type][c]-EXP_REM[A.type][a])[0]);
    const S=expScore();if(S.total!==100)pb.push('jeu parfait différent de 100 : '+S.total+' '+E.code);
    // mauvais diagnostic : jamais plus de 50
    const autre=A.type==='lentille'?'poche':'lentille';EXP.diag=autre;if(expScore().total>50)pb.push('mauvais diagnostic trop récompensé '+E.code);
    // sans sondage utile (loin de la cause) : pas de points de reconnaissance
    if(A.type!=='nappe'){const G2=expGen(o);EXP=G2;expAct('xs',Math.floor(G2.E0.x/EXP_CELL)+'-'+Math.floor(G2.E0.y/EXP_CELL));if(expScore().rec!==0&&G2.sond[0].d>=2*G2.R)pb.push('reconnaissance créditée sans sondage utile '+E.code)}
    // plafond de sondages
    const H=expGen(o);EXP=H;for(let i=0;i<9;i++)expAct('xs',i+'-0');if(H.sond.length!==EXP_MAX)pb.push('plafond de sondages '+H.sond.length);
    // rendu impossible sans diagnostic
    const I=expGen(o);EXP=I;expAct('xs','1-1');expAct('xok','0');if(I.rendu)pb.push('rendu sans diagnostic');
  }
  return {pb:[...new Set(pb)].slice(0,8),n:pb.length,st}});
const probs=r.pb.slice();const st=r.st;
if(st.epaisN&&st.epais/st.epaisN<0.8)probs.push('lentille : l’argile n’est plus épaisse que dans E0 que dans '+(100*st.epais/st.epaisN).toFixed(0)+' % des cas');
for(const k of ['lentille','poche','nappe'])if(!st.types[k])probs.push('type de cause jamais tiré : '+k);
if(r.n||probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+st.n+' sinistres cohérents ; argile plus épaisse que E0 dans '+(100*st.epais/st.epaisN).toFixed(0)+' % des lentilles ; causes '+JSON.stringify(st.types)+' ;',f);await b.close()})();
