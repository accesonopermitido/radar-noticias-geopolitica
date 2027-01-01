"""Subtítulos karaoke con los tiempos reales de cada palabra (words.json, ElevenLabs)."""
import json
W=[w for w in json.load(open('words.json')) if w['type']=='word']
# '*' = palabra clave; '_' une palabras; 'cifra=palabras_dichas'
T="""Los *cascos_azules | ya no *vigilan | la *frontera entre | *Israel y *Líbano. | Tras *48_años=cuarenta_y_ocho_años, | su *mandato acabó | este *jueves. | Son unos | *7.500=siete_mil_quinientos soldados, | y unos *650=seiscientos_cincuenta | son *españoles. | *Quince españoles | han *muerto | en la misión. | Y se van con | *tropas_israelíes | *otra_vez en | el *sur del país. |
El *tratado_cero: | el *armisticio | de *1949,=mil_novecientos_cuarenta_y_nueve | firmado en | *Ras_Naqura, | en la *frontera. | *Israel y *Líbano | *prometieron que | ninguna *fuerza_armada | *cruzaría esa línea, | ni siquiera | las *irregulares. |
En *1978,=mil_novecientos_setenta_y_ocho | tras un *atentado | palestino, | *Israel la *cruzó. | La *ONU mandó | una fuerza | *provisional. | Ha durado casi | *medio_siglo. | Ahora quiere | *decidir, antes | de *abril, | qué viene *después. | *Sígueme para ver | cómo *sigue."""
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
