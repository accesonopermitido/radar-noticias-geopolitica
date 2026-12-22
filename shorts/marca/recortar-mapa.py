import json,math,sys
d=json.load(open('ne50.geojson'))
BB=(32,23,56,41)
def clip(poly):
    def inside(p,e):
        x,y=p; return [x>=BB[0],y>=BB[1],x<=BB[2],y<=BB[3]][e]
    def inter(a,b,e):
        (x1,y1),(x2,y2)=a,b
        if e in (0,2):
            X=BB[e]; t=(X-x1)/(x2-x1); return (X,y1+t*(y2-y1))
        Y=BB[e]; t=(Y-y1)/(y2-y1); return (x1+t*(x2-x1),Y)
    out=poly
    for e in range(4):
        inp=out; out=[]
        if not inp: break
        s=inp[-1]
        for p in inp:
            if inside(p,e):
                if not inside(s,e): out.append(inter(s,p,e))
                out.append(p)
            elif inside(s,e): out.append(inter(s,p,e))
            s=p
    return out
def rdp(a,tol):
    if len(a)<3: return a
    (x1,y1),(x2,y2)=a[0],a[-1]; dx,dy=x2-x1,y2-y1; L=math.hypot(dx,dy)
    dm,im=-1,0
    for i in range(1,len(a)-1):
        x,y=a[i]
        dd=abs(dy*x-dx*y+x2*y1-y2*x1)/L if L>1e-12 else math.hypot(x-x1,y-y1)
        if dd>dm: dm,im=dd,i
    if dm>tol: return rdp(a[:im+1],tol)[:-1]+rdp(a[im:],tol)
    return [a[0],a[-1]]
def area(c): return 0.5*abs(sum(c[i][0]*c[(i+1)%len(c)][1]-c[(i+1)%len(c)][0]*c[i][1] for i in range(len(c))))
res={}
for f in d['features']:
    name=f['properties']['ADMIN']; g=f['geometry']
    polys=g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]
    out=[]
    for pl in polys:
        ring=[tuple(c) for c in pl[0]]
        if ring[0]==ring[-1]: ring=ring[:-1]
        c=clip(ring)
        if len(c)<3: continue
        A=area(c)
        small=name in ('Israel','Palestine','Lebanon','Bahrain','Qatar','Kuwait','Cyprus')
        if A<0.03 and not small: continue
        if A<0.005: continue
        tol=0.008 if small else 0.03
        # split ring in two halves for rdp
        h=len(c)//2
        s=rdp(c[:h+1],tol)[:-1]+rdp(c[h:]+[c[0]],tol)[:-1]
        if len(s)>=3: out.append([[round(x,3),round(y,3)] for x,y in s])
    if out: res[name]=out
print({k:(len(v),sum(len(x) for x in v)) for k,v in res.items()})
json.dump(res,open('region.json','w'),separators=(',',':'))
