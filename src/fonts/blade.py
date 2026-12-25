# Ahmed's own display face: every letter hand-placed, straight cuts only, wedge stems, slanted terminals
from shapely.geometry import Polygon as P,MultiPolygon
from shapely.affinity import translate
from shapely.ops import unary_union as U
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
G={
'A':(790,[(-50,-60),(240,15),(282,200),(474,224),(496,-10),(850,62),(588,1105),(236,985),(128,596),(-52,520),(72,402)],[(322,385),(462,402),(402,770)]),
'H':(752,[(8,985),(300,1022),(278,596),(470,694),(456,1010),(778,1145),(702,58),(438,-34),(468,442),(268,338),(286,28),(-26,-112)]),
'M':(925,[(4,980),(312,1032),(464,610),(620,1020),(944,1135),(884,58),(626,-34),(650,566),(476,-96),(268,540),(276,12),(-24,-104)]),
'E':(690,[(4,985),(735,1128),(592,796),(285,755),(285,644),(652,742),(508,430),(280,394),(275,246),(604,290),(784,70),(-24,-104)]),
'D':(745,[(-16,1000),(440,1046),(714,806),(740,238),(478,-32),(-28,-104)],[(282,762),(388,775),(458,682),(462,328),(390,222),(276,212)]),
'S':(690,[(748,1142),(168,1006),(10,836),(38,514),(392,396),(402,272),(350,236),(-4,334),(-76,-84),(486,-46),(662,126),(652,476),(594,576),(270,684),(266,748),(312,778),(618,748)]),
'I':(318,[(-4,985),(352,1090),(290,38),(-28,-104)]),
'O':(735,[(208,1000),(522,1042),(714,820),(732,218),(520,-30),(178,-42),(8,180),(20,802)],[(290,742),(402,794),(458,702),(456,288),(380,212),(276,280)]),
'F':(615,[(30,970),(655,1072),(578,782),(285,750),(285,582),(545,628),(490,368),(280,342),(286,30),(6,-52)]),
'T':(680,[(-50,930),(770,1125),(652,770),(482,755),(444,-10),(170,-118),(214,724),(-10,668)]),
'W':(1020,[(-8,970),(272,1022),(334,430),(432,782),(592,804),(676,452),(748,1030),(1038,1085),(852,10),(610,-32),(516,330),(410,-22),(148,-42)]),
'R':(720,[(30,970),(482,1042),(688,862),(672,558),(552,452),(748,28),(456,-46),(336,362),(280,352),(284,20),(8,-42)],[(282,766),(402,783),(444,730),(438,612),(386,564),(281,554)]),
'N':(755,[(4,980),(296,1022),(484,508),(470,1005),(778,1140),(706,-60),(446,-34),(262,540),(272,12),(-24,-104)]),
'G':(725,[(668,1066),(198,1000),(18,810),(18,180),(198,-42),(690,4),(712,582),(366,520),(342,338),(462,354),(456,216),(336,204),(275,280),(286,702),(350,774),(626,742)]),
'B':(705,[(30,970),(474,1042),(658,882),(646,642),(568,548),(698,420),(694,128),(510,-32),(8,-42)],[(282,770),(392,786),(424,732),(418,650),(376,615),(281,604)],[(279,402),(402,414),(450,352),(442,244),(390,198),(277,192)]),
'V':(745,[(-54,985),(266,1026),(392,430),(478,1012),(815,1145),(530,-20),(196,-120)]),
'Y':(720,[(-24,960),(264,1022),(364,712),(468,1010),(768,1075),(512,442),(500,20),(226,-54),(240,412)]),
'!':(330,[(18,958),(338,1056),(244,338),(92,312)],None,[(60,222),(276,254),(250,0),(36,-44)]),
'L':(630,[(0,980),(300,1034),(282,244),(560,304),(735,60),(-24,-104)]),
'K':(735,[(28,960),(294,1017),(284,662),(466,1000),(790,1075),(508,562),(760,20),(428,-46),(302,382),(281,330),(276,10),(8,-42)]),
'U':(735,[(28,960),(294,1012),(286,290),(350,214),(442,226),(466,302),(470,1000),(738,1055),(708,180),(520,-32),(178,-42),(14,160)]),
'C':(660,[(662,1066),(198,1000),(18,810),(18,180),(198,-42),(694,14),(610,300),(342,212),(275,290),(286,702),(350,776),(606,732)]),
'X':(740,[(-14,970),(284,1014),(376,752),(480,1002),(792,1065),(544,520),(764,20),(440,-46),(352,250),(258,0),(-32,-42),(190,500)]),
}
def shape(k):
    v=G[k]
    if k=='!':return U([P(v[1]),P(v[3])])
    s=P(v[1])
    for h in v[2:]:s=s.difference(P(h))
    assert s.is_valid and s.geom_type=='Polygon',(k,s.geom_type);return s
def polys(s):return list(s.geoms) if isinstance(s,MultiPolygon) else [s]
def glyph(s,pen):
    for p in polys(s):
        for ring,want in[(p.exterior,False)]+[(r,True) for r in p.interiors]:
            c=list(ring.coords)[:-1]
            if ring.is_ccw!=want:c=c[::-1]
            pen.moveTo((round(c[0][0]),round(c[0][1])));[pen.lineTo((round(x),round(y))) for x,y in c[1:]];pen.closePath()
def sweep(s,dx,dy): # solid block behind the letter: hull of each edge swept along the cast direction
    o=[s,translate(s,dx,dy)]
    for p in polys(s):
        for r in[p.exterior,*p.interiors]:
            c=list(r.coords)
            for a,b in zip(c,c[1:]):
                q=P([a,b,(b[0]+dx,b[1]+dy),(a[0]+dx,a[1]+dy)])
                if q.area>1:o.append(q.buffer(0))
    return U(o)
def build(name,fn,out):
    TR=34;order=['.notdef','space']+[f'u{ord(k):04X}' for k in G];gl={};mx={'.notdef':(500,0),'space':(300,0)}
    for n in order[:2]:gl[n]=TTGlyphPen(None).glyph()
    for k in G:
        pen=TTGlyphPen(None);glyph(translate(fn(shape(k)),TR/2,0),pen);n=f'u{ord(k):04X}';gl[n]=pen.glyph();mx[n]=(G[k][0]+TR,0)
    fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(order);fb.setupCharacterMap({32:'space',**{ord(k):f'u{ord(k):04X}' for k in G}});fb.setupGlyf(gl)
    fb.setupHorizontalMetrics({n:(mx[n][0],gl[n].xMin if hasattr(gl[n],'xMin') else 0) for n in order});fb.setupHorizontalHeader(ascent=1080,descent=-120)
    fb.setupNameTable({'familyName':name,'styleName':'Regular'});fb.setupOS2(sTypoAscender=1080,sTypoDescender=-120,sTypoLineGap=0,usWinAscent=1300,usWinDescent=400,sCapHeight=1000);fb.setupPost();fb.font.flavor='woff2';fb.save(out)
build('Ahmed Blade',lambda s:s,'blade.woff2')
build('Ahmed Blade Ink',lambda s:sweep(s.buffer(40,join_style=2,mitre_limit=2.6),46,-62),'blade-ink.woff2')

import math
def facet(s,d=66):
    """Shaded sides of a carved letter: the bevel strip along every edge that faces down or right."""
    out=[]
    for p in polys(s):
        for ring,hole in[(p.exterior,False)]+[(r,True) for r in p.interiors]:
            c=list(ring.coords)[:-1]
            if ring.is_ccw==hole:c=c[::-1]          # material always on the left
            n=len(c);N=[]
            for i in range(n):
                (x,y),(X,Y)=c[i],c[(i+1)%n];l=math.hypot(X-x,Y-y);N.append((-(Y-y)/l,(X-x)/l))
            I=[]
            for i in range(n):
                a,b=N[i-1],N[i];q=1+a[0]*b[0]+a[1]*b[1];q=max(q,.34);I.append((c[i][0]+(a[0]+b[0])*d/q,c[i][1]+(a[1]+b[1])*d/q))
            for i in range(n):
                ox,oy=-N[i][0],-N[i][1]
                if ox*.62-oy*.78>.12:
                    q=P([c[i],c[(i+1)%n],I[(i+1)%n],I[i]]).buffer(0);out.append(q)
    g=U(out).intersection(s).buffer(0);g=[q for q in(polys(g) if g.geom_type!='GeometryCollection' else [q for q in g.geoms if q.geom_type=='Polygon']) if q.area>60];return MultiPolygon(g)
build('Ahmed Blade Facet',facet,'blade-facet.woff2')
