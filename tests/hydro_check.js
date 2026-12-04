// Vérifie la cohérence physique du mode Hydrogéologue sur 5000 dossiers.
// Usage : node tests/hydro_check.js [fichier.html]   (Playwright requis)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const dir=path.join(__dirname,'..');
const fichier=path.resolve(process.argv[2]||fs.readdirSync(dir).filter(f=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]}).pop());
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage();
  await p.goto('file://'+fichier);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const bad=[];let flip=0;const N=5000;
    for(let s=1;s<=N;s++){const g=hyGen(s),vt=g.va/365.25*50;
      if(!(g.xa>=g.r50*0.999&&g.xa<=g.r50+vt*1.001))bad.push('xa hors encadrement, graine '+s);
      // sans écoulement naturel, la limite amont retombe sur le rayon volumétrique
      const g0=Object.assign({},g,{va:1e-9});if(Math.abs(hyXa(g0,50)-g.r50)/g.r50>0.01)bad.push('limite sans gradient différente de r50, graine '+s);
      if(g.dedans!==(g.D<=g.xa))bad.push('verdict incohérent, graine '+s);
      if((g.D<=g.r50)!==(g.D<=g.xa))flip++;
      if(!isFinite(g.tt)||g.tt<=0)bad.push('temps de transfert invalide, graine '+s)}
    return {bad:bad.slice(0,10),n:bad.length,flip:flip/N}});
  await b.close();
  if(r.n){console.error('ÉCHEC ('+r.n+')\n'+r.bad.join('\n'));process.exit(1)}
  console.log('OK : 5000 dossiers cohérents ; le gradient change le verdict dedans/dehors pour '+(r.flip*100).toFixed(1)+' % d\'entre eux');
})();
