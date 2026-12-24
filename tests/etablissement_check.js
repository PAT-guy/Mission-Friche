// V1.84 : aucune requête vers un autre site, polices intégrées, effacement, corrigé masqué, séance de 50 minutes, mini-jeux gardés au rechargement, vitrine.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const R=path.join(__dirname,'..'),f=process.argv[2]?path.resolve(process.argv[2]):path.join(R,fs.readdirSync(R).find(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)));
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/index.html'||/^\/SSP_/.test(u)){r.setHeader('content-type','text/html');return r.end(fs.readFileSync(u==='/index.html'?path.join(R,'index.html'):f))}r.writeHead(404);r.end()});
srv.listen(0,async()=>{const o=[],b=await chromium.launch(),U='http://127.0.0.1:'+srv.address().port+'/'+path.basename(f);
const neuf=async(q,vp)=>{const c=await b.newContext({viewport:vp||{width:1366,height:800}}),p=await c.newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>o.push('erreur JS '+e.message));p.on('request',r=>{const u=r.url();if(/^https?:/.test(u)&&!u.startsWith('http://127.0.0.1'))o.push('requête vers un autre site : '+u.slice(0,80))});await p.goto(U+(q||''));return p};
try{
// 1. polices et requêtes
let p=await neuf();await p.evaluate(()=>{for(const t of ['ssp','hyd','geo','gth','hub'])setTheme(t);enOpen();enClose();return majVerifie()});
const pol=await p.evaluate(async()=>{await document.fonts.ready;const out=[];for(const x of ['600 16px Barlow','700 16px "Barlow Condensed"','700 20px Fraunces','500 14px "JetBrains Mono"']){const l=await document.fonts.load(x,'Été');if(!l.length||l.some(y=>y.status!=='loaded'))out.push('police absente : '+x)}return out});o.push(...pol);
if(/fonts\.g(oogleapis|static)/.test(fs.readFileSync(f,'utf8')))o.push('Google Fonts encore cité');
// 2. étiquettes : aucun champ sans nom sur les écrans d'accueil et de menu
const noms=()=>p.evaluate(()=>[...document.querySelectorAll('input,textarea,select')].filter(e=>e.type!=='hidden'&&!e.getAttribute('aria-label')&&!(e.labels&&e.labels.length)).map(e=>'champ sans étiquette : '+(e.id||e.outerHTML.slice(0,60))));
for(const v of ['setTheme("ssp")','setTheme("hyd");hyOpen()','hyClose();gtOpen()','gtClose();stOpen()','stClose();auOpen()','auClose();mjOpen()','mjClose();enOpen()','enClose();stPose(siteGen(4321));enOpen()']){await p.evaluate(v);o.push(...await noms())}
// 3. séance de 50 minutes
await p.evaluate(()=>{enHome()});for(const k of ['ssp','hyd','geo','gth']){await p.click(`#en50 [data-en="c:${k}"]`);const t=await p.evaluate(()=>[$('enCons').value,document.querySelectorAll('#en50 ol')[1].children.length]);if(!t[0].includes('?site=SITE-3-4321&metier='+k)||t[1]!==3)o.push('séance courte '+k+' : '+t);
 const l=t[0].match(/https:\S+/)[0],q=await neuf(l.slice(l.indexOf('?')));const e=await q.evaluate(()=>({t:THEME,m:GEOMODE,h:HY&&HY.site&&HY.site.code,g:GT&&GT.site&&GT.site.code,s:G&&G.seed}));if(!{ssp:e.s===4321,hyd:e.h==='SITE-3-4321',geo:e.t==='geo'&&e.m==='forer',gth:e.g==='SITE-3-4321'}[k])o.push('lien de la séance courte '+k+' : '+JSON.stringify(e));await q.context().close()}
// 4. corrigé : ouvert chez l'enseignant, masqué chez l'étudiant, consultation inscrite
if(await p.$('#enMq')||!await p.$('#enCor'))o.push('corrigé masqué chez l’enseignant');
let q=await neuf('?site=SITE-3-4321');await q.evaluate(()=>{stClose();enOpen()});if(!await q.$('#enMq')||await q.$('#enCor')||/Transmissivité/.test(await q.textContent('#ensB')))o.push('corrigé visible chez l’étudiant');
if(await q.evaluate(()=>/Corrigé consulté/.test(eqTexte(SITE_CUR))))o.push('corrigé noté consulté à tort');await q.click('[data-en="corrige"]');if(!await q.evaluate(()=>$('enCor').open&&/Corrigé consulté/.test(eqTexte(SITE_CUR))))o.push('consultation du corrigé non inscrite');
// 5. tout effacer : deux clics, seulement les données du jeu, rien ne revient
await q.evaluate(()=>{localStorage.setItem('autre_site','x');enClose();gtOpen();gtNew(1234);gtClose();mjOpen();mjNew('E',4321);mjClose();setTheme('ssp');nouvelle(1234,{niveau:1,diff:'normal'});sauver();openSet()});
await q.click('[data-set="eff"]');if(!await q.evaluate(()=>!!lsGet('ssp_save')))o.push('effacement sans confirmation');
await Promise.all([q.waitForNavigation(),q.click('[data-set="eff"]')]);await q.waitForTimeout(300);
const r=await q.evaluate(()=>({k:Object.keys(localStorage),u:location.search}));if(r.k.filter(k=>k.startsWith('ssp_')).length||!r.k.includes('autre_site')||r.u)o.push('effacement incomplet : '+JSON.stringify(r));
await q.evaluate(()=>openSet());if(await q.textContent('#setVer')!==await q.evaluate(()=>GEO_VER))o.push('version fausse dans les paramètres');
// 6. mini-jeux : état identique après rechargement, écran identique, partie terminable
const J=[...'EFLTRSUB'].map(k=>['mj',k]).concat(['sonde','horner','frise','zonage'].map(k=>['gm',k]),[['au','']]);
const Q=[];for(let i=0;i<4;i++)Q.push((async i=>{for(let n=i;n<J.length;n+=4){const [k,t]=J[n],w=await neuf('',{width:390,height:844}),box=k==='mj'?'miniB':k==='gm'?'gthB':'audB',nom=k+' '+t;
 await w.evaluate(([k,t])=>{if(k==='mj'){mjOpen();mjNew(t,4321)}if(k==='gm'){gtOpen();gmAct('m:'+t)}if(k==='au'){auOpen();auNew(4321)}},[k,t]);
 // une ou deux actions de vrai joueur
 const act={E:async()=>w.evaluate(()=>{const e=$('mjAz');e.value=135;e.dispatchEvent(new Event('input',{bubbles:true}))}),F:()=>w.click('#miniB svg.mjF',{position:{x:90,y:90}}),T:()=>w.click('#miniB svg.mjF',{position:{x:90,y:90}}),L:()=>w.click('[data-mj="ansL1"]'),S:()=>w.click('[data-mj="ansQ"]'),U:()=>w.click('[data-mj="ansQ"]'),B:()=>w.click('[data-mj="ansQ"]'),R:()=>w.click('[data-mj="togR"]'),sonde:()=>w.click('#gthB [data-gt="sj"],#gthB [data-gt^="sr:"],#gthB [data-gt^="sd:"]'),horner:()=>w.fill('#gmT','14,2'),frise:()=>w.click('#gthB [data-gt="fn:1"]'),zonage:()=>w.click('#gthB [data-gt="z:1"]'),'':async()=>{await w.click('#audB [data-au="tog"]').catch(()=>w.click('#audB button[aria-pressed]'))}}[t];await act();
 const etat=()=>w.evaluate(([k,b])=>[JSON.stringify(MG[k].lit()),$(b).innerHTML,[...$(b).querySelectorAll('input')].map(e=>e.value).join()],[k,box]);
 const a=await etat();await w.reload();await w.evaluate(k=>{if(k==='mj')mjOpen();if(k==='gm'){setTheme('gth')}if(k==='au')auOpen()},k);
 const bt=await w.$(`[data-mg="${k}"]`);if(!bt){o.push('reprise non proposée : '+nom);await w.context().close();continue}await bt.click();const c=await etat();a.forEach((x,i)=>{if(x!==c[i])o.push('reprise différente ('+['état','écran','champs'][i]+') : '+nom)});
 // les actions marchent encore après la reprise
 const s0=await etat();if('LSUB'.includes(t)&&t)await w.click(`#miniB [data-mj="next${t==='L'?'L':'Q'}"]`);else if(t==='zonage')await w.click('#gthB [data-gt="znext"]');else await act();if(!['horner','E','F','T'].includes(t)&&(await etat()).join()===s0.join())o.push('mini-jeu figé après reprise : '+nom);
 if(t==='horner'){await w.fill('#gmG','3,1');await w.click('#gthB [data-gt="hok"]');if(await w.evaluate(()=>!!lsGet('ssp_mini_gm')))o.push('exercice terminé encore proposé')}
 await w.context().close()}})(i).catch(e=>o.push('mini-jeux : '+e.message.slice(0,200))));await Promise.all(Q);
// une sauvegarde d'une autre version ou un défi d'hier n'est pas repris
q=await neuf();o.push(...await q.evaluate(()=>{const out=[];mjOpen();mjNew('E',4321);mgSauve();const e=JSON.parse(lsGet('ssp_mini_mj'));lsSet('ssp_mini_mj',JSON.stringify({...e,ver:'V1.0'}));if(mgCharge('mj'))out.push('mini-jeu d’une autre version repris');lsSet('ssp_mini_mj',JSON.stringify({...e,v:{...e.v,daily:true},jour:e.jour-1}));if(mgCharge('mj'))out.push('défi d’hier repris');lsSet('ssp_mini_mj','{cassé');if(mgCharge('mj'))out.push('sauvegarde abîmée');return out}));
// 7. vitrine et licence
for(const n of ['index.html',path.basename(f)]){const h=fs.readFileSync(n==='index.html'?path.join(R,n):f,'utf8');for(const m of ['name="description"','og:title','og:image"','og:description'])if(!h.includes(m))o.push(n+' : balise absente '+m)}
const im=fs.readFileSync(path.join(R,'apercu.png'));if(im.readUInt32BE(16)!==1200||im.readUInt32BE(20)!==630)o.push('aperçu à la mauvaise taille');
if(!/NonCommercial-ShareAlike 4\.0/.test(fs.readFileSync(path.join(R,'LICENSE'),'utf8'))||!fs.existsSync(path.join(R,'README.md')))o.push('licence ou présentation absente');
}catch(e){o.push(e.message.slice(0,400))}
await b.close();srv.close();console.log(o.length?'ÉCHECS :\n'+[...new Set(o)].slice(0,14).join('\n'):'etablissement_check OK');process.exit(o.length?1:0)});
