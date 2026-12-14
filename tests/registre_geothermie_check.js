// V1.74 : registre des constantes de la géothermie. Les valeurs du jeu restent dans les fourchettes publiées des lignes alignées ou ajustées,
// chaque ligne a un statut connu, les lignes alignées ou ajustées citent une source (sauf constante physique), le document généré est à jour.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const o=[];
try{execFileSync('node',[path.join(__dirname,'..','tools','gen_registre_gth.js'),'--check'],{stdio:'pipe'})}catch(e){o.push('document du registre pas à jour')}
const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());
const d=await p.evaluate(()=>{const out=[],R={};for(const r of GT_REG){R[r.k]=r;if(!GT_ST[r.st])out.push('statut inconnu '+r.k);if((r.st==='aligné'||r.st==='ajusté')&&!r.src.length&&r.k!=='rhoc')out.push('ligne sans source '+r.k);for(const [,u] of r.src)if(!/^https:\/\//.test(u))out.push('lien invalide '+r.k);if(/—/.test(JSON.stringify(r)))out.push('tiret cadratin '+r.k)}
 const need=['gradient','tsurf','horner','tlim','recharge','rb','derive','gmi_prof','gmi_puis','gmi_debit','zones','zones_part','espacement','ql','trt','cop','besoin','cout_sonde','cout_doublet','duree','dT','Lc','rhoc','gypse','lambda'];for(const k of need)if(!R[k])out.push('ligne absente '+k);
 let maxPs=0,maxQ=0,z={vert:0,orange:0,rouge:0},n=0,cop=new Set(),pmin=1e9,pmax=0,lmin=9,lmax=0;
 for(let s=1000;s<2000;s++){const g=gtGen(s);n++;maxPs=Math.max(maxPs,g.Ps);maxQ=Math.max(maxQ,g.Q);z[g.zone]++;cop.add(g.COP);pmin=Math.min(pmin,g.p);pmax=Math.max(pmax,g.p);lmin=Math.min(lmin,g.lam);lmax=Math.max(lmax,g.lam);
  if(gtCap(g.W,g.Dp,gtEspOpt(Math.max(...g.Hok)))<Math.ceil(g.L/Math.max(...g.Hok)))out.push('parcelle trop petite pour l’espacement réglementaire '+s)}
 // alignés : fourchettes des repères
 if(GT_GMI!==200)out.push('seuil de profondeur GMI '+GT_GMI);
 if(maxPs>=500)out.push('puissance prélevée au-delà de 500 kW : '+maxPs.toFixed(0));
 if(maxPs>260)out.push('le registre annonce environ 250 kW au plus, le jeu atteint '+maxPs.toFixed(0));
 if(maxQ>=80)out.push('débit de doublet au-delà de 80 m³/h : '+maxQ.toFixed(1));
 for(const c of cop)if(c<3.5||c>4.5)out.push('COP hors repère '+c);
 if(pmin<40||pmax>75)out.push('besoin hors 40 à 75 W/m² : '+pmin+' à '+pmax);
 if(lmin<1.5||lmax>3.2)out.push('λ hors 1,5 à 3,2 : '+lmin+' à '+lmax);
 if(GT_RHOC!==4180)out.push('capacité thermique de l’eau');
 // ajustés
 for(const [H,e] of [[100,10],[150,15],[199,19.9],[250,25],[20,3]])if(Math.abs(gtEsp(H)-e)>1e-9)out.push('espacement minimal à '+H+' m : '+gtEsp(H));
 const pv=z.vert/n,pr=z.rouge/n;if(pv<0.58||pv>0.72||pr<0.04||pr>0.12)out.push('part des zones '+JSON.stringify(z));
 if(!/70 €/.test(R.cout_sonde.jeu))out.push('coût des sondes du registre différent du jeu');
 return {out,maxPs:Math.round(maxPs),maxQ:Math.round(maxQ),z}});
o.push(...d.out);
// affichage dans le menu du dossier
await p.evaluate(()=>{setTheme('gth');gtOpen()});const det=await p.$('#gthB details');if(!det)o.push('registre absent du menu du dossier');else{await det.click();await p.waitForTimeout(100);const t=await p.evaluate(()=>document.querySelector('#gthB details').innerText);if(!/non sourcé/.test(t)||!/Lochwiller/.test(t)||!/D’où viennent les valeurs/.test(t))o.push('registre affiché incomplet');const out=await p.evaluate(()=>{const d=document.querySelector('#gthB details').getBoundingClientRect();return d.right>window.innerWidth+1});if(out)o.push('registre plus large que l’écran')}
if(errs.length)o.push('erreur JS '+errs[0]);
await b.close();console.log(o.length?'ÉCHECS :\n'+o.slice(0,12).join('\n'):'registre_geothermie_check OK ('+f+') '+JSON.stringify(d));process.exit(o.length?1:0)})();
