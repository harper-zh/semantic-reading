import hashlib,json,subprocess,tempfile,zipfile
from pathlib import Path
d=Path('dist')
x=d/'Semantic-Reading.xpi'
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 with zipfile.ZipFile(x) as z:
  assert z.testzip() is None
  assert 'TERMS.md' in z.namelist()
  z.extractall(tmp)
 m=json.loads((root/'manifest.json').read_text(encoding='utf8'))
 a=m['applications']['zotero']
 u=json.loads((d/'updates.json').read_text())['addons'][a['id']]['updates'][0]
 bounds={k:a[k] for k in ('strict_min_version','strict_max_version')}
 assert u['applications']['zotero']==bounds, 'Update and installation compatibility differ'
 tested=json.loads(Path('compatibility.json').read_text(encoding='utf8'))['passed']
 lo=int(bounds['strict_min_version'].split('.')[0])
 hi=int(bounds['strict_max_version'].split('.')[0])
 covered={int(v.split('.')[0]) for v in tested}
 missing=set(range(lo,hi+1))-covered
 assert lo<=hi and not missing, f'Check Zotero compatibility per AGENTS.md. Missing majors: {sorted(missing)}'
 assert u['version']==m['version']
 assert u['update_hash']=='sha256:'+hashlib.sha256(x.read_bytes()).hexdigest()
 assert u['update_link']==a['update_url'].split('/latest/')[0]+'/download/v'+m['version']+'/'+x.name
 rt=root/'runtime'
 assert (rt/'english.udpipe').stat().st_size>0
 import sys
 if sys.platform=='win32':
  phrase='Although results vary, researchers observe consistent changes.'
  data={'chars':[[w,[i*6,40,i*6+5,48],True,False,False,False] for i,w in enumerate(phrase.split())]}
  rows=json.loads(subprocess.check_output([rt/'python.exe','-I','-B',rt/'worker.py'],input=json.dumps(data).encode(),cwd=root,timeout=45))
  assert ' '.join(r['text'] for r in rows)==phrase
 print('PASS',m['version'],u['update_link'])
