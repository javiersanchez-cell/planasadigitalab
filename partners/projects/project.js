// Drawer
const menuBtn = document.getElementById('pt-menu-btn');
const drawer = document.getElementById('pt-drawer');
function setDrawer(open){
  if (!drawer || !menuBtn) return;
  if (open){ drawer.classList.add('open'); drawer.removeAttribute('hidden'); }
  else { drawer.classList.remove('open'); drawer.setAttribute('hidden',''); }
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn?.addEventListener('click', ()=> setDrawer(!drawer.classList.contains('open')));
drawer?.addEventListener('click', e=>{ if (e.target.matches('a')) setDrawer(false); });
document.addEventListener('keydown', e=>{ if (e.key==='Escape' && drawer?.classList.contains('open')) setDrawer(false); });

// Perfil (menu button)
const profileBtn = document.getElementById('profile-menu-btn');
const profileMenu = document.getElementById('profile-menu');
function openProfileMenu(){ if (!profileBtn||!profileMenu) return; profileBtn.setAttribute('aria-expanded','true'); profileMenu.removeAttribute('hidden'); profileMenu.querySelector('[role="menuitem"]')?.focus(); }
function closeProfileMenu(){ if (!profileBtn||!profileMenu) return; profileBtn.setAttribute('aria-expanded','false'); profileMenu.setAttribute('hidden',''); profileBtn.focus(); }
profileBtn?.addEventListener('click', e=>{ e.stopPropagation(); const exp = profileBtn.getAttribute('aria-expanded')==='true'; exp?closeProfileMenu():openProfileMenu(); });
document.addEventListener('click', e=>{ const open = profileBtn?.getAttribute('aria-expanded')==='true'; if (!open) return; if (!profileMenu.contains(e.target) && e.target!==profileBtn) closeProfileMenu(); });
profileMenu?.addEventListener('keydown', e=>{
  const items = Array.from(profileMenu.querySelectorAll('[role="menuitem"]'));
  const i = items.indexOf(document.activeElement);
  if (e.key==='Escape'){ e.preventDefault(); closeProfileMenu(); }
  if (e.key==='ArrowDown'){ e.preventDefault(); items[(i+1)%items.length]?.focus(); }
  if (e.key==='ArrowUp'){ e.preventDefault(); items[(i-1+items.length)%items.length]?.focus(); }
  if (e.key==='Home'){ e.preventDefault(); items[0]?.focus(); }
  if (e.key==='End'){ e.preventDefault(); items[items.length-1]?.focus(); }
});
profileBtn?.addEventListener('keydown', e=>{
  if (e.key==='Enter'||e.key===' '||e.key==='ArrowDown'){ e.preventDefault(); openProfileMenu(); }
});

// Helpers fecha
const pad = n=> String(n).padStart(2,'0');
const parseISO = s=> new Date(s+'T00:00:00');
const fmtISO = d=> `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const sameDay = (a,b)=> a.getFullYear()===b.getFullYear() && a.getMonth()===b.getMonth() && a.getDate()===b.getDate();

// Datos de fases - Definidas directamente para AI4Berries
const phases = [
  {
    id: 'presentacion',
    label: 'Presentación y Exposición',
    start: parseISO('2025-01-15'),
    end: parseISO('2025-02-15'),
    color: '#509E2F'
  },
  {
    id: 'poc',
    label: 'PoC - Proof of Concept',
    start: parseISO('2025-02-16'),
    end: parseISO('2025-04-15'),
    color: '#509E2F'
  },
  {
    id: 'mvp',
    label: 'MVP - Producto Mínimo Viable',
    start: parseISO('2025-04-16'),
    end: parseISO('2025-08-15'),
    color: '#509E2F'
  },
  {
    id: 'adjudicacion',
    label: 'Decisión y Adjudicación',
    start: parseISO('2025-08-16'),
    end: parseISO('2025-10-23'),
    color: '#509E2F'
  }
];
const minDate = phases.reduce((m,p)=> p.start<m? p.start:m, phases[0].start);
let currentMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);

// Render de un mes
const grid = document.getElementById('calendar-grid');
const monthLabel = document.getElementById('month-label');

function renderMonth(date){
  const y = date.getFullYear(), m = date.getMonth();
  monthLabel.textContent = date.toLocaleString('es-ES', { month:'long', year:'numeric' });

  grid.innerHTML = '';
  grid.setAttribute('aria-labelledby','month-label');

  // Primer día y offset (lunes=0)
  const first = new Date(y, m, 1);
  const startOffset = (first.getDay()+6)%7;
  const daysInMonth = new Date(y, m+1, 0).getDate();

  // Relleno anterior
  for (let i=0;i<startOffset;i++){
    const empty = document.createElement('div');
    empty.className = 'day';
    empty.setAttribute('aria-disabled','true');
    grid.appendChild(empty);
  }

  // Días del mes
  for (let d=1; d<=daysInMonth; d++){
    const dayDate = new Date(y, m, d);
    const cell = document.createElement('div');
    cell.className = 'day';
    cell.setAttribute('role','gridcell');
    cell.setAttribute('aria-selected','false');
    cell.dataset.date = fmtISO(dayDate);

    const n = document.createElement('div');
    n.className = 'num'; n.textContent = d;
    cell.appendChild(n);

    const bars = document.createElement('div');
    bars.className = 'bars';

    phases.forEach(p=>{
      if (dayDate >= p.start && dayDate <= p.end){
        const b = document.createElement('div');
        b.className = 'bar';
        b.dataset.phase = p.id;
        b.style.background = p.color;
        b.title = `${p.label} — ${fmtISO(p.start)} → ${fmtISO(p.end)}`;
        bars.appendChild(b);
        const current = cell.getAttribute('aria-label') || `${fmtISO(dayDate)}`;
        cell.setAttribute('aria-label', `${current} • ${p.label}`);
      }
    });

    cell.appendChild(bars);
    if (sameDay(dayDate, new Date())) cell.classList.add('today');

    cell.addEventListener('click', ()=>{
      const bar = cell.querySelector('.bar');
      if (bar) selectPhase(bar.dataset.phase);
    });

    grid.appendChild(cell);
  }
}

// Navegación mes a mes
document.getElementById('prev-month')?.addEventListener('click', ()=>{
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth()-1, 1);
  renderMonth(currentMonth);
});
document.getElementById('next-month')?.addEventListener('click', ()=>{
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth()+1, 1);
  renderMonth(currentMonth);
});

// Selección de fase: resalta rango, salta al mes de inicio
function selectPhase(phaseId){
  const ph = phases.find(p=> p.id===phaseId);
  if (!ph) return;

  // Ir al mes del inicio y renderizar + resaltar (si existe el calendario)
  if (document.getElementById('calendar-grid')) {
    currentMonth = new Date(ph.start.getFullYear(), ph.start.getMonth(), 1);
    renderMonth(currentMonth);

    // Resaltar días del rango
    document.querySelectorAll('.day').forEach(cell=>{
      const d = cell.dataset.date ? parseISO(cell.dataset.date) : null;
      const selected = d && d >= ph.start && d <= ph.end;
      cell?.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
  }

  // Sincronizar subida
  const sel = document.getElementById('upload-phase');
  if (sel) sel.value = phaseId;
  applyPhaseLimits(phaseId);

  const status = document.getElementById('page-status');
  if (status) status.textContent = `Fase seleccionada: ${ph.label}`;
}

// LÍMITES POR FASE (subida)
const uploadPhaseSel = document.getElementById('upload-phase');
const uploadInput = document.getElementById('upload-input');
const uploadHelp = document.getElementById('upload-help');
const uploadStatus = document.getElementById('upload-status');
const uploadList = document.getElementById('upload-list');
const btnUploadClear = document.getElementById('btn-upload-clear');
const btnUploadSave = document.getElementById('btn-upload-save');
const histTbody = document.getElementById('hist-tbody');
const histFilter = document.getElementById('history-phase-filter');
// Role
function getUserRole(){ try { return sessionStorage.getItem('userRole')||'partner'; } catch { return 'partner'; } }
function getUserName(){ try { return sessionStorage.getItem('userName')||''; } catch { return ''; } }
function getProjectKey(){
  const path = (location.pathname.split('/').pop()||'').toLowerCase();
  const map = {
    'ai4berries.html':'ai4berries',
    'forecast-produccion.html':'forecast',
    'ia-vision-calidad.html':'vision',
    'ia-recomendador-riego.html':'riego',
    'ia-anomalias-cadena-frio.html':'anomalias',
    'iot-sensores.html':'iot',
    'cloud-migracion.html':'cloud',
    'analytics-dashboard.html':'analytics'
  };
  return map[path]||'general';
}

// Definir límites de fase directamente
const phaseLimits = {
  'presentacion': {
    accept: ['.pdf', '.pptx', '.docx'],
    maxfiles: 10,
    maxmb: 20
  },
  'poc': {
    accept: ['.pdf', '.csv', '.xlsx', '.py', '.ipynb', '.md'],
    maxfiles: 15,
    maxmb: 50
  },
  'mvp': {
    accept: ['.pdf', '.csv', '.xlsx', '.py', '.ipynb', '.md', '.zip'],
    maxfiles: 25,
    maxmb: 100
  },
  'adjudicacion': {
    accept: ['.pdf', '.docx', '.xlsx', '.zip'],
    maxfiles: 20,
    maxmb: 50
  }
};

function applyPhaseLimits(phaseKey){
  const lim = phaseLimits[phaseKey];
  if (!lim){ uploadInput?.removeAttribute('accept'); uploadHelp.textContent = 'Seleccione una fase para ver los tipos y límites admitidos.'; return; }
  uploadInput?.setAttribute('accept', lim.accept.join(','));
  uploadHelp.textContent = `Permitidos: ${lim.accept.join(' ')} • Máx archivos: ${lim.maxfiles} • Máx tamaño: ${lim.maxmb}MB`;
}
uploadPhaseSel?.addEventListener('change', e=> applyPhaseLimits(e.target.value));

// Selección y validación de archivos
uploadInput?.addEventListener('change', ()=>{
  uploadList.innerHTML = '';
  uploadStatus.textContent = '';

  const phaseKey = uploadPhaseSel.value || '';
  const lim = phaseLimits[phaseKey];
  const files = Array.from(uploadInput.files || []);

  if (!phaseKey){ uploadStatus.textContent = 'Seleccione primero una fase.'; uploadInput.value = ''; return; }
  if (!files.length) return;

  if (files.length > lim.maxfiles){ uploadStatus.textContent = `Demasiados archivos (${files.length}). Máximo: ${lim.maxfiles}.`; uploadInput.value = ''; return; }

  const maxBytes = lim.maxmb * 1024 * 1024;
  const acceptSet = new Set(lim.accept.map(x=>x.toLowerCase()));
  for (const f of files){
    const ext = '.' + (f.name.split('.').pop()||'').toLowerCase();
    if (acceptSet.size && !acceptSet.has(ext) && !acceptSet.has((f.type||'').toLowerCase())){ uploadStatus.textContent = `Tipo no permitido: ${f.name} (${ext}).`; uploadInput.value=''; return; }
    if (f.size > maxBytes){ uploadStatus.textContent = `Archivo demasiado grande: ${f.name}. Máx ${lim.maxmb}MB.`; uploadInput.value=''; return; }
  }

  files.forEach(f=>{
    const li = document.createElement('li');
    li.innerHTML = `<span>${f.name} — ${(f.size/1024).toFixed(0)} KB</span>`;
    const btn = document.createElement('button'); btn.type='button'; btn.textContent='Quitar';
    btn.addEventListener('click', ()=>{ uploadStatus.textContent = 'Seleccione de nuevo (limitación del navegador).'; uploadInput.value=''; uploadList.innerHTML=''; });
    li.appendChild(btn); uploadList.appendChild(li);
  });

  uploadStatus.textContent = `${files.length} archivo(s) listo(s) para guardar en fase "${phaseKey}".`;
});

// Historial
const storageKey = phase=> `project:ia-forecast:uploads:${phase}`;
function renderHistory(){
  const phasesKeys = ['descubrimiento','dataeng','features','modelado','validacion','mlops'];
  const filter = histFilter?.value || 'all';
  const rows = [];
  phasesKeys.forEach(phase=>{
    const arr = JSON.parse(localStorage.getItem(storageKey(phase)) || '[]');
    arr.forEach(item=>{
      if (filter!=='all' && phase!==filter) return;
      rows.push({ phase, ...item });
    });
  });
  rows.sort((a,b)=> (b.savedAt||'').localeCompare(a.savedAt||''));
  histTbody.innerHTML = '';
  rows.forEach(r=>{
    const tr = document.createElement('tr');
    const when = r.savedAt ? r.savedAt.replace('T',' ').split('.')[0] : '';
    const size = r.size ? `${(r.size/1024).toFixed(0)} KB` : '';
    tr.innerHTML = `
      <td>${r.phase}</td>
      <td>${r.name}</td>
      <td>${size}</td>
      <td>${when}</td>
      <td><div class="row-actions">
        <button type="button" data-phase="${r.phase}" data-name="${r.name}">Eliminar</button>
      </div></td>
    `;
    histTbody.appendChild(tr);
  });
  histTbody.querySelectorAll('button[data-name]').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const phase = btn.dataset.phase, name = btn.dataset.name;
      const arr = JSON.parse(localStorage.getItem(storageKey(phase)) || '[]');
      const next = arr.filter(x=> x.name !== name);
      localStorage.setItem(storageKey(phase), JSON.stringify(next));
      renderHistory();
    });
  });
}
histFilter?.addEventListener('change', renderHistory);

// Botones mes
document.getElementById('prev-month')?.addEventListener('keydown', e=>{ if (e.key==='ArrowLeft'){ e.preventDefault(); e.currentTarget.click(); } });
document.getElementById('next-month')?.addEventListener('keydown', e=>{ if (e.key==='ArrowRight'){ e.preventDefault(); e.currentTarget.click(); } });

// Archivo de ejemplo (CSV)
(function setupSample(){
  const sample = `fecha,region,cultivo,previsto,real\n2025-10-01,EMEA,Berries,12400,12100\n2025-10-01,AMER,Berries,9200,9450\n`;
  const blob = new Blob([sample], {type:'text/csv'});
  const url = URL.createObjectURL(blob);
  const a = document.getElementById('sample-file');
  if (a) a.href = url;
})();

// Phase Upload Buttons (Timeline)
document.querySelectorAll('.phase-upload-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    const phase = btn.dataset.phase;
    const phaseSelect = document.getElementById('phase-select');
    const fileInput = document.getElementById('file-input');
    
    if (phaseSelect && fileInput) {
      // Scroll to upload section
      document.querySelector('.action-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Set phase in selector
      phaseSelect.value = phase;
      selectPhase(phase);
      
      // Focus on file input after a short delay
      setTimeout(() => {
        fileInput.focus();
      }, 500);
    }
  });
});

// Filtro de documentación por fase
const historyFilter = document.getElementById('history-phase-filter');
if (historyFilter) {
  historyFilter.addEventListener('change', function() {
    const selectedPhase = this.value;
    const allRows = document.querySelectorAll('#hist-tbody .hist-row');
    
    allRows.forEach(row => {
      const rowPhase = row.getAttribute('data-phase');
      if (selectedPhase === 'all' || rowPhase === selectedPhase) {
        row.style.display = '';
      } else {
        row.style.display = 'none';
      }
    });
    
    // Actualizar contador de documentos visibles
    const visibleRows = Array.from(allRows).filter(row => row.style.display !== 'none');
    const historyTitle = document.getElementById('history-title');
    if (historyTitle) {
      const count = visibleRows.length;
      if (selectedPhase === 'all') {
        historyTitle.textContent = `Documentos y Recursos (${count} totales)`;
      } else {
        const phaseName = phases.find(p => p.id === selectedPhase)?.label || selectedPhase;
        historyTitle.textContent = `Documentos y Recursos (${count} de ${phaseName})`;
      }
    }
  });
}

// Inicializar
(function init(){
  // Si es interno, cargar CSS adicional
  if (getUserRole()==='internal'){
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'project-internal.css';
    document.head.appendChild(link);
  }
  if (document.getElementById('calendar-grid')) {
    renderMonth(currentMonth);
  }
  selectPhase('presentacion');
  // Solo renderizar history si NO existe el nuevo filtro de documentación
  if (histTbody && !document.getElementById('history-phase-filter')) {
    renderHistory();
  }
  // Inicializar contador de documentación
  if (historyFilter) {
    historyFilter.dispatchEvent(new Event('change'));
  }
  // Acordeón del timeline: permitir solo uno abierto
  const acc = document.getElementById('roadmap-accordion');
  if (acc) {
    const items = Array.from(acc.querySelectorAll('details.roadmap-item'));
    items.forEach(d => {
      d.addEventListener('toggle', () => {
        if (d.open) {
          items.forEach(other => { if (other !== d) other.open = false; });
        }
      });
    });
  }

  // Render estado por proveedor si es usuario interno
  if (getUserRole()==='internal') {
    const userName = getUserName();
    const providersByProject = {
      ai4berries:[
        {name:'TechGrow', status:'poc', when:'2025-09-10'},
        {name:'AgriVision', status:'proposal', when:'2025-08-20'},
        {name:'DataSprout', status:'interested', when:'2025-07-02'}
      ],
      forecast:[
        {name:'BerryAI', status:'proposal', when:'2025-09-28'},
        {name:'IrrigaML', status:'interested', when:'2025-10-02'}
      ],
      vision:[{name:'AgriVision', status:'interested', when:'2025-10-01'}],
      riego:[{name:'IrrigaML', status:'poc', when:'2025-09-15'}],
      anomalias:[{name:'SmartCold', status:'interested', when:'2025-08-05'}],
      iot:[{name:'GreenSensors', status:'proposal', when:'2025-09-05'}],
      cloud:[{name:'FarmCloud', status:'interested', when:'2025-09-12'}],
      analytics:[{name:'DataSprout', status:'interested', when:'2025-10-10'}]
    };
    
    // Si es javiersanchez, mostrar todos los proveedores en todos los proyectos
    let list = providersByProject[getProjectKey()]||[];
    if (userName === 'javiersanchez') {
      const allProviders = [
        {name:'TechGrow', status:'poc', when:'2025-09-10'},
        {name:'AgriVision', status:'proposal', when:'2025-08-20'},
        {name:'DataSprout', status:'interested', when:'2025-07-02'},
        {name:'GreenSensors', status:'interested', when:'2025-08-15'},
        {name:'FarmCloud', status:'invited', when:'2025-08-01'},
        {name:'SmartCold', status:'proposal', when:'2025-09-05'},
        {name:'BerryAI', status:'poc', when:'2025-09-25'},
        {name:'IrrigaML', status:'interested', when:'2025-10-02'}
      ];
      list = allProviders;
    }
    
    if (list.length){
      const section = document.createElement('section');
      section.className = 'section';
      section.innerHTML = `
        <div class="pt-container">
          <div class="card glass providers-status">
            <div class="card-header"><h2 style="margin:0">Estado por proveedor</h2></div>
            <div class="status-list">
              ${list.map(p=>`<div class="provider-item"><span class="name">${p.name}</span><span class="pill ${p.status}" title="${p.when}">${p.status.toUpperCase()}</span></div>`).join('')}
            </div>
          </div>
        </div>`;
      // Insertar tras el roadmap
      const roadmap = document.querySelector('.roadmap-section');
      if (roadmap && roadmap.parentElement){ roadmap.parentElement.insertBefore(section, roadmap.nextSibling); }
      else { document.getElementById('main')?.appendChild(section); }
    }
  }
})();
