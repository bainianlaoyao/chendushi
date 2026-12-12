'use strict'
// The reading room keeps the same routes and content in both modes.
const Flow=(()=>{
  const root=document.documentElement
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const active=()=>prefs.flow&&!reduce.matches
  const glide='cubic-bezier(.2,.8,.18,1)', silk='cubic-bezier(.68,.02,.18,1)'
  let serial=0, transition=null, origin=null, fromHero=false, observer, tracking=null
  let pointerFrame,rail,paragraphs=[],drawing,cardObserver,heroMotion
  const inside=rect=>rect.bottom>0&&rect.top<innerHeight
  function play(el,frames,duration=460,delay=0,easing=glide){
    if(!el?.animate||!active())return
    return el.animate(frames,{duration,delay,easing,fill:'backwards'})
  }
  function rise(el,delay=0,y=14,duration=550){
    return play(el,[{opacity:0,translate:'0 '+y+'px'},{opacity:1,translate:'0 0'}],duration,delay)
  }
  function boot(){
    const url=new URL(location.href)
    const mode=url.searchParams.get('motion')
    if(['on','off'].includes(mode)){
      prefs.flow=mode==='on'
      url.searchParams.delete('motion')
      history.replaceState(history.state,'',url.href)
      persist()
    }
    root.dataset.flow=prefs.flow?'on':'off'
    reduce.addEventListener?.('change',()=>{
      transition?.skipTransition()
      if(reduce.matches){
        stopPointer()
        $('.departing')?.remove()
        document.getAnimations?.().forEach(a=>a.cancel())
      }
      else if(prefs.flow)enter()
    })
    document.addEventListener('pointermove',point,{passive:true})
    document.addEventListener('pointerleave',stopPointer)
    document.addEventListener('pointerdown',ev=>{
      if(!active()||ev.button!==0)return
      const b=ev.target.closest('.primary,.bookmark,.mode,.flip button,.flow-switch,.views button,.finish,.aa')
      if(!b)return
      const ring=document.createElement('span')
      ring.className='touch-ring'
      b.append(ring)
      const ripple=play(ring,[{opacity:.65,scale:.7},{opacity:0,scale:1.25}],480)
      if(ripple)ripple.onfinish=()=>ring.remove()
      setTimeout(()=>ring.remove(),550)
    },{passive:true})
    document.addEventListener('click',unfold,true)
    window.addEventListener('blur',stopPointer)
  }
  function button(){
    const track='<span class="flow-track"><span></span></span>'
    const art='<svg aria-hidden="true" viewBox="0 0 26 26"><path d="M2 14C8 13 11 11 12 3C13 11 16 13 22 14C16 15 13 17 12 25C11 17 8 15 2 14Z"/><path d="M17 5L21 4L22 0L23 4L26 5L23 6L22 10L21 6Z"/></svg>'
    return btn('flow',(prefs.flow?'关闭':'开启')+'流光模式 (M)',art+'<span class="flow-label">流光</span>'+track,'flow-switch','aria-pressed="'+!!prefs.flow+'" aria-keyshortcuts="M"')
  }
  // Each SVG instance needs its own clip paths, including outgoing artwork.
  function image(a){
    const prefix='plate-'+(++serial)+'-'
    const fit=a.cover==='tiger'?'meet':'slice'
    return (illustrations[a.cover]||illustrations.letter)
      .replace(/(id="|href="#|url\(#)([\w-]+)/g,(_,s,n)=>s+prefix+n)
      .replace('<svg ','<svg class="plate" preserveAspectRatio="xMidYMid '+fit+'" aria-hidden="true" focusable="false" ')
  }
  function poster(a){
    const cls='poster'+(a.cover==='tiger'?' tiger':'')
    const light='<svg class="trails" viewBox="0 0 560 332" fill="none"><path pathLength="1" d="M3 249 C80 13 425 -48 557 140"/><path pathLength="1" d="M510 301 C620 25 151 -4 61 162"/></svg>'
    return '<div class="'+cls+'" aria-hidden="true"><div class="aura"></div>'+light+'<div class="scene">'+image(a)+'</div></div>'
  }
  function print(a){return '<div class="print" aria-hidden="true">'+picture(a)+'</div>'}
  function clear(){
    stopPointer()
    observer?.disconnect()
    cardObserver?.disconnect()
    heroMotion?.cancel()
    $('.departing')?.remove()
    $('.leaf-edge')?.remove()
    $('.ink')?.remove()
    rail?.remove()
    paragraphs=[];rail=null
  }
  function toggleMode(b){
    if(!b)return
    const want=!prefs.flow
    wash(b,()=>{
      const p=current?position():null
      const anchor=scrollY>180&&!current?all('.card').find(card=>inside(card.getBoundingClientRect())):null
      const offset=anchor?.getBoundingClientRect().top
      const focused=b===document.activeElement
      clear()
      prefs.flow=want;persist()
      root.dataset.flow=want?'on':'off'
      b.outerHTML=button()
      if(focused)$('.flow-switch').focus({preventScroll:true})
      // The artwork never unmounts. End pending entrances without replaying
      // the whole page while the iris is revealing the new appearance.
      if(!want){
        main.getAnimations?.({subtree:true}).forEach(a=>a.cancel())
        const h=$('.hero h1 a[aria-label]')
        if(h)h.textContent=h.getAttribute('aria-label')
        all('.in-frame').forEach(el=>el.classList.remove('in-frame'))
      }
      if(current){
        readerTools(current)
        restore(p)
        track(false)
      }
      if(anchor)window.scrollBy(0,anchor.getBoundingClientRect().top-offset)
      if(want&&!current&&active()){
        watchHero()
        grid(null,true)
      }
    },true)
  }
  // A single expanding iris for changes of palette. No clone of article content.
  function wash(b,update,mode=false){
    if(reduce.matches||(!mode&&!prefs.flow)||!document.startViewTransition){update();return}
    const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
    root.style.setProperty('--iris-x',x+'px')
    root.style.setProperty('--iris-y',y+'px')
    root.style.setProperty('--radius',Math.ceil(Math.hypot(Math.max(innerWidth-x,x),Math.max(innerHeight-y,y)))+'px')
    start('iris',update)
  }
  function start(type,update){
    transition?.skipTransition()
    root.dataset.scene=type
    let t
    try{t=document.startViewTransition(update)}
    catch{delete root.dataset.scene;all('.shared-plate').forEach(n=>n.classList.remove('shared-plate'));update();return}
    transition=t
    t.finished.finally(()=>{
      if(transition!==t)return
      transition=null
      delete root.dataset.scene
      all('.shared-plate').forEach(n=>n.classList.remove('shared-plate'))
    }).catch(()=>{})
  }
  function remember(link){
    if(!active()||link.target||!link.hash)return
    const unit=link.closest('.hero,.card,.short')
    origin=unit?.querySelector('.poster,.cover')
  }
  function share(el){
    if(!el?.isConnected)return false
    const r=el.getBoundingClientRect()
    if(r.width&&r.top>=0&&r.top<innerHeight-25){
      el.classList.add('shared-plate')
      return true
    }
    return false
  }
  function navigate(render){
    const next=articles.find(a=>hash(a)===location.hash)
    if(!active()||!document.startViewTransition){origin=null;render();return}
    const back=current&&!next
    const prev=current
    if(!current&&next)fromHero=!!origin?.matches('.poster')
    const old=back?$('.print .cover'):origin
    origin=null
    all('.shared-plate').forEach(n=>n.classList.remove('shared-plate'))
    const shared=share(old)
    start(back?'back':next?'read':'library',()=>{
      render()
      if(!shared)return
      if(!back)share($('.print .cover'))
      else{
        const card=all('.card').find(n=>n.dataset.entry===prev.id)?.querySelector('.cover')
        const heroMatch=picks[slide]===prev&&$('.poster')
        if(!(fromHero&&share(heroMatch))&&!share(card))share(heroMatch)
      }
    })
  }
  function watchHero(){
    observer?.disconnect()
    const el=$('.hero')
    if(!el)return
    if('IntersectionObserver' in window){
      observer=new IntersectionObserver(([entry])=>{
        el.classList.toggle('resting',!entry.isIntersecting)
      })
      observer.observe(el)
    }
  }
  function enter(){
    if(!active())return
    const delay=root.dataset.scene==='iris'?155:0
    if(current){
      if(scrollY<40){
        rise($('.intro .meta'),delay+50)
        rise($('.intro h1'),delay+85,20)
        rise($('.intro em'),delay+115)
        rise($('.intro .by'),delay+145)
        if(!root.dataset.scene)rise($('.print'),delay+70,22,680)
      }
      rise($('.prose')||$('.after'),delay+90,0,430)
    }else{
      discover($('#spot .hero'),1,delay)
      rise($('.pagetitle'),delay)
      rise($('.filters'),delay+90,9)
      grid(null)
      watchHero()
    }
  }
  // Segment only display titles. No wrapping spans or motion in article text.
  function discover(el,dir,delay=0){
    if(!el||!active())return
    const h=el.querySelector('h1 a')
    const text=h.textContent
    const chunks=text.match(/[A-Za-z0-9.’-]+\s*|.\s*/gu)||[]
    if(chunks.length<32){
      h.textContent=''
      h.setAttribute('aria-label',text)
      chunks.forEach((s,i)=>{
        const glyph=document.createElement('span')
        glyph.className='glyph'
        glyph.setAttribute('aria-hidden','true')
        glyph.textContent=s
        h.append(glyph)
        play(glyph,[{opacity:0,transform:'translateY(.45em) rotate('+(-3*dir)+'deg)'},{opacity:1,transform:'none'}],540,delay+38+i*Math.min(33,290/chunks.length))
      })
    }else rise(h.parentElement,delay+45,16)
    rise(el.querySelector('.kicker'),delay,9,460)
    rise(el.querySelector('.meta'),delay+125)
    rise(el.querySelector('p'),delay+172)
    rise(el.querySelector('.resume'),delay+205)
    rise(el.querySelector('.actions'),delay+235)
    play(el.querySelector('.scene'),[{opacity:0,transform:'translate('+dir*32+'px,10px) scale(.97)'},{opacity:1,transform:'none'}],700,delay+32)
  }
  function drag(dx){
    const el=$('#spot .hero:not(.departing)')
    if(!el||!active())return
    el.classList.toggle('pulling',!!dx)
    el.style.setProperty('--pull',Math.tanh(dx/126)*31+'px')
  }
  function flip(dir){
    const stage=$('#spot')
    if(!stage)return
    const old=stage.querySelector('.hero:not(.departing)')
    const focused=old?.querySelector('.flip :focus')?.dataset.act
    const before=stage.getBoundingClientRect().height
    heroMotion?.cancel()
    stopPointer()
    stage.querySelector('.departing')?.remove()
    stage.querySelector('.leaf-edge')?.remove()
    // Keep the outgoing SVG connected so its entrance animation never restarts.
    if(old){
      old.classList.add('departing')
      old.inert=true
      old.setAttribute('aria-hidden','true')
      old.style.height=before+'px'
    }
    stage.insertAdjacentHTML('afterbegin',hero())
    const next=stage.querySelector('.hero:not(.departing)')
    if(focused)next?.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true})
    if(!next||!active()){old?.remove();return}
    const after=stage.getBoundingClientRect().height
    const mobile=matchMedia('(max-width: 680px)').matches
    const duration=mobile?375:505
    if(old){
      // One opaque moving edge separates the two pages. Text never crossfades.
      const cut=dir>0?'inset(0 100% 0 0)':'inset(0 0 0 100%)'
      const edge=document.createElement('div')
      edge.className='leaf-edge'
      stage.append(edge)
      const easing='cubic-bezier(.36,.06,.17,1)'
      const away=play(old,[{clipPath:'inset(0 0 0 0)'},{clipPath:cut}],duration,0,easing)
      const start=dir*50+'%'
      play(edge,[{translate:start,opacity:0},{opacity:1,offset:.18},{translate:(-dir*50)+'%',opacity:0}],duration,0,easing)
      play(old.querySelector('.scene'),[{transform:'none'},{transform:'translateX('+(-25*dir)+'px) scale(.98)'}],duration)
      function finish(){old.remove();edge.remove()}
      if(away)away.onfinish=away.oncancel=finish
      else finish()
    }
    if(Math.abs(before-after)>1)heroMotion=play(stage,[{height:before+'px'},{height:after+'px'}],duration+45,0,silk)
    discover(next,dir,0)
    watchHero()
  }
  // Measure just the elements visible before a filter or layout change.
  function captureGrid(animate){
    if(!active()||!animate)return null
    const records=new Map()
    for(const card of all('.card')){
      if(!inside(card.getBoundingClientRect()))continue
      records.set(card.dataset.entry,['.cover','h3','.bookmark'].map(s=>card.querySelector(s).getBoundingClientRect()))
    }
    return {records,selected:$('.cats [aria-pressed=true]')?.getBoundingClientRect()}
  }
  function moveFrom(el,rect,resize=false){
    if(!el||!rect)return
    const to=el.getBoundingClientRect()
    if(!to.width||!to.height)return
    const x=rect.left-to.left,y=rect.top-to.top
    const scale=resize?'scale('+rect.width/to.width+','+rect.height/to.height+')':''
    return play(el,[{transformOrigin:'0 0',transform:'translate('+x+'px,'+y+'px) '+scale},{transformOrigin:'0 0',transform:'none'}],530,0,'cubic-bezier(.26,.72,.2,1)')
  }
  function grid(before,quiet=false){
    if(!active())return
    cardObserver?.disconnect()
    const selected=$('.cats [aria-pressed=true]')
    // Keep the label stationary as the selection moves behind it.
    if(before?.selected&&selected){
      const ink=document.createElement('span')
      ink.className='ink'
      selected.prepend(ink)
      moveFrom(ink,before.selected,true)
    }
    const show=(card,i)=>{
      const record=before?.records.get(card.dataset.entry)
      if(record){
        moveFrom(card.querySelector('.cover'),record[0],true)
        moveFrom(card.querySelector('h3'),record[1])
        moveFrom(card.querySelector('.bookmark'),record[2])
        for(const el of card.querySelectorAll('.meta,.author,.caption p,.cardfoot'))rise(el,110,6,300)
      }else{
        const delay=before?35:root.dataset.scene==='iris'?220:60
        rise(card,delay+Math.min(i,4)*56,23,620)
      }
    }
    const coarse=matchMedia('(hover: none)').matches
    if('IntersectionObserver' in window)cardObserver=new IntersectionObserver(entries=>{
      let i=0
      for(const entry of entries){
        if(!entry.isIntersecting||!entry.target.isConnected)continue
        cardObserver.unobserve(entry.target)
        if(coarse)entry.target.classList.add('in-frame')
        rise(entry.target,(i++%3)*48,16,490)
      }
    },{rootMargin:'0px 0px 18px 0px'})
    let i=0
    for(const card of all('.card')){
      const rect=card.getBoundingClientRect()
      if(inside(rect)){
        if(coarse)card.classList.add('in-frame')
        if(!quiet)show(card,i++)
      }
      else if(rect.top>=innerHeight)cardObserver?.observe(card)
    }
    rise($('.empty'))
  }
  // Only animate the active surface. Use compositor transforms for depth.
  function stopPointer(){
    cancelAnimationFrame(pointerFrame)
    if(!tracking)return
    tracking.classList.remove('following')
    for(const p of ['--px','--py','--mx','--my'])tracking.style.removeProperty(p)
    tracking=null
  }
  function point(ev){
    if(!active()||ev.pointerType==='touch')return
    const target=ev.target.closest('.hero:not(.departing),.card .cover,.primary,.card .caption')
    const surface=target?.closest('.hero')||target?.closest('.card')?.querySelector('.cover')
    if(surface!==tracking)stopPointer()
    if(!surface)return
    tracking=surface
    cancelAnimationFrame(pointerFrame)
    pointerFrame=requestAnimationFrame(()=>{
      const area=surface.getBoundingClientRect()
      if(!area.width||!area.height)return
      const x=Math.min(1,Math.max(0,(ev.clientX-area.left)/area.width))
      const y=Math.min(1,Math.max(0,(ev.clientY-area.top)/area.height))
      surface.style.setProperty('--px',(x*2-1).toFixed(3))
      surface.style.setProperty('--py',(y*2-1).toFixed(3))
      surface.style.setProperty('--mx',x*100+'%')
      surface.style.setProperty('--my',y*100+'%')
      surface.classList.add('following')
    })
  }
  function signal(b,action){
    if(!active())return
    const adding=b.getAttribute('aria-pressed')==='false'
    const box=b.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2
    const effect=document.createElement('div')
    effect.className='flare'
    effect.style.left=x+'px';effect.style.top=y+'px'
    document.body.append(effect)
    for(let i=0;i<8;i++){
      const a=Math.PI*i/4+.18
      const piece=document.createElement('i')
      effect.append(piece)
      const dist=i%2===0?29:39
      const offset=n=>'translate('+(Math.cos(a)*n)+'px,'+(Math.sin(a)*n)+'px) rotate('+a+'rad)'
      play(piece,[{transform:offset(adding?9:29)+' scale(0)',opacity:0},{opacity:1,offset:.2},{transform:offset(adding?dist:12)+' scale(.25)',opacity:0}],540,i%3*20)
    }
    const target=$('nav a[href="#saved"]')
    if(adding&&action==='save'&&target&&inside(target.getBoundingClientRect())){
      const dest=target.getBoundingClientRect()
      const dx=dest.left+dest.width/2-x,dy=dest.bottom-y
      const token=document.createElement('b')
      token.innerHTML=icon('save')
      effect.append(token)
      const anim=play(token,[{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'translate('+dx*.38+'px,'+(dy*.5-36)+'px) scale(.87) rotate(-12deg)',offset:.44},{opacity:0,transform:'translate('+dx+'px,'+dy+'px) scale(.22)'}],620,35,'cubic-bezier(.4,.1,.18,1)')
      if(anim)anim.onfinish=()=>play(target,[{scale:1},{scale:1.1,color:'var(--accent)'},{scale:1}],400)
    }
    setTimeout(()=>effect.remove(),790)
  }
  function option(b){
    const row=b.parentElement
    if(active()){
      const old=row.querySelector('[aria-pressed=true]')
      const previous=old?.getBoundingClientRect()
      if(previous&&old!==b){
        const ink=document.createElement('span')
        ink.className='setting-ink'
        b.prepend(ink)
        const anim=moveFrom(ink,previous,true)
        if(anim)anim.onfinish=anim.oncancel=()=>ink.remove()
        else ink.remove()
      }
    }
    for(const el of row.children)el.setAttribute('aria-pressed',el===b)
  }
  // A drag on the sheet heading can dismiss it. The preview, slider and
  // content beneath the heading keep their usual touch and scroll behavior.
  function sheetHandle(handle){
    let drag
    handle.onpointerdown=ev=>{
      if(!ev.isPrimary||ev.button||ev.target.closest('button')||!matchMedia('(max-width: 680px)').matches)return
      handle.setPointerCapture(ev.pointerId)
      drag={start:ev.clientY,time:ev.timeStamp,dy:0}
      panel.classList.add('dragging')
    }
    handle.onpointermove=ev=>{
      if(!drag)return
      drag.dy=Math.max(0,ev.clientY-drag.start)
      if(active())panel.style.translate='0 '+drag.dy+'px'
    }
    handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=ev=>{
      if(!drag)return
      const {time,dy}=drag
      drag=null
      panel.classList.remove('dragging')
      panel.style.removeProperty('translate')
      if(ev.type==='pointerup'&&(dy>85||dy>30&&dy/Math.max(1,ev.timeStamp-time)>.45))panel.close()
    }
  }
  function dialog(el){
    if(el===panel){
      const handle=panel.querySelector('.dialogtop')
      handle.id='sheet-title'
      panel.setAttribute('aria-labelledby',handle.id)
      sheetHandle(handle)
    }
    if(!active())return
    if(!matchMedia('(max-width: 680px)').matches)
      play(el,[{opacity:0,transform:'translateY(16px) scale(.977)'},{opacity:1,transform:'none'}],350)
    el.querySelectorAll('.option,.choices button').forEach((n,i)=>rise(n,35+22*i,8,305))
  }
  function search(){
    if(!active())return
    all('#results .short').slice(0,5).forEach((n,i)=>rise(n,i*23,7,290))
  }
  function unfold(event){
    const summary=event.target.closest('summary')
    if(!summary||!active())return
    event.preventDefault()
    const box=summary.parentNode
    if(box.dataset.moving)return
    const closing=box.open
    const before=box.offsetHeight
    box.open=!closing
    const after=box.offsetHeight
    box.open=true
    box.dataset.moving='1'
    const anim=play(box,[{height:before+'px'},{height:after+'px'}],closing?270:395)
    if(!closing)rise(box.querySelector('p'),60,9,310)
    function finish(){box.open=!closing;delete box.dataset.moving}
    if(anim)anim.onfinish=anim.oncancel=finish
    else finish()
  }

  // The side index is a map of real paragraphs. No autoplay or scroll hijacking.
  function readerTools(a){
    const percent=$('#percent')
    if(!percent||a.external)return
    if(!prefs.flow){
      const target=percent.closest('.scrub')||percent
      target.outerHTML='<strong id="percent"></strong>'
      return
    }
    paragraphs=[...$('.prose').children]
    if(!paragraphs.length)return
    percent.outerHTML=btn('scrub','跳转阅读位置','<strong id="percent"></strong>','scrub')
    if(paragraphs.length<4)return
    rail=document.createElement('div')
    rail.className='reading-map'
    rail.innerHTML='<div class="marks"></div><div class="reading-preview"></div>'
    document.body.append(rail)
    const count=Math.min(50,paragraphs.length)
    const marks=rail.firstChild
    for(let j=0;j<count;j++){
      const i=Math.round(j*(paragraphs.length-1)/(count-1))
      const mark=document.createElement('button')
      mark.dataset.index=i
      mark.type='button'
      mark.tabIndex=-1
      mark.ariaLabel='跳到第 '+(i+1)+' 段'
      mark.style.setProperty('--length',Math.min(23,7+Math.sqrt(paragraphs[i].textContent.length)*1.4)+'px')
      marks.append(mark)
    }
    marks.onpointermove=event=>{
      const hit=event.target.closest('button')
      if(!hit||hit===drawing)return
      drawing=hit
      const i=+hit.dataset.index
      const preview=rail.lastChild
      preview.textContent=(i+1)+' / '+paragraphs.length+'　'+excerpt(i)
      preview.style.top=(hit.offsetTop+hit.offsetHeight/2)+'px'
      ;[...marks.children].forEach(n=>{
        const d=(n.offsetTop-hit.offsetTop)/23
        n.style.setProperty('--stretch',(1+1.25*Math.exp(-d*d)).toFixed(2))
      })
    }
    marks.onpointerleave=()=>{
      drawing=null
      for(const el of marks.children)el.style.removeProperty('--stretch')
    }
    marks.onclick=event=>{
      const hit=event.target.closest('button')
      if(hit)jump(+hit.dataset.index)
    }
  }
  function excerpt(i){
    const s=paragraphs[i].textContent.trim()||paragraphs[i].querySelector('img')?.alt||'插图'
    return s.length>62?s.slice(0,62)+'…':s
  }
  function jump(i){
    const top=paragraphs[i].getBoundingClientRect().top+scrollY-head.offsetHeight-21
    const long=Math.abs(scrollY-top)>innerHeight*1.3
    window.scrollTo({top,behavior:active()&&!long?'smooth':'instant'})
    play(paragraphs[i],[{backgroundColor:'transparent'},{backgroundColor:'#f09f4d30'},{backgroundColor:'transparent'}],950,long?0:275)
  }
  function scrub(){
    const n=paragraphs.length
    if(!n)return
    const start=Math.max(0,position()?.index??0)
    panel.innerHTML='<div class="dialogtop">阅读位置'+btn('close','关闭')+'</div><section class="seeker"><div class="peek"><strong></strong><p></p></div><div class="dial">'+btn('step-back','上一段',icon('prev'))+'<input aria-label="选择段落" type="range" min="0" max="'+(n-1)+'" value="'+start+'">'+btn('step-ahead','下一段',icon('next'))+'</div><button class="go">跳到这里</button></section>'
    const field=panel.querySelector('input')
    const [prev,next]=panel.querySelectorAll('.dial button')
    for(const [button,delta] of [[prev,-1],[next,1]])button.onclick=()=>{
      field.value=Number(field.value)+delta
      field.oninput()
      rise(panel.querySelector('.peek p'),0,delta*4,170)
    }
    field.oninput=()=>{
      const i=+field.value
      const label='第 '+(i+1)+' 段 / 共 '+n+' 段'
      field.setAttribute('aria-valuetext',label)
      field.style.setProperty('--fraction',(i/Math.max(1,n-1)*100)+'%')
      panel.querySelector('strong').textContent=label
      panel.querySelector('p').textContent=excerpt(i)
      prev.disabled=i===0
      next.disabled=i===n-1
    }
    field.oninput()
    panel.querySelector('.go').onclick=()=>{panel.close();jump(+field.value)}
    panel.showModal();dialog(panel)
  }
  function progress(pct,index){
    if(!prefs.flow)return
    const dial=$('.scrub')
    dial?.style.setProperty('--arc',pct*3.6+'deg')
    if(!rail)return
    if(pct===100)index=paragraphs.length-1
    if(rail.dataset.index===String(index))return
    rail.dataset.index=index
    const currentMark=Math.round(Math.max(0,index)*(rail.firstChild.childElementCount-1)/(paragraphs.length-1))
    ;[...rail.firstChild.children].forEach((mark,i)=>{
      mark.classList.toggle('past',i<currentMark)
      mark.classList.toggle('here',i===currentMark)
    })
  }
  return {boot,button,image,poster,print,clear,toggleMode,palette:wash,navigate,remember,enter,
    flip,drag,captureGrid,grid,signal,option,dialog,search,readerTools,progress,scrub}
})()
