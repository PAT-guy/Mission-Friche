// V1.57 : étape DT / DICT dans Où forer ? (réseaux enterrés, classes de précision, investigation complémentaire, accident).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());
const r=await p.evaluate(()=>{const pb=[],st={n:0,cl:{A:0,B:0,C:0},types:{},ic:0,strikes:0,sansSond:0,ok100:0};
 const cell=(x,y)=>[Math.floor(x/OF_CELL),Math.floor(y/OF_CELL)];
 const poser=(x,y)=>{const c=cell(x,y);ofAct('os',c[0]+'-'+c[1])};
 const centre=(X,Y)=>({x:+(X*OF_CELL+OF_CELL/2).toFixed(1),y:+(Y*OF_CELL+OF_CELL/2).toFixed(1)});
 for(const ctx of Object.keys(GEO_CTX))for(const proj of Object.keys(GEO_PROJ))for(let seed=3000;seed<3040;seed++){
  const o={seed,ctx,proj,alea:'alea'};st.n++;
  const F0=ofGen(o);if(F0.res!==undefined||F0.dt!==undefined)pb.push('réseaux présents hors du mode Où forer : '+F0.code);
  OF=ofGen(o,true);const F=OF;
  if(!F.res||F.res.length!==2||F.dt!==0){pb.push('génération des réseaux '+F.code);continue}
  const o2=ofGen(o,true);if(JSON.stringify(o2.res)!==JSON.stringify(F.res))pb.push('réseaux non déterministes '+F.code);
  // le site ne dépend pas des réseaux
  if(JSON.stringify(F0.g.emprises)!==JSON.stringify(F.g.emprises)||F0.A.x!==F.A.x)pb.push('le site change avec les réseaux '+F.code);
  if(F.res[0].t===F.res[1].t)pb.push('deux réseaux du même type '+F.code);
  for(const r of F.res){st.cl[r.cl]++;st.types[r.t]=1;
   if(!['A','B','C'].includes(r.cl)||Math.abs(r.decl-r.c)>r.tol*0.9+1e-6)pb.push('position annoncée hors tolérance '+F.code);
   if(r.c<=0||r.c>=(r.axe==='x'?F.g.dom.w:F.g.dom.h))pb.push('réseau hors du site '+F.code)}
  // verrou : aucun sondage avant la DICT
  poser(60,40);if(F.sond.length)pb.push('sondage posé avant la DT '+F.code);
  ofAct('dt','0');poser(60,40);if(F.sond.length)pb.push('sondage posé avant la DICT '+F.code);
  ofAct('dt','0');if(F.dt!==2)pb.push('DICT non enregistrée '+F.code);ofAct('dt','0');if(F.dt!==2)pb.push('dt dépasse 2');
  // propriété : toute case hors couloir est sûre, avant et après investigation
  const verifie=(etiq)=>{for(let X=0;X<24;X++)for(let Y=0;Y<16;Y++){const c=centre(X,Y);
    const dans=F.res.some(r=>Math.abs(ofCoord(r,c)-r.decl)<ofLarge(r)),touche=F.res.some(r=>Math.abs(ofCoord(r,c)-r.c)<OF_STRIKE);
    if(!dans&&touche){pb.push('case hors couloir qui touche un réseau ('+etiq+') '+F.code);return}}};
  verifie('annoncé');
  // investigation : seulement B et C, passe en A
  F.res.forEach((r,i)=>{const avant=r.cl;ofAct('ic',String(i));
   if(avant==='A'&&(r.ic||r.cl!=='A'))pb.push('investigation sur un réseau déjà en A '+F.code);
   if(avant!=='A'){if(!r.ic||r.cl!=='A'||r.tol!==OF_IC_TOL||Math.abs(r.decl-r.c)>0.3+1e-6)pb.push('investigation mal appliquée '+F.code);st.ic++}});
  verifie('après investigation');
  // scénario 1 : sondages dans les couloirs levés, hors de tout couloir
  const libres=[];for(let X=0;X<24;X++)for(let Y=0;Y<16;Y++){const c=centre(X,Y);if(!F.res.some(r=>Math.abs(ofCoord(r,c)-r.decl)<ofLarge(r)))libres.push(c)}
  if(libres.length>=3){libres.slice(0,2).forEach(c=>poser(c.x,c.y));ofAct('op','0');poser(libres[2].x,libres[2].y);ofAct('ook','0');
   const S=ofScore(),nic=F.res.filter(r=>r.ic).length;
   if(S.touche)pb.push('sondage hors couloir compté comme accident '+F.code);
   if(S.resA!==12||S.resB!==Math.max(0,8-2*nic))pb.push('réseaux : '+S.resA+'/'+S.resB+' attendu 12/'+Math.max(0,8-2*nic)+' '+F.code);
   if(S.total!==S.rec+S.res||S.rec!==Math.round(S.base*0.8))pb.push('total incohérent '+F.code);
   if(S.total<0||S.total>100)pb.push('score hors bornes '+F.code);
   if(S.total>=100)st.ok100++}
  // scénario 2 : un sondage sur le tracé réel d'un réseau = accident, total plafonné à 50
  OF=ofGen(o,true);ofAct('dt','0');ofAct('dt','0');const r0=OF.res[0],cs=[];
  for(let X=0;X<24;X++)for(let Y=0;Y<16;Y++){const c=centre(X,Y);if(Math.abs(ofCoord(r0,c)-r0.c)<OF_STRIKE)cs.push(c)}
  if(cs.length){poser(cs[0].x,cs[0].y);const c2=centre(...cell(cs[0].x>60?20:100,cs[0].y>40?10:70).map(v=>v));ofAct('op','0');poser(c2.x,c2.y);ofAct('ook','0');
   const S=ofScore();if(!S.touche||S.resA!==0||S.resB!==0||S.total>50)pb.push('accident non sanctionné : '+JSON.stringify({t:S.touche,a:S.resA,b:S.resB,tot:S.total})+' '+OF.code);st.strikes++}
  // scénario 3 : sondage dans un couloir non levé sans accident : résB = 0
  OF=ofGen(o,true);ofAct('dt','0');ofAct('dt','0');
  const rB=OF.res.find(r=>r.cl!=='A');
  if(rB){const cs3=[];for(let X=0;X<24;X++)for(let Y=0;Y<16;Y++){const c=centre(X,Y);if(Math.abs(ofCoord(rB,c)-rB.decl)<ofLarge(rB)&&!OF.res.some(r=>Math.abs(ofCoord(r,c)-r.c)<OF_STRIKE))cs3.push(c)}
   if(cs3.length){poser(cs3[0].x,cs3[0].y);ofAct('op','0');ofAct('ook','0');const S=ofScore();if(S.resB!==0||S.resA!==12)pb.push('couloir non levé : '+S.resA+'/'+S.resB+' '+OF.code)}}
 }
 if(!(st.cl.A&&st.cl.B&&st.cl.C))pb.push('classes non toutes tirées '+JSON.stringify(st.cl));
 if(Object.keys(st.types).length<4)pb.push('types de réseaux tirés : '+Object.keys(st.types).join());
 if(st.strikes<20)pb.push('trop peu de scénarios d’accident testés : '+st.strikes);
 // chemins hors mode : dossier et campagne sans réseaux
 DS=null;GEO={seed:3001,ctx:'alluv',proj:'pavillon',alea:'alea'};dsStart();if(OF&&OF.res)pb.push('réseaux dans le Dossier complet');
 CP=null;cpStart();cpCharge(1);if(OF&&OF.res)pb.push('réseaux dans la Campagne');
 return {pb:[...new Set(pb)].slice(0,8),st}});
 const pb=[...r.pb];
 // interface
 const u=await p.evaluate(()=>{const o=[];setTheme('geo');GEO={seed:3002,ctx:'alluv',proj:'pavillon',alea:'alea'};geoAct('mode:forer');
  let t=document.body.innerText;
  if(!/Avant de forer/.test(t)||!/Déposer la DT/.test(t))o.push('étape DT absente');
  if(document.querySelectorAll('[data-geo^="os:"]').length)o.push('cases de sondage accessibles avant la DICT');
  if(document.querySelector('line[data-vrai]'))o.push('tracé réel visible avant la fin');
  geoAct('dt:0');t=document.body.innerText;if(!/DICT/.test(t)||!/Exploitants concernés/.test(t))o.push('étape DICT absente');
  geoAct('dt:0');t=document.body.innerText;if(!/Réponses des exploitants/.test(t)||!/classe [ABC]/.test(t))o.push('réponses des exploitants absentes');
  if(document.querySelectorAll('[data-geo^="os:"]').length)o.push('cases de sondage accessibles sans méthode de forage choisie');
  geoAct('om:carot');if(!document.querySelectorAll('[data-geo^="os:"]').length)o.push('cases de sondage absentes après la DICT et le choix de méthode');
  if(document.querySelector('line[data-vrai]'))o.push('tracé réel visible avant la fin (après DICT)');
  const vrai=OF.res.map(r=>r.c);
  const svgAvant=document.querySelector('svg[aria-label^="Plan du site"]').outerHTML;
  for(const r of OF.res)if(r.decl!==r.c&&svgAvant.includes('x1="'+r.c+'"')&&r.axe==='x')o.push('position réelle fuite dans le plan');
  // fin de partie : tracés réels révélés
  geoAct('os:3-3');geoAct('op:0');geoAct('os:20-5');geoAct('ook:0');t=document.body.innerText;
  if(!document.querySelector('line[data-vrai]'))o.push('tracé réel absent à la fin');
  if(!/réel à/.test(t)||!/Réseaux enterrés/.test(t))o.push('bilan des réseaux absent');
  // glossaire
  GEO_GLOS=true;redessinerDepart();const g=document.getElementById('geoGlossaire').textContent;
  for(const k of ['DT et DICT','Guichet unique','Classes de précision','Investigation complémentaire','Marquage-piquetage','AIPR','Réseau sensible'])if(!g.includes(k)||!GEO_GLOS_REGL.some(t=>t[0].startsWith(k)))o.push('glossaire sans '+k);
  if(/—/.test(g))o.push('tiret cadratin dans le glossaire');
  GEO_GLOS=false;
  // débordement
  return o});
 pb.push(...u);
 const dw=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(dw>1)pb.push('débordement horizontal : '+dw+' px');
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC dict_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : '+r.st.n+' sites, classes '+JSON.stringify(r.st.cl)+', '+r.st.ic+' investigations, '+r.st.strikes+' accidents sanctionnés, DT et DICT obligatoires ; '+f)})();
