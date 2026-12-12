'use strict'

// Página do Indica Suflex: menu, cabeçalho e o vídeo de 30 segundos.
;(()=>{
const $ = (selector,root=document) => root.querySelector(selector)
const topBar = $('.top')
const menuButton = $('#hamb')
const pop = $('#pop')
const slot = $('.video-slot')
let origin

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

// Repassa o código do embaixador e a campanha para o formulário oficial.
const params=new URLSearchParams(location.search)
for(const link of document.querySelectorAll('a[href^="https://indica.suflex.com.br/"]')){
  const url=new URL(link.href)
  for(const key of ['bl_ref','bl_t','utm_source','utm_medium','utm_campaign','utm_term','utm_content','gclid','fbclid']){
    if(params.has(key)) url.searchParams.set(key,params.get(key))
  }
  link.href=url.href
}
// A Buzzlead só libera o formulário em domínios autorizados na conta da Suflex.
// Quando ele carrega, avisa a altura por mensagem e toma o lugar do cartão.
const card=$('.form-card')
if($('#buzzlead-root')) addEventListener('message',e=>{
  if(e.origin==='https://app.buzzlead.com.br' && e.data?.type==='AdjustIframeHeight') card.classList.add('live')
})

// O vídeo vertical da Suflex só carrega depois do clique.
function openVideo(id){
  document.documentElement.style.setProperty('--scrollbar',innerWidth-document.documentElement.clientWidth+'px')
  origin=document.activeElement
  const online=navigator.onLine
  $('.offline',pop).hidden=online
  slot.hidden=!online
  if(online){
    const frame=document.createElement('iframe')
    frame.allow='autoplay; fullscreen; picture-in-picture; encrypted-media'
    frame.allowFullscreen=true
    frame.title='Como funciona o Indica Suflex'
    frame.src='https://player.vimeo.com/video/'+id+'?autoplay=1&title=0&byline=0&portrait=0'
    slot.replaceChildren(frame)
  }
  pop.showModal()
  $('.close',pop).focus({preventScroll:true})
}
for(const b of document.querySelectorAll('[data-video]'))b.onclick=()=>openVideo(b.dataset.video)
$('.close',pop).onclick=()=>pop.close()
pop.addEventListener('click',e=>{
  const b=pop.getBoundingClientRect()
  if(e.target===pop && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) pop.close()
})
pop.addEventListener('close',()=>{
  slot.replaceChildren()
  origin?.focus({preventScroll:true})
})
})()
