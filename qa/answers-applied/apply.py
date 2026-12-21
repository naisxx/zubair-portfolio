import re,io,sys
doc=io.open(r'C:\inherit-hq\marketing\drafts\website\2026-12-21-answers-applied.md',encoding='utf8').read()
a=doc[doc.index('# Class A'):doc.index('# Class B')]
sec_file=None;items={}
files={'AI agents':'content/case-studies/ai-agents-data-software.md','Legal':'content/case-studies/legal-software-handover.md','Attractions':'content/case-studies/attractions-venue-takeover.md','Leisure':'content/case-studies/leisure-membership-modernisation.md','Public-sector':'content/case-studies/public-sector-erp-longevity.md'}
cur=None
for blk in re.split(r'\n(?=## |### )',a):
    if blk.startswith('## '):
        for k,v in files.items():
            if blk.startswith('## '+k): sec_file=v
        continue
    m=re.match(r'### A(\d+)\.',blk)
    if not m: continue
    n=int(m.group(1))
    f=re.search(r'\*\*File:\*\* `(?:pages/)?([^`]+?)`',blk)
    file=('pages/'+f.group(1).split(' ')[0]) if f else sec_file
    c=re.search(r'\*\*Current:\*\* `(.*)`\s*\n',blk); nw=re.search(r'\*\*New:\*\* (.*)\n',blk)
    items[n]=(file,c.group(1) if c else None,nw.group(1) if nw else None)
res={}
for n in range(1,32):
    file,c,nw=items[n]
    if n==30:
        nw='I wrote operating guides so that department staff could run the systems themselves, and technical specifications and maintenance documentation are standing deliverables.'
        c='They are built to be run by the client\'s own staff long after hand-over.'
    else:
        nw=re.match(r'`(.*)`',nw).group(1) if nw.startswith('`') else nw
    s=io.open(file,encoding='utf8',newline='').read()
    cnt=s.count(c)
    if cnt!=1: res[n]=f'SKIP count={cnt} file={file}';continue
    s=s.replace(c,nw);io.open(file,'w',encoding='utf8',newline='').write(s);res[n]=f'ok {file}'
for n,v in res.items():print('A%d'%n,v)
