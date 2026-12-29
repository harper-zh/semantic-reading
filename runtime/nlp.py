import sys,json,re
from pathlib import Path

from ufal.udpipe import Model,Sentence
model=Model.load(str(Path(__file__).with_name('english.udpipe')))
assert model
links=set("yet but although though whereas because if since while unless however therefore thus consequently instead moreover nevertheless hence despite".split())
def parse(text):
    tok=model.newTokenizer('ranges')
    tok.setText(text)
    s=Sentence()
    out=[]
    while tok.nextSentence(s):
        model.tag(s,'')
        model.parse(s,'')
        words=s.words
        cuts={}
        for w in list(words)[1:]:
            i=w.getTokenRangeStart()
            if i>=len(text) or (i and not text[i-1].isspace()):continue
            dep=w.deprel.split(':')[0]
            role='core'
            a=w
            for _ in range(40):
                if a.deprel.split(':')[0] in {'nmod','obl','acl','advcl','parataxis','appos'}:
                    role='detail';break
                if a.head<=0: break
                a=words[a.head]
            if w.form.lower() in links: role='link'
            if w.form.lower()=='of' and dep=='case':continue
            # Keep a passive predicate together and avoid splitting participial adjectives.
            auxiliary=any(k<w.id and words[k].deprel.startswith('aux') for k in w.children)
            predicate=w.upostag=='VERB' and dep not in {'amod','compound'} and not auxiliary
            fixed=any(words[k].deprel=='fixed' for k in w.children)
            cut=dep in {'case','mark','cc','aux','cop'} or predicate or text[:i].rstrip().endswith((',',':',';'))
            cuts[i]=(role,cut, fixed or dep=='case' and words[w.head].deprel=='obl')
        last=None
        for j,i in enumerate(cuts):
            role,cut,force=cuts[i]
            if last is None or role!=last or role=='link' or force or cut and len(text[out[-1]['start']:i].split())>=3:
                out.append(dict(start=i,end=i,role=role))
            last=role
    if not out and text.strip():out=[dict(start=0,end=0,role='detail')]
    if out:out[0]['start']=len(text)-len(text.lstrip())
    for j,x in enumerate(out):
        end=out[j+1]['start'] if j+1<len(out) else len(text)
        x['end']=len(text[:end].rstrip())
    return out
if __name__=='__main__':
    rows=json.loads(Path('words.json').read_text('utf8'))
    chunks=[parse(x['text']) for x in rows]
    Path('chunks.json').write_text(json.dumps(chunks),'utf8')
    print(sum(map(len,chunks)))
    print(' | '.join(rows[0]['text'][x['start']:x['end']] for x in chunks[0][:20]))
