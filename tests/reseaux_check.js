// V1.67 : plans des réseaux enterrés et aériens, classes de précision, conséquences selon la sensibilité du réseau.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const d=await p.evaluate(()=>{
 const out=[];let avec=0,n=0,cl={A:0,B:0,C:0},sens=0,tot=0;
 for(let s=1000;s<1300;s++){genererPartie(s,{niveau:2,diff:'normal',fam:'alea',terr:s%3===0?'reseaux':s%3===1?'ville':'campagne'});n++;
  const A=G.site.aeriens,A2=(genererPartie(s,{niveau:2,diff:'normal',fam:'alea',terr:G.opts.terr}),G.site.aeriens);if(JSON.stringify(A)!==JSON.stringify(A2))out.push('aériens non déterministes '+s);
  if(A.length)avec++;if(A.length>2)out.push('trop de lignes aériennes');
  for(const r of G.site.reseaux){const dd=Math.hypot(r.dx,r.dy),c=dd<1?'A':dd<2?'B':'C';if(r.cl!==c)out.push('classe '+r.cl+' pour un décalage de '+dd.toFixed(2)+' m');cl[r.cl]++;if(dd>PREC[r.cl]+1e-9)out.push('décalage supérieur à la précision annoncée');tot++;if(!!r.sens!==(r.id==='gaz'||r.id==='elec'))out.push('sensibilité incohérente '+r.id)}
  for(const a of A){if(!a.sens)out.push('ligne aérienne non sensible')}
 }
 if(avec<40||avec>260)out.push('proportion de sites avec lignes aériennes : '+avec+' / '+n);
 for(const k in cl)if(cl[k]<20)out.push('classe '+k+' trop rare '+cl[k]);
 // le site ne dépend pas des réseaux aériens
 for(let s=2000;s<2030;s++){genererPartie(s,{niveau:2,diff:'normal',fam:'alea',terr:'alea'});const a=JSON.stringify(G.T.sources.map(x=>[x.x,x.y,x.emit]));const sav=G.site.aeriens;G.site.aeriens=[];if(a!==JSON.stringify(G.T.sources.map(x=>[x.x,x.y,x.emit])))out.push('sources dépendantes');G.site.aeriens=sav}
 // conséquences : réseau ordinaire, réseau sensible, ligne aérienne, rien
 genererPartie(7,{niveau:2,diff:'normal',fam:'alea',terr:'reseaux'});
 const pt=r=>[(r.pts[0][0]+r.pts[1][0])/2+r.dx,(r.pts[0][1]+r.pts[1][1])/2+r.dy];
 const sensR=G.site.reseaux.find(r=>r.sens),ordR=G.site.reseaux.find(r=>!r.sens);
 G.site.aeriens=[{id:'t',nom:'Ligne électrique aérienne',pts:[[10,10],[10,200]],sens:true}];
 const cons=(x,y)=>{G.budget=20000;G.jours=12;G.mob=true;G.dict=true;G.prog={S:2,P:1,A:0,est:3000};G.pk=['hct'];G.pending={outil:'sondage',x,y,z:3};const b0=G.budget,j0=G.jours;try{valider()}catch(e){return {err:String(e)}}return {db:b0-G.budget,dj:j0-G.jours}};
 const r1=cons(...pt(sensR)),r2=cons(...pt(ordR)),r3=cons(10,100);let cl2=null;for(let x=120;x<290&&!cl2;x+=5)for(let y=20;y<220;y+=5){if(!reseauFrappe(x,y)){cl2=[x,y];break}}
 const r4=cons(...cl2);
 const hist=a=>a.err?a.err:a.db+'/'+a.dj;
 return {out,avec,n,r:[r1,r2,r3,r4],cl,sensR:sensR&&sensR.id,ordR:ordR&&ordR.id}});
o.push(...d.out);
const [r1,r2,r3,r4]=d.r;
for(const r of d.r)if(r.err)o.push('erreur de forage simulé '+r.err);
if(!r1.err&&(r1.db<5000||r1.dj!==3+0&&r1.dj<3))o.push('réseau sensible : '+JSON.stringify(r1));
if(!r2.err&&(r2.db>3000||r2.dj>2))o.push('réseau ordinaire : '+JSON.stringify(r2));
if(!r3.err&&r3.db<5000)o.push('ligne aérienne sans conséquence : '+JSON.stringify(r3));
if(!r4.err&&r4.db>5000)o.push('forage hors réseau pénalisé trop fort : '+JSON.stringify(r4));
// interface : achat du plan aérien
await p.evaluate(()=>{setTheme('ssp');nouvelle(5,{niveau:2,diff:'normal',terr:'reseaux',fam:'alea'});BRIEF=false;startOn=false;refresh()});
await p.click('[data-tab="mission"]');await p.waitForTimeout(200);
if(!await p.evaluate(()=>!!document.querySelector('[data-prep="air"]')&&!!document.querySelector('[data-prep="dict"]')))o.push('boutons des plans absents');
const b0=await p.evaluate(()=>G.budget);await p.click('[data-prep="air"]');await p.waitForTimeout(150);
const e=await p.evaluate(()=>({air:G.plAir,b:G.budget,txt:document.getElementById('prep').innerText}));
if(!e.air||b0-e.b!==120)o.push('achat du plan aérien : '+JSON.stringify({air:e.air,coût:b0-e.b}));
await p.click('[data-prep="dict"]');await p.waitForTimeout(150);
const t2=await p.evaluate(()=>document.getElementById('prep').innerText);
if(!/classe [ABC]/.test(t2))o.push('classes de précision non affichées après la DICT');
// sauvegarde et reprise
const sv=await p.evaluate(()=>{sauver();return !!JSON.parse(localStorage.getItem('ssp_save')).plAir});
if(!sv)o.push('plan aérien non sauvegardé');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'reseaux_check OK ('+f+') '+JSON.stringify({aeriens:d.avec+'/'+d.n,classes:d.cl}));process.exit(o.length?1:0)})();
