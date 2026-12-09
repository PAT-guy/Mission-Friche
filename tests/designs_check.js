// Vérifie que chaque source de pollution a un dessin propre et que tous les dessins s'exécutent à toutes les époques, de jour et de nuit.
const {chromium}=require('playwright');const fs=require('fs');
const f=fs.readdirSync(__dirname+'/..').filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const sans=[],bad=[];
  for(const fam of Object.values(FAMILLES))for(const t of fam.sources){if(t.forme!=='ellipse'&&!dessinKey({id:t.id,nom:t.nom}))sans.push(t.id)}
  for(const t of DECOYS){if(t.forme==='rond'&&!dessinKey({id:'d'+t.nom,nom:t.nom}))sans.push('decoy:'+t.nom)}
  const cv=document.createElement('canvas');cv.width=cv.height=300;const c=cv.getContext('2d');let n=0;
  const noms=[];for(const fam of Object.values(FAMILLES))for(const t of fam.sources)noms.push({id:t.id,nom:t.nom,w:t.w,h:t.h,forme:t.forme});
  for(const t of DECOYS)noms.push({id:'d'+t.nom,nom:t.nom,w:t.w,h:t.h,forme:t.forme});
  for(const e of [1955,1985,2015])for(const dk of [false,true])for(const t of noms){if(t.forme==='ellipse')continue;try{dessinInst(c,Object.assign({x:100,y:100},t),e,dk);n++}catch(x){bad.push(t.id+':'+x.message)}}
  return {sans,bad,n}});
if(r.sans.length||r.bad.length||errs.length){console.error('ÉCHEC',JSON.stringify(r),errs);process.exit(1)}
console.log('OK : '+r.n+' dessins exécutés, toutes les sources ont un dessin propre,',f);await b.close()})();
