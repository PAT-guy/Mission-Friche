// Campagne de la ville : enchaînement des trois étapes, enveloppe de sondages, dette, sauvegarde et reprise.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
  const pb=[],st={camp:0,dettes:{},resteMin:99,resteMax:0};
  localStorage.removeItem(CP_KEY);localStorage.removeItem(CP_KEYETAT);
  const sain=h=>{if(/id="geoSeed"|data-geo="mode:|data-geo="ctx:|data-geo="proj:|data-geo="alea:|data-geo="new:|data-geo="load:/.test(h))pb.push('commande hors campagne visible à l’étape '+CP.etape)};
  const cell=(x,y)=>Math.floor(x/OF_CELL)+'-'+Math.floor(y/OF_CELL);
  // enveloppe : bornes
  for(let used=1;used<=6;used++)for(let dette=0;dette<=5;dette++){CP={used,dette};const v=cpReste();if(v<2||v>EXP_MAX||(CP_ENV-used-dette>=2&&CP_ENV-used-dette<=EXP_MAX&&v!==CP_ENV-used-dette))pb.push('enveloppe incohérente '+used+'/'+dette+' → '+v);st.resteMin=Math.min(st.resteMin,v);st.resteMax=Math.max(st.resteMax,v)}
  CP=null;
  for(const mode of ['bons','mauvais'])for(const ctx of Object.keys(GEO_CTX))for(let seed=3000;seed<3012;seed++){
    GEO={seed,ctx,proj:'pavillon',alea:'alea'};GEOMODE='campagne';CP=null;
    if(!/Commencer une campagne/.test(geoTheme()))pb.push('accueil sans bouton');
    geoAct('cps:0');if(!CP||CP.etape!==0||!ADT)pb.push('démarrage');
    const site0=ADT.g.code;sain(geoTheme());
    // étape 1
    ADT.claims.forEach((c,i)=>geoAct('aus:'+i+'-'+(mode==='bons'?(c.ok?'ok':'ko'):'ok')));geoAct('auok:0');
    if(!ADT.rendu)pb.push('audit non rendu');
    const fauxValides=ADT.claims.filter((c,i)=>ADT.rep[i]==='ok'&&!c.ok).length,sc0=auScore();
    if(!/data-geo="cpn:0"/.test(geoTheme()))pb.push('bouton étape suivante absent');
    geoAct('cpn:0');
    if(CP.etape!==1||!OF)pb.push('passage à l’étape 2');
    if(CP.dette!==fauxValides)pb.push('dette '+CP.dette+' ≠ '+fauxValides);if(CP.sc[0]!==sc0)pb.push('score étape 1');
    st.dettes[CP.dette]=(st.dettes[CP.dette]||0)+1;
    if(OF.g.code===site0)pb.push('même site aux étapes 1 et 2');
    sain(geoTheme());
    // étape 2
    const n2=mode==='bons'?4:6;const e=OF.g.emprises[0];
    const pts=[[e.x+2,e.y+2],[e.x+e.w-2,e.y+2],[e.x+2,e.y+e.h-2],[e.x+e.w-2,e.y+e.h-2],[OF.A.x,OF.A.y],[e.x+e.w/2,e.y+e.h/2]];
    for(let i=0;i<3;i++)geoAct('os:'+cell(pts[i][0],pts[i][1]));geoAct('op:0');for(let i=3;i<n2;i++)geoAct('os:'+cell(pts[i][0],pts[i][1]));geoAct('ook:0');
    const posees=OF.sond.length,sc1=ofScore().total;
    geoAct('cpn:0');
    if(CP.etape!==2||!EXP)pb.push('passage à l’étape 3');
    if(CP.used!==posees)pb.push('sondages utilisés '+CP.used+' ≠ '+posees);
    const attendu=Math.max(2,Math.min(EXP_MAX,CP_ENV-posees-CP.dette));
    if(EXP.max!==attendu)pb.push('plafond d’expertise '+EXP.max+' ≠ '+attendu);
    st.resteMin=Math.min(st.resteMin,EXP.max);st.resteMax=Math.max(st.resteMax,EXP.max);
    sain(geoTheme());
    // reprise après une coupure : on repart de l'étape 3 avec les mêmes scores et la même enveloppe
    const sv={sc:CP.sc.slice(),used:CP.used,dette:CP.dette,etape:CP.etape};CP=null;GEOMODE='campagne';
    if(!/Reprendre la campagne en cours \(étape 3\)/.test(geoTheme()))pb.push('reprise non proposée');
    geoAct('cpr:0');if(!CP||CP.etape!==sv.etape||JSON.stringify(CP.sc)!==JSON.stringify(sv.sc)||CP.used!==sv.used||CP.dette!==sv.dette||EXP.max!==attendu)pb.push('reprise incohérente');
    // étape 3 : plafond respecté
    const A=EXP.A;for(let i=0;i<8;i++)geoAct('xs:'+(2+i*2)+'-'+(3+(i%3)));
    if(EXP.sond.length>EXP.max)pb.push('plafond d’expertise dépassé '+EXP.sond.length+' > '+EXP.max);
    geoAct('xs:'+cell(A.x,A.y));geoAct('xd:'+A.type);geoAct('xr:rien');geoAct('xok:0');
    if(!EXP.rendu){EXP.sond=EXP.sond.slice(0,1);geoAct('xok:0')}
    if(!EXP.rendu){pb.push('expertise non rendue')}
    const sc2=expScore().total;
    geoAct('cpn:0');
    if(!CP.fin)pb.push('campagne non terminée');
    const tot=Math.round((sc0+sc1+sc2)/3);if(cpTotal()!==tot)pb.push('total '+cpTotal()+' ≠ '+tot);
    if(!new RegExp('Campagne terminée : '+tot+' / 100').test(geoTheme()))pb.push('bilan absent');
    const bst=cpBest();if(!bst||bst.best<tot)pb.push('meilleur score non enregistré');
    if(cpEtat())pb.push('état à reprendre alors que la campagne est finie');
    // déterminisme des sites
    const o1=JSON.stringify([cpSite(0),cpSite(1),cpSite(2)]);if(o1!==JSON.stringify([cpSite(0),cpSite(1),cpSite(2)])||new Set([0,1,2].map(i=>cpSite(i).seed)).size!==3)pb.push('sites non distincts ou instables');
    st.camp++;
    // bilan : nouvelle campagne remet à zéro
    geoAct('cpx:0');if(CP)pb.push('abandon sans effet');
  }
  localStorage.removeItem(CP_KEY);localStorage.removeItem(CP_KEYETAT);
  return {pb:[...new Set(pb)].slice(0,8),st}});
const probs=r.pb.slice();
if(!r.st.dettes[0]||Object.keys(r.st.dettes).length<2)probs.push('la dette ne varie pas : '+JSON.stringify(r.st.dettes));
if(r.st.resteMin>2||r.st.resteMax<5)probs.push('l’enveloppe n’explore pas ses bornes : '+r.st.resteMin+' à '+r.st.resteMax);
if(probs.length||errs.length){console.error('ÉCHEC',probs,errs);process.exit(1)}
console.log('OK : '+r.st.camp+' campagnes jouées de bout en bout ; dettes '+JSON.stringify(r.st.dettes)+' ; sondages d’expertise de '+r.st.resteMin+' à '+r.st.resteMax+' ;',f);await b.close()})();
