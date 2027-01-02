const runtimeFiles=["runtime/_asyncio.pyd", "runtime/_bz2.pyd", "runtime/_ctypes.pyd", "runtime/_decimal.pyd", "runtime/_elementtree.pyd", "runtime/_hashlib.pyd", "runtime/_lzma.pyd", "runtime/_msi.pyd", "runtime/_multiprocessing.pyd", "runtime/_overlapped.pyd", "runtime/_queue.pyd", "runtime/_socket.pyd", "runtime/_sqlite3.pyd", "runtime/_ssl.pyd", "runtime/_uuid.pyd", "runtime/_wmi.pyd", "runtime/_zoneinfo.pyd", "runtime/english.udpipe", "runtime/libcrypto-3.dll", "runtime/libffi-8.dll", "runtime/libssl-3.dll", "runtime/LICENSE.txt", "runtime/nlp.py", "runtime/pyexpat.pyd", "runtime/python.cat", "runtime/python.exe", "runtime/python3.dll", "runtime/python312._pth", "runtime/python312.dll", "runtime/python312.zip", "runtime/pythonw.exe", "runtime/select.pyd", "runtime/sqlite3.dll", "runtime/syntax.py", "runtime/UDPipe-LICENSE.txt", "runtime/ufal/__init__.py", "runtime/ufal/udpipe/__init__.py", "runtime/ufal/udpipe/_udpipe.cp312-win_amd64.pyd", "runtime/ufal/udpipe/msvcp140.dll", "runtime/unicodedata.pyd", "runtime/vcruntime140.dll", "runtime/vcruntime140_1.dll", "runtime/winsound.pyd", "runtime/worker.py"];
let path,disabled=false
const log=async text=>Zotero.debug('Semantic Reading '+text,3)
async function deploy(rootURI,version){
 const {classes:Cc,interfaces:Ci}=Components
 const folder=Services.dirsvc.get('ProfD',Ci.nsIFile)
 folder.append('semantic-reading-'+version)
 if(!folder.exists())folder.create(Ci.nsIFile.DIRECTORY_TYPE,448)
 if(!folder.isDirectory()||folder.isSymlink())throw Error('Invalid model directory')
 const marker=PathUtils.join(folder.path,'ready')
 if(!await IOUtils.exists(marker)){
  const zip=Cc['@mozilla.org/libjar/zip-reader;1'].createInstance(Ci.nsIZipReader)
  const jar=Services.io.newURI(rootURI).QueryInterface(Ci.nsIJARURI)
  zip.open(jar.JARFile.QueryInterface(Ci.nsIFileURL).file)
  try{
   for(const name of runtimeFiles){
    const file=folder.clone()
    const parts=name.split('/')
    for(const part of parts.slice(0,-1)){
     file.append(part)
     if(!file.exists())file.create(Ci.nsIFile.DIRECTORY_TYPE,448)
     if(file.isSymlink())throw Error('Invalid path')
    }
    file.append(parts.at(-1))
    if(file.exists()&&file.isSymlink())throw Error('Invalid path')
    zip.extract(name,file)
   }
   await IOUtils.writeUTF8(marker,version)
  }finally{zip.close()}
 }
 return folder.path
}

const {Subprocess}=ChromeUtils.importESModule("resource://gre/modules/Subprocess.sys.mjs")
const seen=new WeakSet(), cleanup=new Set()
let poll,queue=Promise.resolve()
function install(){}
function uninstall(){}
function shutdown(){disabled=true;clearInterval(poll);for(const f of cleanup)f()}
async function startup({rootURI,version}){
 disabled=false
 await Zotero.uiReadyPromise
 try{path=await deploy(rootURI,version)}catch(e){Zotero.logError(e);await log(String(e)+e.stack);return}
 if(disabled)return
 await log("auto ready")
 poll=setInterval(()=>{
  for(const r of Zotero.Reader._readers){
   if(seen.has(r)||!r._internalReader?._primaryView||r.type!=='pdf')continue
   seen.add(r)
   setup(r,r.itemID).catch(e=>{log(String(e)+e.stack);seen.delete(r)})
  }
 },600)

}
async function analyze(page,p,report){
 report("正在读取文字…")
 const chars=Array.from(page.chars,ch=>[ch.c||'',ch.rect&&Array.from(ch.rect),!!ch.spaceAfter,!!ch.lineBreakAfter,!!ch.paragraphBreakAfter,!!ch.ignorable])
 if(!chars.length)return []
 const rt=path+'\\runtime'
 report("正在启动本地模型…")
 const proc=await Subprocess.call({command:rt+'\\python.exe',arguments:['-I','-B',rt+'\\worker.py'],workdir:rt,appendEnv:true,stderr:'pipe'})
 const timeout=setTimeout(()=>proc.kill(),45000)
 try{
  await proc.stdin.write(JSON.stringify({chars}));await proc.stdin.close()
  report('正在划分意群和分析句法…')
  let result='',part
  while((part=await proc.stdout.readString()))result+=part
  if((await proc.wait()).exitCode!==0)throw Error('Local parser failed')
  report('正在定位原文…')
  const [left,bottom,right,top]=page.viewBox
  return JSON.parse(result).map(row=>({...row,page:p+1,sid:p+'-'+row.sid,pdf:row.rects,
   rects:row.rects.map(([x,y,X,Y])=>[(x-left)*612/(right-left),(top-Y)*792/(top-bottom),(X-left)*612/(right-left),(top-y)*792/(top-bottom)])}))
 }catch(e){await proc.kill().catch(()=>{});await log('parser process ended');throw e}finally{clearTimeout(timeout)}
}
const paletteDefaults={odd:'#175b94',even:'#087056',core:'#10231f',local:'#006b68',detail:'#555e64',link:'#a13b09'}
const paletteNames={odd:'意群 A',even:'意群 B',core:'主干',local:'从句',detail:'修饰',link:'逻辑词'}
const paletteKey='extensions.semanticReading.palette'
const paletteViews=new Set()
let palette={...paletteDefaults,ink:true}
try{
 const saved=JSON.parse(Services.prefs.getStringPref(paletteKey,'{}'))
 for(const k of Object.keys(paletteDefaults))
  if(/^#[0-9a-f]{6}$/i.test(saved[k]))palette[k]=saved[k]
 if(saved.ink===false)palette.ink=false
}catch(e){}
function savePalette(){
 Services.prefs.setStringPref(paletteKey,JSON.stringify(palette))
 for(const repaint of paletteViews)repaint()
}
// PDF character boxes describe advances. Serifs and descenders can extend
// beyond them. Only enlarge the display layer, never the annotation geometry.
function inkBounds(rect,boxes){
 const [x,y,X,Y]=rect,h=Y-y
 let l=x-.12*h,r=X+.16*h,t=y-.09*h,b=Y+.16*h
 for(const other of boxes){
  if(other===rect)continue
  const [u,v,U,V]=other
  if(U<l||u>r||V<t||v>b)continue
  if(v<Y&&V>y){
   if(U<=x)l=Math.max(l,(U+x)/2)
   if(u>=X)r=Math.min(r,(u+X)/2)
  }
  if(u<X&&U>x){
   if(V<=y)t=Math.max(t,(V+y)/2)
   if(v>=Y)b=Math.min(b,(v+Y)/2)
  }
 }
 return [Math.max(0,l),Math.max(0,t),Math.min(612,r),Math.min(792,b)]
}
async function setup(r,id){
 const ir=r._internalReader,v=ir._primaryView
 await v.initializedPromise; if(disabled)return
 const win=v._iframeWindow,doc=win.document,viewer=win.PDFViewerApplication.pdfViewer
 let rows=[]
 const outer=r._iframeWindow.document
 const html=(d,tag)=>d.createElementNS("http://www.w3.org/1999/xhtml",tag)
 const bar=html(outer,'div');bar.title='本地英文分析 · 单击意群 / 双击句子 / Shift 连选'
 bar.style.cssText='position:fixed;bottom:22px;right:36px;z-index:10000;padding:5px;background:#eff6f3;border-radius:9px;box-shadow:0 2px 10px #0003'
 outer.body.append(bar)
 let mode=1,anchor,down,timer,lastClick
 const buttons=['Original','Phrase','Syntax'].map((t,i)=>{
   const b=html(outer,'button');b.textContent=t;b.style.cssText='padding:6px 10px;border:none;border-radius:6px;cursor:pointer'
   b.onclick=()=>{mode=i;status.hidden=!i;draw();tick()};bar.append(b);return b
 })
 const refresh=html(outer,'button')
 refresh.textContent='↻'
 const status=html(outer,'div')
 status.style.cssText='font:12px/20px system-ui;text-align:center;margin-top:4px;border-top:1px solid #d5e5df;padding-top:3px'
 status.setAttribute('role','status')
 const icon=html(outer,'span'),label=html(outer,'span')
 status.append(icon,label)
 const cache=new Map(),errors=new Set()
 let closed=false,active=-1,current=-1,phase='',spin
 function update(){
  if(closed||!mode)return
  const p=viewer.currentPageNumber-1
  const result=cache.get(p)
  const error=errors.has(p)
  const rotated=viewer.getPageView(p)?.viewport.rotation
  const waiting=!error&&!result&&!rotated
  const message=error?'解析失败，点 ↻ 重试':rotated?'请恢复页面方向':result?
   (result.length?'已解析 · '+result.length+' 个意群':'未识别英文，请检查 OCR'):
   active===p?phase:!v._pdfPages[p]?'等待读取文字…':'等待解析…'
  const text='第 '+(p+1)+' 页 · '+message
  if(text===label.textContent)return
  label.textContent=text
  refresh.disabled=waiting
  status.style.color=waiting?'#115c4b':error||rotated||!result.length?'#943e16':'#406258'
  spin?.cancel();spin=null
  icon.style.cssText='display:inline-block;margin-right:5px;vertical-align:middle'
  icon.textContent=waiting?'':error||rotated||!result.length?'!':'✓'
  if(waiting){
   icon.style.cssText+=';width:10px;height:10px;border:2px solid #bbdcd2;border-top-color:#155b4f;border-radius:50%'
   if(!outer.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches)
    spin=icon.animate([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:850,iterations:Infinity})
  }
 }
 refresh.title='重新分析当前页'
 refresh.onclick=()=>{
  if(!mode)return
  const p=viewer.currentPageNumber-1
  cache.delete(p);errors.delete(p);tick()
 }
 async function tick(){
  if(closed||!mode||outer.hidden)return
  const p=viewer.currentPageNumber-1
  if(p<0)return
  if(current!==p){current=p;anchor=null}
  update()
  if(active>=0||cache.has(p)||errors.has(p)||!v._pdfPages[p]||viewer.getPageView(p)?.viewport.rotation)return
  active=p
  const report=t=>{phase=t;update()}
  report('等待本地模型…')
  try{
   const page=v._pdfPages[p]
   const task=queue.then(()=>closed||!mode||viewer.currentPageNumber!==p+1?null:analyze(page,p,report))
   queue=task.catch(()=>{})
   const result=await task
   if(closed||!result)return
   cache.set(p,result)
   if(cache.size>12)cache.delete(cache.keys().next().value)
   rows=[...cache.values()].flat()
   doc.querySelectorAll('.iw-layer,.iw-wash').forEach(el=>el.remove())
   draw()
  }catch(e){errors.add(p);await log(String(e)+e.stack)}
  finally{active=-1;update();if(!closed)log('status '+label.textContent)}
 }
 const gear=html(outer,'button'),panel=html(outer,'div')
 gear.title='阅读配色';gear.textContent='⚙';gear.setAttribute('aria-label',gear.title)
 gear.style.cssText='border:0;background:transparent;color:#14594e;font-size:17px;cursor:pointer'
 panel.hidden=true
 panel.style.cssText='padding:10px;background:white;color:#163c36;font:13px/1.6 system-ui;border-radius:7px;margin-top:5px'
 function toggle(open){panel.hidden=!open;panel.style.display=open?'grid':'none';gear.style.background=open?'#e2f1ec':'transparent';gear.setAttribute('aria-expanded',String(open))}
 gear.onclick=()=>toggle(panel.hidden)
 panel.onkeydown=e=>{if(e.key==='Escape'){toggle(false);gear.focus()}}
 const choice=html(outer,'select')
 choice.setAttribute('aria-label','阅读样式')
 for(const name of ['仅字色','底色']){
  const option=html(outer,'option');option.textContent=name;choice.append(option)
 }
 choice.onchange=()=>{palette.ink=choice.selectedIndex===0;savePalette()}
 const reset=html(outer,'button')
 reset.textContent='恢复默认';reset.style.marginLeft='12px'
 reset.onclick=()=>{palette={...paletteDefaults,ink:true};savePalette()}
 panel.append(choice,reset)
 const fields={},tags={}
 const legend=html(outer,'div')
 legend.style.cssText='padding:5px 6px 1px;font-size:12px;text-align:center'
 for(const k of Object.keys(paletteDefaults)){
  if(k==='odd'||k==='core'){
   const heading=html(outer,'strong');heading.textContent=k==='odd'?'Phrase':'Syntax'
   heading.style.cssText='display:block;margin-top:7px;border-top:1px solid #dde7e3';panel.append(heading)
  }
  const row=html(outer,'label'),input=html(outer,'input')
  row.style.cssText='display:inline-flex;align-items:center;justify-content:space-between;width:47%;margin:3px 3% 0 0'
  input.type='color';input.style.cssText='width:38px;height:26px;cursor:pointer'
  input.setAttribute('aria-label',paletteNames[k])
  input.onchange=()=>{palette[k]=input.value;savePalette()}
  row.append(paletteNames[k],input);panel.append(row);fields[k]=input
  if(k!=='odd'&&k!=='even'){
   const tag=html(outer,'span');tag.textContent=paletteNames[k]+' ';legend.append(tag);tags[k]=tag
  }
 }
 const tools=html(outer,'div')
 bar.style.cssText='position:fixed;right:16px;bottom:18px;z-index:10000;width:min(292px,calc(100vw - 32px));box-sizing:border-box;padding:6px;background:#fff;color:#23433d;border:1px solid #dce5e1;border-radius:13px;box-shadow:0 4px 20px #102a2426;font:13px/1.4 system-ui;color-scheme:light'
 tools.style.cssText='display:flex;align-items:center;gap:2px;white-space:nowrap'
 refresh.title='重新分析当前页'
 for(const b of [...buttons,refresh,gear]){
  b.style.cssText='display:flex;align-items:center;justify-content:center;min-width:0;height:30px;margin:0;padding:0;border:0;border-radius:7px;cursor:pointer;background:transparent;color:#24564e;font:500 13px system-ui;flex:1 1 auto'
  if(b===gear||b===refresh)b.style.cssText+=';flex:0 0 28px;font-size:17px'
  tools.append(b)
 }
 const fold=html(outer,'button'),mini=html(outer,'button')
 fold.textContent='−';fold.title='收起阅读面板'
 fold.style.cssText='flex:0 0 22px;display:block;height:30px;padding:0;border:0;border-radius:6px;background:transparent;color:#27574c;font:18px system-ui;cursor:pointer'
 tools.append(fold)
 const body=html(outer,'div')
 body.append(tools,status,legend,panel)
 mini.title='展开阅读面板'
 mini.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20"/></svg>'
 mini.style.cssText='align-items:center;justify-content:center;width:36px;height:36px;padding:0;background:#14594e;border:0;border-radius:11px;color:white;cursor:pointer'
 for(const b of [fold,mini])b.setAttribute('aria-label',b.title)
 bar.append(body,mini)
 const fullWidth=bar.style.width
 function collapse(small){
  toggle(false)
  body.style.display=small?'none':'block'
  mini.style.display=small?'flex':'none'
  bar.style.width=small?'38px':fullWidth
  bar.style.padding=small?'0':'6px'
 }
 fold.onclick=()=>collapse(true)
 mini.onclick=()=>collapse(false)
 panel.style.cssText='position:absolute;bottom:calc(100% + 8px);right:0;width:100%;box-sizing:border-box;background:white;color:#193932;border:1px solid #dee6e3;border-radius:14px;box-shadow:0 6px 24px #102a2426;padding:14px;max-height:calc(100vh - 138px);overflow:auto;font:13px/1.5 system-ui'
 const title=html(outer,'strong'),close=html(outer,'button')
 title.textContent='阅读配色';title.style.cssText='font-size:15px;grid-column:1'
 close.textContent='×';close.title='关闭';close.onclick=()=>toggle(false)
 close.style.cssText='background:transparent;color:#47635d;cursor:pointer;border:none;justify-self:end;font:20px/1 system-ui'
 panel.prepend(title,close)
 choice.style.cssText='width:100%;background:#f2f6f5;color:#153c35;border:1px solid #dae5e1;border-radius:7px;padding:5px;font:13px system-ui'
 reset.style.cssText='color:#116657;cursor:pointer;justify-self:end;background:transparent;border:none;font:12px system-ui'
 for(const heading of panel.querySelectorAll('strong:not(:first-child)'))
  heading.style.cssText='grid-column:1/-1;border-top:1px solid #e1e9e6;padding-top:9px;font:600 13px system-ui'
 for(const input of Object.values(fields)){
  const row=input.parentElement
  row.style.cssText='display:flex;align-items:center;gap:9px;min-width:0;cursor:pointer;font:13px system-ui;color:#324d48'
  const chip=html(outer,'span')
  chip.style.cssText='display:block;position:relative;width:22px;height:22px;border-radius:7px;overflow:hidden;box-shadow:inset 0 0 0 1px #0001'
  input.style.cssText='position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer'
  input.onfocus=()=>chip.style.outline='2px solid #79b9aa'
  input.onblur=()=>chip.style.outline=''
  chip.append(input);row.prepend(chip)
 }
 panel.style.gridTemplateColumns='1fr 1fr';panel.style.gap='10px 14px'
 const warning=html(outer,'div')
 warning.textContent='部分字色偏浅，在白纸上可能看不清。'
 warning.style.cssText='grid-column:1/-1;color:#97511b;font:12px system-ui'
 panel.append(warning)
 const dismiss=e=>{if(!bar.contains(e.target))toggle(false)}
 outer.addEventListener('pointerdown',dismiss,true)
 collapse(false)
 function repaint(){
  choice.selectedIndex=palette.ink?0:1
  for(const k of Object.keys(fields)){
   fields[k].value=palette[k]
   fields[k].parentElement.style.background=palette[k]
   fields[k].parentElement.parentElement.style.opacity=!tags[k]&&!palette.ink?'0.4':'1'
   if(tags[k])tags[k].style.color=palette[k]
   else fields[k].disabled=!palette.ink
  }
  warning.hidden=!Object.keys(fields).some(k=>{
   if(fields[k].disabled)return false
   const [r,g,b]=palette[k].slice(1).match(/../g).map(hex=>{
    const n=parseInt(hex,16)/255
    return n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4
   })
   return 0.2126*r+0.7152*g+0.0722*b>0.1833
  })
  doc.querySelectorAll('.iw-layer,.iw-wash').forEach(el=>el.remove())
  draw()
 }
 paletteViews.add(repaint)
 repaint()
 function draw(){
  legend.hidden=mode!==2
  buttons.forEach((b,i)=>{b.style.background=i===mode?'#14594e':'transparent';b.style.color=i===mode?'white':'#14594e'})
  for(const p of cache.keys()){
   const page=viewer.getPageView(p)
   if(!page?.div)continue
   let old=page.div.querySelector('.iw-layer')
   if(old?.dataset.mode===String(mode))continue
   old?.remove()
   page.div.querySelector('.iw-wash')?.remove()
   if(!mode||!cache.get(p)?.length||page.viewport.rotation)continue
   const layer=html(doc,'div');layer.className='iw-layer';layer.dataset.mode=mode
   layer.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;mix-blend-mode:'+(mode===1&&!palette.ink?'multiply':'screen')

   // Screen lifts black ink to the role colour without covering white paper.
   const wash=html(doc,'div')
   wash.className='iw-wash'
   wash.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:2;mix-blend-mode:multiply'
   const chunks=cache.get(p)
   const boxes=chunks.flatMap(row=>row.rects)
   for(const row of chunks){
    for(const rect of row.rects){
     const [x,y,X,Y]=rect
     const el=html(doc,'i')
     el.style.cssText='position:absolute;left:'+x/6.12+'%;top:'+y/7.92+'%;width:'+(X-x)/6.12+'%;height:'+(Y-y)/7.92+'%;border-radius:2px;'
     if(palette.ink&&mode===1)el.style.background=palette[row.id%2?'odd':'even']
     else if(mode===1)el.style.background=row.id%2?'#faebd1':'#dbf2ec'
     else {
      el.style.background=palette[row.role]||palette.detail
      if(!palette.ink&&(row.role==='core'||row.role==='link')){
       const tint=el.cloneNode(false)
       tint.style.background=row.role==='core'?'#e1f2ec':'#ffe1bd'
       wash.append(tint)
      }
     }
     if(palette.ink||mode===2){
      const [l,t,r,b]=inkBounds(rect,boxes)
      Object.assign(el.style,{left:l/6.12+'%',top:t/7.92+'%',width:(r-l)/6.12+'%',height:(b-t)/7.92+'%',borderRadius:'0'})
     }
     layer.append(el)
    }
   }
   page.div.append(layer)
   if(mode===2&&!palette.ink)page.div.append(wash)
  }
 }
 function hit(e){
  const el=e.target.closest?.('.page')
  if(disabled||closed||!el||!mode||!['pointer','highlight'].includes(v._tool.type))return
  const p=Number(el.dataset.pageNumber),b=el.getBoundingClientRect()
  if(!p||viewer.getPageView(p-1).viewport.rotation)return
  const x=(e.clientX-b.left)*612/b.width,y=(e.clientY-b.top)*792/b.height
  const [l,bot,right,top]=v._pdfPages[p-1]?.viewBox||[0,0,612,792]
  const inside=([a,t,c,d])=>x>=a&&x<=c&&y>=t&&y<=d
  if(ir._state.annotations.some(a=>a.position.pageIndex===p-1&&a.position.rects?.some(([a,t,c,d])=>inside([(a-l)*612/(right-l),(top-d)*792/(top-bot),(c-l)*612/(right-l),(top-t)*792/(top-bot)]))))return
  return rows.find(r=>r.page===p&&r.rects.some(inside))
 }
 function select(group,pen=false){if(closed||disabled||!mode||!group.length)return
  const pageIndex=group[0].page-1,page=v._pdfPages[pageIndex]
  const rects=group.flatMap(r=>r.pdf)
  const anchorOffset=group[0].start,headOffset=group.at(-1).end
  const text=group.map(r=>r.text).join(' ')
  const sortIndex=[pageIndex,anchorOffset,Math.floor(page.viewBox[3]-rects[0][3])].map((n,i)=>String(n).padStart(i===1?6:5,'0')).join('|')
  const ranges=Components.utils.cloneInto([{pageIndex,position:{pageIndex,rects},anchor:true,head:true,anchorOffset,headOffset,sortIndex,text,collapsed:false}],r._iframeWindow)
  if(pen){
   const ann=v._getAnnotationFromSelectionRanges(ranges,'highlight',v._tool.color||'#ffd400')
   return ir._annotationManager.addAnnotation(ann)
  }
  v._setSelectionRanges(ranges);v._render()
  return ranges
 }
 const events=[]
 function listen(type,fn){doc.addEventListener(type,fn,true);events.push([type,fn])}
 listen('pointerdown',e=>{
  const row=hit(e)
  down=e.button===0&&row?{row,x:e.clientX,y:e.clientY}:null
 },true)
 listen('pointerup',e=>{
  const start=down;down=null
  if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>4||hit(e)!==start.row)return
  const row=start.row
  const group=e.shiftKey&&anchor?.page===row.page?rows.filter(o=>o.page===row.page&&o.id>=Math.min(anchor.id,row.id)&&o.id<=Math.max(anchor.id,row.id)):[row]
  if(!e.shiftKey)anchor=row
  if(lastClick?.row===row)clearTimeout(timer)
  lastClick={row}
  timer=setTimeout(()=>{try{select(group,v._tool.type==='highlight')}catch(e){log(String(e))}},300)
 },true)
 listen('dblclick',e=>{
  const row=hit(e);if(!row)return
  clearTimeout(timer)
  setTimeout(()=>select(rows.filter(o=>o.sid===row.sid),v._tool.type==='highlight'),20)
 },true)
 viewer.eventBus.on('pagerendered',draw)
 viewer.eventBus.on('pagechanging',tick)
 const scale=()=>setTimeout(()=>{if(!closed)draw()},150);viewer.eventBus.on('scalechanging',scale)
 const interval=setInterval(tick,350)
 function stop(){closed=true;paletteViews.delete(repaint);outer.removeEventListener('pointerdown',dismiss,true);
 for(const [type,fn] of events)doc.removeEventListener(type,fn,true)
 viewer.eventBus.off('pagerendered',draw);viewer.eventBus.off('scalechanging',scale)
 doc.querySelectorAll('.iw-layer,.iw-wash').forEach(e=>e.remove())
 outer.defaultView.removeEventListener('unload',stop)
 viewer.eventBus.off('pagechanging',tick);spin?.cancel();seen.delete(r);clearInterval(interval);clearTimeout(timer);bar.remove();cleanup.delete(stop)}
 cleanup.add(stop)
 outer.defaultView.addEventListener('unload',stop,{once:true})

 await tick()
}

