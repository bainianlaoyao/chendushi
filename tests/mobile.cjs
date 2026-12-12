// Run from the project root after python3 build.py. Serve built files directly
// to Chromium, deny standalone SVG fetches and never contact a live site.
const {chromium}=require('playwright')
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const root=path.resolve(process.env.ROOM_DIST||'dist')
const origin='https://reading.test'
async function exercise(browser,width,height,mobile,reduced){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,locale:'zh-CN',reducedMotion:reduced?'reduce':'no-preference'})
 const errors=[], svgs=[]
 page.setDefaultTimeout(6000)
 page.on('pageerror',e=>errors.push(e.message))
 await page.route('**/*',route=>{
   const url=new URL(route.request().url())
   const f=path.resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname))
   if(f.endsWith('.svg'))svgs.push(url.pathname)
   if(url.origin!==origin||!f.startsWith(root+path.sep)||!fs.existsSync(f)||f.endsWith('.svg'))return route.fulfill({status:404,body:''})
   return route.fulfill({path:f})
 })
 const wait=ms=>page.waitForTimeout(ms)
 async function tap(q,ms=0){
   await page.locator(q).first()[mobile?'tap':'click']()
   if(ms)await wait(ms)
 }
 const cd=await page.context().newCDPSession(page)
 async function swipe(x,y,dx,dy,n=9){
   for(let i=0;i<=n;i++){
     await cd.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:x+i*dx/n,y:y+i*dy/n}]})
     await page.waitForTimeout(15)
   }
   await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 async function art(selector){
   const ok=await page.locator(selector).evaluateAll(nodes=>nodes.length>0&&nodes.every(el=>{
     const svg=el.querySelector('svg.plate')||el.querySelector('svg')
     if(!svg)return false
     const r=svg.getBoundingClientRect()
     return svg.childElementCount>0&&svg.getBBox().width>0&&r.width>0&&r.height>0&&getComputedStyle(svg).visibility==='visible'
   }))
   assert.ok(ok,'missing illustration '+selector+' at '+width)
 }
 const sameNode=async ref=>assert.ok(await ref.evaluate(el=>el.isConnected),'switching replaced artwork')
 const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow '+width)
 const position=()=>page.evaluate(()=>window.position().index)
 const first=()=>page.locator('.hero:not(.departing) .primary').getAttribute('href')
 const mode=async on=>{
   await tap('.flow-switch')
   await page.waitForSelector('html[data-flow='+(on?'on':'off')+']:not([data-scene])')
 }
 try{
   await page.goto(origin+'/?motion=on')
   await wait(900)
   await fits()
   const poster=await page.locator('.poster .plate').elementHandle()
   const card=await page.locator('.card .plate').first().elementHandle()
   await mode(false)
   await sameNode(poster);await sameNode(card)
   await art('.logo,.poster,.card .cover')
   assert.equal(await page.locator('.poster').evaluate(el=>el.getAnimations({subtree:true}).length),0)
   await tap('.searchbox',320)
   await art('#results .cover')
   await tap('form button')
   await page.reload()
   assert.equal(await page.locator('html').getAttribute('data-flow'),'off')
   await art('.poster,.card .cover')
   await mode(true)
   const firstHref=await first()
   if(mobile){
     const r=await page.locator('.hero').boundingBox(), y=Math.min(height-90,r.y+210)
     await swipe(width*.69,y,-19,0)
     await wait(340)
     assert.equal(await first(),firstHref)
     await swipe(width*.77,y,-width*.45,4)
   }else await tap('.flip [data-act=next]')
   await wait(680)
   const secondHref=await first()
   assert.notEqual(secondHref,firstHref)
   assert.equal(await page.locator('.departing,.leaf-edge').count(),0)
   await fits()
   await tap('.poster',860)
   assert.equal(new URL(page.url()).hash,secondHref)
   await art('.intro .cover,.after .cover')
   await tap('.back',730)
   assert.equal(await first(),secondHref,'back lost the current recommendation')
   // Pick a long text independently of the next article added or sort order.
   const article=await page.evaluate(()=>articles.find(a=>a.body.split('<p>').length>25)?.id)
   assert.ok(article)
   await page.goto(origin+'/?motion=on#'+encodeURIComponent(article))
   await wait(720)
   if(mobile){
     await swipe(width*.6,height*.82,3,-height*.39)
     await wait(610)
     assert.ok(await page.evaluate(()=>scrollY>10))
   }
   await tap('.scrub',480)
   const field=page.locator('.dial input')
   await field.focus()
   await page.keyboard.press('Home')
   await tap('.dial [data-act=step-ahead]')
   assert.equal(await field.inputValue(),'1')
   await tap('.dial [data-act=step-back]')
   assert.equal(await field.inputValue(),'0')
   if(mobile){
     const r=await field.boundingBox()
     await swipe(r.x+12,r.y+22,r.width*.42,0)
   }else await field.click()
   const target=Number(await field.inputValue())
   assert.ok(target>1,'slider could not move')
   await tap('.go',690)
   assert.equal(await position(),target)
   await tap('.aa',540)
   await tap('[data-val="28"]',260)
   await tap('[data-val="paper"]',280)
   if(mobile){
     const r=await page.locator('.dialogtop').boundingBox()
     await swipe(width/2,r.y+15,0,139)
   }else await tap('[data-act=close]')
   await wait(420)
   assert.equal(await page.locator('#panel').evaluate(d=>d.open),false)
   if(reduced)assert.equal(await page.evaluate(()=>getComputedStyle(document.querySelector('#panel'),'::backdrop').transitionDuration),'0s')
   assert.equal(await page.locator('.prose').evaluate(el=>getComputedStyle(el).fontSize),'28px')
   assert.equal(await position(),target)
   const print=await page.locator('.print .plate').elementHandle()
   await mode(false)
   await sameNode(print);await art('.intro .cover,.after .cover')
   assert.equal(await position(),target)
   await mode(true)
   await sameNode(print)
   assert.equal(await page.locator('.scrub').count(),1)
   assert.equal(await position(),target)
   await fits()
   await page.reload()
   await wait(760)
   assert.equal(await position(),target)
   await tap('.reading .bookmark',350)
   await tap('.back',860)
   await tap('nav a[href="#saved"]',820)
   await art('.card .cover')
   assert.equal(await page.locator('.card').count(),1)
   await tap('[data-act=layout]',720)
   await fits()
   await art('.rows .cover')
   if(reduced)assert.equal(await page.evaluate(()=>document.getAnimations().length),0)
   if(width===390){
     await page.goto(origin+'/?motion=on#mnemos-readme-070')
     await page.locator('.prose').waitFor()
     await mode(false)
     assert.equal(await page.locator('.prose a[href*="/docs/images/"]').count(),7)
     assert.equal(await page.locator('.refs a[href="./mnemos/LICENSE"]').count(),1)
     await mode(true)
     await fits()
   }
   assert.deepEqual(svgs,[])
   assert.deepEqual(errors,[])
   console.log('PASS',width+'x'+height,mobile?'touch':'desktop',reduced?'reduced':'full','paragraph',target+1)
 }finally{await page.close()}
}
;(async()=>{
 const executablePath=process.env.CHROMIUM_PATH||(fs.existsSync('/usr/bin/chromium')?'/usr/bin/chromium':undefined)
 const browser=await chromium.launch({executablePath})
 try{
   const results=await Promise.allSettled([[390,844,true,false],[320,640,true,false],[430,932,true,true],[1280,880,false,false]].map(size=>exercise(browser,...size)))
   for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
