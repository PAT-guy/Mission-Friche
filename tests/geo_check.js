// Contrôle du générateur géotechnique : déterminisme, ordre des couches, plages de paramètres, aléas sous les emprises.
// Usage : node tests/geo_check.js [fichier.html]   (Playwright requis)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const dir=path.join(__dirname,'..');
const fichier=path.resolve(process.argv[2]||fs.readdirSync(dir).filter(f=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]}).pop());
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
  const err=[];p.on('pageerror',e=>err.push(e.message));
  await p.goto('file://'+fichier);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const bad=[];let n=0;const cnt={};
    const snap=g=>JSON.stringify([g.emprises,g.alea,g.sol,g.doc,g.couches(30,30),g.nappe(30,30),g.topo(30,30)]);
    for(const ctx of Object.keys(GEO_CTX)) for(const proj of Object.keys(GEO_PROJ)) for(const alea of ['alea','aucun',...GEO_CTX[ctx].aleas]) for(let s=1;s<=60;s++){
      n++;const g=geoGen(s,{ctx,proj,alea}),tag=`${ctx}/${proj}/${alea}/${s}`;
      cnt[g.alea.type]=(cnt[g.alea.type]||0)+1;
      if(snap(g)!==snap(geoGen(s,{ctx,proj,alea})))bad.push('non déterministe '+tag);
      // emprises dans le domaine et sans chevauchement
      g.emprises.forEach((e,i)=>{if(e.x<0||e.y<0||e.x+e.w>g.dom.w||e.y+e.h>g.dom.h)bad.push('emprise hors domaine '+tag);
        g.emprises.forEach((f,j)=>{if(j>i&&e.x<f.x+f.w&&f.x<e.x+e.w&&e.y<f.y+f.h&&f.y<e.y+e.h)bad.push('emprises qui se chevauchent '+tag)})});
      // couches ordonnées, épaisseurs positives, nappe sous le terrain
      for(const [x,y] of [[5,5],[60,40],[115,75],[30,60]]){const L=g.couches(x,y);
        for(let i=0;i<L.length;i++){if(!(L[i].bottom>L[i].top))bad.push('couche d\'épaisseur nulle '+tag);if(i&&Math.abs(L[i].top-L[i-1].bottom)>1e-9)bad.push('couches non jointives '+tag)}
        if(!(g.nappe(x,y)>0&&g.nappe(x,y)<L[L.length-1].top))bad.push('nappe hors du profil '+tag)}
      // plages de paramètres
      for(const id in g.sol){const d=GEO_SOL[id];for(const k in g.sol[id]){const v=g.sol[id][k];if(!(v>=d[k][0]-0.01&&v<=d[k][1]+0.01))bad.push(`paramètre ${id}.${k} hors plage ${tag}`)}}
      // aléa sous une emprise, et visible dans le profil
      const A=g.alea;
      if(A.type!=='aucun'&&A.type!=='nappe'||A.type==='nappe'){if(!g.emprises.some(e=>A.x>=e.x&&A.x<=e.x+e.w&&A.y>=e.y&&A.y<=e.y+e.h))bad.push('aléa hors emprise '+tag)}
      if(A.type==='lentille'){if(!(A.A>=2.4&&A.A<=4.6))bad.push('amplitude de lentille hors plage '+tag);if(!(A.sigma>=5.9&&A.sigma<=10.1))bad.push('étendue de lentille hors plage '+tag);const a=g.couches(A.x,A.y).find(l=>l.id==='argile'),b0=g.couches(A.x,A.y,true).find(l=>l.id==='argile');if(!(a.bottom-a.top-(b0.bottom-b0.top)>=A.A*0.99))bad.push('lentille invisible '+tag)}
      if(A.type==='poche'){if(g.at(A.x,A.y,0.5)!=='poche')bad.push('poche absente au centre '+tag);if(g.at(A.x+A.rayon+2,A.y,0.5)==='poche')bad.push('poche hors rayon '+tag);if(g.at(A.x,A.y,A.prof+0.5)==='poche')bad.push('poche trop profonde '+tag)}
      if(A.type==='nappe'&&!(g.doc.nappe-g.nappe(A.x,A.y)>=0.4))bad.push('nappe réelle pas plus haute que l\'annonce '+tag);
      if(A.type!=='nappe'&&Math.abs(g.doc.nappe-g.nappe(A.x,A.y))>0.7)bad.push('nappe annoncée trop éloignée de la réalité '+tag);
    }
    return {n,bad:bad.slice(0,12),nb:bad.length,cnt}});
  await b.close();
  const tous=r.bad.concat(err.map(e=>'erreur JS : '+e));
  if(r.nb||err.length){console.error('ÉCHEC ('+(r.nb+err.length)+')\n'+tous.join('\n'));process.exit(1)}
  console.log('OK : '+r.n+' sites générés cohérents ; aléas tirés '+JSON.stringify(r.cnt));
})();
