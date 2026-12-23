// Génère l'illustration « ombre » de l'accueil sur téléphone (bloc COUPETEL) et l'insère dans le fichier HTML du jeu.
// Usage : node tools/gen_coupe_tel.js [SSP_Diagnostic_VX.Y.html]  (sans argument : le plus récent)
const fs=require('fs'),path=require('path');
const W=390,H=540,G=170;
function wv(y,a,f,ph,x0=0,x1=W){let d='';for(let x=x0;x<=x1;x+=10)d+=(x===x0?'M':' L')+x+' '+(y+a*Math.sin(x/f+ph)).toFixed(1);return d}
const SIL='#1E2B30';
let s='';
s+=`<defs><linearGradient id="tcCh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E07B39" stop-opacity="0"/><stop offset="1" stop-color="#E07B39" stop-opacity=".4"/></linearGradient><linearGradient id="tcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7DCBD"/><stop offset=".65" stop-color="#F7EEDA"/><stop offset="1" stop-color="#F1D8A6"/></linearGradient><linearGradient id="tcSol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3E5057"/><stop offset="1" stop-color="#1B262A"/></linearGradient><linearGradient id="tcAq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3FB4BC" stop-opacity=".42"/><stop offset="1" stop-color="#1D6F7A" stop-opacity=".16"/></linearGradient><radialGradient id="tcPl" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#D79BDD" stop-opacity=".85"/><stop offset="1" stop-color="#A66AB0" stop-opacity=".18"/></radialGradient></defs>`;
s+=`<rect width="${W}" height="${G+6}" fill="url(#tcSky)"/><circle cx="348" cy="34" r="28" fill="#F6D58C" opacity=".4"/><circle cx="348" cy="34" r="16" fill="#F2C469"/>`;
s+=`<path d="M0 ${G-34} Q70 ${G-70} 150 ${G-42} T300 ${G-50} T390 ${G-34} V${G+6} H0Z" fill="#D8CBA8" opacity=".75"/>`;
// silhouettes de surface
s+=`<g fill="${SIL}">`;
s+=`<path d="M30 ${G} V110 h12 V${G}Z M62 ${G} V128 h9 V${G}Z"/><rect x="27" y="106" width="18" height="5"/><rect x="59" y="124" width="15" height="4"/>`; // cheminées
s+=`<path d="M0 ${G} V${G-26} L18 ${G-40} V${G-26} L36 ${G-40} V${G-26} L54 ${G-40} V${G-26} H92 V${G}Z" opacity=".92"/>`; // sheds
s+=`<rect x="126" y="${G-14}" width="44" height="12" rx="2"/><circle cx="136" cy="${G-2}" r="5.5"/><circle cx="160" cy="${G-2}" r="5.5"/><path d="M146 ${G-14} L150 ${G-96} M154 ${G-14} L150 ${G-96}" stroke="${SIL}" stroke-width="3" fill="none"/><path d="M143 ${G-60}h14M145 ${G-38}h10" stroke="${SIL}" stroke-width="2"/>`; // foreuse
s+=`<rect x="226" y="108" width="92" height="${G-108}"/><rect x="220" y="100" width="104" height="9"/>`; // immeuble
s+=`<g fill="#F2D78C" opacity=".85"><rect x="234" y="120" width="12" height="11"/><rect x="266" y="120" width="12" height="11"/><rect x="298" y="120" width="12" height="11"/><rect x="250" y="142" width="12" height="11"/><rect x="282" y="142" width="12" height="11"/><rect x="234" y="142" width="12" height="11"/></g>`;
s+=`<path d="M341 ${G} V74 M355 ${G} V74 M341 ${G-18} L355 ${G-36} M355 ${G-18} L341 ${G-36} M341 ${G-54} L355 ${G-72} M355 ${G-54} L341 ${G-72}" stroke="${SIL}" stroke-width="2.6" fill="none"/><rect x="318" y="68" width="68" height="6"/><path d="M348 70 L322 74 M348 70 L384 74" stroke="${SIL}" stroke-width="2" fill="none"/>`; // grue
s+=`<path d="M200 ${G} V${G-26}" stroke="${SIL}" stroke-width="3"/><ellipse cx="200" cy="${G-34}" rx="13" ry="12"/><path d="M180 ${G} V${G-18}" stroke="${SIL}" stroke-width="3"/><ellipse cx="180" cy="${G-24}" rx="10" ry="9"/>`; // arbres
s+=`</g>`;
// sol : masse d'ombre
s+=`<path d="${wv(G,2.2,36,0.4)} L${W} ${H} L0 ${H} Z" fill="url(#tcSol)"/>`;
for(const [y,o] of [[G+34,.18],[G+96,.16],[G+176,.14],[G+240,.12]])s+=`<path d="${wv(y,3,48,y/20)}" stroke="#fff" stroke-opacity="${o}" stroke-width="1.6" fill="none"/>`;
// lentille molle (ombre plus claire)
s+=`<ellipse cx="240" cy="${G+210}" rx="52" ry="12" fill="#fff" opacity=".1"/>`;
// nappe
const NY=G+72;
s+=`<path d="${wv(NY,3.5,38,1)} L${W} ${H} L0 ${H} Z" fill="url(#tcAq)"/><path d="${wv(NY,3.5,38,1)}" stroke="#7BE0E2" stroke-width="2.6" fill="none"/>`;
// panache et cuve
s+=`<path d="M82 ${G+8} C70 ${G+36} 62 ${NY-2} 80 ${NY+6} C100 ${NY+20} 126 ${NY+40} 142 ${NY+62} C118 ${NY+92} 70 ${NY+96} 50 ${NY+58} C40 ${NY+34} 60 ${G+34} 72 ${G+10}Z" fill="url(#tcPl)"/>`;
s+=`<rect x="64" y="${G+4}" width="34" height="16" rx="8" fill="#0F1719" stroke="#52666C" stroke-width="1"/>`;
// forage et pieux (traits clairs)
s+=`<path d="M150 ${G} V${G+150}" stroke="#9FB3B8" stroke-width="2.2" stroke-opacity=".7"/><rect x="144" y="${G+142}" width="12" height="9" fill="#E8B84A"/>`;
for(const x of [262,282,302])s+=`<path d="M${x} ${G} V${G+118}" stroke="#9FB3B8" stroke-width="4" stroke-opacity=".55"/>`;
// V1.72 : sondes géothermiques et chaleur en profondeur
s+=`<rect x="0" y="${G+250}" width="${W}" height="${H-G-250}" fill="url(#tcCh)"/>`;
for(const x of [366,380])s+=`<path d="M${x-2.5} ${G} V${H-6} M${x+2.5} ${G} V${H-6}" stroke="#E8894A" stroke-width="2" fill="none"/><path d="M${x-2.5} ${H-6} q2.5 4 5 0" stroke="#E8894A" stroke-width="2" fill="none"/>`;
s+=`<path d="M380 ${G} V${G+4} H318" stroke="#E8894A" stroke-width="2" fill="none"/>`;
// repères de profondeur
for(const [m,y] of [['0 m',G],['2 m',G+64],['4 m',G+128],['8 m',G+256]])s+=`<text x="6" y="${y+13}" font-size="10" fill="#C9D6D8" fill-opacity=".8" font-family="Barlow,sans-serif">${m}</text>`;
// liaisons des boutons
const dots=[[262,106,'#4B7A45',[236,84]],[342,NY,'#0E7C86',[342,NY+16]],[70,G+8+130,'#7A3E7E',[70,G+8+130+36]],[366,G+290,'#C2571A',[330,G+290]]];
const link=(a,b,c)=>`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#F6EEDC" stroke-width="1.6" stroke-dasharray="3 3"/><circle cx="${a[0]}" cy="${a[1]}" r="6" fill="${c}" stroke="#F6EEDC" stroke-width="2.2"/>`;
for(const [x,y,c,b] of dots)s+=link([x,y],b,c);
const svg=`<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Coupe simplifiée d’un site en ombre : immeuble, foreuse, nappe, panache de pollution et sondes géothermiques" style="position:absolute;inset:0;display:block" preserveAspectRatio="xMidYMid slice">${s}</svg>`;
const COUPETEL={svg,w:W,h:H,btn:[
 {id:'geo',theme:'geo',nom:'Géotechnicien',txt:'Reconnaître le sol avant de construire',col:'#4B7A45',icon:'chantier',l:3,t:Math.round(14/H*1000)/10,w:72},
 {id:'hyd',theme:'hyd',nom:'Hydrogéologue',txt:'Suivre l’eau, cinq missions',col:'#0E7C86',icon:'h1',l:25,t:Math.round((NY+14)/H*1000)/10,w:72},
 {id:'ssp',theme:'ssp',nom:'Site pollué',txt:'Retrouver la source de la pollution',col:'#7A3E7E',icon:'pollue',l:3,t:Math.round((G+8+176)/H*1000)/10,w:72},
 {id:'gth',theme:'gth',nom:'Géothermicien',txt:'Chauffer avec la chaleur du sol',col:'#C2571A',icon:'gth',l:12,t:Math.round((G+262)/H*1000)/10,w:72}]};
const bloc='/*COUPETEL-DEBUT : généré par tools/gen_coupe_tel.js, ne pas modifier à la main*/\nconst COUPETEL='+JSON.stringify(COUPETEL)+';\n/*COUPETEL-FIN*/';
const dir=path.join(__dirname,'..');
const f=process.argv[2]||fs.readdirSync(dir).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const fp=path.join(dir,f);let h=fs.readFileSync(fp,'utf8');
const re=/\/\*COUPETEL-DEBUT[\s\S]*?\/\*COUPETEL-FIN\*\//;
if(re.test(h))h=h.replace(re,()=>bloc);else{const k="const THEMES=['hub','ssp','hyd','geo'];";if(!h.includes(k))throw new Error('repère THEMES introuvable');h=h.replace(k,()=>bloc+'\n'+k)}
fs.writeFileSync(fp,h);console.log('COUPETEL inséré dans '+f+' ('+bloc.length+' caractères)');
