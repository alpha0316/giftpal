"""Bundle the real React app into one self-contained HTML file (the Claude artifact).
Usage: python3 scripts/build-artifact.py OUT.html ["extra js"]
Env:   ESBUILD=path to esbuild (default node_modules/.bin/esbuild)
       ANIM=animated webp used instead of the MP4, because the artifact viewer blocks video"""
import re,base64,mimetypes,sys,os,json,subprocess,tempfile,glob,io
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
mimetypes.add_type('font/woff2','.woff2');mimetypes.add_type('image/webp','.webp')
rd=lambda p:open(p,encoding='utf8').read()
ANIM=os.environ.get('ANIM');cache={}
def uri(p):
    if p in cache:return cache[p]
    b=open(p,'rb').read();t=mimetypes.guess_type(p)[0] or 'application/octet-stream'
    if len(b)>150000 and t in('image/png','image/jpeg'): # shrink big pictures for the single file only
        try:
            from PIL import Image
            m=Image.open(p);m.thumbnail((1400,1400));o=io.BytesIO();m.save(o,'WEBP',quality=80)
            if len(o.getvalue())<len(b):b,t=o.getvalue(),'image/webp'
        except ImportError:pass
    cache[p]=f'data:{t};base64,'+base64.b64encode(b).decode();return cache[p]
def inl(s):
    def r(m):
        p='public/'+m.group(0).lstrip('/')
        return uri(p) if os.path.isfile(p) else m.group(0)
    return re.sub(r'/?assets/[\w./-]+\.\w+',r,s)
legacy,markup=rd('public/legacy/app.js'),rd('src/legacy/markup.html')
if ANIM:
    legacy=re.sub(r'<video class="rvid" src="\$\{r\.vid\}"[^>]*></video>','<img class="rvid" src="${r.vid}" alt="">',legacy).replace('"assets/rem-bday.mp4"','window.__FILM')
with tempfile.TemporaryDirectory() as d:
    alias=os.path.join(d,'markup.txt');open(alias,'w',encoding='utf8').write(markup)
    src=os.path.abspath('src')
    # esbuild has no "?raw", so point that one import at a text copy
    host=os.path.join(src,'components','LegacyPrototype.jsx');code=rd(host).replace("'../legacy/markup.html?raw'",json.dumps(alias))
    # esbuild CLI cannot rewrite files, so bundle a patched copy of src beside node_modules
    work=os.path.join(d,'app');subprocess.run(['cp','-r',src,work],check=True)
    open(os.path.join(work,'components','LegacyPrototype.jsx'),'w',encoding='utf8').write(code)
    # picture paths built at runtime are looked up in the embedded set
    for f in glob.glob(os.path.join(work,'components','*.jsx')):
        c=rd(f);open(f,'w',encoding='utf8').write(re.sub(r'\bsrc=\{([^{}]+)\}',r'src={window.__A(\1)}',c))
    os.symlink(os.path.abspath('node_modules'),os.path.join(d,'node_modules'))
    subprocess.run([os.environ.get('ESBUILD','node_modules/.bin/esbuild'),os.path.join(work,'main.jsx'),'--bundle','--minify','--jsx=automatic','--loader:.txt=text','--loader:.woff2=dataurl','--external:/assets/*','--define:import.meta.env.BASE_URL="./"','--define:process.env.NODE_ENV="production"','--outfile='+os.path.join(d,'o.js'),'--log-level=error','--target=es2020'],check=True)
    js,css=rd(os.path.join(d,'o.js')),rd(os.path.join(d,'o.css'))
js,n=re.subn(r'(\w+)\.src="\./legacy/app\.js"',r'\1.textContent=window.__LEGACY',js);assert n==1,'legacy loader not found'
if ANIM:js=js.replace('"assets/rem-bday.mp4"','window.__FILM')
used={'assets/calendar/'+os.path.basename(p):uri(p) for p in glob.glob('public/assets/calendar/*') if os.path.basename(p) not in('birthday.jpg','valentine.png','marriage.jpg','work.jpg','graduation.jpg','romantic.jpg','sky.png')}
if ANIM:css=css.replace('/assets/calendar/sky.png','data:,')
legacy=inl(legacy)+'\n'+(sys.argv[2] if len(sys.argv)>2 else '')
q=lambda x:json.dumps(x).replace('</','<\\/')
boot='window.__FILM=%s;window.__LEGACY=%s;(()=>{const m=%s;window.__A=v=>m[v]||v})();'%(q(uri(ANIM) if ANIM else 'assets/rem-bday.mp4'),q(legacy),q(used))
open(sys.argv[1],'w',encoding='utf8').write('<!DOCTYPE html>\n<html lang="en"><head><meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">\n<title>GiftPal — Add to Wishlist (Prototype)</title>\n<style>:root{color-scheme:light}'+inl(css)+'</style></head><body><div id="root"></div><script>'+boot+'</script><script>'+inl(js).replace('</script','<\\/script')+'</script></body></html>')
