// V1.66 : mini-jeux S (polluant et source), U (compatible avec l'usage), B (blanc ou vrai résultat).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const d=await p.evaluate(()=>{
 const out=[],rr={S:{},U:{},B:{}};
 const gens={S:mjGenS,U:mjGenU,B:mjGenB};
 for(const k of ['S','U','B'])for(let s=1000;s<1400;s++){
  const g=gens[k](s),g2=gens[k](s);if(JSON.stringify(g)!==JSON.stringify(g2))out.push(k+' non déterministe '+s);
  if(g.length!==5)out.push(k+' : '+g.length+' questions');
  g.forEach((q,i)=>{
   if(new Set(q.opts).size!==q.opts.length)out.push(k+' options en double '+s+'/'+i);
   if(!(q.rep>=0&&q.rep<q.opts.length))out.push(k+' bonne réponse hors liste '+s);
   rr[k][q.rep]=(rr[k][q.rep]||0)+1;
   if(!/^[^—]*$/.test(q.why+q.head+q.opts.join('')))out.push(k+' tiret cadratin');
   if(k==='U'){const K=COMPOSES[q.m.c],S=K.seuils.S,v=q.m.v,t=v<=S[0]?0:v<=S[1]?1:v<=S[2]?2:3;if(t!==q.rep)out.push('U verdict faux '+s+'/'+i+' '+q.m.c+' '+v)}
   if(k==='B'){const m=q.m,t=m.b===null?0:m.b<m.ld?0:m.b<0.3*m.v?0:m.b<m.v?1:2;if(t!==q.rep)out.push('B verdict faux '+s+'/'+i)}
   if(k==='S'&&!q.head.includes('<b>'))out.push('S sans énoncé');
  });
  if(k==='S'){const heads=g.map(q=>q.head);if(new Set(heads).size!==5)out.push('S activité répétée '+s)}
 }
 for(const k in rr)for(let i=0;i<(k==='U'?4:k==='B'?3:3);i++)if(!rr[k][i]||rr[k][i]<150)out.push(k+' : réponse '+i+' trop rare ('+(rr[k][i]||0)+')');
 for(const b of BANQ_S){if(b.bad.includes(b.rep))out.push('banque S : mauvaise réponse = bonne '+b.act);if(!COMPOSES[b.rep])out.push('composé inconnu '+b.rep);if(b.bad.length<2)out.push('banque S : trop peu de distracteurs')}
 return out});
o.push(...d);
// parcours : réponses toutes justes, puis toutes fausses
for(const k of ['S','U','B']){
 const sc=await p.evaluate(async k=>{const res={};for(const mode of ['ok','ko']){mjNew(k,4321);for(let i=0;i<5;i++){const g=MJ.gen[MJ.i],pick=mode==='ok'?g.rep:(g.rep+1)%g.opts.length;mjAct('ansQ',{dataset:{i:String(pick)}});mjAct('nextQ')}res[mode]=MJ.score}return res},k);
 if(sc.ok!==100)o.push(k+' : bonnes réponses = '+sc.ok);if(sc.ko!==0)o.push(k+' : mauvaises réponses = '+sc.ko);
}
// interface : carte, bouton, code, défi du jour
await p.evaluate(()=>{setTheme('ssp')});await p.reload();await p.evaluate(()=>setTheme('ssp'));await p.waitForTimeout(200);
await p.click('[data-mj="open"]');await p.waitForTimeout(200);
for(const k of ['S','U','B'])if(!await p.evaluate(k=>!!document.querySelector('[data-mj="new'+k+'"]'),k))o.push('carte '+k+' absente');
await p.click('[data-mj="newU"]');await p.waitForTimeout(150);
if(!await p.evaluate(()=>document.querySelectorAll('#mjAns button').length===4))o.push('U : 4 réponses attendues');
await p.click('#mjAns button:nth-child(1)');await p.waitForTimeout(100);
if(!await p.evaluate(()=>!document.getElementById('mjFb').hidden))o.push('pas de correction affichée');
const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)o.push('débordement horizontal '+ov);
const days=await p.evaluate(()=>new Set([0,1,2,3,4,5,6,7].map(d=>MJ_KINDS[d%MJ_KINDS.length])).size);if(days!==8)o.push('défi du jour : '+days+' types sur 8');
await p.evaluate(()=>mjHome());await p.fill('#mjCode','MJ-B-1234');await p.click('[data-mj="code"]');await p.waitForTimeout(150);
if(await p.evaluate(()=>!MJ||MJ.type!=='B'||MJ.seed!==1234))o.push('code MJ-B-1234 non reconnu');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'minijeux_check OK ('+f+')');process.exit(o.length?1:0)})();
