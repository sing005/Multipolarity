# Presses every control of play/game-chapters.html in a sandboxed frame.
# BOOK=path/to/book.txt python3 tests/chapters-sweep.py [sideways|upright|laptop|monitor] [allow-scripts+allow-same-origin]
import asyncio,http.server,threading,sys,json
from playwright.async_api import async_playwright
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','play'); BOOK=os.environ.get('BOOK','') # a plain-text copy of the book, not in this repository
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=D,**k)
    def log_message(s,*a): pass
    def do_GET(s):
        if s.path=='/favicon.ico': s.send_response(204); s.end_headers(); return
        if s.path.startswith('/_frame'):
            h=s.path.split('?')[1] if '?' in s.path else ''; b=('<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:0;background:#000}iframe{border:0;width:100%;height:100vh;display:block}</style><iframe sandbox="'+SB+'" src="game-chapters.html#'+h+'"></iframe>').encode(); s.send_response(200); s.send_header('content-type','text/html'); s.end_headers(); s.wfile.write(b)
        else: super().do_GET()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),Q); threading.Thread(target=srv.serve_forever,daemon=True).start()
bad=[]; SB=sys.argv[2].replace('+',' ') if len(sys.argv)>2 else 'allow-scripts'
def ck(where,what,ok,info=''):
    print(('  ok   ' if ok else '  FAIL ')+what,info if not ok or info else ''); 
    if not ok: bad.append((where,what,str(info)))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-proxy-server'])
        for n,w,h,d,touch in (('phone sideways',706,297,3,1),('phone upright',390,740,3,1),('laptop',1440,900,2,0),('monitor',1920,1080,1,0)):
            if len(sys.argv)>1 and sys.argv[1] not in n: continue
            print(n); c=await b.new_context(viewport={'width':w,'height':h},device_scale_factor=d,has_touch=bool(touch)); pg=await c.new_page(); e=[]; pg.on('pageerror',lambda x:e.append(str(x)[:300])); pg.on('console',lambda m:e.append('console: '+m.text[:200]) if m.type=='error' else None)
            await pg.goto('http://127.0.0.1:8124/_frame'); await pg.wait_for_timeout(5000); f=pg.frames[1]; J=f.evaluate
            async def tap(x,y):
                if touch: await pg.touchscreen.tap(x,y)
                else: await pg.mouse.click(x,y)
                await pg.wait_for_timeout(120)
            async def press(sel):
                bb=await f.locator(sel).bounding_box()
                if not bb: return False
                hit=await J(f"(()=>{{const e=document.elementFromPoint({bb['x']+bb['width']/2},{bb['y']+bb['height']/2});return !!e&&!!e.closest({json.dumps(sel)})}})()")
                await tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2); return hit
            S=lambda: J("({fly:__game.fly.on,r:__game.fly.r,cw:+__game.cw().toFixed(2),cls:document.getElementById('stage').className,taps:__game.ca.stats.tap,gen:__game.ca.gen,pc:document.getElementById('pc').textContent,fs:document.getElementById('fs').textContent,y:__game.S.t,lab:document.getElementById('lb').title,oc:document.getElementById('oc').getAttribute('aria-pressed'),map:[document.getElementById('gl').clientWidth,document.getElementById('gl').clientHeight],win:[innerWidth,innerHeight],tick:[...document.querySelectorAll('#tick .it')].map(q=>q.textContent).join(' | ')})")
            s=await S(); ck(n,'opens in flight',s['fly'] and s['r']>0,s['r'])
            out=await J("[...document.querySelectorAll('#bar button,#tog button')].filter(b=>b.offsetWidth&&(b.getBoundingClientRect().right>innerWidth+1||b.getBoundingClientRect().bottom>innerHeight+1)).map(b=>b.id)"); ck(n,'all buttons on the screen',not out,out)
            # full screen straight from the state it opens in
            hit=await press('#fs'); await pg.wait_for_timeout(700); s=await S(); ck(n,'full screen from the flight',hit and s['fs']=='Exit' and (s['map']==s['win'] or ('bare' not in s['cls'] and s['map'][0]==s['win'][0] and await J('!!document.fullscreenElement'))),(hit,s['map'],s['win'],s['cls'],s['fs']))
            await pg.wait_for_timeout(5300); ck(n,'foot goes after five seconds','nap' in (await S())['cls'] or 'bare' not in (await S())['cls'])
            await tap(w*.6,h*.55); s=await S(); ck(n,'foot comes back at a touch','nap' not in s['cls']); hit=await press('#fs'); await pg.wait_for_timeout(500); s2=await S(); ck(n,'Exit leaves full screen',hit and s2['fs']!='Exit' and 'bare' not in s2['cls'],(hit,s2['fs'],s2['cls']))
            for r in (7,1,5,3):
                hit=await press(f'#rS button:nth-child({r+1})'); await pg.wait_for_timeout(500); ck(n,f'chapter {r}',hit and await J('__game.chap')==r and await J("document.getElementById('card').classList.contains('on')"),(hit,await J('__game.chap')))
            hit=await press('#rS button:nth-child(2)'); await pg.wait_for_timeout(6800); i0=await J('__game.fly.i'); hit=await press('#nx'); await pg.wait_for_timeout(400); ck(n,'next argument',hit and await J('__game.fly.i')!=i0 and not await J("document.getElementById('card').classList.contains('on')"),(hit,i0,await J('__game.fly.i')))
            y0=await J('__game.S.t'); await J('__game.to(__game.S.t+14)'); ck(n,'the next chapter opens by itself',await J('__game.chap')==2,(y0,await J('__game.chap')))
            hit=await press('#fl'); await pg.wait_for_timeout(300); ck(n,'Fly off',hit and not (await S())['fly'])
            labs=[]; 
            for i in range(4): await press('#lb'); labs.append((await S())['lab'])
            ck(n,'Labels, four versions',len(set(labs))==4,labs)
            await press('#oc'); a=(await S())['oc']; await press('#oc'); ck(n,'Ocean off and on',a=='false' and (await S())['oc']=='true')
            hit=await press('#rS button:nth-child(5)'); await pg.wait_for_timeout(300); ck(n,'chapter at rest',hit and await J('__game.chap')==4,(hit,await J('__game.chap'))); await pg.wait_for_timeout(6500); hit=await press('#rS button:nth-child(5)') if False else hit; hit=await press('#pz'); g0=(await S())['gen']; await pg.wait_for_timeout(900); g1=(await S())['gen']; ck(n,'pause',hit and g0==g1,(g0,g1)); ck(n,'a pause leaves the map clear',await J("document.getElementById('peek').hidden")); hit=await press('#st'); await pg.wait_for_timeout(200); g2=(await S())['gen']; ck(n,'one generation',hit and g2==g1+1,(hit,g1,g2)); 
            pan=await J("(()=>{const c=document.getElementById(getComputedStyle(document.getElementById('code')).display==='none'?'peek':'code'),r=c.getBoundingClientRect();return [getComputedStyle(c).display,Math.round(r.width),Math.round(r.height),c.textContent.slice(0,90)]})()"); ck(n,'panel that follows a letter',pan[2]>100 and len(pan[3])>40,pan)
            await press('#pz'); await pg.wait_for_timeout(900); ck(n,'goes on',(await S())['gen']>g2)
            c0=(await S())['cw']; await press('#zm'); s=await S(); ck(n,'+ 25 per cent',abs(s['cw']/c0-1.25)<.01,(c0,s['cw'],s['pc'])); await press('#zo'); s=await S(); ck(n,'- 25 per cent',abs(s['cw']/c0-1)<.01,(c0,s['cw'],s['pc']))
            for i in range(4): await press('#zm')
            box=await f.locator('#gl').bounding_box(); cx,cy=box['x']+box['width']*.55,box['y']+box['height']*.4; 
            v0=await J("__game.view()") if await J("!!__game.view") else None
            before=await J("(()=>{const c=__game.ca,L=c.list[__game.ENT.findIndex(e=>e.id==='AUS')];return __game.place(L[40])})()"); await pg.mouse.move(cx,cy); await pg.mouse.down(); await pg.mouse.move(cx+50,cy-20,steps=5); await pg.mouse.up(); after=await J("(()=>{const c=__game.ca,L=c.list[__game.ENT.findIndex(e=>e.id==='AUS')];return __game.place(L[40])})()"); ck(n,'drag an enlarged map',abs(after[0]-before[0]-50)<3,(before,after))
            for i in range(4): await press('#zo')
            # taps on words: Australia, then sea
            async def at(i,k): return await J(f"(()=>{{const c=__game.ca,L=c.list[__game.ENT.findIndex(e=>e.id==='{i}')],q=L.filter(x=>c.ch[x]>96&&c.over[x]<0);return __game.place(q[Math.floor(q.length*{k})])}})()")
            t0=(await S())['taps']; xy=await J("(()=>{const c=__game.ca,b=document.getElementById('gl').getBoundingClientRect(),R=[];for(let q=0;q<c.ent.length;q++){if(c.ent[q]<0||c.ch[q]<97||c.over[q]>=0||c.ent[q+2]<0||c.ent[q-2]<0)continue;const p=__game.place(q);if(p[0]>40&&p[0]<b.right-40&&p[1]>b.top+b.height*.3&&p[1]<b.bottom-Math.min(120,b.height*.2))R.push(p)}return R[R.length>>1]})()"); await tap(*xy); s=await S(); ck(n,'tap a word',s['taps']==t0+1,(xy,t0,s['taps'])); mv=await J("__game.ca.move.reduce((a,b)=>a+b,0)"); ck(n,'the tapped word leaves its line',mv>=8,mv)
            t0=s['taps']; sea=await J("(()=>{const c=__game.ca,W=innerWidth,b=document.getElementById('gl').getBoundingClientRect();for(let i=0;i<c.ent.length;i++){const near=Array.from({length:35},(_,k)=>(k%7)-3+384*(Math.floor(k/7)-2)).every(d=>c.ent[i+d]<0);if(!near)continue;const p=__game.place(i);if(p[0]>30&&p[0]<b.right-30&&p[1]>b.top+b.height*.3&&p[1]<b.bottom-Math.min(120,b.height*.2))return p}return null})()"); await tap(*sea); await pg.wait_for_timeout(100); ck(n,'tap the sea changes nothing',(await S())['taps']==t0,sea)
            await J("__game.turn(7)"); await pg.wait_for_timeout(6800); xy=await J("(()=>{const c=__game.ca,b=document.getElementById('gl').getBoundingClientRect(),R=[];for(let q=0;q<c.ent.length;q++){if(c.ent[q]<0||c.ch[q]<97||c.over[q]>=0||c.ent[q+2]<0||c.ent[q-2]<0)continue;const p=__game.place(q);if(p[0]>40&&p[0]<b.right-40&&p[1]>b.top+b.height*.35&&p[1]<b.bottom-Math.min(120,b.height*.3)&&document.elementFromPoint(p[0],p[1])===document.getElementById('gl'))R.push(p)}return R[R.length>>1]})()"); await tap(*xy); await pg.wait_for_timeout(200); td=await J("__game.ca.tend.reduce((a,b)=>a+(b>0),0)"); ck(n,'conclusion: a tap tends the land',td>4,td)
            # timeline: a later event above, a covert operation below
            await J("__game.to(1962)"); await pg.wait_for_timeout(400)
            tl=await f.locator('#tl').bounding_box()
            for row,sel,name in ((.3,"!k.op&&!k.ev&&__game.S.t<__game.sim.yr(k.id)-3","event"),(.78,"k.op&&__game.S.t<__game.sim.yr(k.id)-3","covert operation")):
                q=await J(f"(()=>{{if(!__game.sim)return null;const D=__game.deck.filter(k=>{sel});const X=k=>__game.tlx(__game.sim.yr(k.id)),A=__game.deck.filter(k=>k.op===D[0].op),gap=k=>Math.min(...A.filter(j=>j!==k).map(j=>Math.abs(X(j)-X(k))));const k=D.sort((a,b)=>gap(b)-gap(a))[0];return [k.id,__game.tlx(__game.sim.yr(k.id)),__game.sim.mode(k.id)]}})()")
                if not q: print('       no hook for the timeline'); break
                await tap(tl['x']+q[1],tl['y']+tl['height']*row); await pg.wait_for_timeout(150); m=await J(f"__game.sim.mode('{q[0]}')"); ck(n,f'timeline: {name}',m!=q[2],(q,m))
            if touch==0:
                await pg.mouse.move(w*.5,h*.4); await f.locator('body').press('Space'); g=(await S())['gen']; await pg.wait_for_timeout(500); ck(n,'keys: space pauses',(await S())['gen']==g); await f.locator('body').press('.'); await pg.wait_for_timeout(100); ck(n,'keys: full stop steps',(await S())['gen']==g+1); await f.locator('body').press('Space'); c0=(await S())['cw']; await f.locator('body').press('+'); a=(await S())['cw']; await f.locator('body').press('-'); ck(n,'keys: + and -',a>c0 and abs((await S())['cw']-c0)<.01)
            # copy and book
            await J("document.getElementById('notes').scrollIntoView()"); cp=await J("[...document.querySelectorAll('#notes button')].map(b=>b.id+':'+b.textContent+':'+(b.offsetWidth>0))"); print('       notes buttons',cp)
            await f.locator('#copy').click(); await pg.wait_for_timeout(300); sy=await J("document.getElementById('copied').textContent+' '+document.getElementById('copybox').value.length"); ck(n,'copy as text',sy.startswith('Copied') or int(sy.split()[-1])>30000,sy)
            if BOOK:
                async with pg.expect_file_chooser(timeout=3000) as fc: await f.locator('#open').click()
                await (await fc.value).set_files(BOOK); await pg.wait_for_timeout(1500); say=await J("document.getElementById('bookSay').textContent"); ck(n,'open the book as text',await J("!!__game.book"),say); await J("scrollTo(0,0)"); await pg.wait_for_timeout(400)
                if await J("document.getElementById('forget').offsetWidth>0"): await J("document.getElementById('forget').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(200); ck(n,'the button to close the book can be reached',await J("(()=>{const e=document.getElementById('forget'),r=e.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===e})()")); await J("document.getElementById('forget').click()"); await pg.wait_for_timeout(200); ck(n,'close the book',await J("!__game.book"))
            await J("scrollTo(0,0)"); hit=await press('#fl'); await pg.wait_for_timeout(2500); ck(n,'Fly on again',(await S())['fly'],(hit,await S()) if not (await S())['fly'] else '')
            # drag stops the flight where it is
            await pg.wait_for_timeout(5000); cw=(await S())['cw']; await pg.mouse.move(cx,cy); await pg.mouse.down(); await pg.mouse.move(cx-40,cy+5,steps=5); await pg.mouse.up(); s=await S(); ck(n,'drag ends the flight in place',not s['fly'] and abs(s['cw']/cw-1)<.05,(cw,s['cw'],s['fly']))
            # to the end and into the next level
            await J("__game.to(2060)"); await pg.wait_for_timeout(16500); s=await S(); ck(n,'after 2060 the next level begins',s['y']<1960,s['y'])
            e=[x for x in e if 'Clipboard API has been blocked' not in x]; ck(n,'no errors',not e,e[:4]); await c.close()
        await b.close()
    print('\nFAILED:' if bad else '\nall passed'); [print(' ',*x) for x in bad]
asyncio.run(main())
