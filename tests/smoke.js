// Test de fumée : ouvre le jeu dans Chromium et vérifie qu'aucune erreur JavaScript ne sort.
// Usage : node tests/smoke.js [chemin/vers/le_jeu.html]   (Playwright doit être installé)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const fichier=path.resolve(process.argv[2]||fs.readdirSync(path.join(__dirname,'..')).filter(f=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(f)).sort((a,b)=>{const v=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const [x,y]=[v(a),v(b)];return x[0]-y[0]||x[1]-y[1]}).pop());

const erreurs=[];let contexte='';
const echecs=[];
function ok(c,msg){if(!c){echecs.push(contexte+' : '+msg)}}

(async()=>{
  try{await principal()}catch(e){console.error('ÉCHEC ['+contexte+'] '+String(e.message).split('\n')[0]);process.exit(1)}
})();
async function principal(){
  const b=await chromium.launch({args:['--no-sandbox']});
  for(const [nom,vp] of [['mobile',{width:390,height:844}],['bureau',{width:1280,height:800}]]){
    const p=await b.newPage({viewport:vp});
    p.on('pageerror',e=>erreurs.push(`[${contexte}] ${e.message}`));
    p.on('console',m=>{if(m.type()==='error'&&!/fonts\.g|net::ERR|Failed to load resource/.test(m.text()))erreurs.push(`[${contexte}] console: ${m.text()}`)});
    contexte=nom+' / démarrage';
    await p.goto('file://'+fichier);await p.waitForTimeout(800);
    ok(/Sous nos pieds/.test(await p.title()),'titre absent de la page');
    if(vp.width>=1240){ // accueil en coupe : la porte « Site pollué », puis le bouton Jouer de la fiche
      ok(await p.locator('.cpScene').isVisible(),'coupe de l\'accueil introuvable');
      await p.locator('[data-cp="layer:pollution"]').first().click();await p.waitForTimeout(100);
      await p.locator('[data-cp="go:pollue"]').click();await p.waitForTimeout(150);
    }else{
      ok(await p.locator('[data-theme="ssp"]').first().isVisible(),'carte du thème Site pollué introuvable à l\'accueil');
      await p.locator('[data-theme="ssp"]').first().click();await p.waitForTimeout(150);
    }
    ok(await p.locator('#bGo').isVisible(),'bouton Jouer introuvable après choix du thème');

    // Jeu principal : 3 niveaux x 3 difficultés x 2 graines
    for(const niveau of [1,2,3]) for(const diff of ['facile','normal','expert']) for(const seed of [1234,5678]){
      contexte=`${nom} / niveau ${niveau} ${diff} graine ${seed}`;
      await p.evaluate(([s,o])=>{startOn=false;nouvelle(s,o)},[seed,{niveau,diff,fam:'alea',terr:'alea'}]);
      await p.waitForTimeout(150);
      ok(await p.evaluate(()=>!!G&&!G.fini),'partie non initialisée');
      for(const t of ['arch','cahier','mission','terrain']) await p.evaluate(t=>showTab(t),t);
      // quelques outils et prélèvements sur la carte
      const box=await p.locator('canvas').first().boundingBox();
      const outils=await p.locator('[data-tool]:not([disabled])').evaluateAll(e=>e.map(x=>x.dataset.tool));
      for(const o of outils.slice(0,3)){
        await p.evaluate(o=>{G.outil=o;refresh()},o);
        if(box){await p.mouse.click(box.x+box.width*0.4,box.y+box.height*0.5);await p.waitForTimeout(80);
          if(await p.locator('#bOk').isVisible().catch(()=>false)) await p.locator('#bOk').click().catch(()=>{});}
      }
      // conclusion (deux clics : confirmation puis validation)
      await p.evaluate(()=>{conclure()});
      await p.waitForTimeout(100);
      const sc=await p.evaluate(()=>G.lastEv&&G.lastEv.total);
      ok(typeof sc==='number'&&sc>=0&&sc<=100,'score absent ou hors de [0,100] : '+sc);
    }

    // Modes depuis l'écran de démarrage
    for(const [mode,motif,theme] of [['campagne',/Campagne/,'ssp'],['hydro',/Hydrogéologue : un dossier|Ouvrir le dossier/,'hyd'],['audit',/Audit/,'ssp'],['entrainement',/Entra/,'ssp']]){
      contexte=`${nom} / mode ${mode}`;
      await p.evaluate(()=>{try{localStorage.clear();sessionStorage.clear()}catch(e){}});
      await p.goto('file://'+fichier);await p.waitForTimeout(500);
      await p.evaluate(t=>{setTheme(t)},theme);
      // V1.69 : audit et entraînement se trouvent derrière le bouton Mini-jeux
      if(mode==='audit'||mode==='entrainement'){await p.locator('button:visible',{hasText:'Mini-jeux'}).first().click();await p.waitForTimeout(200)}
      const btn=mode==='audit'?p.locator('[data-mj="audit"]'):mode==='entrainement'?p.locator('[data-mj="newE"]'):p.locator('button:visible',{hasText:motif}).first();
      if(!(await btn.isVisible().catch(()=>false))){ok(false,'bouton du mode introuvable');continue}
      await btn.click();await p.waitForTimeout(400);
      const txt=await p.evaluate(()=>document.body.innerText.length);
      ok(txt>200,'écran du mode quasi vide');
    }
    // Écran de thème et aperçu du générateur géotechnique
    for(const t of ['hub','geo','hyd','ssp']){
      contexte=`${nom} / thème ${t}`;
      await p.evaluate(t=>{setTheme(t)},t);await p.waitForTimeout(150);
      ok(await p.evaluate(()=>document.body.innerText.length)>150,'écran du thème quasi vide');
      if(t==='geo'){for(const a of ['ctx:remb','proj:entrepot','alea:poche','new:0','ctx:alluv','alea:lentille','proj:remblai'])await p.evaluate(a=>geoAct(a),a);ok(/Version de travail/.test(await p.evaluate(()=>document.body.innerText)),'mention de version de travail absente')}
      if(t==='geo'){
        await p.evaluate(()=>geoAct('mode:audit'));
        ok(/audit d.un rapport G2/i.test(await p.evaluate(()=>document.body.innerText)),'écran d\'audit absent');
        ok(await p.evaluate(()=>document.querySelector('[data-geo="auok:0"]').disabled),'rendre l\'avis doit être bloqué tant que tout n\'est pas répondu');
        await p.evaluate(()=>{for(let i=0;i<5;i++)document.querySelector('[data-geo="aus:'+i+'-ok"]').click()});
        await p.evaluate(()=>document.querySelector('[data-geo="auok:0"]').click());
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score d\'audit absent');
        ok(/Si le chantier suit ce rapport/.test(await p.evaluate(()=>document.body.innerText)),'conséquences absentes');
        await p.evaluate(()=>geoAct('new:0'));
        await p.evaluate(()=>geoAct('mode:sinistre'));
        ok(/expertise d.un sinistre/i.test(await p.evaluate(()=>document.body.innerText)),'écran d\'expertise absent');
        ok(await p.evaluate(()=>document.querySelector('[data-geo="xok:0"]').disabled),'rendre l\'expertise doit être bloqué sans sondage ni diagnostic');
        await p.evaluate(()=>document.querySelector('[data-geo^="xs:"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));
        await p.evaluate(()=>document.querySelector('[data-geo="xd:nappe"]').click());
        await p.evaluate(()=>document.querySelector('[data-geo="xr:rien"]').click());
        await p.evaluate(()=>document.querySelector('[data-geo="xok:0"]').click());
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score d\'expertise absent');
        await p.evaluate(()=>geoAct('mode:chantier'));
        ok(/chantier et pose des fondations/i.test(await p.evaluate(()=>document.body.innerText)),'écran de chantier absent');
        ok(await p.evaluate(()=>document.querySelector('[data-geo="cgo:0"]').disabled),'lancer le chantier doit être bloqué sans méthode');
        await p.evaluate(()=>document.querySelector('[data-geo="cm:sup"]').click());
        await p.evaluate(()=>document.querySelector('[data-geo="cgo:0"]').click());
        if(await p.evaluate(()=>!!document.querySelector('[data-geo^="ce:"]')))await p.evaluate(()=>document.querySelector('[data-geo^="ce:"]').click());
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score de chantier absent');
        await p.evaluate(()=>geoAct('mode:duel'));
        ok(/Rapport A/.test(await p.evaluate(()=>document.body.innerText)),'écran de duel absent');
        ok(await p.evaluate(()=>document.querySelector('[data-geo="dok:0"]').disabled),'rendre l\'avis doit être bloqué sans choix');
        await p.evaluate(()=>document.querySelector('[data-geo="dc:A"]').click());
        await p.evaluate(()=>document.querySelector('[data-geo^="de:"]').click());
        await p.evaluate(()=>document.querySelector('[data-geo="dok:0"]').click());
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score de duel absent');
        await p.evaluate(()=>{geoAct('mode:forer');geoAct('dt:0');geoAct('dt:0');geoAct('om:carot')});
        ok(/Phase 1/.test(await p.evaluate(()=>document.body.innerText)),'écran Où forer absent');
        for(const c of ['3-3','10-3','18-10'])await p.evaluate(c=>document.querySelector('[data-geo="os:'+c+'"]').dispatchEvent(new MouseEvent('click',{bubbles:true})),c);
        await p.evaluate(()=>document.querySelector('[data-geo="op:0"]').click());
        ok(/Phase 2/.test(await p.evaluate(()=>document.body.innerText)),'phase 2 absente');
        await p.evaluate(()=>document.querySelector('[data-geo="os:20-5"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));
        await p.evaluate(()=>document.querySelector('[data-geo="ook:0"]').click());
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score Où forer absent');
        await p.evaluate(()=>geoAct('mode:carotte'));
        ok(/Question 1 \/ 10/.test(await p.evaluate(()=>document.body.innerText)),'écran Carotte flash absent');
        for(let i=0;i<10;i++){
          await p.evaluate(()=>document.querySelector('[data-geo="fa:0"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));
          await p.evaluate(()=>document.querySelector('[data-geo="fn:0"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));
        }
        ok(/Série terminée : \d+ \/ 10/.test(await p.evaluate(()=>document.body.innerText)),'score Carotte flash absent');
        await p.evaluate(()=>{geoAct('fl:3')});
        ok(/Question 1 \/ 10/.test(await p.evaluate(()=>document.body.innerText)),'niveau 3 absent');
        await p.evaluate(()=>geoAct('mode:tassement'));
        ok(/Étape 1 \/ 6/.test(await p.evaluate(()=>document.body.innerText)),'écran Tassement guidé absent');
        const clic=sel=>p.evaluate(sel=>document.querySelector(sel).dispatchEvent(new MouseEvent('click',{bubbles:true})),sel);
        await clic('[data-geo="tc:10"]');await clic('[data-geo="tv:0"]');await clic('[data-geo="tn:0"]');
        for(let i=0;i<5;i++){await clic('[data-geo^="to:"]');await clic('[data-geo="tn:0"]')}
        ok(/Score : \d+ \/ 100/.test(await p.evaluate(()=>document.body.innerText)),'score Tassement guidé absent');
        await p.evaluate(()=>geoAct('mode:campagne'));
        ok(/Commencer une campagne/.test(await p.evaluate(()=>document.body.innerText)),'accueil de la campagne absent');
        await p.evaluate(()=>geoAct('cps:0'));
        ok(/étape 1 \/ 3/.test(await p.evaluate(()=>document.body.innerText)),'étape 1 de la campagne absente');
        await p.evaluate(()=>{ADT.claims.forEach((c,i)=>geoAct('aus:'+i+'-ok'));geoAct('auok:0')});
        await p.evaluate(()=>document.querySelector('[data-geo="cpn:0"]').dispatchEvent(new MouseEvent('click',{bubbles:true})));
        ok(/étape 2 \/ 3/.test(await p.evaluate(()=>document.body.innerText)),'étape 2 de la campagne absente');
        await p.evaluate(()=>geoAct('cpx:0'));
        await p.evaluate(()=>geoAct('mode:dossier'));
        ok(/Commencer le dossier/.test(await p.evaluate(()=>document.body.innerText)),'accueil du dossier absent');
        await p.evaluate(()=>geoAct('dss:0'));
        ok(/phase G1 \/ 3/.test(await p.evaluate(()=>document.body.innerText)),'phase G1 absente');
        await p.evaluate(()=>{geoAct('d1:inconnu');document.getElementById('dsTxt').value='aucun indice, maille serrée par prudence';geoAct('d1ok:0');geoAct('dn:0')});
        ok(/phase G2 \/ 3/.test(await p.evaluate(()=>document.body.innerText)),'phase G2 absente');
        await p.evaluate(()=>geoAct('dsx:0'));
        await p.evaluate(()=>{geoAct('mode:forer');geoAct('dt:0');geoAct('dt:0');geoAct('om:carot')});
        await p.evaluate(()=>{for(const c of ['3-3','10-3','18-10'])geoAct('os:'+c);geoAct('op:0');geoAct('os:20-5')});
        ok(/Zones hachurées/.test(await p.evaluate(()=>document.body.innerText)),'légende des zones hachurées absente');
        ok(await p.evaluate(()=>!!document.querySelector('a[href*="issues/new"]')),'lien de retour absent');
        await p.evaluate(()=>{geoAct('mode:apercu');geoAct('apok:0')});
      }
    }
    // Aide et réglages
    contexte=nom+' / aide';
    await p.evaluate(()=>{startOn=true;refresh()});
    await p.evaluate(()=>{ouvrirAide()}).catch(()=>{});
    await p.waitForTimeout(200);
    await p.close();
  }
  await b.close();
  const tous=[...new Set(erreurs)].concat(echecs);
  if(tous.length){console.error('ÉCHEC ('+tous.length+')\n'+tous.join('\n'));process.exit(1)}
  console.log('OK : aucune erreur JavaScript, '+path.basename(fichier));
}
