// V1.82 : barre « Nouvelle version en ligne » (servie en http), et onglets de la partie masqués hors de la partie.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),http=require('http');
const R=path.join(__dirname,'..'),f=fs.readdirSync(R).find(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n));
const [M,m]=f.match(/V(\d+)\.(\d+)/).slice(1).map(Number);let cible=[M,m],panne=false;
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/index.html'){if(panne){r.writeHead(500);return r.end()}r.setHeader('content-type','text/html');return r.end(`<a href="SSP_Diagnostic_V${cible.join('.')}.html">x</a>`)}
 if(/^\/SSP_Diagnostic_V\d+\.\d+\.html$/.test(u)){r.setHeader('content-type','text/html');return r.end(fs.readFileSync(path.join(R,f)))}r.writeHead(404);r.end()});
srv.listen(0,async()=>{const o=[],b=await chromium.launch(),U='http://127.0.0.1:'+srv.address().port+'/';
try{const p=await b.newPage({viewport:{width:1366,height:800}});p.on('pageerror',e=>o.push('erreur JS '+e.message));
const essai=async v=>{cible=v;await p.evaluate(()=>{MAJ_TARD='';const e=document.getElementById('majB');if(e)e.remove();return majVerifie()});return p.evaluate(()=>!!document.getElementById('majB'))};
await p.goto(U+f);
if(await essai([M,m]))o.push('barre affichée sans nouvelle version');if(await essai([M,m-1]))o.push('barre affichée pour une version plus ancienne');if(await essai([M-1,m+50]))o.push('version majeure mal comparée');
panne=true;if(await essai([M,m+1]))o.push('barre affichée quand le site ne répond pas');panne=false;
if(!await essai([M,m+1]))o.push('nouvelle version non signalée');
// visible et cliquable au-dessus d'un dossier ouvert
await p.evaluate(()=>{setTheme('gth');gtOpen();gtNew(1234);$('gtPb').value='100';$('gtPb').dispatchEvent(new Event('input',{bubbles:true}))});
if(!await p.evaluate(()=>{const r=document.querySelector('#majB .r').getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !!e&&!!e.closest('#majB')}))o.push('barre cachée par un dossier ouvert');
await p.click('#majB .r');await p.waitForURL('**/SSP_Diagnostic_V'+M+'.'+(m+1)+'.html',{timeout:5000});
await p.evaluate(()=>{setTheme('gth');gtOpen()});if(!/Reprendre mon dossier/.test(await p.textContent('#gthB')))o.push('dossier perdu au changement de version');
await p.goto(U+f);await essai([M,m+1]);await p.click('#majB .l');await p.evaluate(()=>majVerifie());if(await p.$('#majB'))o.push('« Plus tard » n’est pas respecté');
// onglets masqués sur l'accueil et les menus, partie en cours
const nav=await p.evaluate(()=>{const out=[];document.querySelectorAll('dialog[open]').forEach(d=>d.close());setTheme('ssp');nouvelle(1234,{niveau:1,diff:'normal'});BRIEF=false;startOn=false;refresh();if($('nav').hidden)out.push('onglets absents pendant la partie');for(const t of ['hub','gth','geo','hyd','ssp']){setTheme(t);if(!$('nav').hidden)out.push('onglets par-dessus le menu '+t)}startOn=false;refresh();if($('nav').hidden)out.push('onglets perdus au retour dans la partie');return out});o.push(...nav);
// étiquettes et portes de la coupe : aucun chevauchement, rien hors du cadre
for(const w of [1366,1920])for(const l of ['vue','ouvrage','eau','pollution','chaleur']){await p.setViewportSize({width:w,height:900});
 o.push(...await p.evaluate(l=>{CPL=l;CPSEL=CP_FIRST[l];setTheme('hub');const S=document.querySelector('.cpScene').getBoundingClientRect(),B=[...document.querySelectorAll('.cpScene button')].map(e=>[e.textContent.slice(0,20),e.getBoundingClientRect()]),out=[];
  B.forEach(([n,a],i)=>{if(a.left<S.left||a.right>S.right||a.top<S.top||a.bottom>S.bottom)out.push(l+' : '+n+' hors du cadre');B.slice(i+1).forEach(([k,c])=>{if(a.left<c.right&&c.left<a.right&&a.top<c.bottom&&c.top<a.bottom)out.push(l+' : '+n+' / '+k)})});return out},l))}
}catch(e){o.push(e.message.slice(0,300))}
await b.close();srv.close();console.log(o.length?'ÉCHECS :\n'+[...new Set(o)].slice(0,10).join('\n'):'version_check OK');process.exit(o.length?1:0)});
