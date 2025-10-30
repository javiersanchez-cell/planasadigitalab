// Dataset y reglas (se conservan si ya existían)
const KEY = 'providers:matrix:fixed';
const getAll = ()=> { try{ return JSON.parse(localStorage.getItem(KEY)||'[]'); }catch{ return []; } };
const setAll = arr => localStorage.setItem(KEY, JSON.stringify(arr));

const map5 = v => ({'muy bajo':10,'bajo':30,'medio':50,'alto':75,'muy alto':90}[(v||'').toLowerCase()] ?? 50);
const mapExp = v => ({'nula':10,'parecidas':40,'experiencia':70,'amplia':90}[(v||'').toLowerCase()] ?? 50);

function calcX(r){
  return Math.round(
    map5(r.criterios.capacidad)*0.4 +
    map5(r.criterios.necesidades)*0.25 +
    map5(r.criterios.coste)*0.2 +
    map5(r.criterios.fiabilidad)*0.15
  );
}
function calcY(r){
  let bonus = 0;
  const tech = (r.tecnologias||'').toLowerCase();
  if ((r.ecosistema||[]).includes('innovacion')) bonus += 5;
  if (tech.includes('ml') || tech.includes('ia') || tech.includes('ai')) bonus += 5;
  const base = map5(r.criterios.innovacion)*0.6 + mapExp(r.experiencia)*0.4 + bonus;
  return Math.max(0, Math.min(100, Math.round(base)));
}
function withXY(arr){ return arr.map(r=> ({...r, x: Number.isFinite(r.x)? r.x : calcX(r), y: Number.isFinite(r.y)? r.y : calcY(r)})); }

// Header interactions
const menuBtn = document.getElementById('pt-menu-btn');
const drawer = document.getElementById('pt-drawer');
function setDrawer(open){ if (!drawer || !menuBtn) return; if (open){ drawer.classList.add('open'); drawer.removeAttribute('hidden'); } else { drawer.classList.remove('open'); drawer.setAttribute('hidden',''); } menuBtn.setAttribute('aria-expanded', String(open)); }
menuBtn?.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
drawer?.addEventListener('click', (e) => { if (e.target.matches('a')) setDrawer(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer?.classList.contains('open')) setDrawer(false); });
const profileBtn = document.getElementById('profile-menu-btn');
const profileMenu = document.getElementById('profile-menu');
profileBtn?.addEventListener('click', (e) => { e.stopPropagation(); const exp = profileBtn.getAttribute('aria-expanded')==='true'; if (exp){ profileBtn.setAttribute('aria-expanded','false'); profileMenu.setAttribute('hidden',''); } else { profileBtn.setAttribute('aria-expanded','true'); profileMenu.removeAttribute('hidden'); profileMenu.querySelector('[role="menuitem"]')?.focus(); } });
document.addEventListener('click', (e)=>{ if (profileBtn?.getAttribute('aria-expanded')==='true' && !profileMenu.contains(e.target) && e.target!==profileBtn) { profileBtn.setAttribute('aria-expanded','false'); profileMenu.setAttribute('hidden',''); } });

// Refs
const form = document.getElementById('prov-form');
const statusEl = document.getElementById('status');
const btnAdd = document.getElementById('btn-add');
const btnExport = document.getElementById('btn-export');
const btnImport = document.getElementById('btn-import');
const btnClear = document.getElementById('btn-clear');
const tbody = document.getElementById('tbl-body');
const matrix = document.getElementById('matrix');
const fltCat = document.getElementById('flt-cat');
const fltRol = document.getElementById('flt-rol');
const chartX = document.getElementById('chart-x');
const chartY = document.getElementById('chart-y');

// Tooltip global para matriz y barras
let tooltip = document.getElementById('tooltip');
if (!tooltip){ tooltip = document.createElement('div'); tooltip.id='tooltip'; tooltip.className='tooltip'; tooltip.hidden = true; document.body.appendChild(tooltip); }
function showTip(html, x, y){ tooltip.innerHTML = html; tooltip.style.left = x+'px'; tooltip.style.top = y+'px'; tooltip.hidden = false; }
function hideTip(){ tooltip.hidden = true; }

// Helpers datos/filters
function withinFilters(r){
  const byCat = !fltCat || fltCat.value==='all' || r.cat===fltCat.value;
  const byRol = !fltRol || fltRol.value==='all' || r.rol===fltRol.value;
  return byCat && byRol;
}
function join(a){ return Array.isArray(a)&&a.length ? a.join(' | ') : ''; }
function px(val, total){ return Math.max(0, Math.min(100, Number(val))) / 100 * total; }

// Tabla estilizada
function rowTemplate(r, idx){
  const catClass = `cat-${(r.cat||'').toLowerCase()}`;
  const roleClass = `role-${(r.rol||'').toLowerCase()}`;
  return `
    <tr>
      <td>${r.empresaLegal}</td>
      <td>${r.contactoNombre}</td>
      <td>${r.contactoEmail}</td>
      <td>${r.contactoTelefono||''}</td>
      <td><span class="badge ${roleClass}">${r.rol}</span></td>
      <td><span class="chip ${catClass}">${r.cat}</span></td>
      <td>${join(r.ecosistema)}</td>
      <td>${join(r.areas)}</td>
      <td>${r.experiencia}</td>
      <td>${r.criterios.capacidad}</td>
      <td>${r.criterios.necesidades}</td>
      <td>${r.criterios.innovacion}</td>
      <td>${r.criterios.coste}</td>
      <td>${r.criterios.fiabilidad}</td>
      <td class="num">${r.x}</td>
      <td class="num">${r.y}</td>
      <td>
        <button data-act="focus" data-idx="${idx}">Ver</button>
        <button data-act="del" data-idx="${idx}">Eliminar</button>
      </td>
    </tr>
  `;
}
function renderList(){
  const data = getAll();
  const rows = data.map((r,i)=> withinFilters(r) ? rowTemplate(r,i) : '').join('');
  tbody.innerHTML = rows || '<tr><td colspan="17">Sin datos</td></tr>';
  tbody.querySelectorAll('button[data-act="del"]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const i = Number(btn.dataset.idx);
      const arr = getAll(); arr.splice(i,1); setAll(arr); renderAll();
    });
  });
  tbody.querySelectorAll('button[data-act="focus"]').forEach(btn=>{
    btn.addEventListener('click', ()=> focusPoint(Number(btn.dataset.idx)));
  });
}

// Matriz con jitter y tooltip
function renderTicks(){
  const ticks = matrix.querySelector('.ticks');
  if (!ticks) return;
  ticks.innerHTML = '';
  for (let i=10;i<100;i+=10){
    const v = document.createElement('div');
    v.style.position='absolute'; v.style.left=`calc(${i}% - 1px)`; v.style.top='0'; v.style.bottom='0'; v.style.width='1px'; v.style.background='rgba(0,0,0,.05)';
    const h = document.createElement('div');
    h.style.position='absolute'; h.style.top=`calc(${100-i}% - 1px)`; h.style.left='0'; h.style.right='0'; h.style.height='1px'; h.style.background='rgba(0,0,0,.05)';
    ticks.appendChild(v); ticks.appendChild(h);
  }
}
function renderMatrix(){
  const data = getAll();
  matrix.querySelectorAll('.point').forEach(n=> n.remove());
  renderTicks();
  const rect = matrix.getBoundingClientRect();
  const w = rect.width, h = rect.height;
  const jitter = (i)=> ((i%2===0)? 1 : -1) * (4 + (i%3)*2);

  data.forEach((r,idx)=>{
    if (!withinFilters(r)) return;
    const el = document.createElement('button');
    el.type='button';
    const catClass = `cat-${(r.cat||'').toLowerCase()}`;
    el.className = `point ${catClass}`;
    el.textContent = r.empresaLegal;
    el.style.left = (px(r.x, w) + jitter(idx)) + 'px';
    el.style.top  = (h - px(r.y, h) + jitter(idx)) + 'px';
    el.addEventListener('mouseenter', (e)=> showTip(`<strong>${r.empresaLegal}</strong><br>X: ${r.x} • Y: ${r.y}<br>${r.cat} • ${r.rol}`, e.clientX, e.clientY));
    el.addEventListener('mousemove', (e)=> showTip(tooltip.innerHTML, e.clientX, e.clientY));
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('click', ()=> highlightRow(idx));
    matrix.appendChild(el);
  });
}
function highlightRow(idx){
  const rows = Array.from(tbody.querySelectorAll('tr'));
  rows.forEach(r=> r.style.outline = '');
  const row = rows[idx];
  if (row){
    row.style.outline = '3px solid rgba(80,158,47,.35)';
    row.scrollIntoView({behavior:'smooth', block:'center'});
  }
}
function focusPoint(idx){
  const pts = Array.from(matrix.querySelectorAll('.point'));
  const el = pts[idx];
  if (el){
    el.focus();
    el.animate([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}], {duration:600});
  }
}

// Barras SVG con degradado y animación
function drawBars(container, series, gradId, colors){
  container.innerHTML = '';
  const w = container.clientWidth || 600;
  const h = container.clientHeight || 340;
  const pad = {t:28, r:20, b:58, l:48};
  const sw = w - pad.l - pad.r;
  const sh = h - pad.t - pad.b;

  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  container.appendChild(svg);

  // Defs gradient
  const defs = document.createElementNS('http://www.w3.org/2000/svg','defs');
  const grad = document.createElementNS('http://www.w3.org/2000/svg','linearGradient');
  grad.setAttribute('id', gradId);
  grad.setAttribute('x1','0'); grad.setAttribute('x2','0'); grad.setAttribute('y1','1'); grad.setAttribute('y2','0');
  const s1 = document.createElementNS('http://www.w3.org/2000/svg','stop'); s1.setAttribute('offset','0%'); s1.setAttribute('stop-color', colors[0]);
  const s2 = document.createElementNS('http://www.w3.org/2000/svg','stop'); s2.setAttribute('offset','100%'); s2.setAttribute('stop-color', colors[1]);
  grad.appendChild(s1); grad.appendChild(s2); defs.appendChild(grad); svg.appendChild(defs);

  // Grid horizontal
  const grid = document.createElementNS('http://www.w3.org/2000/svg','g'); grid.setAttribute('class','grid'); svg.appendChild(grid);
  for (let y=0; y<=100; y+=20){
    const yy = pad.t + sh - (y/100)*sh;
    const line = document.createElementNS('http://www.w3.org/2000/svg','line');
    line.setAttribute('x1', String(pad.l)); line.setAttribute('x2', String(pad.l+sw));
    line.setAttribute('y1', String(yy)); line.setAttribute('y2', String(yy));
    grid.appendChild(line);
    const txt = document.createElementNS('http://www.w3.org/2000/svg','text');
    txt.setAttribute('x', String(pad.l-10)); txt.setAttribute('y', String(yy+4)); txt.setAttribute('text-anchor','end'); txt.textContent = y;
    svg.appendChild(txt);
  }

  // Barras
  const n = series.length;
  const step = sw / Math.max(n,1);
  const barW = step * 0.62;
  series.forEach((s,i)=>{
    const x = pad.l + (i*step) + (step - barW)/2;
    const hval = (s.value/100)*sh;
    const y = pad.t + sh - hval;

    const rect = document.createElementNS('http://www.w3.org/2000/svg','rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(pad.t + sh));
    rect.setAttribute('width', String(barW));
    rect.setAttribute('height', '0');
    rect.setAttribute('fill', `url(#${gradId})`);
    rect.setAttribute('rx','8');
    rect.setAttribute('class','bar');
    rect.addEventListener('mouseenter', (e)=> showTip(`<strong>${s.name}</strong><br>${s.value}`, e.clientX, e.clientY));
    rect.addEventListener('mousemove', (e)=> showTip(tooltip.innerHTML, e.clientX, e.clientY));
    rect.addEventListener('mouseleave', hideTip);
    svg.appendChild(rect);

    // Etiqueta X
    const label = document.createElementNS('http://www.w3.org/2000/svg','text');
    label.setAttribute('x', String(x + barW/2));
    label.setAttribute('y', String(h - 22));
    label.setAttribute('text-anchor','middle');
    label.setAttribute('transform', `rotate(-12 ${x + barW/2} ${h - 22})`);
    label.textContent = s.name;
    svg.appendChild(label);

    // Valor
    const val = document.createElementNS('http://www.w3.org/2000/svg','text');
    val.setAttribute('x', String(x + barW/2));
    val.setAttribute('y', String(pad.t + sh - hval - 6));
    val.setAttribute('text-anchor','middle');
    val.setAttribute('class','value');
    val.textContent = s.value;
    svg.appendChild(val);

    // Animación
    const start = performance.now();
    function animate(ts){
      const t = Math.min(1, (ts - start)/600);
      const curH = hval * t;
      rect.setAttribute('y', String(pad.t + sh - curH));
      rect.setAttribute('height', String(curH));
      val.setAttribute('y', String(pad.t + sh - curH - 6));
      if (t < 1) requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  });
}

// Controles y acciones
function renderCharts(){
  if (!chartX || !chartY) return;
  const data = getAll().filter(withinFilters);
  const sX = data.map(d=> ({ name: d.empresaLegal, value: d.x }));
  const sY = data.map(d=> ({ name: d.empresaLegal, value: d.y }));
  drawBars(chartX, sX, 'grad-x', ['#7ddc84','#509E2F']);
  drawBars(chartY, sY, 'grad-y', ['#a2e1ff','#3e7c26']);
}
function renderAll(){ updateHeroStats(); renderMatrix(); renderList(); renderCharts(); }

fltCat?.addEventListener('change', renderAll);
fltRol?.addEventListener('change', renderAll);

// Alta mock (se mantiene tu formulario)
btnAdd?.addEventListener('click', ()=>{
  if (!form) return;
  if (!form.checkValidity()){ form.reportValidity(); return; }
  const fd = new FormData(form);
  const r = {
    empresaLegal: fd.get('empresaLegal')||'',
    contactoNombre: fd.get('contactoNombre')||'',
    contactoEmail: fd.get('contactoEmail')||'',
    contactoTelefono: fd.get('contactoTelefono')||'',
    rol: String(fd.get('rol')||'White'),
    cat: String(fd.get('cat')||'Consultor'),
    ecosistema: String(fd.get('ecosistema')||'').split('|').map(s=>s.trim()).filter(Boolean),
    areas: String(fd.get('areas')||'').split('|').map(s=>s.trim()).filter(Boolean),
    experiencia: String(fd.get('experiencia')||'Medio'),
    criterios:{
      capacidad: String(fd.get('crit_capacidad')||'Medio'),
      necesidades: String(fd.get('crit_necesidades')||'Medio'),
      innovacion: String(fd.get('crit_innovacion')||'Medio'),
      coste: String(fd.get('crit_coste')||'Medio'),
      fiabilidad: String(fd.get('crit_fiabilidad')||'Medio')
    },
    tecnologias: String(fd.get('tecnologias')||'')
  };
  r.x = calcX(r); r.y = calcY(r);
  const arr = getAll(); arr.push(r); setAll(arr);
  statusEl && (statusEl.textContent = 'Proveedor añadido.');
  form.reset(); renderAll();
  setTimeout(()=> { if (statusEl) statusEl.textContent=''; }, 1600);
});

// CSV + limpiar
btnExport?.addEventListener('click', ()=>{
  const arr = getAll();
  const header = ['empresa','contacto','email','telefono','rol','categoria','ecosistema','areas','experiencia','capacidad','adaptacion','innovacion','coste','fiabilidad','x','y'];
  const escape = s => String(s??'').replace(/[\n\r,]+/g,' ');
  const lines = [header.join(',')];
  for (const r of arr){
    lines.push([
      escape(r.empresaLegal), escape(r.contactoNombre), escape(r.contactoEmail), escape(r.contactoTelefono),
      r.rol, r.cat, (r.ecosistema||[]).join('|'), (r.areas||[]).join('|'), r.experiencia,
      r.criterios.capacidad, r.criterios.necesidades, r.criterios.innovacion, r.criterios.coste, r.criterios.fiabilidad,
      r.x, r.y
    ].join(','));
  }
  const blob = new Blob([lines.join('\n')], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'proveedores-matriz.csv'; a.click();
  URL.revokeObjectURL(url);
});
btnImport?.addEventListener('change', ()=>{
  const f = btnImport?.files?.[0]; if (!f) return;
  const rd = new FileReader();
  rd.onload = ()=>{
    const text = String(rd.result||'');
    const lines = text.split(/\r?\n/).filter(Boolean);
    if (!lines.length) return;
    const start = lines[0].toLowerCase().includes('empresa') ? 1 : 0;
    const arr = getAll();
    for (let i=start;i<lines.length;i++){
      const c = lines[i].split(',');
      arr.push({
        empresaLegal:c[0]||'', contactoNombre:c[1]||'', contactoEmail:c[2]||'', contactoTelefono:c[3]||'',
        rol:c[4]||'White', cat:c[5]||'Consultor',
        ecosistema:(c[6]||'').split('|').filter(Boolean), areas:(c[7]||'').split('|').filter(Boolean),
        experiencia:c[8]||'Medio',
        criterios:{ capacidad:c[9]||'Medio', necesidades:c[10]||'Medio', innovacion:c[11]||'Medio', coste:c[12]||'Medio', fiabilidad:c[13]||'Medio' },
        x:Number(c[14]||0), y:Number(c[15]||0),
        tecnologias:''
      });
    }
    setAll(withXY(arr)); renderAll();
  };
  rd.readAsText(f);
});
btnClear?.addEventListener('click', ()=>{ if (confirm('¿Eliminar datos guardados?')){ setAll([]); renderAll(); } });

// Redibujar responsivo
window.addEventListener('resize', renderCharts);
window.addEventListener('resize', renderMatrix);

// Actualizar estadísticas del hero
function updateHeroStats(){
  const data = getAll();
  const totalProviders = data.length;
  
  // Calcular promedio de capacidad (X)
  const avgX = totalProviders > 0 
    ? Math.round(data.reduce((sum, r) => sum + r.x, 0) / totalProviders) 
    : 0;
  
  // Calcular promedio de innovación (Y)
  const avgY = totalProviders > 0 
    ? Math.round(data.reduce((sum, r) => sum + r.y, 0) / totalProviders) 
    : 0;
  
  // Actualizar DOM
  const totalEl = document.getElementById('total-providers');
  const capacityEl = document.getElementById('avg-capacity');
  const innovationEl = document.getElementById('avg-innovation');
  
  if (totalEl) totalEl.textContent = totalProviders;
  if (capacityEl) capacityEl.textContent = avgX;
  if (innovationEl) innovationEl.textContent = avgY;
}

// Primer paint
setAll(withXY(getAll()));
updateHeroStats();
renderAll();
