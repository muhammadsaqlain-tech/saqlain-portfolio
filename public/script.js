// Navigation, credential previews, scroll state and text reveals.
const $=s=>document.querySelector(s),art=$('.art'),secs=[...document.querySelectorAll('section')],links=[...document.querySelectorAll('nav a')];
let idx=0,progress=0,paused=matchMedia('(prefers-reduced-motion:reduce)').matches
const workBlock=$('#work')
let track=0
function update() {
  let n=0;
  while(n<4&&scrollY>=secs[n+1].offsetTop)n++;
  progress=n+(n<4?(scrollY-secs[n].offsetTop)/(secs[n+1].offsetTop-secs[n].offsetTop):0);
  const start=workBlock.offsetTop,end=secs[3].offsetTop,span=Math.max(0,end-start-innerHeight)
  track=Math.max(0,Math.min(1,(scrollY-start)/Math.max(span,1)))
  if(n===2)progress=2+Math.max(0,(scrollY-start-span)/(end-start-span))
  let k=Math.max(0,Math.min(4,Math.round(progress)));
  document.body.classList.toggle('workView',k===2);
  links.forEach((l,i)=>l.classList.toggle('on',k===i));
  document.getElementById('hint').textContent=k===4?'Faisalabad, Pakistan':'Scroll to explore　↓';
  art.style.setProperty('--scrim',Math.min(1,Math.max(0,progress*2.4),Math.max(0,(4-progress)*2.4)));
  $('#bar').style.width=(progress*25)+'%'
}
addEventListener('scroll',update);
addEventListener('resize',update);
update()
document.body.classList.toggle('still',paused);
document.documentElement.style.scrollBehavior=paused?'auto':'smooth';
const certFigure=$('#certificate'),certImg=$('#certificate img')
let currentCert=null
function hideCert() {
  currentCert=null
  certFigure.classList.remove('active')
}
function previewCert(link) {
  const code=link.href.split('/').pop(),data=document.getElementById(code)
  hideCert()
  if(!data)return
  currentCert=link
  certImg.alt=link.innerText.replace('↗','').trim()+' — Muhammad Saqlain'
  certImg.className=data.dataset.type==='local'?'localCert':''
  certImg.onload=()=> {
    if(currentCert===link)certFigure.classList.add('active')
  }
  certImg.onerror=hideCert
  certImg.src=data.textContent.trim()
  if(certImg.complete&&certImg.naturalWidth)certImg.onload()
}
document.querySelectorAll('#learning a').forEach(link=> {
  link.addEventListener('pointerenter',e=> {
    if(e.pointerType!=='touch')previewCert(link)
  })
  link.addEventListener('pointerleave',hideCert)
  link.addEventListener('focus',()=> {
    if(link.matches(':focus-visible'))previewCert(link)
  })
  link.addEventListener('blur',hideCert)
  link.addEventListener('click',hideCert)
})
addEventListener('keydown',ev=> {
  if(ev.key==='Escape')hideCert()
})
addEventListener('scroll',()=> {
  if(currentCert) {
    const bounds=currentCert.getBoundingClientRect();if(bounds.bottom<70||bounds.top>innerHeight-60)hideCert()
  }
}, {
  passive:true
})
addEventListener('blur',hideCert)
function finishEntry(el) {
  el.classList.remove('arrive','pending');
  el.style.removeProperty('--wait')
}
if('IntersectionObserver' in window&&!paused) {
  const appear=new IntersectionObserver(entries=> {
    for(const entry of entries) {
      if(!entry.isIntersecting)continue
      let el=entry.target
      appear.unobserve(el)
      el.classList.remove('pending')
      if(paused||!el.hasAttribute('data-queued'))continue
      el.removeAttribute('data-queued')
      el.addEventListener('animationend',()=>finishEntry(el), {
        once:true
      })
      el.addEventListener('animationcancel',()=>finishEntry(el), {
        once:true
      })
      el.classList.add('arrive')
    }
  }, {
    rootMargin:'0px 0px 0px 0px',threshold:0
  })
  for(const el of document.querySelectorAll('#about>*,#workHeading,.projectRow,#learning>*,#contact>*')) {
    if(el.getBoundingClientRect().top<innerHeight)continue
    el.setAttribute('data-queued','')
    el.style.setProperty('--wait',Math.min(3,Array.from(el.parentNode.children).indexOf(el))*42+'ms')
    el.classList.add('pending')
    appear.observe(el)
  }
}
