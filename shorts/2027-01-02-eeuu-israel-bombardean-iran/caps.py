"""Subtítulos karaoke con los tiempos reales de cada palabra (words.json, ElevenLabs)."""
import json
W=[w for w in json.load(open('words.json')) if w['type']=='word']
# '*' = palabra clave; '_' une palabras; 'cifra=palabras_dichas'
T="""*Estados_Unidos | e *Israel vuelven | a *bombardear *Irán. | Fue en la | *madrugada | del *sábado, | tras meses de | relativa *calma. | Según *Trump, | el *objetivo era | una *reunión | del *líder_supremo. | Medios iraníes | hablan de | *decenas de *muertos. | *Irán lanza | *misiles contra | *Israel, | y *dice haber | atacado *bases | de Estados Unidos | en el *Golfo. |
El *tratado_cero: | *1955.=mil_novecientos_cincuenta_y_cinco. | Estados Unidos | e Irán *firman | en *Teherán un | *Tratado_de_Amistad. | Promete una | *«paz_firme | y *duradera» | y una *«amistad_sincera». | En *1979=mil_novecientos_setenta_y_nueve llegan | la *revolución | y los *rehenes, | pero el tratado | sigue *vivo. |
En *2018,=dos_mil_dieciocho, Irán | lo lleva a *La_Haya | contra las | *sanciones, | y *gana en *parte. | Ese *mismo_día, | *Washington | anuncia que | lo *rompe. | *Sígueme para ver | cómo *sigue."""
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
