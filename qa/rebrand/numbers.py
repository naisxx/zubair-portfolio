# Compare all numeric tokens (digits, prices, units) per page between old build (b743f41) and new build.
import re,glob,html,sys,os
from collections import Counter
sys.stdout.reconfigure(encoding='utf-8')
old,new=sys.argv[1],sys.argv[2]
def text(f):
    raw=open(f,encoding='utf-8').read()
    ld=' '.join(re.findall(r'<script[^>]*ld\+json[^>]*>([\s\S]*?)</script>',raw))
    t=re.sub(r'<style[\s\S]*?</style>','',raw); t=re.sub(r'<script[\s\S]*?</script>','',t)
    meta=' '.join(re.findall(r'<meta[^>]+(?:name|property)="(?:description|og:description|twitter:description)"[^>]+content="([^"]*)"',t))
    t=html.unescape(re.sub(r'<[^>]+>',' ',t)+' '+meta)
    return re.sub(r'\s+',' ',t), html.unescape(ld)
tok=re.compile(r'[€$£]?\d[\d,.\u2013\-–/]*\d?(?:\s?(?:k|%|M|yrs?|years?|months?|days?|weeks?|hours?|h|lines|releases|incidents|systems|engineers|people|a month|/month|/week|per))?',re.I)
tot=0; bad=0
for f in sorted(glob.glob(new+'/**/*.html',recursive=True)):
    rel=os.path.relpath(f,new); o=os.path.join(old,rel)
    if not os.path.exists(o): print('NEW PAGE',rel); continue
    for kind,(a,b) in zip(('html','jsonld'),zip(text(o),text(f))):
        ca=Counter(m.group(0).strip() for m in tok.finditer(a)); cb=Counter(m.group(0).strip() for m in tok.finditer(b))
        tot+=sum(cb.values())
        if ca!=cb:
            bad+=1; print(f'DIFF {rel} [{kind}] removed={dict(ca-cb)} added={dict(cb-ca)}')
for f in glob.glob(old+'/**/*.html',recursive=True):
    if not os.path.exists(os.path.join(new,os.path.relpath(f,old))): print('PAGE REMOVED',f)
print(f'numeric tokens compared: {tot}; page/kind diffs: {bad}')
