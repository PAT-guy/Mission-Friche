// V1.79 : un dossier commencé survit au rechargement de la page (hydrogéologue, géothermicien, dossier complet du géotechnicien).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const url='file://'+path.resolve(__dirname,'..',f);
(async()=>{const b=await chromium.launch(),o=[],errs=[];
const page=async()=>{const c=await b.newContext({viewport:{width:390,height:844}}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());await p.goto(url);return p};
// réponses par de vrais clics et de vraies frappes
const repond=async(p,box,k,lots)=>{
  for(const s of lots){const e=p.locator(`#${box} ${s}`).first();if(await e.count())await e.click()}
  const ids=await p.evaluate(x=>[...$(x).querySelectorAll('input[id]:not([type=range])')].map(e=>e.id),box);let v=3;for(const i of ids)await p.fill('#'+i,String(v+=2));
  if(await p.locator('#hyQ').count()){await p.focus('#hyQ');for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight')}
};
const etat=(p,box,v)=>p.evaluate(([x,n])=>{const r=eval(n);return JSON.stringify([$(x).innerHTML.replace(/ data-vu="1"/g,'').replace(/(id="hyQ"[^>]*) value="\d+"/,'$1'),[...$(x).querySelectorAll('input')].map(e=>e.id+'='+e.value),r.step,r.ph,r.sc,r.seed,r.site?r.site.code:'',r.g.code])},[box,v]);
const metier=async(k,v,box,fen,lots,site)=>{
  const p=await page(),nom=v+(site?' sur site commun':'');
  await p.evaluate(([k,site])=>{const S=site?siteGen(4321):undefined;if(S)stPose(S);DOS[k].ouvre();DOS[k].neuf(S?4321:1234,S)},[k,site]);
  const recharge=async quand=>{const a=await etat(p,box,v);await p.reload();await p.evaluate(k=>DOS[k].ouvre(),k);
    const r=p.locator(`#${box} [data-${k}="reprise"]`);if(!await r.count()){o.push(nom+' '+quand+' : reprise non proposée');return false}
    await r.click();const c=await etat(p,box,v);if(a!==c){const i=[...a].findIndex((x,j)=>x!==c[j]);o.push(nom+' '+quand+' : écran différent, « '+a.slice(i-60,i+60)+' » / « '+c.slice(i-60,i+60)+' »')}return true};
  for(let st=0;st<5;st++){
    await repond(p,box,k,lots[st]);if(!await recharge('mission '+(st+1)+' en cours'))return;
    await p.click(`#${box} [data-${k}="ok"]`);if(await p.evaluate(n=>eval(n).ph,v)!=='r'){o.push(nom+' mission '+(st+1)+' : non notée');return}
    if(!await recharge('mission '+(st+1)+' notée'))return;
    await p.click(`#${box} [data-${k}="next"]`);
  }
  if(await p.evaluate(k=>!!lsGet(DOS[k].cle),k))o.push(nom+' : dossier terminé encore proposé');
  await p.context().close();
};
const bt=(k,a,i)=>`[data-${k}="${a}"][data-i="${i}"]`,q=(k,n,i)=>`[data-${k}="eq"][data-q="${n}"][data-i="${i}"]`;
const LH=[[bt('hy','pz',0),bt('hy','pz',1),bt('hy','pz',3),bt('hy','dir',2)],[],[],[bt('hy','in',1),bt('hy','act',1)],[bt('hy','rw',0.25),q('hy',0,1),q('hy',1,0),q('hy',2,1)]];
const LG=[[],[],['[data-gt="H"] >> nth=1','[data-gt="e"] >> nth=1'],[bt('gt','dir',2)],['[data-gt="sol"] >> nth=1',q('gt',0,1),q('gt',1,0),q('gt',2,1)]];
const geo=async()=>{
  const p=await page();
  const vue=()=>p.evaluate(()=>JSON.stringify([$('start').innerHTML,DS.phase,DS.fin,DS.g1,DS.g2,OF.sond.length]));
  const recharge=async(quand,lib)=>{const a=await vue();await p.waitForTimeout(20);await p.reload();await p.evaluate(()=>{setTheme('geo');geoAct('mode:dossier')});
    const r=p.locator('[data-geo="dsr:0"]');if(!await r.count()){o.push('géotechnicien '+quand+' : reprise non proposée');return false}
    if(!(await r.innerText()).startsWith(lib||'Reprendre'))o.push('géotechnicien '+quand+' : libellé '+await r.innerText());
    await r.click();const c=await vue();if(a!==c){const i=[...a].findIndex((x,j)=>x!==c[j]);o.push('géotechnicien '+quand+' : écran différent, « '+a.slice(i-60,i+60)+' » / « '+c.slice(i-60,i+60)+' »')}return true};
  await p.evaluate(()=>{setTheme('geo');geoAct('mode:dossier');geoAct('dss:0')});
  await p.fill('#dsTxt','La nappe est haute et le remblai récent peut tasser');await p.locator('[data-geo^="d1:"]').first().click();
  // l'accueil puis la carte du dossier : on retrouve le dossier ouvert (plantage jusqu'à la V1.78)
  await p.evaluate(()=>{setTheme('hub');setTheme('geo');geoAct('mode:dossier')});if(!await p.evaluate(()=>DS&&OF&&DS.g1.choix))o.push('géotechnicien : dossier perdu en repassant par l’accueil');
  if(!await recharge('G1 en cours'))return;
  const cl=s=>p.locator(s).first().click();
  await cl('[data-geo^="d1ok"]');if(!await recharge('G1 rendu'))return;
  await cl('[data-geo^="dn"]');await p.evaluate(()=>{geoAct('os:1-1');geoAct('os:4-3')});if(!await recharge('sondages'))return;
  await p.evaluate(()=>{geoAct('op:0');geoAct('os:3-2');geoAct('ook:0')});await cl('[data-geo^="d2i:"]');await cl('[data-geo^="d2m:"]');await cl('[data-geo^="d2ok"]');if(!await recharge('G2 rendu'))return;
  await cl('[data-geo^="dn"]');await cl('[data-geo^="cc:"]');if(!await recharge('chantier'))return;
  await cl('[data-geo^="cgo"]');const s=p.locator('[data-geo^="ce:"]').first();if(await s.count())await s.click();
  await cl('[data-geo^="dn"]');if(!await p.evaluate(()=>DS.fin))o.push('géotechnicien : dossier non terminé');
  if(!await recharge('terminé','Revoir'))return;
  await p.evaluate(()=>geoAct('dsx:0'));if(await p.locator('[data-geo="dsr:0"]').count())o.push('géotechnicien : dossier abandonné encore proposé');
  await p.context().close();
};
const divers=async()=>{
  const p=await page();
  // rien à reprendre tant que rien n'est fait ; un sondage du mode Forer n'entre pas dans le dossier
  await p.evaluate(()=>{hyOpen();hyNew(1234);hyClose();hyOpen()});if(await p.locator('[data-hy="reprise"]').count())o.push('dossier vide proposé');
  // sauvegardes abîmées ou d'un ancien moteur : ignorées sans erreur
  for(const v of ['{','null','{"ver":1,"seed":12,"step":2,"sc":[0,0,0,0,0]}','{"ver":2,"seed":12,"step":9,"sc":[0,0,0,0,0]}','{"ver":2,"seed":12,"step":2,"sc":[0,900,0,0,0]}','{"ver":2,"seed":12,"step":2,"sc":3}','{"ver":2,"seed":12,"site":"SITE-9-1","step":2,"sc":[0,0,0,0,0]}']){
    await p.evaluate(v=>{lsSet('ssp_dos_hy',v);HY=null;hyOpen()},v);if(await p.locator('#hydB [data-hy="reprise"]').count())o.push('sauvegarde abîmée proposée : '+v)}
  // lien du même dossier : reprise proposée, recommencer possible, et un autre dossier part de zéro
  await p.evaluate(()=>{lsSet('ssp_dos_hy',JSON.stringify({ver:MOTEUR.hyd,seed:77,site:'',step:2,ph:'q',sc:[20,13,0,0,0],sel:[],ans:{},ch:{}}));HY=null;dosLance('hy',77,null)});
  if(!await p.locator('[data-hy="recom"]').count())o.push('même lien : reprise non proposée');
  else{await p.click('[data-hy="recom"]');if(await p.evaluate(()=>HY.step!==0||HY.seed!==77||!!lsGet('ssp_dos_hy')))o.push('recommencer ne repart pas de zéro')}
  await p.evaluate(()=>{hyClose();dosLance('hy',78,null)});if(await p.evaluate(()=>HY.seed!==78||HY.step!==0))o.push('autre lien : dossier non lancé');
  await p.evaluate(()=>hyClose());
  // le mode nuit et le métier sont mémorisés séparément
  await p.evaluate(()=>{lsSet('ssp_theme','dark');setTheme('geo')});await p.reload();const t=await p.evaluate(()=>[THM,THEME].join());if(t!=='dark,geo')o.push('apparence et métier mélangés : '+t);
  await p.context().close();
};
await Promise.all([metier('hy','HY','hydB','hyd',LH,false),metier('hy','HY','hydB','hyd',LH,true),metier('gt','GT','gthB','gth',LG,false),metier('gt','GT','gthB','gth',LG,true),geo(),divers()]);
if(errs.length)o.push('erreurs JS : '+errs.slice(0,3).join(' | '));
await b.close();if(o.length){console.log('ÉCHECS :\n'+o.join('\n').slice(0,3500));process.exit(1)}console.log('sauvegarde : OK')})();
