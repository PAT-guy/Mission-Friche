// V1.83 : place du puits communal du site pollué (moteur 2), et maintien des anciens codes et sauvegardes (moteur 1).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=process.argv[2]||fs.readdirSync(path.join(__dirname,'..')).find(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n));
(async()=>{const b=await chromium.launch(),p=await b.newPage(),o=[];p.on('pageerror',e=>o.push('erreur JS '+e.message));await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{const out=[],men={};let n=0,m=0;
 for(const terr of Object.keys(TERRAINS))for(const diff of ['facile','normal','expert'])for(let s=1;s<=60;s++){const g=genererPartie(s*37,{niveau:1,diff,terr}),c=g.T.cap,k=s*37+' '+diff+' '+terr;n++;
  if(g.T.sources.some(q=>Math.hypot(q.x-c.x,q.y-c.y)<30))out.push('puits à moins de 30 m d’une source : '+k);
  if(!g.T.sources.some(q=>(c.x-q.x)*Math.cos(g.T.ang)+(c.y-q.y)*Math.sin(g.T.ang)>15))out.push('puits en amont de toutes les sources : '+k);
  if(g.site.installs.some(i=>Math.abs(c.x-i.x)<i.w/2&&Math.abs(c.y-i.y)<i.h/2)||g.site.ctx.some(i=>i.w&&Math.abs(c.x-i.x)<i.w/2&&Math.abs(c.y-i.y)<i.h/2))out.push('puits dans un bâtiment : '+k);
  if(c.x<14||c.x>SITE.L-14||c.y<20||c.y>215)out.push('puits hors du terrain : '+k);
  const c2=genererPartie(s*37,{niveau:1,diff,terr}).T.cap;if(c2.x!==c.x||c2.y!==c.y)out.push('non déterministe : '+k);if(puitsVerdict().menace)m++}
 const part=m/n;if(part<0.4||part>0.85)out.push('le verdict du puits est devenu prévisible : menacé dans '+Math.round(part*100)+' %');
 // ancien moteur : puits de la V1.82, relevé sur ce fichier avant la correction
 const cap=x=>[+x.T.cap.x.toFixed(3),+x.T.cap.y.toFixed(3)]+'',N={niveau:1,diff:'normal',fam:'pressing',terr:'ville'};
 const ref={"77":"230.638,202.436","500":"279.633,220.893","1234":"273.923,183.167","4321":"100.285,221.261","90001":"256.322,188.995"};for(const s in ref){const d=parseDefi('SSP-'+s+'-1-normal-pressing-ville-M1');if(!d||d.ancien||cap(genererPartie(d.seed,d.opts))!==ref[s])out.push('le code M1 '+s+' ne redonne plus son site')}
 const sans=parseDefi('SSP-1234-1-normal-pressing-ville');if(!sans||sans.opts.mot!==1)out.push('un code sans version doit rester au moteur 1');
 genererPartie(1234,parseDefi('SSP-1234-1-normal-pressing-ville-M1').opts);if(!/-M1$/.test(defiCode()))out.push('un site ancien doit garder un code M1');
 genererPartie(1234,N);if(!/-M2$/.test(defiCode())||cap(G)!==cap(genererPartie(1234,parseDefi(defiCode()).opts)))out.push('le code M2 ne redonne pas le même site');
 if(!parseDefi('SSP-1234-1-normal-pressing-ville-M3').ancien||!parseDefi('SSP-1234-1-normal-pressing-ville-M0').ancien)out.push('moteur inconnu accepté');
 // sauvegarde d'avant la V1.83 : pas de champ mot, le puits ne doit pas bouger
 nouvelle(1234,Object.assign({mot:1},N));sauver();const e=JSON.parse(lsGet('ssp_save'));delete e.opts.mot;lsSet('ssp_save',JSON.stringify(e));G=null;restaurer();if(!G||cap(G)!==ref[1234])out.push('la partie sauvegardée a changé de puits');
 return {out:[...new Set(out)],n,part}});
o.push(...r.out);await b.close();console.log(o.length?'ÉCHECS ('+o.length+') :\n'+o.slice(0,8).join('\n'):`captage_check OK : ${r.n} sites, puits menacé dans ${Math.round(r.part*100)} %`);process.exit(o.length?1:0)})();
