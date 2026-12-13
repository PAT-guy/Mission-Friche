// V1.62 : accueil téléphone en « ombre » : trois métiers visibles d'emblée, mission du jour, aucun débordement.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];
for(const w of [320,360,390,430,768]){
 const ctx=await b.newContext({viewport:{width:w,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(300);
 if(errs.length)o.push(w+' : erreur '+errs[0]);
 const r=await p.evaluate(()=>{const q=s=>document.querySelector(s);const bt=['geo','hyd','ssp'].map(t=>q('.cpT [data-theme="'+t+'"]'));
  const rc=bt.map(x=>x&&x.getBoundingClientRect());const vis=bt.map(x=>x&&x.offsetParent!==null);
  const ov=[];for(let i=0;i<3;i++)for(let j=i+1;j<3;j++){const a=rc[i],c=rc[j];if(a&&c&&a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom)ov.push(i+'/'+j)}
  const sc=q('.cpT').getBoundingClientRect();
  return {vis,h:rc.map(x=>x&&Math.round(x.height)),ov,dedans:rc.every(x=>x&&x.left>=sc.left-1&&x.right<=sc.right+1&&x.bottom<=sc.bottom+1),
   jour:!!q('.cpTj [data-cp^="go:"]'),svg:!!q('.cpT svg[role="img"]'),sw:document.documentElement.scrollWidth-innerWidth,
   tel:/téléphone/.test(document.body.innerText),coupeVisible:!!(q('.cpOnly')&&q('.cpOnly').offsetParent)}});
 if(r.vis.includes(false)||r.vis.includes(null))o.push(w+' : un métier non visible');
 if(r.h.some(x=>x<44))o.push(w+' : cible tactile < 44 px '+r.h);
 if(r.ov.length)o.push(w+' : boutons qui se chevauchent '+r.ov);
 if(!r.dedans)o.push(w+' : bouton hors de l’illustration');
 if(!r.jour)o.push(w+' : mission du jour absente');
 if(!r.svg)o.push(w+' : illustration absente');
 if(r.sw>0)o.push(w+' : débordement horizontal '+r.sw);
 if(!r.tel)o.push(w+' : mention « téléphone » absente');
 if(r.coupeVisible)o.push(w+' : la coupe de bureau est visible sur téléphone');
 if(w===390){
  // lancement des trois métiers
  for(const [t,test] of [['geo',()=>THEME==='geo'],['hyd',()=>THEME==='hyd'],['ssp',()=>THEME==='ssp']]){
   await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(200);await p.click('.cpT [data-theme="'+t+'"]');
   if(!await p.evaluate(test))o.push('bouton '+t+' : thème non ouvert');}
  await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(200);await p.click('.cpTj [data-cp^="go:"]');
  if(await p.evaluate(()=>THEME)==='hub')o.push('mission du jour : rien ne se lance');
  // les descriptions restent accessibles
  await p.evaluate(()=>setTheme('hub'));await p.waitForTimeout(200);
  if(!await p.evaluate(()=>!!document.querySelector('details.cpDet [data-theme="ssp"]')))o.push('descriptions des métiers perdues');
 }
 await ctx.close();}
// bureau : la coupe, pas l'ombre
const c2=await b.newContext({viewport:{width:1280,height:800}});const p2=await c2.newPage();await p2.goto('file://'+path.resolve(__dirname,'..',f));await p2.evaluate(()=>localStorage.clear());await p2.reload();await p2.waitForTimeout(300);
if(await p2.evaluate(()=>{const e=document.querySelector('.cpT');return !!(e&&e.offsetParent)}))o.push('1280 : l’ombre téléphone est visible sur bureau');
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'coupe_tel_check OK ('+f+')');process.exit(o.length?1:0)})();
