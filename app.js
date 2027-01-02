// UBK Trust site interactions
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
// theme
const saved=localStorage.getItem('ubk-theme'); if(saved) document.documentElement.dataset.theme=saved;
const tb=$('#themeBtn');
function themeIcon(){ if(tb) tb.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙'; }
themeIcon();
tb&&tb.addEventListener('click',()=>{const d=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=d?'light':'dark';localStorage.setItem('ubk-theme',d?'light':'dark');themeIcon();});
// drawer
const drawer=$('#drawer'),scrim=$('#scrim');
function menu(open){drawer.classList.toggle('open',open);scrim.classList.toggle('open',open);}
$('#menuBtn')&&$('#menuBtn').addEventListener('click',()=>menu(true));
scrim&&scrim.addEventListener('click',()=>menu(false));
// carousel
const slides=$$('.slide');
if(slides.length){
  // Seamless forward loop: clone last banner before first and first banner after last,
  // so after the last banner the first one slides in forwards (never rewinds back).
  const track=$('.slides'),N=slides.length;
  const firstClone=slides[0].cloneNode(true),lastClone=slides[N-1].cloneNode(true);
  [firstClone,lastClone].forEach(c=>{c.setAttribute('aria-hidden','true');c.querySelectorAll('a').forEach(a=>a.tabIndex=-1);});
  track.appendChild(firstClone);track.insertBefore(lastClone,slides[0]);
  let pos=1,timer; const dotsBox=$('.dots');
  slides.forEach((_,n)=>{const b=document.createElement('button');b.setAttribute('aria-label','Banner '+(n+1));b.addEventListener('click',()=>{go(n+1);restart();});dotsBox.appendChild(b);});
  const dots=$$('.dots button');
  function loadAt(p){const el=track.children[p];const im=el&&el.querySelector('img');if(im&&im.dataset.src){im.src=im.dataset.src;delete im.dataset.src;}}
  function paint(animate){track.style.transition=animate?'':'none';track.style.transform=`translateX(${-pos*100}%)`;const cur=((pos-1)%N+N)%N;dots.forEach((d,k)=>d.classList.toggle('on',k===cur));loadAt(pos);loadAt(pos+1);}
  function go(p){if(pos<0||pos>N+1){pos=((pos-1)%N+N)%N+1;paint(false);}pos=Math.max(0,Math.min(N+1,p));paint(true);}
  track.addEventListener('transitionend',e=>{
    if(e.propertyName!=='transform')return;
    if(pos===N+1){pos=1;paint(false);}       // first-banner clone reached -> jump silently to real first
    else if(pos===0){pos=N;paint(false);}    // last-banner clone reached -> jump silently to real last
  });
  function restart(){clearInterval(timer);timer=setInterval(()=>go(pos+1),3000);}
  $('.carbtn.next').addEventListener('click',()=>{go(pos+1);restart();});
  $('.carbtn.prev').addEventListener('click',()=>{go(pos-1);restart();});
  let x0=null; const car=$('.carousel');
  car.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
  car.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){go(pos+(dx<0?1:-1));restart();}x0=null;},{passive:true});
  paint(false);restart();
}
// mihrab box image cycling: lists deferred in cycle.json, only visible boxes move
(function(){
  const imgs=$$('img.cycle[data-cycle]'); if(!imgs.length)return;
  let lists=null, started=false;
  function start(){
    if(started)return; started=true;
    fetch('assets/cycle.json').then(r=>r.json()).then(data=>{
      lists=data;
      imgs.forEach((img,idx)=>{
        const list=lists[img.dataset.cycle]||[]; if(list.length<2)return;
        let pos=0,timer=null;
        const step=()=>{pos=(pos+1)%list.length;const nx=new Image();nx.onload=()=>{img.src=list[pos];};nx.src=list[pos];};
        const io=new IntersectionObserver(es=>{es.forEach(e=>{
          if(e.isIntersecting&&!timer)timer=setInterval(step,2000+idx*150);
          else if(!e.isIntersecting&&timer){clearInterval(timer);timer=null;}
        });},{rootMargin:'100px'});
        io.observe(img);
      });
    }).catch(()=>{});
  }
  if('requestIdleCallback' in window)requestIdleCallback(start,{timeout:3000});
  else window.addEventListener('load',()=>setTimeout(start,500));
})();
// videos: poster lazy near screen, file only on tap
$$('video[data-poster]').forEach(v=>{
  const io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting){v.poster=v.dataset.poster;delete v.dataset.poster;io.disconnect();}});},{rootMargin:'300px'});
  io.observe(v);
  v.addEventListener('click',()=>{
    const s=v.querySelector('source[data-src]');
    if(s){s.src=s.dataset.src;delete s.dataset.src;v.load();v.play().catch(()=>{});}
  });
});
// lightbox
const lb=$('#lightbox'),lbi=$('#lbImg');
$$('img.zoom').forEach(img=>img.addEventListener('click',()=>{lbi.src=img.dataset.full||img.src;lb.classList.add('open');}));
lb&&lb.addEventListener('click',()=>lb.classList.remove('open'));
// copy buttons
$$('.copybtn').forEach(b=>b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied ✓';setTimeout(()=>b.textContent='Copy number',1600);}catch(e){b.textContent=b.dataset.copy;}}));
// zakat calculator
const zIds=['zCash','zGold','zBiz','zDebt'];
if($('#zOut')){
  const calc=()=>{const v=id=>parseFloat(document.getElementById(id).value)||0;
    const total=Math.max(0,v('zCash')+v('zGold')+v('zBiz')-v('zDebt'));
    $('#zOut').textContent='Zakat (2.5%): PKR '+Math.round(total*0.025).toLocaleString();};
  zIds.forEach(id=>document.getElementById(id).addEventListener('input',calc));calc();
}
// contact -> WhatsApp
const cs=$('#cSend');
cs&&cs.addEventListener('click',()=>{
  const name=$('#cName').value.trim(),msg=$('#cMsg').value.trim();
  const text=encodeURIComponent((name?'Name: '+name+'\n':'')+msg);
  window.open('https://wa.me/923363204205?text='+text,'_blank');
});
