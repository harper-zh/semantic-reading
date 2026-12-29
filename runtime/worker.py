"""Read one Zotero character stream from stdin. Never write article text to disk."""
import sys,json,re,unicodedata
from nlp import parse
from syntax import classify

def analyze(data):
    chars=data['chars']
    rows=[]
    text=''
    offsets=[]
    def flush():
        if not re.search(r'[a-zA-Z]{2}',text):return
        tags=classify(text)
        for chunk in parse(text):
            a,b=chunk['start'],chunk['end']
            if b<=a:continue
            first,last=offsets[a],offsets[b-1]
            rects=[]
            line=None
            for i in range(first,last+1):
                c,rect,space,br,para,ignore=chars[i]
                if rect and not ignore and c.strip():
                    x,y,X,Y=rect
                    if line is None or y>=line[3] or Y<=line[1] or x>line[2]+16 or X<line[0]-16:
                        line=list(rect);rects.append(line)
                    else:
                        line[:]=[min(x,line[0]),min(y,line[1]),max(X,line[2]),max(Y,line[3])]
                if br or para:line=None
            if not rects:continue
            sid=max((s for _,s in tags if s<=a),default=0)
            role=chunk['role']
            if role=='detail' and any(i is not None and a<=i<b for i,_ in tags):role='local'
            rows.append(dict(text=text[a:b],sid=offsets[sid],role=role,rects=rects,start=first,end=last+1,id=len(rows)))
    for i,(c,rect,space,br,para,ignore) in enumerate(chars):
        if not ignore and c:
            value=unicodedata.normalize('NFKC',c)
            text+=value
            offsets.extend([i]*len(value))
        if para or (len(text)>1800 and (br or space)):
            flush();text='';offsets=[]
        elif space or br:
            if not text.endswith((' ','-')):
                text+=' ';offsets.append(i)
    flush()
    return rows
if __name__=='__main__':
    print(json.dumps(analyze(json.load(sys.stdin.buffer)),separators=(',',':')))
