// Menú móvil
const menuBtn = document.getElementById('pt-menu-btn');
const drawer = document.getElementById('pt-drawer');
menuBtn?.addEventListener('click', () => {
  const open = drawer.hasAttribute('hidden') === false;
  if (open) {
    drawer.setAttribute('hidden', '');
    menuBtn.setAttribute('aria-expanded','false');
  } else {
    drawer.removeAttribute('hidden');
    menuBtn.setAttribute('aria-expanded','true');
  }
});

// Cerrar drawer al navegar
drawer?.addEventListener('click', (e) => {
  if (e.target.matches('a')) {
    drawer.setAttribute('hidden','');
    menuBtn.setAttribute('aria-expanded','false');
  }
});

// Intersection Observer para reveal
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('is-visible');
  });
}, {threshold: 0.2});

document.querySelectorAll('.reveal').forEach(el => io.observe(el));

// Observer para secciones completas: añade clase in-view cuando la sección ocupa la ventana
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    const sec = entry.target;
    if (entry.isIntersecting) {
      sec.classList.add('in-view');
    } else {
      sec.classList.remove('in-view');
    }
  });
}, { threshold: 0.6 });

document.querySelectorAll('main#main > section').forEach(s => sectionObserver.observe(s));

// Contadores (KPI/Stats) al entrar en viewport
function animateNumber(el, endStr, steps = 50, duration = 800){
  const parsed = endStr.replace(/[^0-9.]/g,'');
  const suffix = endStr.replace(/[0-9.]/g,'');
  const end = parseFloat(parsed);
  let current = 0;
  let i = 0;
  const stepVal = end / steps;
  const tick = () => {
    i++;
    current += stepVal;
    if (i < steps) {
      el.textContent = (suffix.includes('%') ? current.toFixed(1) : Math.round(current)) + suffix;
      requestAnimationFrame(tick);
    } else {
      el.textContent = endStr;
    }
  };
  tick();
}

const numObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const num = entry.target;
      animateNumber(num, num.getAttribute('data-count') || '0');
      obs.unobserve(num);
    }
  });
}, {threshold: 0.6});

document.querySelectorAll('.kpi-num, .stat-num, .stat-value').forEach(el => numObserver.observe(el));

// Parallax de orbes
const orbA = document.querySelector('.orb-a');
const orbB = document.querySelector('.orb-b');
window.addEventListener('scroll', () => {
  const y = window.scrollY || 0;
  if (orbA) orbA.style.transform = `translateY(${y * 0.15}px)`;
  if (orbB) orbB.style.transform = `translateY(${y * 0.10}px)`;
});

// Carrusel básico accesible
document.querySelectorAll('.carousel').forEach(initCarousel);
function initCarousel(carousel){
  const track = carousel.querySelector('.carousel-track');
  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const prev = carousel.querySelector('.control.prev');
  const next = carousel.querySelector('.control.next');
  const dotsWrap = carousel.querySelector('.dots');
  let index = 0;

  // Dots
  slides.forEach((_, i) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', `Ir a la diapositiva ${i+1}`);
    b.setAttribute('role', 'tab');
    if (i === 0) b.setAttribute('aria-selected','true');
    dotsWrap.appendChild(b);
    b.addEventListener('click', () => goTo(i));
  });

  const dots = Array.from(dotsWrap.querySelectorAll('button'));

  function goTo(i){
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d,di)=> d.setAttribute('aria-selected', di===index ? 'true' : 'false'));
  }

  prev?.addEventListener('click', () => goTo(index-1));
  next?.addEventListener('click', () => goTo(index+1));

  // Teclado
  carousel.querySelector('.carousel-viewport')?.addEventListener('keydown', (e)=>{
    if (e.key === 'ArrowRight') goTo(index+1);
    if (e.key === 'ArrowLeft') goTo(index-1);
  });

  // Swipe básico
  let startX = 0, dx = 0;
  const viewport = carousel.querySelector('.carousel-viewport');
  viewport.addEventListener('pointerdown', (e)=>{ startX = e.clientX; viewport.setPointerCapture(e.pointerId); });
  viewport.addEventListener('pointermove', (e)=>{ if (startX) dx = e.clientX - startX; });
  viewport.addEventListener('pointerup', ()=>{
    if (dx > 40) goTo(index-1);
    if (dx < -40) goTo(index+1);
    startX = 0; dx = 0;
  });
}

// Fondo de partículas suave
const canvas = document.getElementById('pt-particles');
const ctx = canvas?.getContext('2d');
function resizeCanvas(){
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const particles = [];
const COUNT = 36;
for (let i=0;i<COUNT;i++){
  particles.push({
    x: Math.random()* (canvas?.width || 1),
    y: Math.random()* (canvas?.height || 1),
    r: 1 + Math.random()*2,
    dx: .15 + Math.random()*.15,
    dy: .1 + Math.random()*.15,
    a: .35 + Math.random()*.25
  });
}
function draw(){
  if (!ctx || !canvas) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles.forEach(p=>{
    ctx.globalAlpha = p.a;
    ctx.fillStyle = '#509E2F';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
    ctx.fill();
    p.x += p.dx; p.y += p.dy;
    if (p.x > canvas.width) p.x = 0;
    if (p.y > canvas.height) p.y = 0;
  });
  requestAnimationFrame(draw);
}
draw();
