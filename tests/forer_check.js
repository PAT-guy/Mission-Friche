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
  return {pb:[...new Set(pb)].slice(0,8),n,gagne,tot,moyG:sumG/tot,moyR:sumR/tot,max100,types}});
const probs=r.pb.slice();const part=r.gagne/r.tot;
if(part<0.8)probs.push('la stratégie raisonnable ne bat le hasard que dans '+(100*part).toFixed(0)+' % des cas');
if(r.moyG<65)probs.push('la bonne stratégie plafonne à '+r.moyG.toFixed(0)+' en moyenne');
if(!r.types.nappe||!r.types.lentille||!r.types.poche)probs.push('aléa jamais tiré '+JSON.stringify(r.types));
if(probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+r.n+' campagnes ; stratégie raisonnable '+r.moyG.toFixed(0)+' / 100 contre hasard '+r.moyR.toFixed(0)+' ; elle bat le hasard dans '+(100*part).toFixed(0)+' % des cas ; aléas '+JSON.stringify(r.types)+' ;',f);await b.close()})();
