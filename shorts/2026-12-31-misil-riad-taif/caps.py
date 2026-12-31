"""Subtítulos karaoke con los tiempos reales de cada palabra (words.json, ElevenLabs)."""
import json
W=[w for w in json.load(open('words.json')) if w['type']=='word']
# '*' = palabra clave; '_' une palabras; 'cifra=palabras_dichas'
T="""Un *misil ha volado | hacia *Riad, | la capital de | *Arabia_Saudí. | Fue la *madrugada | de este *jueves. | Antes, los *hutíes | de Yemen pidieron | *evacuar esta torre | de *54=cincuenta_y_cuatro *plantas. | La coalición saudí | dice que lo *derribó, | y no informa | de *víctimas. | Los *hutíes hablan | de *represalia | por los *bombardeos | saudíes en *Yemen. |
El *tratado_cero: | *Taif, *1934.=mil_novecientos_treinta_y_cuatro | Arabia Saudí | y Yemen salían | de una *guerra, | y firmaron una | *paz_perpetua. | *Prometieron no volver | a recurrir | a la *fuerza. | Y *Yemen dejó | de reclamar | *Najrán, *Asir y *Jizán. |
*92_años=noventa_y_dos_años después, | los hutíes dicen | haber *atacado | el puerto de *Jizán | y el aeropuerto | de *Abha, en *Asir. | Las *mismas_tierras | de aquel *tratado. | *Sígueme para ver | cómo *sigue."""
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
