s=open('../tc-cuba3/scene.html').read()
head=s[:s.index('/* ocean: smooth, glossy')]
caps=s[s.index('/* ---------- captions ---------- */'):s.index('\n/* ---------- beats')]
body=open('body.js').read(); imp=[l for l in body.split('\n') if l.startswith('import ')]; body='\n'.join(l for l in body.split('\n') if not l.startswith('import '))
head=head.replace("import { FontLoader }", "\n".join(imp)+"\nimport { FontLoader }")
open('scene.html','w').write(head+body+'\n'+open('sets.js').read()+'\n'+caps+open('tail.js').read())
