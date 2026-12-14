// V1.68 : conséquences chiffrées du verdict, choix de technique de dépollution, modèle du site au bilan.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const o=[],errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());await p.reload();
const d=await p.evaluate(()=>{
 const out=[],vus={},tech={};
 for(let s=1;s<=240;s++){nouvelle(s,{niveau:2,diff:'normal',fam:'alea',terr:'alea'});const M=G.miss,v=missionVrai().v;
  const opts=MISSIONS[M.id].o.map(x=>x[0]);
  for(const r of opts.concat([''])){G.mv=r;G.mt='';const c=conseqDe();
    if(r===''){if(!c.vide)out.push('verdict vide non détecté');continue}
    if(r===v&&c.lignes.length)out.push('verdict juste mais conséquence '+M.id+' '+r);
    if(r!==v){vus[M.id+'|'+r+'|'+v]=(vus[M.id+'|'+r+'|'+v]||0)+1;if(!(c.total>0))out.push('verdict faux sans conséquence '+M.id+' '+r+'|'+v)}}
  if(M.id==='reconv'){const tv=techVraie(),rr=missionVrai().rr;
    if((rr>1)!==!!tv)out.push('technique vraie incohérente avec le verdict');
    if(tv){tech[tv.t]=(tech[tv.t]||0)+1;const exp=COMPOSES[tv.c].vol?'venting':tv.rw>1?'pompage':tv.rr>10?'confinement':'excavation';if(exp!==tv.t)out.push('règle de technique');
      G.mv=tv.rr>10?'lourd':'depol';G.mt=tv.t;if(conseqDe().lignes.length&&G.mv===missionVrai().v)out.push('bonne technique pénalisée');
      const mauv=Object.keys(TECHS).find(k=>k!==tv.t);G.mt=mauv;if(G.mv===missionVrai().v&&!(conseqDe().total>0))out.push('mauvaise technique sans conséquence')}}
 }
 return {out,vus,tech}});
o.push(...d.out);
if(Object.keys(d.tech).length<3)o.push('peu de techniques distinctes tirées : '+JSON.stringify(d.tech));
for(const k of ['suivi|non|oui','cession|non|oui','reconv|ok|depol'])if(!d.vus[k])o.push('cas jamais rencontré '+k);
// parcours d'interface : forer rien, rendre un verdict faux, conclure
await p.evaluate(()=>{setTheme('ssp');let s=1;for(;s<400;s++){nouvelle(s,{niveau:2,diff:'normal',fam:'alea',terr:'alea'});if(G.miss.id==='reconv'&&techVraie())break}BRIEF=false;startOn=false;refresh()});
await p.click('[data-tab="mission"]');await p.waitForTimeout(150);
await p.selectOption('#missV','lourd');await p.waitForTimeout(100);
if(!await p.$('#missT'))o.push('sélecteur de technique absent après verdict dépollution');
await p.selectOption('#missV','ok');await p.waitForTimeout(100);
if(await p.$('#missT'))o.push('sélecteur de technique présent pour un verdict sans dépollution');
await p.selectOption('#missV','depol');await p.waitForTimeout(100);await p.selectOption('#missT','venting');
const sv=await p.evaluate(()=>{sauver();const s=JSON.parse(localStorage.getItem('ssp_save'));return [s.mv,s.mt]});
if(sv[0]!=='depol'||sv[1]!=='venting')o.push('verdict ou technique non sauvegardés '+sv);
await p.evaluate(()=>{restaurer()});
const rs=await p.evaluate(()=>[G.mv,G.mt]);
if(rs[0]!=='depol'||rs[1]!=='venting')o.push('verdict ou technique non restaurés '+rs);
await p.evaluate(()=>{conclure()});await p.waitForTimeout(200);
const r=await p.evaluate(()=>({svg:!!document.getElementById('modele'),bleu:!!document.querySelector('#modele rect[fill^="rgba(40"]'),rects:document.querySelectorAll('#modele rect').length,txt:document.getElementById('bilan').innerText}));
if(!r.bleu)o.push('aucune zone de nappe polluée dessinée alors que le panache existe');
if(!r.svg||r.rects<5)o.push('modèle du site absent ou vide ('+r.rects+')');
if(!/Conséquences de ton diagnostic/.test(r.txt))o.push('bloc conséquences absent');
if(!/Technique adaptée ici/.test(r.txt))o.push('technique adaptée non expliquée');
if(!/provisoires/.test(r.txt))o.push('mention « provisoires » absente');
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'conclusion_check OK ('+f+') '+JSON.stringify(d.tech));process.exit(o.length?1:0)})();
