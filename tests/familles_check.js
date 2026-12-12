// Familles de sites : composés connus, couverts par un pack d'analyse, sources détectables au centre, codes de partage, jeu complet sans erreur.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={};const couvert=new Set();ALLPK.forEach(id=>PACKS[id].subs.forEach(c=>couvert.add(c)));
  for(const [fam,F] of Object.entries(FAMILLES)){
    if(!FAM_COURT[fam])pb.push('nom court manquant '+fam);
    if(F.sources.length<DIFFS.expert.sources)pb.push(fam+' : moins de sources que le niveau expert');
    for(const c of F.composes){if(!COMPOSES[c])pb.push(fam+' : composé inconnu '+c);if(!couvert.has(c))pb.push(fam+' : '+c+' sans pack d’analyse')}
    for(const s of F.sources){
      for(const c of Object.keys(s.emit)){if(!F.composes.includes(c))pb.push(fam+'/'+s.id+' : émet '+c+' hors famille')}
      const ok=Object.keys(s.emit).some(c=>s.emit[c].S>=COMPOSES[c].seuils.S[1]*1.5);if(!ok)pb.push(fam+'/'+s.id+' : source sous le seuil de jeu');
      if(!s.indice||!s.txtD||!s.txtF)pb.push(fam+'/'+s.id+' : texte manquant');
    }
    let n=0;
    for(let seed=1000;seed<1060;seed++)for(const diff of ['facile','normal','expert'])for(const niveau of [1,2,3]){
      try{genererPartie(seed,{niveau,diff,fam,terr:'friche'});n++;
        if(G.opts.fam!==fam)pb.push('famille non respectée');
        if(!ersComposes().length)pb.push(fam+' : aucune évaluation des risques possible');
        const code=defiCode();const d=parseDefi(code);if(!d||d.ancien||d.opts.fam!==fam)pb.push('code refusé '+code);
        for(const s of G.T.sources){const dom=compDom(s),v=champ(s.x,s.y,G.T)[vkey(dom,'S')];if(!(v>=COMPOSES[dom].seuils.S[1]*0.5))pb.push(fam+'/'+s.id+' : sol au centre sous 50 % du seuil de jeu ('+v.toFixed(1)+')')}
      }catch(e){pb.push(fam+' seed '+seed+' : '+e.message)}
    }
    st[fam]=n}
  return {pb:[...new Set(pb)].slice(0,10),n:pb.length,st}});
if(r.n||errs.length){console.error('ÉCHEC',r.pb,errs);process.exit(1)}
console.log('OK : '+Object.keys(r.st).length+' familles, '+Object.values(r.st).reduce((a,b)=>a+b,0)+' parties générées,',f);await b.close()})();
