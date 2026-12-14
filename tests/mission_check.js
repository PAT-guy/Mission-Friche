// V1.65 : types de mission (suivi, reconversion, cession), page de briefing, verdict de mission comparé à la réalité.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const d=await p.evaluate(()=>{
 const out=[],cnt={suivi:0,reconv:0,cession:0},us={};
 for(let s=1000;s<1600;s++){const m=missionDe(s),m2=missionDe(s);if(JSON.stringify(m)!==JSON.stringify(m2))out.push('mission non déterministe '+s);cnt[m.id]++;if(m.usage)us[m.usage]=(us[m.usage]||0)+1;if((m.id==='reconv')!==!!m.usage)out.push('usage incohérent '+s)}
 for(const k in cnt)if(cnt[k]<120)out.push('type '+k+' trop rare : '+cnt[k]+' / 600');
 for(const k in USAGES)if(!us[k]||us[k]<30)out.push('usage '+k+' trop rare');
 // le site ne dépend pas de la mission ; l'emprise reste dans le site
 let diff=0,hors=0;for(let s=2000;s<2040;s++){genererPartie(s,{niveau:2,diff:'normal',fam:'alea',terr:'alea'});const a=JSON.stringify(G.T.sources.map(x=>[x.x,x.y]));G.miss={id:'cession',usage:null,zone:{cx:50,cy:50,w:70,h:50}};const b2=JSON.stringify(G.T.sources.map(x=>[x.x,x.y]));if(a!==b2)diff++}
 if(diff)out.push('le site change avec la mission');
 for(let s=1000;s<1600;s++){const m=missionDe(s);if(m.id==='suivi'){if(m.zone)out.push('suivi avec emprise');continue}const z=m.zone;if(!z||z.cx-z.w/2<0||z.cx+z.w/2>SITE.L||z.cy-z.h/2<0||z.cy+z.h/2>SITE.H)hors++}
 if(hors)out.push('emprise hors du site ('+hors+')');
 // vérité : monotonie selon l'usage sur une même emprise, répartition des verdicts
 const ord={ok:0,depol:1,lourd:2},vs={ok:0,depol:0,lourd:0};let mono=0,incoh=0,sc={oui:0,non:0},su={oui:0,non:0};
 for(let s=3000;s<3300;s++){genererPartie(s,{niveau:2,diff:'normal',fam:'alea',terr:'alea'});
  const z={cx:150,cy:130,w:40,h:30},res={};for(const u of ['logement','bureaux','logist']){G.miss={id:'reconv',usage:u,zone:z};const v=missionVrai();res[u]=v.v;vs[v.v]++}
  if(ord[res.logement]<ord[res.bureaux]||ord[res.bureaux]<ord[res.logist])mono++;
  const m=missionDe(s);G.miss=m.id==='suivi'?{id:'cession',usage:null,zone:{cx:150,cy:130,w:70,h:50}}:m;
  G.miss={id:'cession',usage:null,zone:{cx:60+(s%180),cy:50+(s%150),w:70,h:50}};const c=missionVrai();sc[c.v]++;
  let sig=false;const zz=G.miss.zone;for(let x=zz.cx-35;x<=zz.cx+35;x+=5)for(let y=zz.cy-25;y<=zz.cy+25;y+=5){const f=champ(x,y,G.T);for(const k of G.T.composes)if(f[vkey(k,'S')]>COMPOSES[k].seuils.S[1])sig=true}
  if((c.v==='oui')!==sig)incoh++;
  G.miss={id:'suivi',usage:null,zone:null};const sv=missionVrai();su[sv.v]++;if((sv.v==='oui')!==puitsVerdict().menace)incoh++}
 if(mono)out.push('verdict de reconversion non monotone selon l’usage ('+mono+')');
 if(incoh)out.push('verdict de cession ou de suivi incohérent ('+incoh+')');
 if(vs.ok<30||vs.depol<30||vs.lourd<30)out.push('verdicts de reconversion mal répartis '+JSON.stringify(vs));
 if(sc.oui<30||sc.non<30)out.push('cession mal répartie '+JSON.stringify(sc));
 if(su.oui<30||su.non<30)out.push('suivi mal réparti '+JSON.stringify(su));
 for(const k in MISSIONS){const M=MISSIONS[k];if(!/^[^—]*$/.test(JSON.stringify(M)))out.push('tiret cadratin dans '+k);if(M.o.length<2)out.push('options '+k)}
 return {out,vs,sc,su,cnt}});
o.push(...d.out);
// parcours : briefing puis jeu, verdict, bilan
await p.evaluate(()=>{localStorage.clear();setTheme('ssp')});await p.reload();await p.evaluate(()=>setTheme('ssp'));await p.waitForTimeout(200);
await p.click('#bGo');await p.waitForTimeout(250);
const a=await p.evaluate(()=>({brief:!!document.getElementById('bBrief')&&document.getElementById('bBrief').offsetParent!==null,game:document.getElementById('game').hidden,nav:document.getElementById('nav').hidden,txt:document.getElementById('start').innerText,mid:G.miss.id,nom:MISSIONS[G.miss.id].nom}));
if(!a.brief)o.push('page de briefing absente');if(!a.game)o.push('le jeu est visible pendant le briefing');if(!a.nav)o.push('la navigation est visible pendant le briefing');
if(!a.txt.includes(a.nom))o.push('nom de mission absent du briefing');
await p.click('#bBrief');await p.waitForTimeout(250);
const g=await p.evaluate(()=>({game:document.getElementById('game').hidden,start:document.getElementById('start').hidden}));
if(g.game||!g.start)o.push('le jeu ne démarre pas après le briefing');
await p.click('[data-tab="mission"]');await p.waitForTimeout(200);
if(!await p.evaluate(()=>!!document.getElementById('missV')&&document.getElementById('missV').offsetParent!==null))o.push('sélecteur de verdict absent de l’onglet Mission');
await p.selectOption('#missV',{index:1});await p.waitForTimeout(150);
if(!await p.evaluate(()=>!!G.mv))o.push('verdict non enregistré');
await p.evaluate(()=>conclure());await p.waitForTimeout(250);
const bl=await p.evaluate(()=>document.getElementById('scoreBar').innerText);
if(!/Mission «/.test(bl)||!/Réalité :/.test(bl))o.push('bilan de mission absent : '+bl.slice(0,120));
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'mission_check OK ('+f+') '+JSON.stringify({cnt:d.cnt,reconv:d.vs,cession:d.sc,suivi:d.su}));process.exit(o.length?1:0)})();
