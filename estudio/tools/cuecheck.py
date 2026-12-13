import json,re,sys
e=json.load(open(sys.argv[1]))
CUE=re.compile(r"^@([^#+<>]+?)(?:#(\d+))?(>)?([+-]\d*\.?\d+)?$")
norm=lambda w: re.sub(r"[^a-z0-9']", '', w.lower().replace('’',"'"))
TK=('at','in','out','cleanAt','freezeAt','unfreezeAt','back','ringAt','shadowAt')
def walk(o,words,sid):
    if isinstance(o,dict):
        for k,v in o.items():
            if k in TK and isinstance(v,str) and v.startswith('@'):
                m=CUE.match(v)
                if not m: print(sid,'BAD',v); continue
                t=norm(m.group(1)); n=int(m.group(2) or 1)
                hits=[i for i,w in enumerate(words) if norm(w).startswith(t)]
                if len(hits)<n: print(sid,'MISSING',v)
                elif norm(words[hits[n-1]])!=t and len(hits)>1: print(sid,'prefix-hit',v,'->',words[hits[n-1]])
                elif len(hits)>1 and not m.group(2): print(sid,'ambiguous',v,'x%d' % len(hits))
            else: walk(v,words,sid)
    elif isinstance(o,list):
        for v in o: walk(v,words,sid)
scs=list(e['scenes'])+[s for s in e['short']['scenes'] if isinstance(s,dict)]+[s for x in e.get('extra_shorts',[]) for s in x['scenes'] if isinstance(s,dict)]
for s in scs: walk(s, s['say'].split(), s['id'])
print('checked', len(scs))
