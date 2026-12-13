// Où forer ? : barème cohérent, une stratégie raisonnable bat nettement le hasard, garde-fous de phase.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[];let n=0,gagne=0,tot=0,sumG=0,sumR=0,max100=0,types={};
  const cell=(x,y)=>({X:Math.floor(x/OF_CELL),Y:Math.floor(y/OF_CELL)});
  const poser=(x,y)=>{const c=cell(x,y);ofAct('os',c.X+'-'+c.Y)};
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(const alea of ['alea',...GEO_CTX[ctx].aleas])for(let seed=2000;seed<2012;seed++){
    const o={seed,ctx,proj,alea};n++;
    OF=ofGen(o);types[OF.A.type]=(types[OF.A.type]||0)+1;
    if(OF.A.type==='aucun')pb.push('aléa nul dans Où forer '+OF.code);
    // garde-fous de phase
    ofAct('ook','0');if(OF.rendu)pb.push('rendu en phase 1 '+OF.code);
    ofAct('op','0');if(OF.phase!==1)pb.push('phase 2 sans sondage '+OF.code);
    for(let i=0;i<8;i++)ofAct('os',i+'-0');
    if(OF.sond.length!==OF_P1)pb.push('phase 1 doit plafonner à '+OF_P1+' : '+OF.sond.length+' '+OF.code);
    ofAct('op','0');for(let i=0;i<8;i++)ofAct('os',i+'-3');
    if(OF.sond.length!==OF_MAX)pb.push('plafond total '+OF.sond.length+' '+OF.code);
    ofAct('ou','0');if(OF.sond.length!==OF_MAX-1)pb.push('annulation sans effet '+OF.code);
    // stratégie raisonnable : maillage glouton sur l'emprise (3 puis jusqu'à 3), sans connaître l'aléa
    const g=OF.g,cand=[];for(const e of g.emprises)for(let x=e.x+1;x<e.x+e.w;x+=4)for(let y=e.y+1;y<e.y+e.h;y+=4)cand.push({x,y});
    const choisir=(pts,k)=>{for(let t=0;t<k;t++){let best=null,bd=-1;for(const c of cand){let d=1e9;for(const q of pts)d=Math.min(d,Math.hypot(q.x-c.x,q.y-c.y));if(!pts.length)d=Math.hypot(c.x-(g.emprises[0].x+g.emprises[0].w/2),c.y-(g.emprises[0].y+g.emprises[0].h/2))*-1+1e6;if(d>bd){bd=d;best=c}}pts.push(best)}return pts};
    let pts=choisir([],3);
    OF=ofGen(o);pts.forEach(q=>poser(q.x,q.y));ofAct('op','0');
    const D=geoEmpriseDist(g,OF.sond.map(s=>({x:s.x,y:s.y})));
    const sup=D>25?choisir(OF.sond.map(s=>({x:s.x,y:s.y})),1):[];sup.slice(-1).forEach(q=>D>25&&poser(q.x,q.y));
    ofAct('ook','0');if(!OF.rendu)pb.push('rendu impossible '+OF.code);
    const sg=ofScore();sumG+=sg.total;if(sg.total>=100)max100++;
    if(sg.total!==sg.det+sg.cov+sg.sob+sg.doc)pb.push('total incohérent '+OF.code);
    if(sg.total<0||sg.total>100)pb.push('score hors bornes '+OF.code);
    // tirage aléatoire de 6 sondages dans le domaine
    const rg=mulberry(seed*3+9);OF=ofGen(o);
    for(let i=0;i<3;i++)poser(rg()*120,rg()*80);ofAct('op','0');for(let i=0;i<3;i++)poser(rg()*120,rg()*80);ofAct('ook','0');
    const sr=ofScore();sumR+=sr.total;tot++;if(sg.total>sr.total)gagne++;
    // la détection doit dépendre de la position des sondages
    if(OF.A.type==='lentille'||OF.A.type==='poche'){
      const A=OF.A;OF=ofGen(o);poser(A.x,A.y);poser(A.x+(A.x>60?-30:30),A.y);ofAct('ook','0');const sa=ofScore();if(!sa.vu||sa.det!==40)pb.push('sondage sur l’anomalie : détection attendue 40, obtenu '+sa.det+' '+OF.code);
      OF=ofGen(o);const R=OF.R,fx=A.x>60?3:117,fy=A.y>40?3:77;if(Math.hypot(fx-A.x,fy-A.y)>2*R+5){poser(fx,fy);poser(fx+(fx<60?10:-10),fy);ofAct('ook','0');if(ofScore().det!==0)pb.push('sondages loin de l’anomalie : détection attendue 0, obtenu '+ofScore().det+' '+OF.code)}
    }
    // un sondage unique ne doit pas rafler le score
    OF=ofGen(o);poser(g.emprises[0].x+1,g.emprises[0].y+1);ofAct('op','0');ofAct('ook','0');
    if(ofScore().total>60)pb.push('un seul sondage score trop haut '+ofScore().total+' '+OF.code);
  }
  // V1.51 : zones peu informées sans fuite de l'aléa, leçons véridiques et muettes en mode dossier, lien de retour
  const z={pas:0,vides:0,pleines:0,lecons:{poche:0,ecart:0,eau:0,ref:0,neutre:0}};
  for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(let seed=2000;seed<2008;seed++){
    const al=GEO_CTX[ctx].aleas;const sites=al.map(a=>ofGen({seed,ctx,proj,alea:a}));
    if(sites.some(F=>JSON.stringify(F.g.emprises)!==JSON.stringify(sites[0].g.emprises)))continue;
    z.pas++;const e=sites[0].g.emprises[0],pts=[{x:e.x+2,y:e.y+2},{x:e.x+e.w-2,y:e.y+e.h-2}];
    const zs=sites.map(F=>JSON.stringify(ofZones(F.g.emprises,pts)));
    if(new Set(zs).size!==1)pb.push('zones dépendantes de l’aléa '+sites[0].code);
    if(ofZones(sites[0].g.emprises,[]).length!==0)pb.push('zones sans aucun sondage');
    const D=geoEmpriseDist(sites[0].g,pts),n=ofZones(sites[0].g.emprises,pts).length;
    if(D>GEO_MAILLE+4&&n===0)pb.push('zone manquante alors que la maille est dépassée de '+D.toFixed(1));
    if(D<=GEO_MAILLE-4&&n>0)pb.push('zone signalée alors que la maille est tenue ('+D.toFixed(1)+')');
    if(n===0)z.vides++;else z.pleines++;
    // leçons
    for(const F of sites){const c=F.g.C;for(let k=0;k<6;k++){const x=5+((seed*7+k*23)%110),y=5+((seed*11+k*17)%70);OF=F;ofAct('os',Math.floor(x/OF_CELL)+'-'+Math.floor(y/OF_CELL));}
      F.sond.forEach((s,i)=>{const t=ofLecon(F,i);if(!t){pb.push('leçon vide');return}
        const ep=(q,id)=>q.log.filter(a=>a.id===id).reduce((v,a)=>v+a.bottom-a.top,0),idM=F.g.C.mesure,prev=F.sond.slice(0,i);
        if(/Remblai lâche/.test(t)){z.lecons.poche++;if(!s.log.some(a=>a.id==='poche'))pb.push('leçon « remblai lâche » fausse')}
        else if(/très différente/.test(t)){z.lecons.ecart++;const m=prev.reduce((v,q)=>v+ep(q,idM),0)/prev.length;if(Math.abs(ep(s,idM)-m)<1.5-1e-6)pb.push('leçon d’écart d’épaisseur fausse')}
        else if(/^Eau à/.test(t)){z.lecons.eau++;if(!(s.eau<=F.g.doc.nappe-0.5))pb.push('leçon d’eau fausse')}
        else if(/^Premier sondage/.test(t)){z.lecons.ref++;if(i!==0)pb.push('« premier sondage » mal placé')}
        else{z.lecons.neutre++;if(i===0)pb.push('leçon neutre sur le premier sondage')}
        if(/lentille|nappe plus haute|aucun aléa|hasard/i.test(t))pb.push('la leçon nomme l’aléa : '+t)});
      const Fd=ofGen({seed,ctx,proj,alea:'alea'});Fd.dossier=true;OF=Fd;ofAct('os','3-3');ofAct('os','9-9');if(ofLecon(Fd,0)||ofLecon(Fd,1))pb.push('leçon non muette en mode dossier');}
  }
  // lien de retour et version
  setTheme('geo');GEO={seed:2000,ctx:'alluv',proj:'pavillon',alea:'alea'};geoAct('mode:forer');
  const th=geoTheme();if(!/<a href="https:\/\/github\.com\/PAT-guy\/Mission-Friche\/issues\/new\?title=[^"]+" target="_blank" rel="noopener">Faire un retour/.test(th)||th.includes('<!--')||!th.includes(encodeURIComponent('Version : '+GEO_VER)))pb.push('lien de retour absent ou incomplet');
  if(/\bundefined\b|NaN/.test(geoRetourUrl()))pb.push('lien de retour invalide');
  if(!geoRetourUrl().includes(encodeURIComponent(OF.code)))pb.push('le code du mode manque au lien de retour');
  return {pb:[...new Set(pb)].slice(0,8),n,gagne,tot,moyG:sumG/tot,moyR:sumR/tot,max100,types,z}});
const probs=r.pb.slice();const part=r.gagne/r.tot;
if(part<0.8)probs.push('la stratégie raisonnable ne bat le hasard que dans '+(100*part).toFixed(0)+' % des cas');
if(r.moyG<65)probs.push('la bonne stratégie plafonne à '+r.moyG.toFixed(0)+' en moyenne');
if(r.z.pas<20||!r.z.vides||!r.z.pleines)probs.push('zones : échantillon insuffisant '+JSON.stringify(r.z));
for(const k of ['poche','ecart','eau','ref','neutre'])if(!r.z.lecons[k])probs.push('leçon jamais produite : '+k);
if(!r.types.nappe||!r.types.lentille||!r.types.poche)probs.push('aléa jamais tiré '+JSON.stringify(r.types));
if(probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+r.n+' campagnes ; stratégie raisonnable '+r.moyG.toFixed(0)+' / 100 contre hasard '+r.moyR.toFixed(0)+' ; elle bat le hasard dans '+(100*part).toFixed(0)+' % des cas ; aléas '+JSON.stringify(r.types)+' ;',f);await b.close()})();
