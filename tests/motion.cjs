// After building, run with Node 22+ and jsdom 26. DOM tests use a synthetic
// paragraph layout, independent of browser rasterization and frame timing.
const { JSDOM } = require('jsdom')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const read = name => fs.readFileSync('dist/' + name, 'utf8')
async function suite(reduced,native){
 const dom=new JSDOM(read('index.html'),{url:'https://example.com/?motion=on',runScripts:'outside-only',pretendToBeVisual:true})
 const w=dom.window
 const errors=[], animations=[]
 const d=w.document, $=q=>d.querySelector(q), all=q=>[...d.querySelectorAll(q)]
 const click=q=>{assert.ok($(q),q);$(q).click();assert.deepEqual(errors,[])}
 w.addEventListener('error',ev=>errors.push(ev.message))
 const media={matches:reduced,addEventListener(k,fn){this.fn=fn}}
 w.matchMedia=q=>q.includes('reduce')?media:{matches:false}
 w.Element.prototype.getBoundingClientRect=function(){
   const top=200-w.scrollY+90*[...this.parentNode?.children||[]].indexOf(this)
   return {top,height:80,bottom:top+80,left:120,width:180}
 }
 w.Element.prototype.scrollIntoView=()=>{}
 w.scrollTo=opts=>{w.scrollY=opts.top}
 w.scrollBy=(x,y)=>{w.scrollY+=y}
 w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
 w.HTMLDialogElement.prototype.close=function(){this.open=false}
 w.Element.prototype.animate=function(keys,opts){
   const a={keys,opts,cancel(){this.oncancel?.()}}
   animations.push(a)
   return a
 }
 let transitions=0
 if(native)d.startViewTransition=fn=>{
   transitions++
   const finished=Promise.resolve().then(fn)
   return {finished,skipTransition(){}}
 }
 for(const script of all('script[src]'))require('node:vm').runInContext(read(script.getAttribute('src').replace(/^\.\//,''))+';'+(script.src.endsWith('/app.js')?'window.api={track,route,position}':''),dom.getInternalVMContext())
 const next=async()=>{await new Promise(r=>setImmediate(r));assert.deepEqual(errors,[])}
 const route=async id=>{
   w.history.replaceState({},'', '#'+id)
   w.onhashchange()
   await next()
 }
 assert.equal(d.documentElement.dataset.flow,'on')
 assert.equal(w.location.search,'')
 const firstHref=$('.hero .primary').hash
 assert.ok(firstHref)
 const longId=JSON.parse(read('library.js').slice('const articles='.length)).find(a=>a.body.split('<p>').length>25).id
 const cards=all('.card').length
 assert.ok(cards>0)
 const checkSVG=()=>{
   const ids=all('[id]').map(x=>x.id)
   assert.equal(ids.length,new Set(ids).size)
   for(const el of all('use'))assert.ok(ids.includes(el.getAttribute('href').slice(1)))
   for(const el of all('[clip-path]'))assert.ok(ids.includes(el.getAttribute('clip-path').slice(5,-1)))
 }
 for(let i=0;i<12;i++){
   click('.flip [data-act="next"]')
   checkSVG()
   assert.ok(all('.departing').length<=1)
 }
 animations.forEach(a=>a.onfinish?.())
 assert.equal(all('.hero').length,1)
 assert.equal($('.hero .primary').hash,firstHref)
 click('.hero .bookmark')
 click('.mode')
 await next()
 assert.equal(d.documentElement.dataset.theme,'dark')
 click('[data-act="layout"]')
 click('[data-act="layout"]')
 click('.cats button:nth-child(2)')
 click('[data-category=""]')
 assert.equal(all('.card').length,cards)
 await route(longId)
 assert.equal(all('.reading-map').length,1)
 click('.scrub')
 const slider=$('.seeker input')
 slider.value=8
 slider.oninput()
 assert.match($('.seeker strong').textContent,/9 段/)
 click('.go')
 assert.ok(w.scrollY>0)
 assert.equal(w.api.position().index,8)
 w.api.track()
 const savedY=w.scrollY
 for(let i=0;i<4;i++){
   click('.flow-switch');await next()
   assert.equal(all('.scrub').length,0)
   assert.equal(all('.reading-map').length,0)
   assert.equal(all('.print .plate').length,1)
   assert.equal(w.scrollY,savedY)
   d.dispatchEvent(new w.KeyboardEvent('keydown',{key:'m',bubbles:true}))
   await next()
   assert.equal(all('.scrub').length,1)
   assert.equal(all('.reading-map').length,1)
   assert.equal(all('.print').length,1)
   assert.equal(w.scrollY,savedY)
 }
 click('.marks button[data-index="13"]')
 assert.equal(w.api.position().index,13)
 w.api.track()
 await route('home')
 assert.ok($('.card .resume'))
 await route(longId)
 assert.equal(w.api.position().index,13)
 await route('saved')
 assert.equal(all('.card').length,1)
 click('.card .finish')
 click('.card .bookmark')
 assert.equal(all('.card').length,0)
 await route('home')
 const plate=$('.poster .plate')
 click('.flow-switch')
 await next()
 assert.equal($('.poster .plate'),plate)
 assert.equal(all('.card .plate').length,cards)
 assert.equal(all('img[src$=".svg"]').length,0)
 checkSVG()
 assert.equal(JSON.parse(w.localStorage.getItem('chendushi:public:1')).flow,false)
 if(reduced){assert.equal(animations.length,0);assert.equal(transitions,0)}
 else {assert.ok(animations.length>0);assert.ok(!native||transitions>0)}
 assert.deepEqual(errors,[])
 console.log('PASS', {reduced,native,cards,transitions,animations:animations.length})
 w.close()
}
;(async()=>{await suite(false,true);await suite(false,false);await suite(true,true)})().catch(e=>{console.error(e);process.exitCode=1})
