// V1.64 : le panache de pollution de l'accueil ne se croise pas lui-même, et ses lignes de concentration restent à l'intérieur sans se croiser.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const f=fs.readdirSync(path.join(__dirname,'..')).filter(n=>/^SSP_Diagnostic_V\d+\.\d+\.html$/.test(n)).sort((a,b)=>{const p=s=>s.match(/V(\d+)\.(\d+)/).slice(1).map(Number),x=p(a),y=p(b);return x[0]-y[0]||x[1]-y[1]}).pop();
(async()=>{const b=await chromium.launch();const o=[];const p=await b.newPage({viewport:{width:1340,height:900}});
await p.goto('file://'+path.resolve(__dirname,'..',f));
const r=await p.evaluate(()=>{
 const out=[];const NS='http://www.w3.org/2000/svg';
 for(const [nom,zone] of [['planche',COUPE.pol],['ombre',COUPEO.pol]]){
  const svg=document.createElementNS(NS,'svg');svg.innerHTML=zone;document.body.appendChild(svg);
  const ps=[...svg.querySelectorAll('path')];
  const fill=ps.find(x=>(x.getAttribute('fill')||'').includes('plume'));
  if(!fill){out.push(nom+' : contour du panache introuvable');svg.remove();continue}
  const pts=[];const L=fill.getTotalLength();for(let i=0;i<=400;i++){const q=fill.getPointAtLength(L*i/400);pts.push([q.x,q.y])}
  const seg=(a,b,c,d)=>{const o=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<0&&o(c,d,a)*o(c,d,b)<0};
  let cross=0;for(let i=0;i<pts.length-1;i++)for(let j=i+2;j<pts.length-1;j++){if(i===0&&j>=pts.length-3)continue;if(seg(pts[i],pts[i+1],pts[j],pts[j+1]))cross++}
  if(cross)out.push(nom+' : le contour du panache se croise ('+cross+' croisements)');
  const iso=ps.filter(x=>x.getAttribute('stroke-dasharray')==='3 3'&&x!==fill);
  if(iso.length<2)out.push(nom+' : lignes de concentration absentes ('+iso.length+')');
  const lp=iso.map(x=>{const l=x.getTotalLength(),a=[];for(let i=0;i<=120;i++){const q=x.getPointAtLength(l*i/120);a.push([q.x,q.y])}return a});
  let dehors=0;for(const a of lp)for(const q of a){const pt=svg.createSVGPoint();pt.x=q[0];pt.y=q[1];if(!fill.isPointInFill(pt))dehors++}
  if(dehors)out.push(nom+' : '+dehors+' points de lignes de concentration hors du panache');
  let ci=0;if(lp.length>=2)for(let i=0;i<lp[0].length-1;i++)for(let j=0;j<lp[1].length-1;j++)if(seg(lp[0][i],lp[0][i+1],lp[1][j],lp[1][j+1]))ci++;
  if(ci)out.push(nom+' : les lignes de concentration se croisent entre elles');
  svg.remove();}
 return out});
o.push(...r);await b.close();console.log(o.length?'ÉCHECS :\n'+o.join('\n'):'panache_check OK ('+f+')');process.exit(o.length?1:0)})();
