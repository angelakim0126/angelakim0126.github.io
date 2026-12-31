"""Bakes the art in tools/ into animal-world/art/*.webp and sprites.js.
   Start a web server in the repo folder on port 8123, then: python3 bake.py [names to redo]"""
import sys,os,json,base64
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'..','art');os.makedirs(out,exist_ok=True)
js=os.path.join(here,'..','sprites.js');meta={'a':{},'d':{}}
if os.path.exists(js):meta=json.loads(open(js).read().split('=',1)[1].rstrip().rstrip(';'))
only=sys.argv[1:]
def save(name,s):
    open(os.path.join(out,name+'.webp'),'wb').write(base64.b64decode(s.pop('url').split(',')[1]));return s
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'));pg=b.new_page();pg.on('pageerror',lambda e:print('ERR',e));pg.goto('http://127.0.0.1:8123/animal-world/tools/bake.html')
    for i in pg.evaluate('Object.keys(HEADX)'):
        if only and i not in only:continue
        r=pg.evaluate('id=>bakeAnimal(id)',i);r['s']=save(i,r['s']);r['w']=save(i+'-walk',r['w']);meta['a'][i]=r
    for k in pg.evaluate('Scene.kinds'):
        if only and k not in only:continue
        meta['d'][k]=save('scene-'+k,pg.evaluate('k=>bakeDeco(k)',k))
    b.close()
open(js,'w').write('window.SPRITES='+json.dumps(meta,separators=(',',':'))+';\n')
