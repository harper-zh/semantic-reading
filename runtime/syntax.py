from nlp import model,Sentence
def classify(text):
 tok=model.newTokenizer('ranges')
 tok.setText(text)
 s=Sentence()
 result=[]
 while tok.nextSentence(s):
  model.tag(s,'');model.parse(s,'')
  ws=list(s.words)[1:]
  for w in ws:
   dep=w.deprel.split(':')[0]
   if dep in ('nsubj','csubj','obj','iobj','cop','root','aux') or (w.upostag in ('VERB','AUX') and dep in ('acl','advcl','conj','ccomp','xcomp','parataxis')):
    result.append((w.getTokenRangeStart(),ws[0].getTokenRangeStart()))
  result.append((None,ws[0].getTokenRangeStart()))
 return result
