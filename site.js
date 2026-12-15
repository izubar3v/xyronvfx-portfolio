(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const root=document.documentElement;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>1-(1-clamp(t))**3;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const toggle=$('.motion'),pref=matchMedia('(prefers-reduced-motion: reduce)');
let silent=pref.matches;
try{silent=localStorage.getItem('xyron-motion')==='off'||silent}catch{}
function setMode(){
 root.classList.toggle('quiet',silent);
 toggle.setAttribute('aria-pressed',String(!silent));
 toggle.title=silent?'Включить анимацию':'Отключить анимацию';
 toggle.setAttribute('aria-label',toggle.title);
 if(silent){for(let node of all('.headline,.bounds,.hint,.manifest span,.work'))node.removeAttribute('style')}
 window.dispatchEvent(new Event('motionchange'));
}
setMode();
toggle.onclick=()=>{silent=!silent;try{localStorage.setItem('xyron-motion',silent?'off':'on')}catch{}setMode();update()};
pref.addEventListener('change',ev=>{silent=ev.matches;setMode();update()});

const dialog=$('dialog'),gallery=all('.media img');
let current=0;
function select(item){
 current=(item+gallery.length)%gallery.length;
 const full=dialog.querySelector('img'),img=gallery[current];full.src=img.src;full.alt=img.alt;
 dialog.querySelector('p').textContent=img.alt+'  ·  '+(current+1)+' / '+gallery.length;
}
gallery.forEach((img,i)=>{
 const button=document.createElement('button');img.before(button);button.append(img);
 button.onclick=()=>{select(i);dialog.showModal();pauseOthers(null)}
});
$('.next').onclick=()=>select(current+1);$('.prev').onclick=()=>select(current-1);
$('.close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog||e.target.tagName==='IMG')dialog.close()};
dialog.onkeydown=e=>{
 if(e.key==='ArrowRight')select(current+1);
 if(e.key==='ArrowLeft')select(current-1);
};
let swipe=null;dialog.addEventListener('touchstart',ev=>{swipe=ev.touches[0].clientX},{passive:true});
dialog.addEventListener('touchend',ev=>{
 const delta=ev.changedTouches[0].clientX-swipe;
 if(Math.abs(delta)>55)select(current-Math.sign(delta))
},{passive:true});

const videos=all('video');
function pauseOthers(playing){for(const clip of videos)if(clip!==playing&&!clip.paused)clip.pause()}
// Auto-previews never unmute. The explicit play button restarts with native controls.
const previews=new Map();
const visibility=new IntersectionObserver(entries=>{
 for(const e of entries){
  const film=e.target,data=previews.get(film);
  data.shown=e.intersectionRatio>=.38;
  if(!data.preview)continue;
  if(data.shown&&!silent&&!navigator.connection?.saveData&&!dialog.open&&videos.every(movie=>movie.paused||previews.get(movie)?.preview)){
   film.play().catch(()=>{});
  }else if(!film.paused)film.pause()
 }
},{threshold:[0,.38]});
all('.case video').forEach((film,i)=>{
 const holder=document.createElement('div'),action=document.createElement('button');
 holder.className='viewer';film.before(holder);holder.append(film,action);
 const data={shown:false,preview:true};previews.set(film,data);
 film.controls=false;film.muted=true;
 action.className='watch';action.setAttribute('aria-label','Смотреть со звуком — '+film.getAttribute('aria-label'));
 action.innerHTML='<span><svg viewBox="0 0 24 24"><path d="M6 3l15 9-15 9Z" fill="currentColor"/></svg>'+['0:06','0:07','0:20','0:54'][i]+'</span>';
 function reset(){
  data.preview=true;film.controls=false;film.muted=true;action.hidden=false;film.load()
 }
 action.onclick=()=>{
  data.preview=false;pauseOthers(film);film.currentTime=0;film.muted=false;film.controls=true;action.hidden=true;
  film.play().catch(()=>{film.controls=true})
 };
 film.addEventListener('ended',reset);visibility.observe(film)
});
window.addEventListener('motionchange',()=>{
 for(const [film,data] of previews)if(data.preview&&silent)film.pause()
});
const stopAway=new IntersectionObserver(entries=>entries.forEach(e=>{if(!e.isIntersecting)e.target.pause()}));
videos.forEach(clip=>{clip.addEventListener('play',()=>{if(!previews.get(clip)?.preview)pauseOthers(clip)});stopAway.observe(clip)});
// Native scrolling drives every scene. Positions come from untransformed parent boxes.
const head=$('header'),title=$('.headline'),bounds=$('.bounds'),note=$('.hint'),seq=$('.sequence'),
  pieces=all('.orbit img'),phrase=all('.manifest span'),work=$('.work'),
  bios=$('.bio'),end=$('.telegram');
const hudFrame=$('.hud button'),panels=[];
for(const [x,y,w,h,dx,dy] of [[0,0,30,63,-1,-.4],[30,0,42,63,0,-1],[72,0,28,63,1,-.2],[0,63,30,37,-1,1],[72,63,28,37,1,.6],[30,63,42,37,0,1]]){
 const part=document.createElement('i');part.style.clipPath='inset('+y+'% '+(100-x-w)+'% '+(100-y-h)+'% '+x+'%)';hudFrame.append(part);panels.push([part,dx,dy]);
}
const titles=all('.casehead h2');
for(let h of titles){
 const str=h.innerText;h.setAttribute('aria-label',str);h.textContent='';
 for(let [n,ch] of [...str].entries()){
  if(str==='The Richey Family'&&n===10){h.append(document.createElement('br'));continue}
  let l=document.createElement('span');l.setAttribute('aria-hidden','true');l.textContent=ch;h.append(l)}
}
const progress=$('.progress');
const sections=all('.casehead,.media,.overline');
all('details').forEach(el=>el.addEventListener('toggle',update));
const visible=new Set();
const observer=new IntersectionObserver(entries=>{
 entries.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target)});update()
},{rootMargin:'25% 0px'});
sections.forEach(s=>observer.observe(s));
const angles=[-15,13,9,-14,8,18,-11,-13];
const dest=[[-42,-26],[38,-31],[-16,-39],[44,12],[-40,24],[26,33],[-6,39],[-45,-2]];
const words=[];
function splitWords(parent){
 [...parent.childNodes].forEach(node=>{
  if(node.nodeType===3){let pack=document.createDocumentFragment();
   for(const chunk of node.textContent.split(/(\s+)/)){
    if(!chunk.trim()){pack.append(chunk);continue}
    const s=document.createElement('span');s.className='word';s.textContent=chunk;words.push(s);pack.append(s)
   }node.replaceWith(pack)
  }else if(node.nodeType===1)splitWords(node)
 })
}
splitWords(bios);
let pending=0;
function update(){if(!pending)pending=requestAnimationFrame(paint)}
function paint(){
 pending=0;const H=innerHeight,W=innerWidth,small=W<760||W/H<=1;
 const top=scrollY,headerHeight=head.offsetHeight,box=seq.getBoundingClientRect();
 const items=Array.from(visible,node=>[node,node.getBoundingClientRect().top]);
 const kr=$('#kraken').getBoundingClientRect();
 const bioY=bios.getBoundingClientRect().top,footY=end.parentElement.getBoundingClientRect().top;
 const inDark=silent?0:smooth((.90-kr.top/H)/.58)*smooth((kr.bottom/H-.06)/.52);
 progress.style.transform='scaleX('+top/Math.max(1,document.documentElement.scrollHeight-H)+')';
 work.style.setProperty('--night',inDark);
 work.style.color=inDark>.52?'#fff':inDark>.24?'#000':'#0b0b0e';
 if(!silent&&top<headerHeight+30){
  const prog=clamp(top/headerHeight);
  title.style.translate='0 '+(-prog*headerHeight*.19)+'px';title.style.opacity=1-smooth(prog*1.6);
  bounds.style.transform='rotate('+(-2.2+prog*12)+'deg) scale('+(1+prog*.15)+')';
  note.style.opacity=top>60||$('#badge').classList.contains('touched')?0:'';
 }
 if(!silent&&box.top<H+10&&box.bottom>-10){
  const s=-box.top/H;
  const fly=smooth((s+.59)/1.07);
  pieces.forEach((el,i)=>{
   let [x,y]=dest[i];
   if(small){x*=.93;y*=1.08;if(i===7||i===3)y=i===7?-23:19}
   const pop=smooth((s-.58)/.85),travel=(.10+.90*fly)*(1+pop*.99);
   el.style.transform='translate(-50%,-50%) translate3d('+x*travel+'vw,'+y*travel+'vh,'+(-160+fly*130)+'px) rotate('+(angles[i]*fly+(1-fly)*(i*21-89))+'deg) scale('+(.86-.14*fly+.38*pop)+')';
   el.style.opacity=(1-smooth((s-.49)/.71))*(1-.46*smooth((s+.4)/.86));
  });
  phrase.forEach((el,i)=>{
   const a=smooth((s+.13-i*.135)/.52),b=smooth((s-(small?1.06:1.3)+i*.04)/.87);
   el.style.opacity=a*(1-b);
   el.style.transform='translateY('+((1-a)*.75-b*.48)+'em) scale('+(.82+.18*a+.22*b)+')'
  });
  phrase[2].style.backgroundPosition=(s*140)+'% 50%';
  work.style.borderRadius=(1-smooth((s-1.10)/.97))*5+'vw '+(1-smooth((s-1.10)/.97))*5+'vw 0 0';
 }
 for(let [group,y] of items){
  const p=1-y/H;
  const h=group.querySelector('h2');
  if(h)Array.from(h.children).forEach((l,i)=>{
   const a=silent?1:ease((p+.02-i*.012)/.38);
   l.style.transform='translateY('+100*(1-a)+'%) rotate('+(1-a)*10+'deg)';
  });
  if(group.classList.contains('hud')){
   const amount=silent?1:smooth((p-.12)/.57);
   hudFrame.classList.toggle('assembled',amount===1);
   panels.forEach(([part,dx,dy],i)=>{
    const f=silent?0:1-ease((p-.05-i*.029)/.46);
    part.style.transform='translate('+dx*f*36+'%,'+dy*f*31+'%)';
    part.style.opacity=1-f;
   })
  }
  const kids=group.classList.contains('overline')?[group]:[...group.children];
  kids.forEach((node,i)=>{
   const media=group.classList.contains('media'),delay=small?0:i*.058;
   const a=silent?1:ease((p+.015-delay)/(media?.51:.41)),wait=1-a;
   node.style.opacity=clamp(a*1.65);
   if(group.classList.contains('port')){
    const reveal=silent?1:smooth(p/.94);
    node.style.transform='rotateX('+(1-reveal)*20+'deg) rotateZ('+(-6*(1-reveal))+'deg) scale('+(.7+.30*reveal)+')';
    return;
   }
   if((group.classList.contains('triptych')||group.classList.contains('pair')||group.classList.contains('skates'))&&small){
    const childY=y+node.offsetTop;
    const k=silent?1:ease((1-childY/H+.015)/.45);
    node.style.opacity=clamp(k*1.7);
    node.style.transform='translateY('+((1-k)*50)+'px) scale('+(.86+.14*k)+')';
   }else if(group.classList.contains('triptych')&&!small){
    node.style.transform='translate3d('+((1-i)*84*wait)+'%,'+wait*110+'px,0) rotate('+((i-1)*23*wait)+'deg) scale('+(1-wait*.18)+')'
   }else if(group.classList.contains('skates')&&!small){
    const t=silent?0:1-smooth(p/.77);
    node.style.transform='translateX('+((1-i)*92*t)+'%) rotate('+((i-1)*13*t)+'deg) scale('+(1-t*.1)+')'
   }else if(group.classList.contains('hud')||group.classList.contains('port')){
    const reveal=silent?1:smooth((p+.06)/.66);
    node.style.transform='scale('+(.84+.16*reveal)+') rotateX('+((1-reveal)*11)+'deg)';
    node.style.clipPath='inset(0 '+(15*(1-reveal))+'% 0 round 1.4vw)'
   }else{
    node.style.transform='translate3d(0,'+((media?105:59)*wait)+'px,0)'+(media?' rotateX('+(wait*11)+'deg)':'')
   }
  })
 }
 if(bioY<H*1.2&&bioY>-H*1.2){
  const b=(.92-bioY/H)/.52;
  words.forEach((word,i)=>word.style.opacity=silent?1:.22+.78*clamp((b-i/words.length)*7))
 }
 if(footY<H*1.2)end.style.transform='translateY('+(silent?0:35*(1-ease((1-footY/H)/.33)))+'%)';
}
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update);window.addEventListener('pageshow',update);document.fonts.ready.then(update);update();
})();


(()=>{
 const nav=document.querySelector('nav');
 const sync=()=>nav.classList.toggle('compact',scrollY>45);
 sync();addEventListener('scroll',sync,{passive:true});
 const steps=[...document.querySelectorAll('.steps button')];
 const screens=document.querySelectorAll('.screen');
 function choose(n){
  steps.forEach((b,i)=>{b.setAttribute('aria-pressed',String(n===i));screens[i].hidden=n!==i});
 }
 steps.forEach((b,i)=>b.onclick=()=>choose(i));choose(0);
 const theme=document.querySelector('.theme');
 theme.onclick=()=>{
  const light=document.querySelector('.lab').classList.toggle('light');
  theme.setAttribute('aria-pressed',String(light));
  theme.textContent=light?'Тёмный фон':'Светлый фон';
 };
 document.querySelectorAll('.reaction').forEach(section=>{
  const sprite=section.querySelector('.sprite'), play=section.querySelector('button'),
   slider=section.querySelector('input'), counter=section.querySelector('.transport span'),
   title=section.querySelector('h3').textContent, count=Number(section.dataset.frames);
  let frame=39,ready=false,visible=false,raf=0,start=0,loading=false;
  const enabled=()=>!document.documentElement.classList.contains('quiet');
  let playing=enabled();
  function draw(n){
   frame=n;
   sprite.style.backgroundPosition=(n%10*100/9)+'% '+(Math.floor(n/10)*100/8)+'%';
   slider.value=n+1;counter.textContent=String(n+1).padStart(2,'0')+' / '+count;
  }
  function tick(now){
   const next=(Math.floor(Math.max(0,now-start)*.03))%count;
   if(frame!==next)draw(next);
   raf=requestAnimationFrame(tick);
  }
  function sync(){
   cancelAnimationFrame(raf);
   play.textContent=playing?'Ⅱ':'▶';
   play.setAttribute('aria-label',(playing?'Приостановить':'Воспроизвести')+' стикер «'+title+'»');
   if(ready&&visible&&playing){start=performance.now()-frame*1000/30;raf=requestAnimationFrame(tick)}
  }
  function load(){
   if(loading)return;
   loading=true;
   const sheet=new Image();
   sheet.onload=()=>{
    sprite.style.backgroundImage='url("'+section.dataset.img+'")';
    sprite.classList.add('ready');ready=true;draw(frame);sync();
   };
   sheet.onerror=()=>{loading=false;playing=false;sync();counter.textContent='Повторить'};
   sheet.src=section.dataset.img;
  }
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;if(visible)load();sync();
  }).observe(section);
  play.onclick=()=>{load();playing=!playing;sync()};
  slider.oninput=()=>{load();playing=false;draw(Number(slider.value)-1);sync()};
  addEventListener('motionchange',()=>{playing=enabled();sync()});
  sync();
 });
})();
