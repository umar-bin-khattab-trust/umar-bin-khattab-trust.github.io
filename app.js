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
  let i=0,timer; const dotsBox=$('.dots');
  slides.forEach((_,n)=>{const b=document.createElement('button');b.setAttribute('aria-label','Banner '+(n+1));b.addEventListener('click',()=>{show(n);restart();});dotsBox.appendChild(b);});
  const dots=$$('.dots button');
  slides.forEach(s=>{const im=s.querySelector('img');if(im)s.style.setProperty('--bg',`url("${im.getAttribute('src')}")`);});
  function show(n){i=(n+slides.length)%slides.length;$('.slides').style.transform=`translateX(${-i*100}%)`;dots.forEach((d,k)=>d.classList.toggle('on',k===i));}
  function restart(){clearInterval(timer);timer=setInterval(()=>show(i+1),5500);}
  $('.carbtn.next').addEventListener('click',()=>{show(i+1);restart();});
  $('.carbtn.prev').addEventListener('click',()=>{show(i-1);restart();});
  let x0=null; const car=$('.carousel');
  car.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});
  car.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;if(Math.abs(dx)>40){show(i+(dx<0?1:-1));restart();}x0=null;},{passive:true});
  show(0);restart();
}
// mihrab box image cycling: continuous right-to-left slide
$$('img.cycle').forEach((img,idx)=>{
  let imgs=[]; try{imgs=JSON.parse(img.dataset.imgs||'[]');}catch(e){}
  if(imgs.length<2)return;
  const arch=img.closest('.arch'); if(!arch)return;
  const list=imgs.slice(0,12);
  const track=document.createElement('span'); track.className='track';
  [...list,...list].forEach(src=>{const im=document.createElement('img');im.src=src;im.alt=img.alt;im.loading='eager';track.appendChild(im);});
  let pos=0;setInterval(()=>{pos++;track.style.transform=`translateX(${-pos*100}%)`;if(pos>=list.length){setTimeout(()=>{track.style.transition='none';pos=0;track.style.transform='translateX(0)';requestAnimationFrame(()=>track.style.transition='');},900);}},3500+idx*300);
  img.replaceWith(track);
});
// lightbox
const lb=$('#lightbox'),lbi=$('#lbImg');
$$('img.zoom').forEach(img=>img.addEventListener('click',()=>{lbi.src=img.src;lb.classList.add('open');}));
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
