"""Subtítulos karaoke con los tiempos reales de cada palabra (words.json, ElevenLabs)."""
import json
W=[w for w in json.load(open('words.json')) if w['type']=='word']
# '*' = palabra clave; '_' une palabras; 'cifra=palabras_dichas'
T="""*Trump y los países | del *Escudo_de_las_Américas | han firmado una | *declaración conjunta | sobre *Cuba. | Fue el *martes | en *Mar-a-Lago, | con Trump sentado | entre *Milei y *Bukele. |
El texto apunta | al *supuesto desarrollo | de *drones y *misiles | en Cuba, | y pide al régimen | que no escale | la *violencia. | *Cuba responde | que está en | *plena_alerta de *combate. |
El *tratado_cero: | el *Pacto_de_Río, | de *1947.=mil_novecientos_cuarenta_y_siete | Un *ataque armado | contra un país | americano se considera | un ataque | contra *todos. |
En *1962,=mil_novecientos_sesenta_y_dos | *Kennedy lo invocó | por los *misiles | *soviéticos en Cuba. | Y la *OEA respaldó | su *cuarentena_naval: | votaron *todos a favor, | menos *Uruguay. |
Ahora, *Washington | vuelve a buscar | *apoyo en la región | frente a *Cuba. | *Sígueme para ver | cómo *sigue."""
i=0; out=[]
for grp in T.replace('\n',' ').split('|'):
    ws=[]
    for tok in grp.split():
        k=tok.startswith('*'); tok=tok.lstrip('*'); d,_,sp=tok.partition('='); n=len((sp or d).split('_'))
        said=[w['text'].strip('.,:').lower() for w in W[i:i+n]]; want=[x.strip('.,:').lower() for x in (sp or d).split('_')]; assert said==want,(said,want)
        ws.append({'d':d.replace('_',' '),'s':W[i]['start'],'k':k}); i+=n
    out.append({'s':ws[0]['s'],'e':W[i-1]['end']+0.3,'w':ws})
assert i==len(W)
for a,b in zip(out,out[1:]): a['e']=round(min(a['e'],b['s']) if b['s']-a['e']>0 else b['s'],3)
json.dump(out,open('caps.json','w'),ensure_ascii=False); print(len(out),'groups')
