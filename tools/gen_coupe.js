// Génère le bloc COUPE (illustration SVG et données des étiquettes) de l'accueil, et l'insère dans le fichier HTML du jeu.
// Usage : node tools/gen_coupe.js [SSP_Diagnostic_VX.Y.html]  (sans argument : le plus récent)
const fs=require('fs'),path=require('path');
const G=250,S=32,Y=m=>G+S*m,K=1.2,INK='#263238',PAPER='#F6EEDC';
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function wave(y,a,f,ph){let d='M0 '+y;for(let x=0;x<=1000;x+=20)d+=' L'+x+' '+(y+a*Math.sin(x/f+ph)).toFixed(1);return d}
function bnd(y,a,p){let d='';for(let x=0;x<=1000;x+=20)d+=(x?' L':'M')+x+' '+(y+a*Math.sin(x/90+p)).toFixed(1);return d}
function band(y1,y2,p){return bnd(y1,3,p)+' L1000 '+(y2+3*Math.sin(1000/90+p+1)).toFixed(1)+(()=>{let d='';for(let x=980;x>=0;x-=20)d+=' L'+x+' '+(y2+3*Math.sin(x/90+p+1)).toFixed(1);return d})()+' Z'}
const bx=745,bw=160,by=122;
const COL={1:'#4B7A45',2:'#3D55A3',3:'#A8741A',4:'#A8452B',h:'#0E7C86',p:'#7A3E7E',g:'#C2571A'};
// ---------- décor ----------
const sky=`<rect width="1000" height="${G+4}" fill="url(#sky)"/><circle cx="662" cy="160" r="36" fill="#F7D58C" opacity=".35"/><circle cx="662" cy="160" r="22" fill="#F4C56A"/>
<path d="M0 ${G-40} Q120 ${G-86} 250 ${G-52} T520 ${G-64} T800 ${G-46} T1000 ${G-70} V${G+4} H0Z" fill="#D9CCAA" opacity=".7"/><path d="M0 ${G-14} Q160 ${G-50} 330 ${G-26} T640 ${G-34} T1000 ${G-22} V${G+4} H0Z" fill="#C9BA94" opacity=".8"/>
<g fill="#B98C70" stroke="#8D6A55" stroke-width="1" opacity=".85"><path d="M560 ${G-14} V122 h13 V${G-14}Z"/><path d="M588 ${G-14} V150 h10 V${G-14}Z"/><rect x="556" y="118" width="21" height="6"/><rect x="585" y="146" width="16" height="5"/></g>
<g fill="#fff" opacity=".6"><ellipse cx="572" cy="96" rx="16" ry="9"/><ellipse cx="590" cy="82" rx="20" ry="10"/><ellipse cx="616" cy="72" rx="22" ry="9"/></g>
<g fill="none" stroke="${INK}" stroke-width="1.5" opacity=".55"><path d="M340 128q5-6 10 0q5-6 10 0M370 146q4-5 8 0q4-5 8 0M398 122q4-5 8 0q4-5 8 0"/></g>`;
const sol=`<path d="${band(G,Y(1.2),0.2)}" fill="url(#rem)" stroke="${INK}" stroke-width="1.1"/><path d="${band(Y(1.2),Y(3.6),1)}" fill="url(#lim)" stroke="${INK}" stroke-width="1.1"/><path d="${band(Y(3.6),Y(7.2),2)}" fill="url(#arg)" stroke="${INK}" stroke-width="1.1"/><path d="${band(Y(7.2),Y(10),3)}" fill="url(#cail)" stroke="${INK}" stroke-width="1.1"/><path d="${band(Y(10),640,4)}" fill="url(#roche)" stroke="${INK}" stroke-width="1.1"/>
<path d="${bnd(G,2,0.2)}" fill="none" stroke="${INK}" stroke-width="2.2"/>
`;
const lent=`<ellipse cx="500" cy="${Y(5.2)}" rx="70" ry="16" fill="#8A93AE" stroke="${INK}" stroke-width="1.2" opacity=".95"/><text x="500" y="${Y(5.2)+4}" text-anchor="middle" font-size="11" fill="#1d2433" font-style="italic" font-family="Fraunces,serif">lentille molle</text>`;
let herbe='';for(let i=0;i<46;i++){const x=Math.round(rnd()*990+4);if(x>740&&x<910)continue;herbe+=`M${x} ${G} l-2 -6 M${x} ${G} l1 -8 M${x} ${G} l3 -6 `}
const decor=`<path d="${herbe}" stroke="#5E7A3E" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
const eau=`<path d="${wave(Y(2.6),4,70,0.5)} L1000 640 L0 640 Z" fill="url(#aq)"/><path d="${wave(Y(2.6),4,70,0.5)}" fill="none" stroke="#0A5E67" stroke-width="2.6"/><path d="${wave(Y(2.6)+7,3,55,1.4)}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".5" stroke-dasharray="14 10"/>
<g transform="translate(946 ${Y(2.6)-12})"><path d="M-9 0h18l-9 13z" fill="#fff" stroke="#0A5E67" stroke-width="1.8"/><path d="M-12 18h24M-8 22h16M-4 26h8" stroke="#0A5E67" stroke-width="1.6" transform="translate(0 -2)"/></g>`;
let parts='';for(let i=0;i<34;i++){parts+=`<circle cx="${(255+rnd()*270).toFixed(0)}" cy="${(Y(2.5)+rnd()*60).toFixed(0)}" r="${(1+rnd()*1.6).toFixed(1)}" fill="#4C1D52" opacity=".55"/>`}
const pol=`<path d="M250 ${Y(0.7)} C240 ${Y(1.7)}, 236 ${Y(2.5)}, 252 ${Y(3.2)} C330 ${Y(3.7)}, 450 ${Y(3.7)}, 535 ${Y(3)} C450 ${Y(2.5)}, 340 ${Y(2.4)}, 300 ${Y(2.55)} C285 ${Y(1.9)}, 272 ${Y(1.3)}, 262 ${Y(0.7)} Z" fill="url(#plume)" stroke="#5B2A5E" stroke-width="1" stroke-dasharray="5 3"/>${parts}<g stroke="${INK}" stroke-width="1.4"><rect x="236" y="${Y(0.4)}" width="34" height="19" rx="9" fill="#6E6760"/><path d="M243 ${Y(0.4)}v19M263 ${Y(0.4)}v19" stroke="#4A4540"/></g><text x="430" y="${Y(4.05)}" font-size="11.5" fill="#fff" stroke="#4C1D52" stroke-width="3" paint-order="stroke" font-style="italic" font-family="Fraunces,serif">panache de pollution</text>`;
function rig(x,tall,prof,col,cab){let r=`<g stroke="${INK}" stroke-width="1.3"><rect x="${x-28}" y="${G-24}" width="56" height="18" rx="3" fill="${col}"/><path d="M${x+10} ${G-24} v-10 h14 l6 10z" fill="#EFE3C0"/><rect x="${x+14}" y="${G-31}" width="8" height="6" fill="#BFD7DD"/><circle cx="${x-17}" cy="${G-4}" r="7" fill="#37424A"/><circle cx="${x+17}" cy="${G-4}" r="7" fill="#37424A"/><circle cx="${x-17}" cy="${G-4}" r="2.6" fill="#B9B4A6"/><circle cx="${x+17}" cy="${G-4}" r="2.6" fill="#B9B4A6"/></g>`;
 r+=`<g stroke="${INK}" stroke-width="1.5" fill="none"><path d="M${x-7} ${G-24} L${x-3} ${G-24-tall} M${x+7} ${G-24} L${x+3} ${G-24-tall}"/><path d="M${x-6} ${G-24-tall*.3} h12 M${x-5} ${G-24-tall*.6} h10"/></g><circle cx="${x}" cy="${G-24-tall}" r="4" fill="#F2E6C4" stroke="${INK}" stroke-width="1.4"/>`;
 r+=`<rect x="${x-2.4}" y="${G}" width="4.8" height="${Y(prof)-G}" fill="#3A464C"/><g stroke="${INK}" stroke-width="1.2"><rect x="${x-7}" y="${Y(prof)-11}" width="14" height="11" fill="#E8B84A"/><path d="M${x-7} ${Y(prof)-6}h14" /></g>`;return r}
let ouv='';
ouv+=`<rect x="560" y="${Y(0.55)}" width="172" height="7" rx="3.5" fill="#E0B93F" stroke="${INK}" stroke-width="1.2"/><path d="M572 ${Y(0.55)}v7M592 ${Y(0.55)}v7M612 ${Y(0.55)}v7" stroke="${INK}" stroke-width="1"/>`;
// bâtiment
ouv+=`<g stroke="${INK}" stroke-width="1.6"><rect x="${bx}" y="${by}" width="${bw}" height="${G-by}" fill="#EBDDBE"/><rect x="${bx+bw-14}" y="${by}" width="14" height="${G-by}" fill="#D4C19A"/><rect x="${bx-8}" y="${by-10}" width="${bw+16}" height="12" fill="#8C7D66"/></g>`;
for(let r=0;r<3;r++)for(let c=0;c<4;c++){const wx=bx+13+c*34,wy=by+16+r*32;ouv+=`<g stroke="${INK}" stroke-width="1.1"><rect x="${wx}" y="${wy}" width="22" height="20" fill="${(r+c)%3===0?'#F6D98B':'#A9CBD8'}"/><path d="M${wx+11} ${wy}v20M${wx} ${wy+10}h22" /></g>`}
ouv+=`<g stroke="${INK}" stroke-width="1.3"><rect x="${bx+bw/2-14}" y="${G-28}" width="26" height="28" fill="#7A5E43"/><circle cx="${bx+bw/2+6}" cy="${G-14}" r="1.6" fill="#E8D8A8"/></g>`;
ouv+=`<path d="M${bx+95} ${by+4} l-6 24 l9 11 l-8 22 l10 16 l-5 22" fill="none" stroke="${COL[4]}" stroke-width="2.8" stroke-linejoin="round"/>`;
// fondations
ouv+=`<g stroke="${INK}" stroke-width="1.3" fill="#B9B3A4"><rect x="${bx-8}" y="${G}" width="52" height="13"/><rect x="${bx+52}" y="${G}" width="46" height="13"/><rect x="${bx+104}" y="${G}" width="58" height="11"/></g>`;
for(const px of [bx+114,bx+134,bx+154])ouv+=`<g stroke="${INK}" stroke-width="1.2" fill="#CDC7B8"><rect x="${px-4}" y="${G+11}" width="8" height="${Y(8)-G-11}"/><path d="M${px-4} ${Y(8)} l4 8 l4 -8z"/></g>`;
ouv+=`<path d="M${bx-16} ${Y(4.4)} Q${bx+30} ${Y(5.8)} ${bx+92} ${Y(4.4)}" fill="none" stroke="${COL[4]}" stroke-width="1.9" stroke-dasharray="5 4"/><path d="M${bx-16} ${Y(3.95)} Q${bx+30} ${Y(4.8)} ${bx+92} ${Y(3.95)}" fill="none" stroke="${COL[4]}" stroke-width="1.4" stroke-dasharray="5 4" opacity=".7"/>`;
for(const ax of [bx+2,bx+30,bx+58])ouv+=`<path d="M${ax} ${Y(3.7)} v22 m-5 -7 l5 8 l5 -8" fill="none" stroke="${COL[4]}" stroke-width="2.2"/>`;
ouv+=rig(185,64,6.4,'#D7873A')+rig(300,48,3.8,'#C9A93A');
for(const px of [336,352])ouv+=`<path d="M${px} ${G} v-16" stroke="#B83A2C" stroke-width="2.6"/><path d="M${px} ${G-16} l10 3 l-10 4z" fill="#B83A2C"/>`;
// cabane
ouv+=`<g stroke="${INK}" stroke-width="1.4"><rect x="392" y="${G-42}" width="64" height="42" fill="#EFE8D2"/><path d="M386 ${G-42} h76 l-7 -10 h-62z" fill="#7F8F86"/><rect x="399" y="${G-33}" width="20" height="15" fill="#A9CBD8"/><path d="M409 ${G-33}v15" /><rect x="430" y="${G-30}" width="15" height="30" fill="#7C6650"/><path d="M450 ${G-52} v-20" /></g><circle cx="450" cy="${G-74}" r="2.4" fill="${COL[4]}"/>`;
// panneau duel
ouv+=`<g stroke="${INK}" stroke-width="1.4"><rect x="486" y="${G-62}" width="80" height="48" rx="3" fill="#C9AE7E"/><rect x="494" y="${G-56}" width="29" height="35" fill="#FBF6E8"/><rect x="529" y="${G-56}" width="29" height="35" fill="#FBF6E8"/><rect x="522" y="${G-14}" width="7" height="14" fill="#7A5E36"/></g><text x="508" y="${G-33}" text-anchor="middle" font-size="19" font-weight="700" fill="${COL[2]}" font-family="Fraunces,serif">A</text><text x="544" y="${G-33}" text-anchor="middle" font-size="19" font-weight="700" fill="${COL[4]}" font-family="Fraunces,serif">B</text>`;
// campagne
for(const px of [604,630,656]){ouv+=`<path d="M${px} ${G} v-24" stroke="${INK}" stroke-width="2"/><path d="M${px} ${G-24} l13 4 l-13 5z" fill="#E0872B" stroke="${INK}" stroke-width=".9"/><rect x="${px-2.2}" y="${G}" width="4.4" height="${S*(2+((px*7)%3))}" fill="#37424A" opacity=".55"/>`}
// panneau dossier
ouv+=`<g stroke="${INK}" stroke-width="1.4"><rect x="44" y="${G-46}" width="5" height="46" fill="#7A5E36"/><rect x="90" y="${G-40}" width="5" height="40" fill="#7A5E36"/><rect x="26" y="${G-90}" width="84" height="48" rx="4" fill="#F7EFD6"/></g><text x="68" y="${G-69}" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}" font-family="Fraunces,serif" letter-spacing="1">DOSSIER</text><text x="68" y="${G-52}" text-anchor="middle" font-size="12" fill="#5E6B66" font-family="Barlow,sans-serif">G1 · G2 · G3</text>`;
// grue
let mast='';for(let yy=G;yy>150;yy-=18)mast+=`M936 ${yy} L952 ${yy-18} M952 ${yy} L936 ${yy-18} M936 ${yy} H952 `;
ouv+=`<g stroke="${INK}" stroke-width="1.3" fill="none"><path d="M936 ${G} V150 M952 ${G} V150"/><path d="${mast}" stroke-width="1"/></g><g stroke="${INK}" stroke-width="1.5"><rect x="896" y="136" width="108" height="9" fill="#E7A92A"/><path d="M944 150 L902 138 M944 150 L1000 138" fill="none"/><rect x="930" y="124" width="28" height="14" fill="#E7A92A"/></g><path d="M912 145 v30" stroke="${INK}" stroke-width="1.5"/><rect x="905" y="175" width="14" height="10" fill="#B8B2A2" stroke="${INK}"/><rect x="926" y="${G-10}" width="36" height="10" fill="#4A535A" stroke="${INK}"/>`;
// règle de profondeur
let reg=`<rect x="0" y="${G}" width="40" height="${640-G}" fill="${PAPER}" opacity=".86"/><line x1="40" y1="${G}" x2="40" y2="640" stroke="${INK}" stroke-width="1.2"/>`;
for(let m=0;m<=12;m++){const y=Y(m),big=m%2===0;reg+=`<line x1="${big?24:32}" y1="${y}" x2="40" y2="${y}" stroke="${INK}" stroke-width="${big?1.5:1}"/>`+(big?`<text x="21" y="${m===12?y-1:y+4}" text-anchor="end" font-size="11" fill="${INK}" font-family="Barlow,sans-serif" font-weight="600">${m} m</text>`:'')}
// légende (cartouche)
const lg=[['url(#rem)','Remblai'],['url(#lim)','Limon'],['url(#arg)','Argile'],['url(#cail)','Grave'],['url(#roche)','Substratum']];
let leg=`<g><rect x="716" y="520" width="274" height="110" rx="5" fill="${PAPER}" stroke="${INK}" stroke-width="1.4"/><text x="728" y="540" font-size="12.5" font-weight="700" fill="${INK}" font-family="Fraunces,serif" letter-spacing=".5">LÉGENDE</text>`;
lg.forEach((e,i)=>{const cx=728+(i%3)*88,cy=548+Math.floor(i/3)*24;leg+=`<rect x="${cx}" y="${cy}" width="18" height="14" fill="${e[0]}" stroke="${INK}" stroke-width="1"/><text x="${cx+23}" y="${cy+11}" font-size="11.5" fill="${INK}" font-family="Barlow,sans-serif">${e[1]}</text>`});
leg+=`<rect x="${728+2*88}" y="572" width="18" height="14" fill="#0E7C86" opacity=".5" stroke="${INK}" stroke-width="1"/><text x="${728+2*88+23}" y="583" font-size="11.5" fill="${INK}" font-family="Barlow,sans-serif">Eau</text><rect x="728" y="596" width="18" height="14" fill="#7A3E7E" opacity=".6" stroke="${INK}" stroke-width="1"/><text x="751" y="607" font-size="11.5" fill="${INK}" font-family="Barlow,sans-serif">Pollution</text><rect x="${728+88+6}" y="594" width="6" height="18" fill="#F2EEE2" stroke="${INK}"/><text x="${728+88+23}" y="607" font-size="11.5" fill="${INK}" font-family="Barlow,sans-serif">Piézomètre</text><path d="M${728+2*88} 604h14m-5 -4l5 4l-5 4" stroke="#0A5E67" stroke-width="2" fill="none"/><text x="${728+2*88+23}" y="608" font-size="11.5" fill="${INK}" font-family="Barlow,sans-serif">Écoulement</text></g>`;
leg='';// V1.69 : légende retirée de l'illustration
// données
const M=[
['dossier','Dossier complet','À rendre, noté','20 à 25 min · avancé · à rendre à l’enseignant','Une mission complète, de l’étude préliminaire à la conception. C’est le mode que l’enseignant note.',3,68,0,[68,G-90]],
['carotte','Carotte flash','Lire un carottage','3 à 5 min · débutant · téléphone','Lire un carottage et repérer ce qu’il révèle du sol.',1,185,1,[185,Y(3)]],
['forer','Où forer ?','Placer les sondages','5 à 8 min · débutant','Placer les sondages au bon endroit, avec un budget et sans toucher les réseaux enterrés.',1,300,0,[300,Y(2)]],
['audit','Audit d’un rapport','Traquer les erreurs','5 à 10 min · intermédiaire · téléphone','Relire un rapport G2 et trouver ce qui ne tient pas.',2,420,1,[424,G-52]],
['duel','Duel de rapports','Lequel est fiable ?','5 min · intermédiaire · téléphone','Deux rapports sur le même site : un seul est fiable.',4,530,0,[526,G-62]],
['campagne','Campagne de la ville','Trois projets, un budget','25 à 30 min · avancé','Trois projets à reconnaître avec un budget de sondages commun.',4,630,1,[630,G-24]],
['tassement','Tassement guidé','Calculer le tassement','8 à 10 min · intermédiaire · calcul · téléphone','Calculer le tassement d’un bâtiment sur argile, pas à pas.',2,735,0,[735,Y(4.3)]],
['sinistre','Expertise d’un sinistre','Remonter à la cause','10 à 15 min · intermédiaire','Un bâtiment est fissuré : retrouver la cause dans le sol.',4,840,1,[840,by+28]],
['chantier','Chantier','Décider sur site','10 min · intermédiaire','Décider en cours de chantier, avec les surprises du sol.',4,950,0,[944,150]]];
const H=[['h1','1 · Sens d’écoulement','Lire la piézométrie','Mission notée sur 20','Dire dans quel sens l’eau s’écoule à partir des niveaux mesurés. Les cinq missions s’enchaînent dans un même dossier : le bouton l’ouvre à la mission 1.',120],['h2','2 · Essai de pompage','Interpréter le pompage','Mission notée sur 20','Interpréter un essai de pompage pour caractériser l’aquifère. Les cinq missions s’enchaînent dans un même dossier : le bouton l’ouvre à la mission 1.',280],['h3','3 · Vitesse et transfert','Calculer un temps','Mission notée sur 20','Calculer la vitesse de l’eau et le temps de transfert d’un polluant. Les cinq missions s’enchaînent dans un même dossier : le bouton l’ouvre à la mission 1.',440],['h4','4 · Protection du captage','Tracer le périmètre','Mission notée sur 20','Définir le périmètre de protection d’un captage. Les cinq missions s’enchaînent dans un même dossier : le bouton l’ouvre à la mission 1.',600],['h5','5 · Dimensionner le puits','Choisir le puits','Mission notée sur 20','Dimensionner un puits et choisir sa méthode de réalisation. Les cinq missions s’enchaînent dans un même dossier : le bouton l’ouvre à la mission 1.',760]];
const ROWY=[14,84],PH=56;
let lignes='',pins=[];
for(const m of M){const y0=(ROWY[m[7]]+PH)/K;lignes+=`<path d="M${m[6]} ${y0.toFixed(1)} L${m[8][0]} ${m[8][1]}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/><circle cx="${m[8][0]}" cy="${m[8][1]}" r="5.5" fill="${COL[m[5]]}" stroke="#fff" stroke-width="2"/>`;
 pins.push({id:m[0],layer:'ouvrage',nom:m[1],verbe:m[2],d:m[3],t:m[4],col:COL[m[5]],x:Math.max(8,Math.min(1200-(m[0]==='chantier'?170:220)-8,Math.round(m[6]*K-(m[0]==='chantier'?85:110)))),y:ROWY[m[7]],w:m[0]==='chantier'?170:220,h:PH})}
let lignesEau='';
for(const h of H){lignesEau+=`<circle cx="${h[5]}" cy="${Y(2.6)}" r="6.5" fill="${COL.h}" stroke="#fff" stroke-width="2.4"/><path d="M${h[5]} ${Y(2.6)-6} V${(14+PH)/K}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 3"/>`;pins.push({id:h[0],layer:'eau',nom:h[1],verbe:h[2],d:h[3],t:h[4],col:COL.h,x:Math.round(h[5]*K-86),y:14,w:172,h:PH})}
pins.push({id:'pollue',layer:'pollution',nom:'Diagnostic de site pollué',verbe:'Retrouver les sources',d:'Parties de 3 à 30 minutes',t:'Archives, sondages, piézomètres, budget et délais : retrouver les sources de pollution et dire si le puits du hameau est menacé.',col:COL.p,x:Math.round(253*K-100),y:40,w:200,h:PH});
const lignePol=`<path d="M253 ${(40+PH)/K} L253 ${Y(0.4)}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 3"/><circle cx="253" cy="${Y(0.4)+9}" r="5.5" fill="${COL.p}" stroke="#fff" stroke-width="2"/>`;
// V1.82 : couche chaleur redessinée. Scène propre à la géothermie (les autres ouvrages sont masqués), cinq entrées au lieu d'une.
// La coupe s'arrête à 12 m : les forages sont coupés par un symbole de rupture.
const GX=[105,302,500,697,895];
[['gm-sonde','Forage test','Lire la roche en forant','4 à 6 min · intermédiaire · téléphone','Forer la première sonde couche par couche : lire la vitesse et les déblais, réagir à un accident, estimer la conductivité du terrain.'],
 ['gm-horner','Température du sol','Corriger une mesure','3 min · calcul','La boue a refroidi le trou : retrouver la température vraie du terrain par la méthode de Horner.'],
 ['gth','Dossier de géothermie','Chauffer un bâtiment','Cinq missions notées sur 20','Besoin du bâtiment, test de réponse thermique, champ de sondes, doublet sur nappe, choix de la solution et risques. Valeurs de jeu en attente de relecture.'],
 ['gm-frise','Vingt hivers','Faire durer le champ','3 min · dimensionnement','Choisir assez de sondes pour que le sol ne s’épuise pas en vingt ans, sans en payer trop.'],
 ['gm-zonage','Zonage express','Trouver la démarche','2 min · téléphone','Huit projets, une carte réglementaire : déclaration, expert agréé ou autorisation ?']]
 .forEach((p,i)=>pins.push({id:p[0],layer:'chaleur',nom:p[1],verbe:p[2],d:p[3],t:p[4],col:COL.g,x:Math.round(GX[i]*K-106),y:14,w:212,h:PH}));
const GOBJ=[G-92,G-62,G-122,G+34,G-70];
const ligneGth=GX.map((x,i)=>`<path d="M${x} ${(14+PH)/K} V${GOBJ[i]-6}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="2 3"/><circle cx="${x}" cy="${GOBJ[i]}" r="5.5" fill="${COL.g}" stroke="#fff" stroke-width="2"/>`).join('');
const rupt=x=>`<path d="M${x-11} ${Y(10.4)+5} l22 -10 M${x-11} ${Y(10.4)+13} l22 -10" stroke="${INK}" stroke-width="1.8" fill="none"/>`;
const uSonde=x=>`<path d="M${x-3.5} ${G+10} V640" stroke="#4FA3D1" stroke-width="2.6" fill="none"/><path d="M${x+3.5} ${G+10} V640" stroke="${COL.g}" stroke-width="2.6" fill="none"/>`;
let gth=`<g opacity=".7">${eau.replace(/<g transform="translate\(946[\s\S]*$/,'')}</g>`;
gth+=`<rect x="40" y="${Y(7)}" width="960" height="${640-Y(7)}" fill="url(#chaud)"/>`;
for(const [x,y] of [[205,11],[400,11.3],[585,10.6],[850,11.2],[960,10.8]])gth+=`<path d="M${x} ${Y(y)} q7 -9 0 -18 q-7 -9 0 -18" stroke="${COL.g}" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`;
// forage test
gth+=rig(105,64,9.6,'#D7873A').replace('fill="#E8B84A"','fill="#C2571A"')+`<path d="M105 ${Y(9.6)} V640" stroke="${INK}" stroke-width="4" opacity=".5"/>`+rupt(105);
gth+=`<g stroke="${INK}" stroke-width="1"><path d="M58 ${G} l9 -11 l9 11z" fill="#B09A74"/><path d="M64 ${G} l7 -8 l8 8z" fill="#8F8B84"/></g>`;
// sonde de température : treuil, câble, thermomètre
gth+=`<g stroke="${INK}" stroke-width="1.8" fill="none"><path d="M282 ${G} L302 ${G-56} L322 ${G} M289 ${G-20} H315"/><circle cx="302" cy="${G-56}" r="4.5" fill="#F2E6C4"/></g><path d="M302 ${G-52} V${Y(5.4)}" stroke="${INK}" stroke-width="1.5"/><rect x="298" y="${G}" width="8" height="${640-G}" fill="#37424A" opacity=".55"/>${rupt(302)}`;
gth+=`<g stroke="${INK}" stroke-width="1.4"><rect x="334" y="${Y(1.6)}" width="12" height="${S*6.2}" rx="6" fill="#FBF6E8"/><circle cx="340" cy="${Y(7.9)}" r="11" fill="#C2571A"/></g><rect x="337.5" y="${Y(3.6)}" width="5" height="${S*4.2}" fill="#C2571A"/>`;
for(let k=0;k<6;k++)gth+=`<path d="M348 ${Y(2.2+k*0.9)}h${k%2?6:10}" stroke="${INK}" stroke-width="1.6"/>`;
gth+=`<rect x="297" y="${Y(5.4)}" width="10" height="22" rx="4" fill="#E8B84A" stroke="${INK}" stroke-width="1.2"/>`;
// bâtiment chauffé, plancher chauffant et pompe à chaleur
gth+=`<g stroke="${INK}" stroke-width="1.6"><rect x="438" y="${G-104}" width="112" height="104" fill="#EBDDBE"/><path d="M428 ${G-104} H560 L540 ${G-122} H448Z" fill="#8C7D66"/></g>`;
for(let r=0;r<2;r++)for(let c=0;c<4;c++)gth+=`<g stroke="${INK}" stroke-width="1.1"><rect x="${447+c*25}" y="${G-92+r*38}" width="18" height="20" fill="#F6D98B"/><path d="M${456+c*25} ${G-92+r*38}v20" /></g>`;
gth+=`<path d="M444 ${G-62}H544M444 ${G-23}H544" stroke="${COL.g}" stroke-width="2.6" stroke-dasharray="7 3"/><path d="M494 ${G} V${G-62}" stroke="${COL.g}" stroke-width="2.4"/>`;
gth+=`<g stroke="${INK}" stroke-width="1.4"><rect x="458" y="${G+3}" width="84" height="38" rx="3" fill="#CDC7B8"/><rect x="474" y="${G+9}" width="38" height="26" rx="3" fill="#F3D2B4"/></g><circle cx="493" cy="${G+22}" r="8" fill="none" stroke="${COL.g}" stroke-width="2"/><path d="M493 ${G+16}v12M487 ${G+22}h12" stroke="${COL.g}" stroke-width="1.8"/>`;
// champ de sondes et bulles froides
for(const x of [637,667,697,727,757])gth+=`<ellipse cx="${x}" cy="${Y(6)}" rx="17" ry="${S*4.6}" fill="#6FC3EE" opacity=".2"/><ellipse cx="${x}" cy="${Y(6)}" rx="9" ry="${S*4}" fill="#6FC3EE" opacity=".28"/>${uSonde(x)}${rupt(x)}`;
gth+=`<path d="M512 ${G+18} H753.5 V${G+30} M633.5 ${G+18}V${G+30}M663.5 ${G+18}V${G+30}M693.5 ${G+18}V${G+30}M723.5 ${G+18}V${G+30}" stroke="#4FA3D1" stroke-width="2.4" fill="none"/><path d="M512 ${G+28} H760.5 V${G+40}" stroke="${COL.g}" stroke-width="2.4" fill="none"/>`;
// panneau de zonage et doublet
gth+=`<g stroke="${INK}" stroke-width="1.4"><rect x="862" y="${G-20}" width="6" height="20" fill="#7A5E36"/><rect x="922" y="${G-20}" width="6" height="20" fill="#7A5E36"/><rect x="848" y="${G-70}" width="94" height="52" rx="4" fill="#FBF6E8"/><rect x="855" y="${G-63}" width="25" height="38" fill="#6BA35A"/><rect x="882" y="${G-63}" width="25" height="38" fill="#E39A3B"/><rect x="909" y="${G-63}" width="26" height="38" fill="#C9483B"/></g>`;
for(const [x,c] of [[866,COL.g],[930,'#4FA3D1']])gth+=`<g stroke="${INK}" stroke-width="1.2"><rect x="${x-4}" y="${G}" width="8" height="${S*6.4}" fill="#F2EEE2"/><rect x="${x-2}" y="${Y(2.6)}" width="4" height="${S*3.8}" fill="${c}" stroke="none"/></g>`;
gth+=`<ellipse cx="945" cy="${Y(5)}" rx="38" ry="26" fill="#6FC3EE" opacity=".3"/><path d="M880 ${Y(4.9)}h34m-8 -6l8 6l-8 6" stroke="#4FA3D1" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
const gthTxt=c=>`<text x="462" y="${Y(11.8)}" font-size="12" fill="${c}" text-anchor="middle" font-style="italic" font-family="Fraunces,serif">les sondes continuent jusqu’à 100 ou 200 m</text>`;
const doors=[
{id:'geo',layer:'ouvrage',nom:'Géotechnicien',txt:'Reconnaître le sol avant de construire',x:Math.round(815*K-120),y:30,col:COL[1],commence:true},
{id:'hyd',layer:'eau',nom:'Hydrogéologue',txt:'Un dossier de cinq missions sur une même nappe',x:64,y:596,col:COL.h,commence:false},
{id:'pol',layer:'pollution',nom:'Site pollué',txt:'Retrouver la source de la pollution',x:266,y:488,col:COL.p,commence:false},
{id:'gth',layer:'chaleur',nom:'Géothermicien',txt:'Chauffer avec la chaleur du sous-sol',x:690,y:668,col:COL.g,commence:false}];
const ICON={
dossier:'<path d="M4 7h6l2 2h8v10H4z"/><path d="M8 13h8"/>',
carotte:'<rect x="9" y="3" width="6" height="14" rx="1"/><path d="M12 17v4M9 8h6M9 12h6"/>',
forer:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
audit:'<path d="M6 3h9l4 4v14H6z"/><path d="M9 14l2 2l4-4"/>',
duel:'<rect x="3" y="5" width="8" height="14" rx="1"/><rect x="13" y="5" width="8" height="14" rx="1"/>',
campagne:'<path d="M5 20V8M12 20V4M19 20v-9"/><path d="M3 20h18"/>',
tassement:'<path d="M4 8h16M8 8v6M12 8v9M16 8v6"/><path d="M5 20q7-4 14 0"/>',
sinistre:'<path d="M5 4h14v16H5z"/><path d="M13 4l-3 6l3 3l-3 7"/>',
chantier:'<path d="M12 21V6M12 6H4M12 6h9M7 6l5-3M7 6v5"/><path d="M8 21h8"/>',
h1:'<path d="M3 12q4-5 9 0t9 0"/><path d="M3 17q4-5 9 0t9 0"/>',h2:'<path d="M12 3v10"/><path d="M8 9l4 4l4-4"/><path d="M5 20h14"/>',h3:'<circle cx="6" cy="12" r="2"/><path d="M9 12h10M16 9l3 3l-3 3"/>',h4:'<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8" stroke-dasharray="3 2"/>',h5:'<path d="M9 3h6v8h-6zM12 11v10"/><path d="M8 21h8"/>',
pollue:'<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>',
gth:'<path d="M9 3v14a3 3 0 0 0 6 0V3"/><path d="M5 21q3-2 7 0t7 0"/><path d="M12 7v6"/>',
'gm-sonde':'<path d="M12 2v13M8 6h8M9 15h6l-3 6z"/>','gm-horner':'<path d="M10 4a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"/><path d="M12 9v7M17 6h3M17 10h2"/>',
'gm-frise':'<path d="M12 3v18M4 7.5l16 9M20 7.5l-16 9"/>','gm-zonage':'<path d="M4 6l5-2l6 2l5-2v14l-5 2l-6-2l-5 2z"/><path d="M9 4v14M15 6v14"/>'};
let sym='';for(const k in ICON)sym+=`<symbol id="ic-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</symbol>`;
const doorIc={geo:'chantier',hyd:'h1',pol:'pollue',gth:'gth'};
const defs=`<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EADFC0"/><stop offset=".6" stop-color="#F8EFD6"/><stop offset="1" stop-color="#F3D9A8"/></linearGradient>
<linearGradient id="chaud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E07B39" stop-opacity="0"/><stop offset="1" stop-color="#E07B39" stop-opacity=".45"/></linearGradient>
<linearGradient id="aq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16909A" stop-opacity=".42"/><stop offset="1" stop-color="#0C5A66" stop-opacity=".30"/></linearGradient>
<linearGradient id="plume" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7A3E7E" stop-opacity=".7"/><stop offset="1" stop-color="#A56BA8" stop-opacity=".22"/></linearGradient>
<pattern id="rem" width="26" height="18" patternUnits="userSpaceOnUse"><rect width="26" height="18" fill="#CDBB9A"/><path d="M2 4h7v5H2zM14 10h8v5h-8zM15 2h6v4h-6z" fill="#B09A74" stroke="#7D6B4C" stroke-width=".7"/><path d="M3 13h5" stroke="#7D6B4C" stroke-width=".7"/></pattern>
<pattern id="lim" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#E8D8A9"/><circle cx="4" cy="4" r="1.1" fill="#9C8650"/><circle cx="13" cy="9" r="1.1" fill="#9C8650"/><circle cx="17" cy="3" r=".8" fill="#9C8650"/><path d="M2 11h5" stroke="#B9A56C" stroke-width=".8"/></pattern>
<pattern id="arg" width="26" height="11" patternUnits="userSpaceOnUse"><rect width="26" height="11" fill="#B3C0B6"/><path d="M0 4h10M14 8h11M6 1h8" stroke="#6F8478" stroke-width="1.1"/></pattern>
<pattern id="cail" width="36" height="24" patternUnits="userSpaceOnUse"><rect width="36" height="24" fill="#DDC99A"/><g fill="#EFE2BB" stroke="#8A7648" stroke-width=".9"><circle cx="8" cy="7" r="3.6"/><circle cx="24" cy="5" r="2.8"/><circle cx="16" cy="17" r="4"/><circle cx="31" cy="18" r="3"/><circle cx="4" cy="20" r="2.2"/></g></pattern>
<pattern id="roche" width="28" height="20" patternUnits="userSpaceOnUse"><rect width="28" height="20" fill="#8F8B84"/><path d="M0 20L20 0M10 20L30 0M-10 20L10 0" stroke="#625F59" stroke-width="1.6"/><path d="M14 0v20" stroke="#6D6A64" stroke-width=".8"/></pattern></defs>`;

// ---------- DÉTAILS ----------
const fig=(x,col)=>`<g stroke="${INK}" stroke-width="1"><circle cx="${x}" cy="${G-17}" r="3.4" fill="#E9C9A0"/><path d="M${x-4} ${G-19}a4 4 0 0 1 8 0z" fill="#E8B84A"/><rect x="${x-3.6}" y="${G-14}" width="7.2" height="10" rx="2" fill="${col}"/><path d="M${x-2} ${G-4}v4M${x+2} ${G-4}v4"/></g>`;
const tree=(x,h)=>`<g stroke="${INK}" stroke-width="1.1"><path d="M${x} ${G} V${G-h}" stroke-width="3" stroke="#6B5B48"/><path d="M${x} ${G-h*.5} l-9 -10 M${x} ${G-h*.65} l10 -9 M${x} ${G-h*.8} l-7 -8" stroke="#6B5B48" fill="none"/><ellipse cx="${x}" cy="${G-h-6}" rx="15" ry="13" fill="#86A15E"/><ellipse cx="${x-9}" cy="${G-h+2}" rx="10" ry="8" fill="#759352"/><ellipse cx="${x+10}" cy="${G-h+1}" rx="9" ry="8" fill="#92AD69"/></g>`;
let dOuv='';
// hangar de forges en sheds
let dOuvX='';
dOuv+=`<g stroke="${INK}" stroke-width="1.2"><path d="M216 ${G} V${G-34} L232 ${G-48} V${G-34} L248 ${G-48} V${G-34} L264 ${G-48} V${G-34} H268 V${G}Z" fill="#B9A58A"/><rect x="223" y="${G-22}" width="9" height="22" fill="#6B5B48"/><rect x="238" y="${G-24}" width="9" height="9" fill="#9DB9C2"/><rect x="252" y="${G-24}" width="9" height="9" fill="#9DB9C2"/><path d="M225 ${G-30}l4 -4M252 ${G-30}l4 -4" stroke="#7D6B4C"/></g>`;
// caisses de carottes
dOuvX+=`<g stroke="${INK}" stroke-width="1"><rect x="128" y="${G-9}" width="26" height="9" fill="#C9AE7E"/><rect x="128" y="${G-18}" width="26" height="9" fill="#C9AE7E"/><path d="M131 ${G-4.5}h20" stroke="#6F8478" stroke-width="3"/><path d="M131 ${G-13.5}h20" stroke="#B09A74" stroke-width="3"/></g>`;
dOuvX+=fig(112,'#3D55A3')+fig(358,'#A8452B')+fig(376,'#4B7A45')+fig(922,'#A8452B');
dOuv+=tree(716,44)+tree(980,36);
// clôture
let cl=`<path d="M672 ${G-17}H742" stroke="${INK}" stroke-width="1.4"/>`;for(let x=674;x<=740;x+=11)cl+=`<path d="M${x} ${G}V${G-19}" stroke="${INK}" stroke-width="1.4"/>`;cl+=`<path d="M674 ${G-15}L740 ${G-3}M674 ${G-3}L740 ${G-15}" stroke="#7D8A86" stroke-width=".8"/>`;dOuvX+=cl;
// tuyaux près de la grue
dOuvX+=`<g stroke="${INK}" stroke-width="1.1" fill="#C9C2B0"><circle cx="972" cy="${G-5}" r="5"/><circle cx="982" cy="${G-5}" r="5"/><circle cx="992" cy="${G-5}" r="5"/><circle cx="977" cy="${G-14}" r="5"/><circle cx="987" cy="${G-14}" r="5"/></g>`;
// table de rapports et théodolite
dOuvX+=`<g stroke="${INK}" stroke-width="1.2"><rect x="460" y="${G-18}" width="22" height="3" fill="#7A5E36"/><path d="M462 ${G-15}v15M480 ${G-15}v15"/><rect x="464" y="${G-22}" width="14" height="4" fill="#FBF6E8"/><rect x="466" y="${G-25}" width="14" height="3" fill="#fff"/></g>`;
dOuvX+=`<g stroke="${INK}" stroke-width="1.3" fill="none"><path d="M680 ${G-22}L673 ${G}M680 ${G-22}L687 ${G}M680 ${G-22}V${G}"/><rect x="675" y="${G-30}" width="10" height="8" fill="#37424A"/><path d="M672 ${G-27}h-4"/></g>`;
// vestige d'ancienne fondation dans le remblai
let br='';for(let r=0;r<5;r++)br+=`<path d="M372 ${G+4+r*11}H390"/>`;
dOuvX+=`<g stroke="${INK}" stroke-width="1"><rect x="372" y="${G+3}" width="18" height="56" fill="#B5503A" opacity=".85"/><g stroke="#6F2F22">${br}</g></g><text x="396" y="${Y(1.7)}" font-size="10.5" fill="${INK}" font-style="italic" font-family="Fraunces,serif">ancienne fondation</text>`;
// étais et témoins (sinistre), annotation de tassement
dOuvX+=`<g stroke="${INK}" stroke-width="2" fill="none"><path d="M${bx-16} ${G}L${bx} ${by+54}M${bx-8} ${G}L${bx} ${by+78}"/></g><g stroke="${INK}" stroke-width="1"><rect x="${bx+92}" y="${by+40}" width="8" height="12" fill="#FBF6E8"/><rect x="${bx+90}" y="${by+70}" width="8" height="12" fill="#FBF6E8"/></g>`;
dOuvX+=`<text x="${bx-16}" y="${Y(6.45)}" font-size="11.5" fill="${COL[4]}" font-style="italic" font-weight="600" font-family="Fraunces,serif">tassement différentiel</text>`;
dOuv=dOuv; 
// eau : piézomètres, flèches d'écoulement
let dEau='';
const piezo=(x,d,n)=>`<g stroke="${INK}" stroke-width="1.2"><rect x="${x-3}" y="${G-14}" width="6" height="${Y(d)-G+14}" fill="#F2EEE2"/><rect x="${x-5.5}" y="${G-17}" width="11" height="4" fill="#37424A"/></g><rect x="${x-2}" y="${Y(2.6)}" width="4" height="${Y(d)-Y(2.6)}" fill="#0E7C86" opacity=".85"/><text x="${x}" y="${G-22}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${INK}" font-family="Barlow,sans-serif">${n}</text>`;
dEau+=piezo(360,4.6,'Pz1')+piezo(520,4.6,'Pz2')+piezo(690,4.6,'Pz3');
for(const ax of [70,210,350,490,640,800])dEau+=`<path d="M${ax} ${Y(2.6)+20}h36m-8 -6l8 6l-8 6" stroke="#0A5E67" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
dEau+=`<text x="92" y="${Y(2.6)+42}" font-size="11.5" fill="#0A4A53" font-style="italic" font-family="Fraunces,serif">sens d’écoulement de la nappe</text>`;
// pollution : fûts, gouttes, isolignes, points de contrôle
let dPol=`<g stroke="${INK}" stroke-width="1.2"><rect x="236" y="${G-14}" width="12" height="14" rx="2" fill="#B8402D"/><rect x="250" y="${G-14}" width="12" height="14" rx="2" fill="#B8402D"/><path d="M236 ${G-9}h12M250 ${G-9}h12" stroke="#6F2318"/></g><path d="M253 ${Y(0.4)+19}v8M253 ${Y(0.4)+30}v3" stroke="#4C1D52" stroke-width="2.2" stroke-linecap="round"/>`;
dPol+=`<path d="M257 ${Y(1.6)} C259 ${Y(2.9)}, 320 ${Y(3.15)}, 470 ${Y(3.05)}" fill="none" stroke="#4C1D52" stroke-width="1.2" stroke-dasharray="3 3"/><path d="M255 ${Y(2.1)} C257 ${Y(3.2)}, 330 ${Y(3.4)}, 440 ${Y(3.3)}" fill="none" stroke="#4C1D52" stroke-width="1.2" stroke-dasharray="3 3"/>`;
for(const [x,y] of [[300,2.9],[380,3.0],[470,2.95]])dPol+=`<g stroke="#fff" stroke-width="3"><path d="M${x-4} ${Y(y)-4}l8 8M${x+4} ${Y(y)-4}l-8 8"/></g><g stroke="#4C1D52" stroke-width="1.6"><path d="M${x-4} ${Y(y)-4}l8 8M${x+4} ${Y(y)-4}l-8 8"/></g>`;

const pre=s=>['sky','chaud','aq','plume','rem','lim','arg','cail','roche'].reduce((a,n)=>a.split('id="'+n+'"').join('id="cp'+n+'"').split('url(#'+n+')').join('url(#cp'+n+')'),s);

// ---------- STYLE « OMBRE » (V1.63) : même géométrie, silhouettes sombres et lumière ----------
const SIL='#1E2B30',DK='#0F1719',LT='#EFE6CF';
const KEEP_OBJ=['#f6d98b','#e8b84a','#b83a2c','#e0872b','#e0b93f','#b8402d','#4b7a45','#3d55a3','#a8741a','#a8452b','#7a3e7e','#0e7c86','#e9c9a0'];
const KEEP_SKY=['#eadfc0','#f8efd6','#f3d9a8','#f7d58c','#f4c56a','#d9ccaa','#fff'];
const TXT={'#3d55a3':'#9DB4F0','#a8452b':'#F0A58F','#a8741a':'#E8C06A','#4b7a45':'#A9D49A'};
function ombre(str,keep){
 str=str.replace(/(<text[^>]*?)fill="(#[0-9A-Fa-f]{3,6})"/g,(m,t,h)=>t+'tcol="'+(TXT[h.toLowerCase()]||LT)+'"');
 return str.replace(/fill="(#[0-9A-Fa-f]{3,6})"/g,(m,h)=>keep.includes(h.toLowerCase())?m:'fill="'+(h.toLowerCase()==='#a9cbd8'?'#33454C':SIL)+'"')
  .replace(/stroke="#263238"/g,'stroke="'+DK+'"').replace(/tcol=/g,'fill=');
}
const lit=s=>s;
// fonds : ciel conservé, sol en masses sombres, motifs de strates plus clairs que la masse
const defsO=defs.replace(/<pattern id="rem"[\s\S]*?<\/pattern>/,'<pattern id="rem" width="26" height="18" patternUnits="userSpaceOnUse"><rect width="26" height="18" fill="#3C4A4F"/><path d="M0 9h26" stroke="#4A5A60" stroke-width=".8"/></pattern>')
 .replace(/<pattern id="lim"[\s\S]*?<\/pattern>/,'<pattern id="lim" width="20" height="14" patternUnits="userSpaceOnUse"><rect width="20" height="14" fill="#44504F"/><circle cx="6" cy="7" r="1" fill="#5E6E6A"/></pattern>')
 .replace(/<pattern id="arg"[\s\S]*?<\/pattern>/,'<pattern id="arg" width="26" height="11" patternUnits="userSpaceOnUse"><rect width="26" height="11" fill="#2F4249"/><path d="M0 4h10M14 8h11M6 1h8" stroke="#4F6A72" stroke-width="1.1"/></pattern>')
 .replace(/<pattern id="cail"[\s\S]*?<\/pattern>/,'<pattern id="cail" width="36" height="24" patternUnits="userSpaceOnUse"><rect width="36" height="24" fill="#4B5552"/><g fill="#566360"><circle cx="10" cy="8" r="3"/><circle cx="26" cy="16" r="3"/></g></pattern>')
 .replace(/<pattern id="roche"[\s\S]*?<\/pattern>/,'<pattern id="roche" width="28" height="20" patternUnits="userSpaceOnUse"><rect width="28" height="20" fill="#232F34"/><path d="M0 20L20 0" stroke="#2C3A40" stroke-width="1.2"/></pattern>')
 .replace('stop-color="#16909A" stop-opacity=".42"','stop-color="#2BB5BE" stop-opacity=".3"').replace('stop-color="#0C5A66" stop-opacity=".30"','stop-color="#127C88" stop-opacity=".26"');
const skyO=ombre(sky,KEEP_SKY);
// sol : limites en filets clairs plutôt qu'en trait d'encre
const noTxt0=t=>t.replace(/<text[^>]*>[^<]*<\/text>/g,'');
const solO=noTxt0(sol).replace(/stroke="#263238"/g,'stroke="#9FB3B8" stroke-opacity=".35"').replace(/(<ellipse[^>]*fill="#8A93AE"[^>]*)stroke="#9FB3B8" stroke-opacity=".35"/,'$1stroke="'+DK+'"');
// ciel : hameau, château d'eau et pylône en arrière-plan, très atténués
const fond=`<g fill="${SIL}" opacity=".32"><path d="M404 ${G} V${G-30} L418 ${G-42} L432 ${G-30} V${G}Z M436 ${G} V${G-24} L448 ${G-34} L460 ${G-24} V${G}Z M468 ${G} V${G-34} H492 V${G}Z"/><path d="M610 ${G} L622 ${G-78} H650 L662 ${G} Z M618 ${G-78} H654 L646 ${G-96} H626Z"/><path d="M696 ${G} L710 ${G-82} M724 ${G} L710 ${G-82} M690 ${G-66} H730 M696 ${G-52} H724" stroke="${SIL}" stroke-width="2.2" fill="none"/></g><g fill="#F2D78C" opacity=".5"><rect x="414" y="${G-24}" width="5" height="6"/><rect x="444" y="${G-18}" width="5" height="6"/><rect x="476" y="${G-24}" width="5" height="6"/></g>`;
// lumière : lampes de foreuses, projecteur de grue, reflets sur la nappe
const lamp=(x,y)=>`<circle cx="${x}" cy="${y}" r="16" fill="#F6D98B" opacity=".22"/><circle cx="${x}" cy="${y}" r="5" fill="#F6D98B"/>`;
const lum=lamp(185,G-24-64)+lamp(300,G-24-48);
const noTxt=t=>t.replace(/<text[^>]*>[^<]*<\/text>/g,'');
const eauO=eau.replace(/stroke="#0A5E67"/g,'stroke="#7BE0E2"')+noTxt(dEau).replace(/stroke="#0A5E67"/g,'stroke="#7BE0E2"').replace(/stroke="#263238"/g,'stroke="#0F1719"');
const polO=noTxt(pol+dPol).replace(/#4C1D52/g,'#E2B5E5').replace(/stroke="#fff"/g,'stroke="#1E2B30"');
const ouvO=lent.replace(/<text[\s\S]*?<\/text>/g,'').replace('#8A93AE','#4C5D73').split(INK).join('#0F1719')+ombre(decor+ouv+dOuv,KEEP_OBJ)+lum;
const regO=reg.split(PAPER).join('#17232A').split(INK).join('#9FB3B8');
const gthO=ombre(gth.replace(/stroke="#263238" stroke-width="1.8" fill="none"/g,'stroke="#9FB3B8" stroke-width="1.8" fill="none"'),KEEP_OBJ.concat(['#c2571a','#f3d2b4','#6fc3ee','#4fa3d1','#6ba35a','#e39a3b','#c9483b']))+lamp(105,G-24-64)+gthTxt(LT);
const OMB={defs:pre(defsO),base:pre(skyO+solO),eau:pre(eauO),pol:pre(polO),ouv:pre(ouvO),gth:pre(gthO),reg:pre(regO+leg)};
const OBJ={};for(const m of M)OBJ[m[0]]=m[8];OBJ.pollue=[253,Y(0.4)];
const COUPE={
 defs:pre(defs),base:pre(sky+sol),eau:pre(eau+dEau),pol:pre(pol+dPol),ouv:pre(lent+decor+ouv+dOuv+dOuvX),gth:pre(gth+gthTxt(INK)),reg:pre(reg+leg),
 lnOuv:lignes,lnEau:lignesEau,lnPol:lignePol,lnGth:ligneGth,sym,obj:OBJ,
 pins:pins.map(p=>({id:p.id,layer:p.layer,nom:p.nom,verbe:p.verbe,d:p.d,t:p.t,col:p.col,x:p.x,y:p.y,w:p.w,h:p.h})),
 doors:doors.map(d=>({id:d.id,layer:d.layer,nom:d.nom,txt:d.txt,col:d.col,x:d.x,y:d.y,commence:d.commence,icon:doorIc[d.id]}))};
const bloc='/*COUPE-DEBUT : généré par tools/gen_coupe.js, ne pas modifier à la main*/\nconst COUPE='+JSON.stringify(COUPE)+';\nconst COUPEO='+JSON.stringify(OMB)+';\n/*COUPE-FIN*/';
const dir=path.join(__dirname,'..');
const f=process.argv[2]||fs.readdirSync(dir).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
const fp=path.join(dir,f);let h=fs.readFileSync(fp,'utf8');
const re=/\/\*COUPE-DEBUT[\s\S]*?\/\*COUPE-FIN\*\//;
if(re.test(h))h=h.replace(re,()=>bloc);else{const k="const THEMES=['hub','ssp','hyd','geo'];";if(!h.includes(k))throw new Error('repère THEMES introuvable');h=h.replace(k,()=>bloc+'\n'+k)}
fs.writeFileSync(fp,h);console.log('COUPE inséré dans '+f+' ('+bloc.length+' caractères)');
