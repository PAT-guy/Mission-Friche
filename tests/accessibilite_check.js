// V1.78 : langue, mode standard, titre, fenêtres natives (clavier, Échap, focus), annonces, reprise d'un dossier fermé.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch(),o=[],errs=[];const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const d=await p.evaluate(()=>[document.compatMode,document.documentElement.lang,document.title]);
if(d[0]!=='CSS1Compat')o.push('page en mode de compatibilité ancien');if(d[1]!=='fr')o.push('langue non déclarée');if(/sol pollué/.test(d[2])||!/Sous nos pieds/.test(d[2]))o.push('titre : '+d[2]);
const dans=id=>p.evaluate(i=>$(i).contains(document.activeElement),id),attend=()=>p.waitForTimeout(120),dit=()=>p.evaluate(()=>$('annonce').textContent);
// chaque fenêtre : focus dedans, clavier retenu, Échap ferme, page défilable
for(const [id,fn] of [['mini','mjOpen'],['aud','auOpen'],['hyd','hyOpen'],['gth','gtOpen'],['sit','stOpen'],['ens','enOpen'],['settings','openSet']]){
 await p.evaluate(n=>eval(n)(),fn);
 const e=await p.evaluate(i=>{const x=$(i),r=x.getBoundingClientRect();return [x.tagName,x.matches(':modal'),!!x.getAttribute('aria-label'),Math.round(r.width),Math.round(r.height),r.left,r.top]},id);
 if(e.join()!=='DIALOG,true,true,390,844,0,0')o.push(id+' : fenêtre '+e.join());
 if(!await dans(id))o.push(id+' : focus hors de la fenêtre');
 for(let k=0;k<4;k++){await p.keyboard.press('Tab');const h=await p.evaluate(i=>{const a=document.activeElement;return a!==document.body&&!$(i).contains(a)},id);if(h){o.push(id+' : le clavier sort de la fenêtre');break}}
 await p.keyboard.press('Escape');await attend();
 const g=await p.evaluate(i=>[$(i).hidden,$(i).open,document.body.style.overflow,$('toast').parentNode===$(i)],id);if(g.join()!=='true,false,,false')o.push(id+' : Échap '+g.join());
}
// retour du focus au bouton d'origine
await p.evaluate(()=>setTheme('hub'));await p.focus('[data-en="open"]');await p.keyboard.press('Enter');await p.keyboard.press('Escape');await attend();
if(!await p.evaluate(()=>document.activeElement.dataset.en==='open'))o.push('focus non rendu au bouton d’origine');
// une fenêtre qui en ouvre une autre : la première se ferme, la page reste bloquée
await p.evaluate(()=>{stOpen();stPose(siteGen(4321));stHome()});await p.click('[data-st="go:gth"]');await attend();
if(await p.evaluate(()=>$('sit').open||!$('gth').open||document.body.style.overflow!=='hidden'))o.push('passage du site au métier');
await p.evaluate(()=>gtClose());
// message d'erreur puis note annoncés, au clavier, sans perdre le focus
await p.evaluate(()=>{hyOpen();hyNew(1234)});await p.evaluate(()=>{HY.step=2;hyView()});
await p.focus('[data-hy="ok"]');await p.keyboard.press('Enter');await attend();if(!/trois valeurs/.test(await dit()))o.push('erreur non annoncée : '+await dit());
await p.evaluate(()=>{const g=HY.g;$('hyV').value=g.va;$('hyR').value=g.R;$('hyY').value=g.tt});await p.focus('[data-hy="ok"]');await p.keyboard.press('Enter');await attend();
if(!/Note : 20 sur 20/.test(await dit()))o.push('note non annoncée : '+await dit());
if(!await p.evaluate(()=>$('hyd').contains(document.activeElement)&&document.activeElement!==$('hyd')))o.push('focus perdu après la validation');
if(!await p.evaluate(()=>$('hyd').contains($('annonce'))))o.push('zone d’annonce hors de la fenêtre ouverte');
// Échap ne perd pas le dossier
await p.keyboard.press('Escape');await attend();await p.evaluate(()=>hyOpen());if(!/mission 3 sur 5/.test(await p.innerText('#hydB')))o.push('reprise non proposée');else{await p.click('[data-hy="reprise"]');
 if(await p.evaluate(()=>HY.seed+','+HY.step+','+HY.sc[2])!=='1234,2,20')o.push('dossier repris différent')}
await p.evaluate(()=>{HY.step=4;HY.ph='r';HY.fb[4]='';hyAct('next',null);hyClose();hyOpen()});if(/Reprendre/.test(await p.innerText('#hydB')))o.push('reprise d’un dossier terminé');await p.evaluate(()=>hyClose());
await p.evaluate(()=>{gtOpen();gtNew(1234);GT.step=1;gtView();gtClose();gtOpen()});if(!await p.$('[data-gt="reprise"]'))o.push('reprise géothermie absente');else{await p.click('[data-gt="reprise"]');if(await p.evaluate(()=>GT.seed+','+GT.step)!=='1234,1')o.push('géothermie reprise différente')}
await p.evaluate(()=>{lsSet('ssp_dos_gt','');gtNew(1234);gtClose();gtOpen()});if(await p.$('[data-gt="reprise"]'))o.push('reprise proposée pour un dossier vierge');await p.evaluate(()=>gtClose());
// message flottant visible au-dessus d'une fenêtre
await p.evaluate(()=>{enOpen();toast('essai')});if(!await p.evaluate(()=>{const r=$('toast').getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return $('ens').contains($('toast'))&&$('toast').contains(e)}))o.push('message flottant caché par la fenêtre');
await p.evaluate(()=>enClose());if(await p.evaluate(()=>!$('dock').contains($('toast'))))o.push('message flottant non remis à sa place');
if(errs.length)o.push('erreurs JS : '+errs.slice(0,3).join(' | '));
await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'accessibilite_check OK ('+f+')');process.exit(o.length?1:0)})();
