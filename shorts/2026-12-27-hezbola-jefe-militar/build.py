c=open('../tc-finlandia/scene.html').read()
h=c[:c.index('/* ================= Finlandia · misil derribado (noche polar')].replace('Finlandia · misil derribado','Hezbolá · jefe militar')
caps=c[c.index('/* ---------- captions ---------- */'):c.index('\n/* ---------- beats')]
open('scene.html','w').write(h+open('body.js').read()+'\n'+caps+open('tail.js').read())
