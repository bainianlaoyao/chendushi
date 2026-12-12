'use strict'
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const main=$('main'), head=$('header'), panel=$('#panel'), find=$('#find')
const paths={
  search:'M17 17l5 5M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  moon:'M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  save:'M5 4q0-1 1-1h12q1 0 1 1v17l-7-4-7 4Z',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  list:'M3 5h2m5 0h11M3 12h2m5 0h11M3 19h2m5 0h11',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  read:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M8 12l3 3 5-6',
  filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0m7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  spark:'M10 4Q11 12 18 13Q11 14 10 22Q9 14 2 13Q9 12 10 4ZM19 1v6m-3-3h6',
  close:'M5 5l14 14M19 5 5 19',up:'M5 15l7-7 7 7'
}
const icon=k=>'<svg class="i '+k+'" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const e=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(action,label,body=icon(action),cls='',extra='')=>`<button data-act="${action}" class="${cls}" aria-label="${e(label)}" title="${e(label)}" ${extra}>${body}</button>`
const get=id=>articles.find(a=>a.id===id)
const title=a=>e(a.title.replace(/^《(.+)》$/,'$1'))
const author=a=>e(a.author.split('（')[0])+(a.translator?' · '+e(a.translator)+' 译':'')
const hash=a=>'#'+encodeURIComponent(a.id)
const key='chendushi:public:1'
let prefs={flow:false,saved:[],done:[],visits:[],pos:{},size:20,height:1.95,width:680,theme:'light',list:false}
try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)))}catch{}
let timer, warned=false
function toast(s){clearTimeout(timer);$('#toast').textContent=s;$('#toast').classList.add('on');timer=setTimeout(()=>$('#toast').classList.remove('on'),1800)}
function persist(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{if(!warned)toast('当前浏览器无法保存记录');warned=true}}
const saved=a=>prefs.saved.includes(a.id), done=a=>prefs.done.includes(a.id)
const progress=a=>done(a)?100:Math.min(99,prefs.pos[a.id]?.pct||0)
const partial=a=>!done(a)&&progress(a)>0
const time=a=>a.minutes?'<span class="duration"><i></i>'+icon('clock')+a.minutes+' 分钟</span>':''
const format=a=>a.external?'站外原文':e(a.format)
const picture=a=>`<div class="cover ${a.cover==='tiger'?'gold':''}" data-cover="${a.cover}">${Flow.image(a)}</div>`
const mark=(a,hero=false)=>btn('save',saved(a)?'移出稍后读':'加入稍后读',icon('save'),'bookmark'+(hero?' big':''),`data-id="${e(a.id)}" aria-pressed="${saved(a)}"`)
const finish=a=>btn('read',done(a)?'标为未读':'标为已读',icon('read')+(done(a)?'已读':'标为已读'),'finish',`data-id="${e(a.id)}" aria-pressed="${done(a)}"`)
const bar=n=>`<div class="bar"><b style="transform:scaleX(${n/100})"></b></div>`
const themeBtn=()=>btn('theme',prefs.theme==='dark'?'浅色模式':'深色模式',icon(prefs.theme==='dark'?'sun':'moon'),'mode')
const homeLink='<a class="logo" href="#home">'+brand+'沉读室</a>'
const navs={home:'发现',saved:'稍后读',history:'阅读记录'}
let page,current,category='',scope='',slide=0,picks=[],lastHome=null,busy=false
const recent=()=>prefs.visits.map(get).filter(Boolean)
const library=()=>page==='history'?recent():page==='saved'?prefs.saved.map(get).filter(Boolean):[...articles]
function choose(){
  const next=articles.filter(a=>!done(a)&&!a.external)
  const unique=new Map()
  for(const a of [...recent().filter(partial),...next.filter(a=>saved(a)),...next,...articles.filter(a=>!a.external)]){
    if(unique.size===4)break
    unique.set(a.id,a)
  }
  picks=[...unique.values()]
  slide=0
}
function hero(){
  const a=picks[slide]
  if(!a)return ''
  const resume=partial(a)
  const bg={tiger:'#ffe9b8',turtle:'#b9ddd0',code:'#c7c6fa',sand:'#f7ad8a',train:'#a4c9ec',hat:'#efb6c4',maze:'#a7d4bf',letter:'#f4cd82',memory:'#ffb28b',network:'#c1c1f4',mask:'#d5c1ec',flask:'#bcd7ed'}[a.cover]||'#ffe9b8'
  return `<section class="hero" data-cover="${a.cover}" style="--tint:${bg}"><div class="copy">
  <div class="kicker">${icon(resume?'clock':'spark')}${resume?'继续阅读':done(a)?'值得重读':saved(a)?'稍后读精选':'今日推荐'}</div>
  <h1 class="${a.title.length>16?'long':''}"><a href="${hash(a)}">${title(a)}</a></h1>
  <div class="meta">${author(a)}<i></i>${e(a.label)}${time(a)}</div>
  ${a.dek?'<p>'+e(a.dek)+'</p>':''}
  ${resume?'<div class="resume">'+bar(progress(a))+'已读 '+progress(a)+'% · 剩余约 '+Math.max(1,Math.ceil(a.minutes*(100-progress(a))/100))+' 分钟</div>':''}
  <div class="actions"><a class="primary" href="${hash(a)}">${icon('book')}${resume?'继续阅读':done(a)?'重新阅读':'开始阅读'}</a>${mark(a,true)}</div></div>
  <a class="art-link" href="${hash(a)}" tabindex="-1" aria-label="阅读${title(a)}">${Flow.poster(a)}</a>
  ${picks.length>1?`<div class="flip">${btn('prev','上一篇推荐')}<span>${slide+1} / ${picks.length}</span>${btn('next','下一篇推荐')}</div>`:''}</section>`
}
function card(a){
  return `<article class="card" data-entry="${e(a.id)}"><a href="${hash(a)}">${picture(a)}
    <div class="caption"><div class="meta">${e(a.label)}<i></i>${format(a)}${time(a)}</div>
    <h3>${title(a)}</h3><div class="author">${author(a)}</div>
    ${a.dek?'<p>'+e(a.dek)+'</p>':''}</div></a>${mark(a)}
    <div class="cardfoot">${finish(a)}${partial(a)?'<div class="resume">'+bar(progress(a))+progress(a)+'%</div>':''}</div></article>`
}
function controls(){
  const cats=['',...new Set(library().map(a=>a.category))]
  if(!cats.includes(category))category=''
  return `<div class="filters"><div class="cats">${cats.map(c=>btn('category',c||'全部',e(c||'全部'),'',`data-category="${e(c)}" aria-pressed="${c===category}"`)).join('')}</div>
   <div class="views">${btn('filter','筛选文章',icon('filter')+'<span>'+e(scope||'筛选')+'</span>',scope?'filtered':'')}
   ${btn('layout',prefs.list?'切换为网格':'切换为列表',icon(prefs.list?'grid':'list'))}</div></div>`
}
const tests={'全部状态':()=>true,'未读':a=>!progress(a),'阅读中':partial,'已读':done,'站内全文':a=>!a.external&&a.format.endsWith('全文'),'中文导读':a=>a.format==='中文导读','站外原文':a=>a.external,'10 分钟内':a=>a.minutes&&a.minutes<=10}
function catEdges(){
  const el=$('.cats')
  if(!el)return
  el.classList.toggle('past',el.scrollLeft>2)
  el.classList.toggle('more',el.scrollWidth-el.clientWidth-el.scrollLeft>2)
}
function shelves(animate=false){
  const before=Flow.captureGrid(animate)
  let items=library().filter(a=>(!category||category===a.category)&&(!scope||tests[scope](a)))
  if(page==='home'&&!category&&!scope&&items.length>1&&picks[0])items=items.filter(a=>a!==picks[0]).concat(picks[0])
  const previousLeft=$('.cats')?.scrollLeft||0
  $('#tools').innerHTML=controls()
  $('.cats').scrollLeft=previousLeft
  $('.cats').onscroll=catEdges
  catEdges()
  $('#cards').className='cards'+(prefs.list?' rows':'')
  $('#cards').innerHTML=items.map(card).join('')||`<div class="empty">${scope||category?'没有符合筛选条件的内容':page==='saved'?'点击封面上的书签，把文章留到稍后读。':page==='history'?'打开一篇文章，就能在这里找到它。':'还没有收录文章。'}${scope||category?btn('reset','清除筛选','清除筛选'):'<a href="#home">回到发现</a>'}</div>`
  if(!busy)Flow.grid(before)
  if(!prefs.flow&&animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches)all('.card').slice(0,6).forEach((card,i)=>{
    card.animate([{opacity:.25,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:220,delay:i*28,fill:'backwards',easing:'ease-out'})
  })
}
function listing(){
  head.className=''
  head.innerHTML=`<div class="wrap top">${homeLink}<nav>${Object.entries(navs).map(([k,v])=>`<a href="#${k}" class="${k===page?'active':''}">${v}</a>`).join('')}</nav>
  <div class="actions">${Flow.button()}${btn('search','搜索',icon('search')+'<span>搜索</span><kbd>⌘ K</kbd>','searchbox')}${themeBtn()}</div></div>`
  main.className='wrap'
  main.innerHTML=(page==='home'?'<div id="spot">'+hero()+'</div>':'<h1 class="pagetitle">'+navs[page]+' <small>'+library().length+'</small></h1>')+'<div id="tools"></div><div id="cards"></div>'
  shelves()
}
function similar(a){
  const rank=b=>Number(b.category===a.category)*5+Number(b.author===a.author)*3+Number(b.label===a.label)*2+Number(saved(b))+Number(b.topic===a.topic&&!!a.topic)
  return articles.filter(b=>b!==a&&!b.external&&!done(b)).sort((x,y)=>rank(y)-rank(x)).slice(0,2)
}
function short(a){
  return `<a class="short" href="${hash(a)}">${picture(a)}<div><strong>${title(a)}</strong><div class="meta">${e(a.label)}<i></i>${format(a)}${time(a)}</div></div>${icon('next')}</a>`
}
function reader(a){
  const dest=lastHome?.page||'home'
  head.className='reading'
  head.innerHTML=`<div class="top wrap"><a class="back" href="#${dest}">${icon('prev')}${navs[dest]}</a><div class="status"><span>${title(a)}</span><strong id="percent"></strong></div><div class="actions">
  ${Flow.button()}${a.external?'':btn('settings','阅读设置','Aa','aa')}${themeBtn()}${mark(a)}${finish(a)}</div></div>${a.external?'':bar(0)}`
  prefs.visits=[a.id,...prefs.visits.filter(id=>id!==a.id)]
  persist()
  const refs=[[a.source,a.url],...(a.links||[])].map(([label,url])=>`<a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a>`).join('')
  const next=similar(a)
  main.className='reader'
  main.innerHTML=`<div class="intro">${Flow.print(a)}<div class="meta">${e(a.label)}<i></i>${format(a)}${time(a)}</div>
   <h1>${title(a)}</h1>${a.original?'<em>'+e(a.original)+'</em>':''}
   <div class="by">${e(a.author)}${a.translator?' · '+e(a.translator)+' 译':''} · ${e(a.published||a.date)}</div></div>
   ${a.format==='中文导读'&&a.timing?'<div class="timing">'+e(a.timing)+' · <a href="#sources">'+e(a.source)+'</a></div>':''}
   ${a.external?'':'<div class="prose">'+a.body+'</div>'}
   <div class="after">
   ${(a.notes||[]).map(([h,p])=>`<details><summary>${e(h)}</summary><p>${e(p)}</p></details>`).join('')}
   ${a.question?`<aside><b>读后想一想</b><p>${e(a.question)}</p></aside>`:''}
   <div id="sources" class="refs"><b>${a.external?'原文入口':'出处与延伸阅读'}</b>${refs}</div>
   <div class="end">${finish(a)}${a.external?'':btn('top','回到开头',icon('up')+'回到开头')}</div>
   ${next.length?'<h2>接着读</h2>'+next.map(short).join(''):''}</div>`
  Flow.readerTools(a)
  all('.prose a').forEach(el=>{if(!el.getAttribute('href').startsWith('#')){el.target='_blank';el.rel='noreferrer'}})
  all('.prose img').forEach(el=>el.addEventListener('load',()=>{if(current===a)track(false)}))
}
function position(){
  const body=$('.prose')
  if(!body)return null
  const top=head.offsetHeight+25
  const blocks=[...body.children]
  let lo=0, hi=blocks.length
  while(lo<hi){
    const mid=(lo+hi)>>1
    if(blocks[mid].getBoundingClientRect().top<=top)lo=mid+1
    else hi=mid
  }
  const index=lo-1
  const box=blocks[index]?.getBoundingClientRect()
  const rect=body.getBoundingClientRect()
  const pct=scrollY<5?0:Math.max(1,Math.min(100,Math.round(100*scrollY/Math.max(1,scrollY+rect.bottom-innerHeight+24))))
  return {pct,index,within:box?(top-box.top)/Math.max(1,box.height):0,y:scrollY}
}
function restore(pos){
  let y=pos?.y||0
  const block=$('.prose')?.children[pos?.index]
  if(block){
    const rect=block.getBoundingClientRect()
    y=scrollY+rect.top+rect.height*pos.within-head.offsetHeight-25
  }
  window.scrollTo({top:y,behavior:'instant'})
}
function track(write=true){
  if(!current||current.external||busy)return
  const pos=position(), n=pos.pct
  if($('#percent').textContent!==n+'%'){
    $('#percent').textContent=n+'%'
    $('.scrub')?.setAttribute('aria-label','阅读进度 '+n+'%，跳转阅读位置')
  }
  Flow.progress(n,pos.index)
  $('header .bar b').style.transform='scaleX('+n/100+')'
  if(write&&!done(current)){
    prefs.pos[current.id]=pos
    clearTimeout(savePosition)
    savePosition=setTimeout(persist,140)
  }
}
function style(){
  document.documentElement.dataset.theme=prefs.theme
  for(const [k,v] of Object.entries({size:prefs.size+'px',height:prefs.height,width:prefs.width+'px'}))document.documentElement.style.setProperty('--'+k,v)
}
function settings(){
  const row=(key,label,values,names)=>'<div class="option"><b>'+label+'</b><div>'+values.map((v,i)=>btn('set',names[i],names[i],'',`data-k="${key}" data-val="${v}" aria-pressed="${prefs[key]===v}"`)).join('')+'</div></div>'
  panel.innerHTML='<div class="dialogtop">阅读设置'+btn('close','关闭')+'</div>'+
  row('size','字号',[16,18,20,22,24,28],['16','18','20','22','24','28'])+
  row('height','行距',[1.65,1.95,2.25],['紧凑','适中','宽松'])+
  row('width','行宽',[570,680,800],['窄','适中','宽'])+
  row('theme','外观',['light','paper','dark'],['明亮','纸张','夜间'])
  if(!panel.open)panel.showModal()
  Flow.dialog(panel)
}
function filterPanel(){
  panel.innerHTML='<div class="dialogtop">筛选文章'+btn('close','关闭')+'</div><div class="choices">'+Object.keys(tests).map(k=>btn('scope',k,k,'',`data-key="${k}" aria-pressed="${k===(scope||'全部状态')}"`)).join('')+'</div>'
  panel.showModal();Flow.dialog(panel)
}
function search(){
  const q=$('input').value.trim().toLowerCase()
  const items=articles.filter(a=>[a.title,a.author,a.translator,a.topic,a.category,a.dek,a.body.replace(/<[^>]*>/g,'')].join(' ').toLowerCase().includes(q))
  $('#results').innerHTML=items.map(short).join('')||'<p>没有找到匹配的文章</p>'
  find.scrollTop=0;Flow.search()
}
function fitSearch(){
  if(find.open)find.style.setProperty('--visible-height',(window.visualViewport?.height||innerHeight)+'px')
}
window.visualViewport?.addEventListener('resize',fitSearch)
function openSearch(){
  if(panel.open)return
  $('input').value='';search();find.showModal();fitSearch();$('input').focus();Flow.dialog(find)
}
$('input').oninput=search
for(const d of [find,panel])d.onclick=ev=>{
  if(ev.target!==d)return
  const r=d.getBoundingClientRect()
  if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)d.close()
}
function flip(dir){
  if(picks.length<2)return
  slide=(slide+dir+picks.length)%picks.length
  if(prefs.flow){Flow.flip(dir);return}
  $('#spot').innerHTML=hero()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    for(const el of all('.copy,.poster'))el.animate([{opacity:0,translate:dir*18+'px 0'},{opacity:1,translate:'0 0'}],{duration:370,easing:'cubic-bezier(.2,.75,.2,1)'})
  }
}
let touch
function release(){
  if(touch?.axis==='x')Flow.drag(0)
  touch=null
}
main.ontouchcancel=release
main.ontouchstart=ev=>{
  release()
  if(picks.length<2||ev.touches.length!==1||!ev.target.closest('.hero')||ev.target.closest('button'))return
  const {clientX:x,clientY:y}=ev.touches[0]
  if(x<18||x>innerWidth-18)return
  touch={x,y,time:ev.timeStamp}
}
main.ontouchmove=ev=>{
  if(!touch)return
  const dx=ev.touches[0].clientX-touch.x,dy=ev.touches[0].clientY-touch.y
  if(!touch.axis&&Math.max(Math.abs(dx),Math.abs(dy))>=8){
    if(Math.abs(dx)<Math.abs(dy)*1.35){release();return}
    touch.axis='x'
  }
  if(touch.axis==='x')Flow.drag(dx)
}
main.ontouchend=ev=>{
  if(!touch)return
  const dx=ev.changedTouches[0].clientX-touch.x,dy=ev.changedTouches[0].clientY-touch.y
  const distance=Math.abs(dx),speed=distance/Math.max(1,ev.timeStamp-touch.time)
  if(distance>Math.abs(dy)*1.5&&(distance>=Math.min(innerWidth*.15,65)||distance>28&&speed>.38)){
    flip(dx<0?1:-1)
  }
  release()
}
function toggle(a,act){
  const k=act==='save'?'saved':'done', has=prefs[k].includes(a.id)
  prefs[k]=has?prefs[k].filter(x=>x!==a.id):[a.id,...prefs[k]]
  if(act==='read')delete prefs.pos[a.id]
  persist()
  toast(act==='save'?(has?'已移出稍后读':'已加入稍后读'):(has?'已标为未读':'已标为已读'))
  for(const b of all('button[data-act="'+act+'"]')){
    if(b.dataset.id===a.id)b.outerHTML=act==='save'?mark(a,b.classList.contains('big')):finish(a)
  }
  if(!current){
    if(act==='read'&&page==='home'&&picks[slide]===a){choose();Flow.flip(1)}
    if(scope||page==='saved'||act==='read')shelves(prefs.flow)
  }
}
document.addEventListener('click',ev=>{
  const link=ev.target.closest('a')
  if(link){
    Flow.remember(link)
    find.close()
    if(link.closest('.prose,.timing')&&link.getAttribute('href').startsWith('#')){
      ev.preventDefault();document.getElementById(decodeURIComponent(link.hash.slice(1)))?.scrollIntoView()
    }
    if(link.hash===location.hash&&!link.target&&!current)window.scrollTo(0,0)
    return
  }
  const b=ev.target.closest('button[data-act]')
  if(!b)return
  const {act,id,category:c,key:k,k:option,val}=b.dataset
  switch(act){
    case 'flow':Flow.toggleMode(b);break
    case 'scrub':Flow.scrub();break
    case 'save':case 'read':Flow.signal(b,act);toggle(get(id),act);break
    case 'settings':settings();break
    case 'set':{
      const pos=position()
      prefs[option]=option==='theme'?val:Number(val)
      style();restore(pos);persist();Flow.option(b);$('.mode').outerHTML=themeBtn();track(false);break
    }
    case 'theme':Flow.palette(b,()=>{prefs.theme=prefs.theme==='dark'?'light':'dark';style();persist();b.outerHTML=themeBtn()});break
    case 'top':window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});break
    case 'layout':prefs.list=!prefs.list;persist();shelves(true);break
    case 'search':openSearch();break
    case 'prev':case 'next':flip(act==='next'?1:-1);break
    case 'close':panel.close();break
    case 'filter':filterPanel();break
    case 'scope':scope=k==='全部状态'?'':k;panel.close();shelves(true);break
    case 'category':category=c;shelves(true);$('.cats [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'});break
    case 'reset':category=scope='';shelves(true);break
  }
})
document.onkeydown=ev=>{
 if(!ev.isComposing&&!ev.repeat&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey&&ev.key.toLowerCase()==='m'&&!find.open&&!panel.open&&!ev.target.closest?.('input,textarea,[contenteditable]')){Flow.toggleMode($('.flow-switch'));return}
 if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();openSearch()}
 if(!current&&page==='home'&&!panel.open&&!find.open&&scrollY<230&&['ArrowLeft','ArrowRight'].includes(ev.key))flip(ev.key==='ArrowRight'?1:-1)
}
history.scrollRestoration='manual'
function route(){
  busy=true
  Flow.clear()
  panel.close();find.close()
  const was=current
  release()
  if(!current&&page)lastHome={page,y:scrollY,category,scope,picks,slide}
  const id=location.hash.slice(1)
  current=articles.find(a=>hash(a)===location.hash||'#read/'+encodeURIComponent(a.id)===location.hash)
  page=Object.hasOwn(navs,id)?id:'home'
  document.title=current?current.title+' · 沉读室':'沉读室'
  if(current){
    reader(current)
    restore(done(current)?null:prefs.pos[current.id])
  }else{
    const back=was&&lastHome?.page===page
    category=back?lastHome.category:''
    scope=back?lastHome.scope:''
    if(back&&(lastHome.y>245||lastHome.picks[lastHome.slide]===was&&!done(was))){picks=lastHome.picks;slide=lastHome.slide}
    else choose()
    listing()
    window.scrollTo({top:back?lastHome.y:0,behavior:'instant'})
    const active=$('.cats [aria-pressed=true]')
    if(active)$('.cats').scrollLeft=Math.max(0,active.offsetLeft-30)
    if(id&&!Object.hasOwn(navs,id))toast('这篇文章已不在书架上')
  }
  Flow.enter()
  if(!prefs.flow&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&main.animate){
    main.animate([{opacity:.4,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,.75,.2,1)'})
  }
  busy=false
  track(false)
}
window.onhashchange=()=>Flow.navigate(route)
let frame,savePosition
window.addEventListener('scroll',()=>{
  if(!current||busy)return
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>track())
},{passive:true})
window.addEventListener('pagehide',()=>{track();persist()})
window.addEventListener('resize',()=>current?track(false):catEdges())
Flow.boot()
style()
route()
