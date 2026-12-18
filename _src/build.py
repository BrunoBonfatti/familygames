"""Builds the Family Games site from _src into the repository root (the published site).
Run: python3 _src/build.py
Resolves /*@include*/ markers, wraps pages, writes manifests and offline service workers."""
import json, hashlib, os, re, shutil, sys
ROOT = os.path.dirname(os.path.abspath(__file__))          # _src
DIST = os.path.dirname(ROOT)                                # repository root = published site
THREE = os.path.join(ROOT, 'vendor', 'three-r128.min.js')
CHESS_SRC = os.path.join(ROOT, 'chess', 'family-chess.html')

def include(text, base):
    def rep(m):
        p = os.path.normpath(os.path.join(base, m.group(1).strip()))
        return include(open(p).read(), os.path.dirname(p))
    return re.sub(r'/\*@include ([^*]+)\*/', rep, text)

def head(title, color, apple, extra=''):
    return ('<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            f'<meta name="theme-color" content="{color}"><meta name="mobile-web-app-capable" content="yes">'
            '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
            f'<meta name="apple-mobile-web-app-title" content="{title}">'
            f'<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="{extra or "icon-192.png"}"><link rel="apple-touch-icon" href="{apple}">\n'
            '<style>:root{--sat:env(safe-area-inset-top,0px);--sar:env(safe-area-inset-right,0px);--sab:env(safe-area-inset-bottom,0px);--sal:env(safe-area-inset-left,0px);padding-top:var(--sat);padding-bottom:var(--sab)}'
            ':root.framed{--sat:0px;--sar:0px;--sab:0px;--sal:0px}body{margin:0}[hidden]{display:none!important}</style>'
            # inside the hub's frame the hub already keeps clear of the notch and the home bar, so the game must not do it again
            '<script>try{if(window.top!==window.self)document.documentElement.classList.add("framed")}catch(e){document.documentElement.classList.add("framed")}</script></head><body>\n')

# Visit counter: put the GoatCounter site code (the "xyz" of xyz.goatcounter.com) in _src/stats-code.txt to switch it on.
_sc = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stats-code.txt')
STATS_CODE = open(_sc).read().strip() if os.path.exists(_sc) else ''
STATS = ('\n<script>window.FG_STATS_CODE=' + json.dumps(STATS_CODE) + ';\n' + open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shared', 'stats.js')).read() + '</script>') if STATS_CODE else ''
TAIL = STATS + "\n<script>if('serviceWorker' in navigator){addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});});}</script>\n</body></html>\n"

def manifest(name, short, color, icons, scope='./'):
    return json.dumps({"name": name, "short_name": short, "start_url": "./", "scope": scope, "display": "fullscreen",
                       "display_override": ["fullscreen", "standalone"], "orientation": "any", "background_color": color, "theme_color": color,
                       "icons": [{"src": icons[0], "sizes": "192x192", "type": "image/png"}, {"src": icons[1], "sizes": "512x512", "type": "image/png"},
                                 {"src": icons[2], "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}, indent=1)

def sw(name, files, ver, only_own=False):
    guard = ("  const u=new URL(e.request.url);if(u.origin!==location.origin)return;\n"
             "  const own=FILES.map(f=>new URL(f,location).pathname);if(!own.includes(u.pathname))return;\n") if only_own else ""
    return f"""const PREFIX='fg-{name}-',CACHE=PREFIX+'{ver}';
const FILES={json.dumps(files)};
self.addEventListener('install',e=>{{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&(k.startsWith(PREFIX)||(PREFIX==='fg-chess-'&&k.startsWith('family-chess-')))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));}});
self.addEventListener('fetch',e=>{{
  if(e.request.method!=='GET'||e.request.url.includes('.goatcounter.com/'))return;
{guard}  if(e.request.mode==='navigate'){{
    e.respondWith(fetch(e.request).then(r=>{{const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return r;}})
      .catch(()=>caches.match('index.html').then(h=>h||caches.match('./'))));
    return;
  }}
  e.respondWith(caches.match(e.request,{{ignoreSearch:true}}).then(hit=>{{
    const net=fetch(e.request).then(r=>{{if(r&&r.ok){{const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}}return r;}}).catch(()=>hit);
    return hit||net;
  }}));
}});
"""


def changelog_md(name, src):
    """Each game keeps its version history in its code; the build writes it to <game>/CHANGELOG.md
    (shown on GitHub), so the game's home screen does not have to list it."""
    import re, json, subprocess
    m = re.search(r'(?:changelog\s*:|CHANGELOG\s*=)\s*\[', src)
    if not m:
        return None
    i = m.end() - 1; depth = 0; q = None; j = i
    while j < len(src):
        ch = src[j]
        if q:
            if ch == '\\': j += 1
            elif ch == q: q = None
        elif ch in '\'"`': q = ch
        elif ch == '[': depth += 1
        elif ch == ']':
            depth -= 1
            if depth == 0: break
        j += 1
    lit = src[i:j + 1]
    data = json.loads(subprocess.run(['node', '-e', 'process.stdout.write(JSON.stringify(eval("("+require("fs").readFileSync(0,"utf8")+")")))'],
                                     input=lit, capture_output=True, text=True, check=True).stdout)
    out = ['# %s version history' % name, '']
    for c in data:
        out.append('## Version %s (%s)' % (c['v'], c.get('date', '')))
        out += ['- ' + it for it in c.get('items', [])]
        out.append('')
    return '\n'.join(out)

def app(folder, title, short, color, src_html, icons, apple, scope='./', only_own=False, extra=()):
    out = os.path.join(DIST, folder)
    os.makedirs(out, exist_ok=True)
    html = head(short, color, apple) + src_html + TAIL
    open(os.path.join(out, 'index.html'), 'w').write(html)
    md = changelog_md(title, src_html)
    if md:
        open(os.path.join(out, 'CHANGELOG.md'), 'w').write(md)
    open(os.path.join(out, 'manifest.webmanifest'), 'w').write(manifest(title, short, color, icons, scope))
    srcdir = os.path.join(ROOT, folder) if folder else ROOT
    for f in icons + [apple]:
        shutil.copy(os.path.join(srcdir, f), os.path.join(out, f))
    h = hashlib.md5(html.encode())
    for f in extra:
        h.update(open(os.path.join(srcdir, f), 'rb').read())
    ver = h.hexdigest()[:8]
    for f in extra:
        os.makedirs(os.path.dirname(os.path.join(out, f)), exist_ok=True)
        shutil.copy(os.path.join(srcdir, f), os.path.join(out, f))
    files = ['./', 'index.html', 'manifest.webmanifest'] + icons + [apple] + list(extra)
    open(os.path.join(out, 'sw.js'), 'w').write(sw(folder or 'hub', files, ver, only_own))
    return ver

if __name__ == '__main__':
    for d in ['chess', 'checkers', 'treasure', 'four', 'mines', 'blocks', 'chase', 'snake', 'racer', 'sudoku', 'g2048', 'bricks', 'cat', 'gems', 'marbles', 'runner', 'starquest', 'dance', 'salon', 'kitchen', 'bloom']:
        if os.path.isdir(os.path.join(DIST, d)):
            shutil.rmtree(os.path.join(DIST, d))
    std = ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png']
    vers = {}
    # hub
    vers['hub'] = app('', 'Family Games', 'Games', '#1d2950', include(open(os.path.join(ROOT, 'index.src.html')).read(), ROOT), std, 'icon-apple.png', './', True,
                      sorted('shots/' + f for f in os.listdir(os.path.join(ROOT, 'shots'))))
    # games built from _src/<folder>/index.src.html
    for folder, title, color in [('checkers', 'Checkers', '#4a1f14'), ('treasure', 'Treasure Trail', '#06425f'), ('four', 'Four in a Row', '#3d2352'), ('mines', 'Minesweeper', '#1f4d2b'), ('blocks', 'Block Drop', '#1a1446'), ('chase', 'Cheese Chase', '#26331d'), ('snake', 'Snake', '#2d5a27'), ('racer', 'Turbo GP', '#1b1446'), ('sudoku', 'Sudoku', '#1d2950'), ('g2048', '2048', '#6b3a5c'), ('bricks', 'Brick Blaster', '#0f1226'), ('cat', 'Captain Boots', '#4a2c6b'), ('gems', 'Gem Quest', '#3b1a6e'), ('marbles', 'Marble Rush', '#3a2410'), ('runner', 'Rocket Run', '#123a6b'), ('starquest', 'Star Quest', '#0b1030'), ('dance', 'Dance Party', '#5a1d6b'), ('salon', 'Beauty Salon', '#8a2f6b'), ('kitchen', 'Yummy Kitchen', '#a8471f'), ('bloom', 'Block Worlds', '#1f7a8f')]:
        d = os.path.join(ROOT, folder)
        if not os.path.exists(os.path.join(d, 'index.src.html')):
            continue
        extra = sorted('music/' + f for f in os.listdir(os.path.join(d, 'music')) if f.endswith('.m4a')) if os.path.isdir(os.path.join(d, 'music')) else []
        vers[folder] = app(folder, title, title, color, include(open(os.path.join(d, 'index.src.html')).read(), d), std, 'icon-apple.png', extra=extra)
    # chess: existing single-file game, with three.js inlined and neutral default names
    s = include(open(CHESS_SRC).read(), os.path.dirname(CHESS_SRC))
    tag = '<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>'
    assert tag in s
    s = s.replace(tag, '<script>/* three.js r128, MIT license */\n' + open(THREE).read() + '\n</script>')
    s = s.replace("players:[{id:'p1',name:'Dad'},{id:'p2',name:'Arthur'}]", "players:[{id:'p1',name:'Player 1'},{id:'p2',name:'Player 2'}]")
    vers['chess'] = app('chess', 'Family Chess', 'Chess', '#24315a', s, ['icon2-192.png', 'icon2-512.png', 'icon2-maskable-512.png'], 'apple-touch-icon2.png')
    open(os.path.join(DIST, 'README.md'), 'w').write(
        '# Family Games\n\nTwenty-one games for the family: Chess, Checkers, Four in a Row, Treasure Trail, Sudoku, Minesweeper, 2048, Block Drop, Brick Blaster, Cheese Chase, Snake, Turbo GP, Captain Boots, Rocket Run, Gem Quest, Marble Rush, Star Quest, Block Worlds, and three for little ones: Dance Party, Beauty Salon and Yummy Kitchen. Works offline once opened, and each game installs as an app.\n\n'
        'Play at **https://brunobonfatti.github.io/familygames/**\n\n| Address | What |\n|---|---|\n| `/familygames/` | Games hub and family leaderboard |\n| `/familygames/chess/` | Chess (themes, 3D, CPU levels) |\n| `/familygames/checkers/` | Checkers (Brazilian and English rules, CPU) |\n| `/familygames/treasure/` | Treasure Trail dice race (2 to 4 players, CPU) |\n| `/familygames/four/` | Four in a Row (2 players or CPU) |\n| `/familygames/mines/` | Minesweeper (best times per player) |\n| `/familygames/blocks/` | Block Drop falling blocks (high scores) |\n| `/familygames/chase/` | Cheese Chase maze game |\n| `/familygames/snake/` | Snake |\n| `/familygames/racer/` | Turbo GP 3D racing |\n| `/familygames/sudoku/` | Sudoku |\n| `/familygames/g2048/` | 2048 |\n| `/familygames/bricks/` | Brick Blaster |\n| `/familygames/cat/` | Captain Boots cartoon platformer |\n| `/familygames/starquest/` | Star Quest space adventure (explore, find gear, three bosses) |\n| `/familygames/runner/` | Rocket Run 3D endless runner |\n| `/familygames/gems/` | Gem Quest match-3 (24 levels) |\n| `/familygames/marbles/` | Marble Rush marble shooter (15 levels) |\n| `/familygames/dance/` | Dance Party rhythm game for little ones (6 places, 3 levels) |\n| `/familygames/salon/` | Beauty Salon: hair, nails and make-up |\n| `/familygames/kitchen/` | Yummy Kitchen: burgers, pizzas, ice creams and cakes |\n| `/familygames/bloom/` | Block Worlds: block puzzle through eight worlds, with its own music |\n\n'
        '## Editing\n\nSources live in `_src/` (ignored by GitHub Pages). Edit there, then run `python3 _src/build.py` to rebuild the published files at the root.\n'
        'Shared code is in `_src/shared/`. Each game\'s version history is in its folder\'s `CHANGELOG.md`.\n')
    print(json.dumps(vers))
