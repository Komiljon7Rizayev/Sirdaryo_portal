import re,sys,html
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
FD='/tmp/claude-0/-home-user-Sirdaryo-portal/1c902b3f-e74e-5cd9-91c7-3a13cdaea20a/scratchpad/dl_font/'
F={w:TTFont(FD+f'Manrope-{w}.ttf') for w in (700,800)}
def outline(m):
    tag=m.group(1); txt=html.unescape(m.group(2))
    A=dict(re.findall(r'([\w-]+)="([^"]*)"',tag))
    f=F[int(A.get('font-weight','800'))]; gs=f.getGlyphSet(); cmap=f.getBestCmap(); upm=f['head'].unitsPerEm; hmtx=f['hmtx']
    size=float(A['font-size']); sc=size/upm; ls=float(A.get('letter-spacing',0))
    names=[cmap[ord(c)] for c in txt]; adv=[hmtx[n][0]*sc for n in names]
    # kerning ignored (canvas measured without? fine)
    natural=sum(adv)+ls*len(txt)
    extra=0
    if 'textLength' in A and len(txt)>1:
        # spacing adjust: last glyph advance's trailing spacing excluded
        extra=(float(A['textLength'])-(sum(adv)+ls*(len(txt)-1)))/(len(txt)-1)
        natural=float(A['textLength'])
    x=float(A['x']); y=float(A['y'])
    if A.get('text-anchor')=='middle': x-=natural/2
    d=''
    for n,a in zip(names,adv):
        pen=SVGPathPen(gs); tp=TransformPen(pen,(sc,0,0,-sc,x,y)); gs[n].draw(tp); d+=pen.getCommands()
        x+=a+ls+extra
    return f'<path d="{d}" fill="{A["fill"]}"/>'
for k in sys.argv[1:]:
    s=open(f'hq_logo/raw_{k}.svg').read()
    s=re.sub(r'<text([^>]*)>([^<]*)</text>',outline,s)
    open(f'hq_logo/geotahlil_logo_{k}.svg','w').write(s)
    print(k,'text left:',s.count('<text'))
