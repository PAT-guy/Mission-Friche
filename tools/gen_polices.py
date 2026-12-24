#!/usr/bin/env python3
# Intègre les polices au jeu (bloc POLICES du HTML), pour qu'aucune requête ne parte vers un autre site.
# Préparation, dans un dossier à part : pip install fonttools brotli
#   npm i --ignore-scripts @fontsource/barlow @fontsource/barlow-condensed @fontsource/jetbrains-mono @fontsource-variable/fraunces
# Usage : python3 tools/gen_polices.py chemin/vers/node_modules
import sys,glob,re,base64,io,os
from fontTools import subset
from fontTools.ttLib import TTFont
N=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
f=max(glob.glob(R+'/SSP_Diagnostic_V*.html'),key=lambda p:[int(x) for x in re.findall(r'V(\d+)\.(\d+)',p)[-1]])
s=open(f,encoding='utf-8').read()
BL=re.compile(r'/\*POLICES-DEBUT.*?POLICES-FIN\*/',re.S)
utiles={ord(c) for c in BL.sub('',s)}|set(range(0x20,0x7f))|set(range(0xa0,0x100))|{0x152,0x153,0x2013,0x2018,0x2019,0x201c,0x201d,0x2026,0x20ac}
def sous(p,garde):
    o=subset.Options();o.flavor='woff2';o.layout_features=['*'];ft=subset.load_font(p,o);t=set(ft.getBestCmap())&garde
    if not t:return None,t
    q=subset.Subsetter(o);q.populate(unicodes=t);q.subset(ft);b=io.BytesIO();subset.save_font(ft,b,o);return b.getvalue(),t
out=[];tot=0
for fam,rep,w in [('Barlow','@fontsource/barlow/files/barlow-%s-%s-normal.woff2',(400,500,600)),('Barlow Condensed','@fontsource/barlow-condensed/files/barlow-condensed-%s-%s-normal.woff2',(500,600,700)),('JetBrains Mono','@fontsource/jetbrains-mono/files/jetbrains-mono-%s-%s-normal.woff2',(400,500)),('Fraunces','@fontsource-variable/fraunces/files/fraunces-%s-%s-normal.woff2',('opsz',))]:
    for p in w:
        vus=set()
        for j in ('latin','latin-ext'):
            d,t=sous(os.path.join(N,rep%(j,p)),utiles-vus)
            if d is None:continue
            vus|=t;tot+=len(d)
            rg='' if j=='latin' else ';unicode-range:'+','.join('U+%X'%c for c in sorted(t))
            out.append("@font-face{font-family:'%s';font-style:normal;font-weight:%s;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')%s}"%(fam,'100 900' if p=='opsz' else p,base64.b64encode(d).decode(),rg))
# la face étendue passe avant la latine, sans plage : la première déclarée ne masque pas la seconde
bloc='/*POLICES-DEBUT : générées par tools/gen_polices.py (Barlow, Barlow Condensed, Fraunces, JetBrains Mono, licence SIL OFL 1.1, voir docs/Licences_polices_V0.1.txt)*/\n'+'\n'.join(out)+'\n/*POLICES-FIN*/'
if BL.search(s):s=BL.sub(lambda _:bloc,s)
else:
    s,n=re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis[^>]*>\n<style>\n',lambda _:'<style>\n'+bloc+'\n',s);assert n==1
open(f,'w',encoding='utf-8').write(s);print(os.path.basename(f),len(out),'polices,',tot//1024,'Ko')
