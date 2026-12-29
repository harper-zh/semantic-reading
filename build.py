import json,hashlib,zipfile,re,sys
from pathlib import Path
d=Path(__file__).resolve().parent
out=d/'dist'
out.mkdir(exist_ok=True)
m=json.loads((d/'manifest.json').read_text(encoding='utf8'))
v=m['version']
assert re.fullmatch(r'\d+\.\d+\.\d+',v)
if len(sys.argv)>2:
 if not re.fullmatch('[1-9][0-9]*',sys.argv[2]):raise ValueError('Invalid build number')
 v=m['version']=v+'.'+sys.argv[2]
z=m['applications']['zotero']
repo=sys.argv[1] if len(sys.argv)>1 else None
if repo and not re.fullmatch(r'[A-Za-z0-9-]+/[A-Za-z0-9_.-]+',repo):raise ValueError('Expected owner/repo')
base=f'https://github.com/{repo}/releases'
z['update_url']=base+'/latest/download/updates.json' if repo else 'https://semantic-reading.invalid/updates.json'
x=out/('Semantic-Reading.xpi' if repo else f'Semantic-Reading-{v}-offline.xpi')
script=(d/'bootstrap.js').read_text(encoding='utf8')
files=json.loads(script.split('const runtimeFiles=',1)[1].split(';',1)[0])
with zipfile.ZipFile(x,'w',zipfile.ZIP_DEFLATED) as f:
 f.writestr('manifest.json',json.dumps(m))
 f.writestr('bootstrap.js',script)
 for doc in ('README.md','README.zh-CN.md','docs/logo.svg','docs/original.png','docs/phrase.png','docs/syntax.png'):f.write(d/doc,doc)
 f.write(d/'TERMS.md','TERMS.md')
 for name in files:
  assert name.startswith('runtime/') and '..' not in name
  f.write(d/name,name)
with zipfile.ZipFile(x) as f:assert not f.testzip()
if repo:
 info=dict(version=v,update_link=f'{base}/download/v{v}/{x.name}',update_hash='sha256:'+hashlib.sha256(x.read_bytes()).hexdigest(),applications={'zotero':{k:z[k] for k in ('strict_min_version','strict_max_version')}})
 (out/'updates.json').write_text(json.dumps({'addons':{z['id']:{'updates':[info]}}},indent=2))
print(x)

