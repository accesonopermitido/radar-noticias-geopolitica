head=open('head.html').read().replace("import { HQ, rbox, PM, glowM, noiseTex, Fire, Smoke, windowsTex } from './hq.js';","import { HQ, rbox, PM, glowM, noiseTex, Fire, Smoke, windowsTex } from './hq.js';\nimport * as MD from './models.js';\nimport * as FLG from './flags.js';")
open('scene.html','w').write(head+open('body.js').read()+'\n'+open('caps.js').read()+open('tail.js').read())
