# Rendered-text and JSON-LD grep over dist/ for the old-brand terms. Run after `npm run build`: python qa/rebrand/term-grep.py
import re,glob,html,json,sys
sys.stdout.reconfigure(encoding='utf-8')
pat=re.compile(r"inherit|studio|agency|founder|architect|engineers|\bteams?\b|\bwe\b|\bus\b|\bour\b|\bours\b|we're|we'll|we've|ourselves",re.I)
for f in sorted(glob.glob('dist/**/*.html',recursive=True)):
    raw=open(f,encoding='utf-8').read()
    ld=re.findall(r'<script[^>]*ld\+json[^>]*>([\s\S]*?)</script>',raw)
    t=re.sub(r'<style[\s\S]*?</style>','',raw); t=re.sub(r'<script[\s\S]*?</script>','',t)
    meta=' '.join(re.findall(r'<meta[^>]+content="([^"]*)"',t))
    txt=html.unescape(re.sub(r'<[^>]+>',' ',t)+' META '+meta)
    txt=re.sub(r'\s+',' ',txt)
    for m in pat.finditer(txt):
        print('HTML',f[5:].replace('\\','/'),'|',txt[max(0,m.start()-60):m.end()+60])
    for l in ld:
        for m in pat.finditer(html.unescape(l)):
            print('LD  ',f[5:].replace('\\','/'),'|',l[max(0,m.start()-60):m.end()+60])
