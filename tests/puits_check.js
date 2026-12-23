// V1.58 : mission 5 de l'hydrogéologue : dimensionnement (14) et méthode de forage / équipement (6).
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number);const x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+path.resolve(__dirname,'..',f));await p.evaluate(()=>localStorage.clear());
const r=await p.evaluate(()=>{const pb=[],pos=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];let n=0,ex=0;
 const aller=(seed)=>{hyNew(seed);HY.step=4;HY.ph='q';HY.ans={};hyView()};
 const bonne=q=>HY_EQ[q].o.findIndex(x=>x[1]);
 const repondre=(rep)=>rep.forEach((k,q)=>{const b=document.querySelector('[data-hy="eq"][data-q="'+q+'"][data-i="'+k+'"]');if(!b){pb.push('option absente q'+q);return}b.dispatchEvent(new MouseEvent('click',{bubbles:true}))});
 if(HY_EQ.length!==3)pb.push('3 questions attendues');
 for(const q of HY_EQ){if(q.o.length!==4||q.o.filter(x=>x[1]).length!==1)pb.push('une seule bonne réponse attendue par question');
  for(const o of q.o)if(o[2].length<40||/—/.test(o[0]+o[2]))pb.push('explication trop courte ou tiret cadratin : '+o[0])}
 for(let seed=5000;seed<5040;seed++){n++;aller(seed);const g=HY.g;
  // interface avant réponse
  const html=document.getElementById('hydB').innerHTML;
  if((html.match(/data-hy="eq"/g)||[]).length!==12)pb.push('12 boutons d’équipement attendus '+seed);
  if(HY_EQ.some(q=>q.o.some(o=>html.includes(o[2].slice(0,30)))))pb.push('explication visible avant la réponse '+seed);
  // positions de la bonne réponse : déterministes et variées
  const perm=[0,1,2].map(q=>hyEqPerm(q));for(let q=0;q<3;q++){pos[q][perm[q].indexOf(bonne(q))]++}
  aller(seed);const perm2=[0,1,2].map(q=>hyEqPerm(q));if(JSON.stringify(perm)!==JSON.stringify(perm2))pb.push('ordre non déterministe '+seed);
  // valider sans répondre : refus
  HY.ans.Q=g.Qneed;HY.ans.rw=0.25;hyOk();if(HY.ph!=='q'||HY.sc[4]!==0)pb.push('validation sans réponses d’équipement '+seed);
  // cas 1 : bonnes réponses, puits correct
  repondre([0,1,2].map(bonne));
  let Q=g.Qneed,rw=0.25;while(Q/3600/(4*Math.PI*g.T)*g.Lw(rw)>g.smax&&rw<0.4)rw+=0.05;
  const ok=Q/3600/(4*Math.PI*g.T)*g.Lw(0.25)<=g.smax;
  HY.ans.Q=Q;HY.ans.rw=0.25;
  if(ok){hyOk();if(HY.sc[4]!==20)pb.push('puits correct et équipement juste : '+HY.sc[4]+' au lieu de 20 '+seed);ex++}
  // cas 2 : mêmes réponses, mauvais équipement
  aller(seed);repondre([0,1,2].map(q=>(bonne(q)+1)%4));HY.ans.Q=g.Qneed;HY.ans.rw=0.25;
  if(ok){hyOk();if(HY.sc[4]!==14)pb.push('puits correct, équipement faux : '+HY.sc[4]+' au lieu de 14 '+seed);
   if(!/Bonne réponse/.test(document.getElementById('hydB').innerText))pb.push('bonne réponse non indiquée '+seed)}
  // cas 3 : une bonne sur trois
  aller(seed);repondre([bonne(0),(bonne(1)+1)%4,(bonne(2)+1)%4]);HY.ans.Q=g.Qneed;HY.ans.rw=0.25;
  if(ok){hyOk();if(HY.sc[4]!==16)pb.push('une bonne réponse : '+HY.sc[4]+' au lieu de 16 '+seed)}
  // bornes et puits qui se dénoie
  aller(seed);repondre([0,1,2].map(bonne));const cu=document.getElementById('hyQ');if(+cu.max<g.Qneed)pb.push('besoin hors du curseur : mission infaisable '+seed);HY.ans.Q=+cu.max;HY.ans.rw=0.1;hyOk();if(HY.sc[4]<6||HY.sc[4]>12)pb.push('puits trop poussé : '+HY.sc[4]+' '+seed);
 }
 // la bonne réponse n'est pas toujours à la même place
 for(let q=0;q<3;q++){if(Math.max(...pos[q])>n*0.6||pos[q].some(x=>x===0))pb.push('position de la bonne réponse trop régulière, question '+(q+1)+' : '+pos[q].join('/'))}
 // total d'un dossier : jamais plus de 100
 hyNew(5001);HY.sc=[20,20,20,20,20];hyEnd();if(!/100/.test(document.getElementById('hydB').innerText))pb.push('dossier parfait différent de 100');
 // coupe cohérente avec « recouverte par un aquitard »
 aller(5002);const t=document.getElementById('hydB').innerHTML;if(!/aquitard limoneux \(toit\)/.test(t)||/terrain non saturé/.test(t))pb.push('coupe : aquitard non au toit');
 return {pb:[...new Set(pb)].slice(0,8),n,ex,pos}});
 const pb=[...r.pb];
 if(errs.length)pb.push('erreur JS : '+errs[0]);
 await b.close();
 if(pb.length){console.log('ÉCHEC puits_check :\n - '+pb.join('\n - '));process.exit(1)}
 console.log('OK : '+r.n+' dossiers, '+r.ex+' puits corrects notés 20 (14 + 6), bonne réponse à des places variées ; '+f)})();
