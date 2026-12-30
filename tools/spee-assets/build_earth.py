# V223 — Bakes the globe: python3 -I build_earth.py <folder with the downloaded sources> <output folder> <module path>
# Sources (all free): NASA Blue Marble and Black Marble through GIBS, Natural Earth 1:50m (public domain), Terrarium elevation tiles.
import sys,json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
raw,out,mod=sys.argv[1:4];W,H=2048,1024
C=json.load(open(raw+'/c.json'))['features'];P=json.load(open(raw+'/p.json'))['features']
BLOCS=['none','wy','prodigy','threshold','lynch','dynamic']
# Who holds what follows the series as reported by several articles; where they disagree the choice is written in the V223 document.
SUB={'Caribbean':'wy','South America':'wy','Central America':'wy','Northern America':'wy','Eastern Asia':'prodigy','South-Eastern Asia':'prodigy','Southern Asia':'prodigy','Polynesia':'prodigy','Micronesia':'prodigy','Melanesia':'prodigy','Australia and New Zealand':'prodigy','Central Asia':'lynch',
 'Western Europe':'threshold','Southern Europe':'threshold','Eastern Europe':'threshold','Northern Europe':'threshold','Western Asia':'dynamic','Northern Africa':'dynamic','Western Africa':'dynamic','Middle Africa':'dynamic','Eastern Africa':'dynamic','Southern Africa':'prodigy'}
ONE={'GRL':'prodigy','ISL':'prodigy','GBR':'prodigy','IRL':'prodigy','IMN':'prodigy','JEY':'prodigy','GGY':'prodigy','RUS':'lynch','IRN':'dynamic','CYP':'threshold'}
def bloc(p):
    return ONE.get(p['ADM0_A3']) or SUB.get(p['SUBREGION'],'none')
im=Image.new('L',(W*2,H*2),0);land=Image.new('L',(W*2,H*2),0);ci=Image.new('I',(720,360),0);d,l,q=ImageDraw.Draw(im),ImageDraw.Draw(land),ImageDraw.Draw(ci)
names=[['','',0]]
for f in C:
    p=f['properties'];b=BLOCS.index(bloc(p));names.append([p['NAME_FR'] or p['NAME'],p['NAME_EN'] or p['NAME'],b]);n=len(names)-1
    g=f['geometry'];polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    for poly in polys:
        # Land held far from its country follows the continent it stands on: French Guiana goes with South America.
        far=p['SUBREGION'] in('Western Europe','Northern Europe') and p['ADM0_A3'] in('FRA','NLD') and poly[0][0][0]<-30
        if far:
            b=BLOCS.index('wy')
            if names[-1][2]!=b:names.append([p['NAME_FR']+' (Amérique)',p['NAME_EN']+' (Americas)',b])
            n=len(names)-1
        for dr,sx,sy,val,hole in ((d,W*2,H*2,b,None),(l,W*2,H*2,255,0),(q,720,360,n,None)):
            pt=lambda r:[((x+180)/360*sx,(90-y)/180*sy) for x,y in r]
            if len(poly[0])>2:dr.polygon(pt(poly[0]),fill=val)
            if hole is not None:
                for r in poly[1:]:dr.polygon(pt(r),fill=hole)
# Height: mercator tiles of level 3 read back on a plain latitude and longitude grid.
M=np.zeros((2048,2048),np.float32)
for x in range(8):
    for y in range(8):
        a=np.asarray(Image.open(f'{raw}/t_{x}_{y}.png').convert('RGB'),np.float32);M[y*256:y*256+256,x*256:x*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
lat=np.radians(90-(np.arange(H)+.5)*180/H);my=(1-np.log(np.tan(np.clip(lat,-1.48,1.48))+1/np.cos(np.clip(lat,-1.48,1.48)))/math.pi)/2*2048
y0=np.clip(np.floor(my-.5).astype(int),0,2046);t=np.clip(my-.5-y0,0,1)[:,None];Z=M[y0]*(1-t)+M[y0+1]*t
la=np.asarray(land.resize((W,H),Image.BOX),np.float32)/255;b=np.asarray(im.resize((W,H),Image.NEAREST))
hi=np.sqrt(np.clip(Z,0,8800)/8800)*255*(la>.3)
Image.merge('RGB',[Image.fromarray(k.astype(np.uint8)) for k in (hi,b*40,la*255)]).save(out+'/earth-data.png',optimize=True)
Image.open(raw+'/day.jpg').save(out+'/earth-day.webp',quality=84,method=6)
n=np.asarray(Image.open(raw+'/night.jpg').convert('RGB'),np.float32)
# City light only: moonlit land and ice are blue, lamps are warm.
k=np.clip((n[...,0]*.6+n[...,1]*.5-n[...,2]*.75)*2.2-14,0,255);Image.fromarray(k.astype(np.uint8)).resize((4096,2048)).save(out+'/earth-night.webp',quality=70,method=6)
g=np.asarray(ci).ravel();rle=[];s=0
while s<g.size:
    e=s
    while e<g.size and g[e]==g[s] and e-s<1295:e+=1
    rle.append((int(g[s]),e-s));s=e
D='0123456789abcdefghijklmnopqrstuvwxyz';two=lambda v:D[v//36]+D[v%36]
grid=''.join(two(a)+two(c) for a,c in rle)
cs=[];seen=set()
for f in sorted(P,key=lambda f:(-f['properties']['ADM0CAP'],-f['properties']['POP_MAX'])):
    p=f['properties']
    if any(abs(p['LATITUDE']-a[2])+abs(p['LONGITUDE']-a[3])<1.6 for a in cs) and p['SCALERANK']>1:continue
    cs.append([p['NAME_FR'] or p['NAME'],p['NAME_EN'] or p['NAME'],round(p['LATITUDE'],3),round(p['LONGITUDE'],3)])
    if len(cs)==620:break
js=lambda v:json.dumps(v,ensure_ascii=False,separators=(',',':'))
open(mod,'w').write('// Written by tools/spee-assets/build_earth.py from Natural Earth 1:50m (public domain). Half-degree grid of countries, and the large cities.\nexport const NATIONS='+js(names)+';\nexport const GRID="'+grid+'";\nexport const CITIES='+js(cs)+';\n')
print(len(names),len(rle),len(cs))
