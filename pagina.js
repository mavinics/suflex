'use strict'

const $ = (selector,root=document) => root.querySelector(selector)
const $$ = (selector,root=document) => [...root.querySelectorAll(selector)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const topBar = $('.top')
const menuButton = $('#hamb')
const pop = $('#pop')
const mobile = matchMedia('(max-width: 700px)')
const slot = $('.video-slot')
let origin

function icon(button,name,label) {
  button.setAttribute('aria-label',label)
  $('use',button).setAttribute('href','#'+name)
}
function menu(show) {
  topBar.classList.toggle('expanded',show)
  menuButton.setAttribute('aria-expanded',String(show))
  menuButton.setAttribute('aria-label',show?'Fechar menu':'Abrir menu')
}
menuButton.addEventListener('click',()=>menu(!topBar.classList.contains('expanded')))
document.addEventListener('click',e=>{if(!menuButton.contains(e.target)) menu(false)})
document.addEventListener('focusin',e=>{if(!topBar.contains(e.target)) menu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && topBar.classList.contains('expanded')) {menu(false); menuButton.focus()}
})
function onScroll(){topBar.classList.toggle('rolled',scrollY>24)}
window.addEventListener('scroll',onScroll,{passive:true})
onScroll()

// Só repassa identificadores de campanha para o formulário oficial.
const params = new URLSearchParams(location.search)
for(const link of $$('[data-quote]')) {
  const url = new URL(link.href)
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid']){
    if(params.has(key)) url.searchParams.set(key,params.get(key))
  }
  link.href=url.href
}
const belt = $('.belt')
for(const node of Array.from(belt.children)){
  const copy=node.cloneNode()
  copy.alt=''
  copy.setAttribute('aria-hidden','true')
  belt.append(copy)
}
const pauseLogos = $('#marcas')
function setMarquee(paused){
  $('.logos').classList.toggle('paused',paused)
  icon(pauseLogos,paused?'play':'pause',paused?'Animar logos':'Pausar logos')
}
pauseLogos.addEventListener('click',()=>setMarquee(!$('.logos').classList.contains('paused')))
setMarquee(reduce.matches)

function showPanel(name,title){
  document.documentElement.style.setProperty('--scrollbar',innerWidth-document.documentElement.clientWidth+'px')
  origin=document.activeElement
  for(const pane of $$('#pop>section'))pane.hidden=!pane.classList.contains(name)
  $('#nome-pop').textContent=title
  pop.showModal()
  pop.scrollTop=0
  $('.close').focus({preventScroll:true})
  refreshVideos()
}
$('.close').onclick=()=>pop.close()
pop.addEventListener('click',e=>{
  const b=pop.getBoundingClientRect()
  if(e.target===pop && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) pop.close()
})
pop.addEventListener('close',()=>{
  slot.replaceChildren()
  origin?.focus({preventScroll:true})
  refreshVideos()
})
$('[data-etiqueta]').onclick=()=>showPanel('label-view','Por dentro da etiqueta')
for(const b of $$('[data-zona]')) b.onclick=()=>{
  $('.print').dataset.zona=b.dataset.zona
  for(const item of $$('.data-list button'))item.setAttribute('aria-pressed',String(item===b))
}
$('#comparar').onclick=()=>showPanel('compare','Compare os planos')

// Mantém as duas montagens originais do site e o vídeo local como alternativa.
const filmes={
  horizontal:'fOmX02017o25NK319M01GiNzspY9FLbkJpiV02UcAFRaeUU',
  vertical:'BdVCL00yQAX00vnAVwX6SYCbwuollDgLdMCmPm1gsJvEE'
}
function filme(choice){
  const online=navigator.onLine
  if(!online)choice='tour'
  $('.offline').hidden=online
  $('.switcher').hidden=!online
  for(const tab of $$('[data-escolha]'))tab.setAttribute('aria-pressed',String(tab.dataset.escolha===choice))
  const portrait=choice==='oficial' && mobile.matches
  slot.classList.toggle('vertical',portrait)
  if(choice==='oficial'){
    const frame=document.createElement('iframe')
    frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
    frame.title='Apresentação oficial da Suflex'
    frame.allowFullscreen=true
    frame.src='https://player.mux.com/'+(portrait?filmes.vertical:filmes.horizontal)+'?autoplay=true'
    slot.replaceChildren(frame)
  }else{
    const v=document.createElement('video')
    v.playsInline=true
    v.controls=true
    v.src='assets/videos/suflex-1-minuto.mp4'
    v.setAttribute('aria-label','Tour do produto Suflex')
    slot.replaceChildren(v)
    v.play().catch(()=>{})
  }
}
for(const b of $$('[data-filme]')) b.onclick=()=>{
  showPanel('player','Suflex em ação')
  filme(b.dataset.filme)
}
for(const tab of $$('[data-escolha]'))tab.onclick=()=>{
  if(tab.getAttribute('aria-pressed')!=='true')filme(tab.dataset.escolha)
}

// Nenhum vídeo com áudio inicia sem um clique.
const playing = new Set()
function syncVideo(video){
  const shouldPlay=playing.has(video) && !pop.open && !document.hidden &&
    (video.dataset.action==='play' || (!video.dataset.action && !reduce.matches && !navigator.connection?.saveData))
  if(shouldPlay)video.play().catch(()=>{})
  else video.pause()
}
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.intersectionRatio>.26)playing.add(entry.target)
    else playing.delete(entry.target)
    syncVideo(entry.target)
  }
},{threshold:[0,.27]})
function refreshVideos(){for(const video of playing)syncVideo(video)}
function connectVideo(video){
  const control=$('.media-toggle',video.parentNode)
  const sync=()=>icon(control,video.paused?'play':'pause',video.paused?'Reproduzir demonstração':'Pausar demonstração')
  video.muted=true
  video.onplay=video.onpause=sync
  control.hidden=false
  control.onclick=()=>{
    video.dataset.action=video.paused?'play':'pause'
    if(video.paused) video.play().catch(()=>{})
    else video.pause()
  }
  sync()
  observer.observe(video)
}
connectVideo($('.reel video'))
document.addEventListener('visibilitychange',refreshVideos)
reduce.addEventListener('change',()=>{setMarquee(reduce.matches);refreshVideos()})

const steps=$$('.steps details')
const n=steps.length
const nameAt=index=>$('summary',steps[index]).textContent
const counter=i=>String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0')
const picker=document.createElement('select')
picker.setAttribute('aria-label','Escolher funcionalidade')
const featureCopy=document.createElement('p')
const mobileStep=document.createElement('div')
mobileStep.className='mobile-step'
mobileStep.append(picker,featureCopy)
$('.story').append(mobileStep)
let current=0
function selectStep(i){
  current=(n+i)%n
  const step=steps[current]
  steps.forEach(el=>{el.open=el===step})
  picker.value=String(current)
  featureCopy.textContent=$('p',step).textContent
  $('#pos').textContent=counter(current)
  const url='assets/'+step.dataset.imagem
  const old=$('.scene-media')
  if(old.getAttribute('src')===url)return
  if(old.tagName==='VIDEO'){
    old.pause()
    old.onpause=old.onplay=null
    observer.unobserve(old)
    playing.delete(old)
  }
  $('.frame .media-toggle').hidden=true
  const video=url.endsWith('.mp4')
  const media=document.createElement(video?'video':'img')
  media.className='scene-media'
  if(video){
    media.playsInline=media.loop=media.muted=true
    media.preload='none'
    media.poster=url.replace('.mp4','.jpg')
    media.setAttribute('aria-label',step.dataset.alt)
  }else{
    media.alt=step.dataset.alt
    if(url.includes('/produto/'))media.classList.add('still')
  }
  media.src=url
  old.replaceWith(media)
  if(video)connectVideo(media)
}
steps.forEach((step,i)=>{
  picker.add(new Option(nameAt(i),String(i)))
  $('summary',step).addEventListener('click',e=>{e.preventDefault();selectStep(i)})
})
selectStep(0)
picker.onchange=()=>selectStep(+picker.value)
$('.stage .next').onclick=()=>selectStep(current+1)
$('.stage .prev').onclick=()=>selectStep(current-1)
let screenIndex=0
function changeScreen(i){
  screenIndex=(i+n)%n
  $('#screen').src='assets/produto/'+steps[screenIndex].dataset.tela+'.png'
  $('#screen').alt='Interface da Suflex em '+nameAt(screenIndex)
  $('#screen').parentElement.scrollLeft=0
  $('.product-view .controls span').textContent=counter(screenIndex)
  $('#nome-pop').textContent=nameAt(screenIndex)
}
$('#sistema').onclick=()=>{
  showPanel('product-view',nameAt(current))
  changeScreen(current)
}
$('.full-screen').onclick=()=>$('#sistema').click()
$('.product-view .next').onclick=()=>changeScreen(screenIndex+1)
$('.product-view .prev').onclick=()=>changeScreen(screenIndex-1)
pop.addEventListener('keydown',e=>{
  if($('.product-view').hidden)return
  if(e.key==='ArrowRight')changeScreen(screenIndex+1)
  if(e.key==='ArrowLeft')changeScreen(screenIndex-1)
})
