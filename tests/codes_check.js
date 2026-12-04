// Vérifie les codes de partage : aller-retour, refus des codes d'un autre moteur, messages affichés.
// Usage : node tests/codes_check.js [fichier.html]   (Playwright requis)
const {chromium}=require('playwright'),path=require('path'),fs=require('fs');
const dir=path.join(__dirname,'..');
const fichier=path.resolve(process.argv[2]||fs.readdirSync(dir).filter(f=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=v(a),y=v(b);return x[0]-y[0]||x[1]-y[1]}).pop());
(async()=>{
  const b=await chromium.launch({args:['--no-sandbox']});const p=await b.newPage({viewport:{width:390,height:844}});
  const e=[];p.on('pageerror',x=>e.push(x.message));
  await p.goto('file://'+fichier);await p.waitForTimeout(400);
  const bad=await p.evaluate(()=>{const bad=[];
    for(const niveau of [1,2,3]) for(const diff of ['facile','normal','expert']){
      startOn=false;nouvelle(4321,{niveau,diff,fam:'alea',terr:'alea'});const code=defiCode();
      const d=parseDefi(code);
      if(!d||d.ancien||d.seed!==4321||d.opts.niveau!==niveau||d.opts.diff!==diff)bad.push('aller-retour SSP : '+code);
      if(!/-M\d+$/.test(code))bad.push('version absente du code SSP : '+code);
      if(!parseDefi(code.replace(/-M\d+$/,'-M99')).ancien)bad.push('autre moteur SSP non refusé');
      if(!parseDefi(code.replace(/-M\d+$/,''))||parseDefi(code.replace(/-M\d+$/,'')).ancien)bad.push('ancien code SSP sans version refusé à tort');
    }
    const h=hyParseCode;
    if(!h('HYD-'+MOTEUR.hyd+'-1234')||h('HYD-'+MOTEUR.hyd+'-1234').seed!==1234)bad.push('code HYD courant refusé');
    if(!h('HYD-1234')||!h('HYD-1234').ancien)bad.push('ancien code HYD (moteur 1) accepté à tort');
    if(!h('HYD-9-1234').ancien)bad.push('autre moteur HYD non refusé');
    if(h('HYD-xx')!==null)bad.push('code HYD invalide accepté');
    return bad});
  // Affichage des messages dans l'interface
  await p.evaluate(()=>{hyOpen();hyHome()});
  await p.fill('#hyCode','HYD-1234');await p.click('[data-hy="code"]');
  const msg=await p.evaluate(()=>({txt:$('hyErr').textContent,vis:!$('hyErr').hidden}));
  if(!msg.vis||!/autre version/.test(msg.txt))bad.push('message HYD ancien non affiché : '+JSON.stringify(msg));
  await p.fill('#hyCode','HYD-2-1234');await p.click('[data-hy="code"]');await p.waitForTimeout(150);
  if(!(await p.evaluate(()=>!!HY&&HY.seed===1234)))bad.push('code HYD courant non ouvert');
  await b.close();
  const tous=bad.concat(e.map(x=>'erreur JS : '+x));
  if(tous.length){console.error('ÉCHEC ('+tous.length+')\n'+tous.join('\n'));process.exit(1)}
  console.log('OK : codes de partage cohérents, '+path.basename(fichier));
})();
