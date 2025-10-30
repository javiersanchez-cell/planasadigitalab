/* Drawer móvil */
const menuBtn = document.getElementById('pt-menu-btn');
const drawer = document.getElementById('pt-drawer');

function setDrawer(open){
  if (!drawer || !menuBtn) return;
  if (open) {
    drawer.classList.add('open');
    drawer.removeAttribute('hidden');
  } else {
    drawer.classList.remove('open');
    drawer.setAttribute('hidden','');
  }
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn?.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
drawer?.addEventListener('click', (e) => { if (e.target.matches('a')) setDrawer(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer?.classList.contains('open')) setDrawer(false); });
/* Utils: rol de usuario */
function getUserRole(){
  try { return sessionStorage.getItem('userRole') || 'partner'; } catch { return 'partner'; }
}
function getUserName(){
  try { return sessionStorage.getItem('userName') || ''; } catch { return ''; }
}

/* Render logos de proveedores (vista interna) */
function renderProvidersLogos(){
  const role = getUserRole();
  const userName = getUserName();
  const section = document.getElementById('providers-section');
  if (!section) return;
  if (role !== 'internal') { section.hidden = true; return; }

  const logosWrap = document.getElementById('providers-logos');
  if (!logosWrap) return;

  section.hidden = false;
  
  // Si el usuario es "javiersanchez", mostrar todos los proveedores
  const allProviders = [
    { name:'TechGrow' },
    { name:'AgriVision' },
    { name:'DataSprout' },
    { name:'GreenSensors' },
    { name:'FarmCloud' },
    { name:'SmartCold' },
    { name:'BerryAI' },
    { name:'IrrigaML' }
  ];
  
  const providers = (userName === 'javiersanchez') ? allProviders : allProviders.slice(0, 3);
  
  logosWrap.innerHTML = providers.map(p=>{
    const initials = p.name.split(' ').map(w=>w[0]).join('').slice(0,3).toUpperCase();
    return `<div class="provider-logo" title="${p.name}"><span>${initials}</span></div>`;
  }).join('');
}


/* Menú de perfil accesible (menu button APG) */
const profileBtn = document.getElementById('profile-menu-btn');
const profileMenu = document.getElementById('profile-menu');

function openProfileMenu(){
  if (!profileBtn || !profileMenu) return;
  profileBtn.setAttribute('aria-expanded','true');
  profileMenu.removeAttribute('hidden');
  const items = profileMenu.querySelectorAll('[role="menuitem"]');
  items[0]?.focus();
}
function closeProfileMenu(){
  if (!profileBtn || !profileMenu) return;
  profileBtn.setAttribute('aria-expanded','false');
  profileMenu.setAttribute('hidden','');
  profileBtn.focus();
}
function toggleProfileMenu(){
  const expanded = profileBtn.getAttribute('aria-expanded') === 'true';
  expanded ? closeProfileMenu() : openProfileMenu();
}
profileBtn?.addEventListener('click', (e) => { e.stopPropagation(); toggleProfileMenu(); });
document.addEventListener('click', (e) => {
  const isOpen = profileBtn?.getAttribute('aria-expanded') === 'true';
  if (!isOpen) return;
  if (!profileMenu.contains(e.target) && e.target !== profileBtn) closeProfileMenu();
});
profileMenu?.addEventListener('keydown', (e) => {
  const items = Array.from(profileMenu.querySelectorAll('[role="menuitem"]'));
  const current = items.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); closeProfileMenu(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); items[(current+1)%items.length]?.focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); items[(current-1+items.length)%items.length]?.focus(); }
  if (e.key === 'Home') { e.preventDefault(); items[0]?.focus(); }
  if (e.key === 'End') { e.preventDefault(); items[items.length-1]?.focus(); }
});
profileBtn?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProfileMenu(); }
  if (e.key === 'ArrowDown') { e.preventDefault(); openProfileMenu(); }
});

/* Cargar proyectos desde datos */
const projectsData = [
  {
    id: '1',
    name: 'AI4Berries',
    type: 'ia',
    status: 'completed',
    description: 'Plataforma de IA para optimización integral del cultivo de berries, desde campo hasta cadena de frío.',
    progress: 100,
    lastUpdate: 'Actualizado hoy',
    link: 'projects/ai4berries.html',
    badge: 'IA'
  },
  {
    id: '2',
    name: 'Forecast de producción',
    type: 'ia',
    status: 'in-progress',
    description: 'Modelos predictivos para rendimiento y demanda, con métricas explicables y backtesting.',
    progress: 0,
    lastUpdate: 'Actualizado hace 1 día',
    link: 'projects/forecast-produccion.html',
    badge: 'IA'
  },
  {
    id: '3',
    name: 'Visión artificial de calidad',
    type: 'ia',
    status: 'available',
    description: 'Inspección óptica en cadena de selección con detección de defectos y clasificación automática.',
    progress: 0,
    lastUpdate: 'Proyecto futuro',
    link: 'projects/ia-vision-calidad.html',
    badge: 'IA'
  },
  {
    id: '4',
    name: 'Recomendador de riego',
    type: 'ia',
    status: 'in-progress',
    description: 'Optimización de riego con modelos de evapotranspiración y sensores de humedad de suelo.',
    progress: 0,
    lastUpdate: 'Actualizado hace 2 semanas',
    link: 'projects/ia-recomendador-riego.html',
    badge: 'IA'
  },
  {
    id: '5',
    name: 'Detección de anomalías en cadena de frío',
    type: 'ia',
    status: 'available',
    description: 'Modelos de series temporales para anticipar incidentes y proteger la calidad del producto.',
    progress: 0,
    lastUpdate: 'Proyecto futuro',
    link: 'projects/ia-anomalias-cadena-frio.html',
    badge: 'IA'
  },
  {
    id: '6',
    name: 'Red de sensores IoT',
    type: 'iot',
    status: 'available',
    description: 'Infraestructura IoT para monitorización en tiempo real de cultivos con sensores ambientales y edge computing.',
    progress: 0,
    lastUpdate: 'Proyecto futuro',
    link: 'projects/iot-sensores.html',
    badge: 'IoT'
  },
  {
    id: '7',
    name: 'Migración Cloud híbrida',
    type: 'cloud',
    status: 'available',
    description: 'Arquitectura multi-cloud para escalabilidad de aplicaciones críticas con Azure y AWS.',
    progress: 0,
    lastUpdate: 'Proyecto futuro',
    link: 'projects/cloud-migracion.html',
    badge: 'Cloud'
  },
  {
    id: '8',
    name: 'Dashboard de Analytics unificado',
    type: 'analytics',
    status: 'available',
    description: 'Plataforma de Business Intelligence para análisis integral de KPIs operativos y de negocio.',
    progress: 0,
    lastUpdate: 'Proyecto futuro',
    link: 'projects/analytics-dashboard.html',
    badge: 'Analytics'
  }
];

let projects = [];
let rows = [];
let filterToolbar;
let filterBtns;
let list;
let status;

// Función para crear el HTML de una tarjeta de proyecto
function createProjectCard(project) {
  const statusClass = project.status === 'completed' ? 'completed' : 
                     project.status === 'in-progress' ? 'collaborating' : 'available';
  
  const statusBadgeIcon = project.status === 'completed' 
    ? '<path d="M13.5 4.5L6 12l-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
    : project.status === 'in-progress'
    ? '<path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="currentColor" stroke-width="1.5"/><path d="M14 14c0-2.21-2.69-4-6-4s-6 1.79-6 4" stroke="currentColor" stroke-width="1.5"/>'
    : '<circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" fill="none"/><path d="M8 5v3m0 3h.01" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>';
  
  const statusBadgeClass = project.status === 'completed' ? 'completed-badge' :
                          project.status === 'in-progress' ? 'collab-badge' : 'available-badge';
  
  const statusLabel = project.status === 'completed' ? 'Proyecto completado' :
                     project.status === 'in-progress' ? 'Colaborando' : 'Disponible para colaborar';

  return `
    <article class="project-card ${statusClass}" data-type="${project.type}" data-status="${project.status}">
      <div class="card-header">
        <span class="chip chip-${project.type}">${project.badge}</span>
        <div class="card-actions">
          <div class="status-badge ${statusBadgeClass}" aria-label="${statusLabel}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              ${statusBadgeIcon}
            </svg>
          </div>
          <button class="icon-btn" aria-label="Marcar como favorito">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 3l2.5 5 5.5.5-4 4 1 5.5-5-3-5 3 1-5.5-4-4 5.5-.5z" stroke="currentColor" stroke-width="1.5"/>
            </svg>
          </button>
        </div>
      </div>
      <h3>${project.name}</h3>
      <p class="card-desc">${project.description}</p>
      
      <div class="card-meta">
        <span class="meta-item">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M8 14A6 6 0 1 0 8 2a6 6 0 0 0 0 12z" stroke="currentColor" stroke-width="1.5"/>
            <path d="M8 4v4l2 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
          ${project.lastUpdate}
        </span>
      </div>

      <div class="progress-wrapper">
        <div class="progress-header">
          <span class="progress-label">Progreso</span>
          <span class="progress-value">${project.progress}%</span>
        </div>
        <div class="progress-bar">
          <div class="progress-fill progress-${project.type}" style="width:${project.progress}%"></div>
        </div>
      </div>

      <a href="${project.link}" class="card-link">Ver detalles →</a>
    </article>
  `;
}

// Renderizar proyectos
function renderProjects() {
  console.log('renderProjects llamado');
  
  // Inicializar elementos del DOM
  filterToolbar = document.querySelector('.filters');
  filterBtns = Array.from(document.querySelectorAll('.filter-btn'));
  list = document.getElementById('projects-list');
  status = document.getElementById('filter-status');
  
  console.log('list:', list);
  console.log('projectsData:', projectsData);
  
  if (!list) {
    console.error('No se encontró el elemento #projects-list');
    return;
  }
  
  projects = projectsData;
  console.log('Generando HTML...');
  const html = projects.map(project => createProjectCard(project)).join('');
  console.log('HTML generado, longitud:', html.length);
  
  list.innerHTML = html;
  rows = Array.from(list.querySelectorAll('.project-card'));
  console.log('Tarjetas creadas:', rows.length);
  
  // Inicializar filtros y búsqueda
  initializeFilters();
  initializeSearch();
  initializeProgressAnimation();

  // Render de logos si es rol interno
  renderProvidersLogos();
}

/* Filtros de proyectos */
let activeStatusFilters = new Set();
let activeTypeFilters = new Set();

function updateFilterCounts() {
  filterBtns.forEach(btn => {
    const filter = btn.dataset.filter;
    const countSpan = btn.querySelector('.filter-count');
    if (!countSpan) return;
    
    // Contar cuántos proyectos coinciden con este filtro específico
    let count = 0;
    rows.forEach(row => {
      let matchStatus = true;
      let matchType = true;
      
      // Verificar filtros de estado activos (excluyendo el actual)
      if (activeStatusFilters.size > 0 && !['completed', 'collaborating', 'available'].includes(filter)) {
        matchStatus = false;
        if (activeStatusFilters.has('completed') && row.dataset.status === 'completed') matchStatus = true;
        if (activeStatusFilters.has('collaborating') && row.classList.contains('collaborating')) matchStatus = true;
        if (activeStatusFilters.has('available') && row.classList.contains('available')) matchStatus = true;
      }
      
      // Verificar filtros de tipo activos (excluyendo el actual)
      if (activeTypeFilters.size > 0 && !['ia', 'iot', 'cloud', 'analytics'].includes(filter)) {
        matchType = activeTypeFilters.has(row.dataset.type);
      }
      
      // Verificar si coincide con este filtro específico
      let matchesThisFilter = false;
      if (filter === 'completed') {
        matchesThisFilter = row.dataset.status === 'completed';
      } else if (filter === 'collaborating') {
        matchesThisFilter = row.classList.contains('collaborating');
      } else if (filter === 'available') {
        matchesThisFilter = row.classList.contains('available');
      } else {
        matchesThisFilter = row.dataset.type === filter;
      }
      
      if (matchesThisFilter && matchStatus && matchType) {
        count++;
      }
    });
    
    countSpan.textContent = count;
  });
}

function toggleFilter(type) {
  const statusTypes = ['completed', 'collaborating', 'available'];
  const typeCategories = ['ia', 'iot', 'cloud', 'analytics'];
  
  if (statusTypes.includes(type)) {
    if (activeStatusFilters.has(type)) {
      activeStatusFilters.delete(type);
    } else {
      activeStatusFilters.add(type);
    }
  } else if (typeCategories.includes(type)) {
    if (activeTypeFilters.has(type)) {
      activeTypeFilters.delete(type);
    } else {
      activeTypeFilters.add(type);
    }
  }
  
  updateToolbarActive();
  applyFilters();
  updateFilterCounts();
}

function updateToolbarActive() {
  filterBtns.forEach(btn => {
    const filter = btn.dataset.filter;
    const isActive = activeStatusFilters.has(filter) || activeTypeFilters.has(filter);
    
    btn.classList.toggle('is-active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
}

function applyFilters() {
  let shown = 0;
  rows.forEach(row => {
    let matchStatus = true;
    let matchType = true;
    
    // Si hay filtros de estado activos, verificar que coincida con alguno
    if (activeStatusFilters.size > 0) {
      matchStatus = false;
      if (activeStatusFilters.has('completed') && row.dataset.status === 'completed') matchStatus = true;
      if (activeStatusFilters.has('collaborating') && row.classList.contains('collaborating')) matchStatus = true;
      if (activeStatusFilters.has('available') && row.classList.contains('available')) matchStatus = true;
    }
    
    // Si hay filtros de tipo activos, verificar que coincida con alguno
    if (activeTypeFilters.size > 0) {
      matchType = activeTypeFilters.has(row.dataset.type);
    }
    
    const match = matchStatus && matchType;
    row.style.display = match ? '' : 'none';
    if (match) shown++;
  });
  
  updateStatusMessage(shown);
}

function updateStatusMessage(shown) {
  if (!status) return;
  
  let message = `Mostrando ${shown} `;
  
  const statusLabels = [];
  if (activeStatusFilters.has('completed')) statusLabels.push('completados');
  if (activeStatusFilters.has('collaborating')) statusLabels.push('en colaboración');
  if (activeStatusFilters.has('available')) statusLabels.push('disponibles');
  
  const typeLabels = [];
  if (activeTypeFilters.has('ia')) typeLabels.push('IA');
  if (activeTypeFilters.has('iot')) typeLabels.push('IoT');
  if (activeTypeFilters.has('cloud')) typeLabels.push('Cloud');
  if (activeTypeFilters.has('analytics')) typeLabels.push('Analytics');
  
  if (statusLabels.length === 0 && typeLabels.length === 0) {
    message += 'proyectos';
  } else {
    const parts = [];
    if (statusLabels.length > 0) parts.push(statusLabels.join(', '));
    if (typeLabels.length > 0) parts.push(`de ${typeLabels.join(', ')}`);
    message += `proyecto(s) ${parts.join(' ')}`;
  }
  
  status.textContent = message;
}

function initializeFilters() {
  filterBtns.forEach(btn => btn.addEventListener('click', () => toggleFilter(btn.dataset.filter)));
  
  // Inicializar contadores
  updateFilterCounts();
  // Inicializar con todos los proyectos visibles
  updateToolbarActive();
  applyFilters();
}

/* Búsqueda de proyectos */
function initializeSearch() {
  const searchInput = document.getElementById('project-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      
      let shown = 0;
      rows.forEach(card => {
        const title = card.querySelector('h3')?.textContent.toLowerCase() || '';
        const desc = card.querySelector('.card-desc')?.textContent.toLowerCase() || '';
        
        // Verificar coincidencia con filtros de estado
        let matchStatus = true;
        if (activeStatusFilters.size > 0) {
          matchStatus = false;
          if (activeStatusFilters.has('completed') && card.dataset.status === 'completed') matchStatus = true;
          if (activeStatusFilters.has('collaborating') && card.classList.contains('collaborating')) matchStatus = true;
          if (activeStatusFilters.has('available') && card.classList.contains('available')) matchStatus = true;
        }
        
        // Verificar coincidencia con filtros de tipo
        let matchType = true;
        if (activeTypeFilters.size > 0) {
          matchType = activeTypeFilters.has(card.dataset.type);
        }
        
        // Verificar coincidencia con búsqueda
        const matchesSearch = query === '' || title.includes(query) || desc.includes(query);
        
        const match = matchStatus && matchType && matchesSearch;
        
        card.style.display = match ? '' : 'none';
        if (match) shown++;
      });
      
      // Actualizar contadores cuando hay búsqueda activa
      if (query !== '') {
        updateFilterCounts();
      }
      
      if (status) {
        if (query === '') {
          updateStatusMessage(shown);
        } else {
          status.textContent = `Mostrando ${shown} resultado(s) para "${query}"`;
        }
      }
    });
  }
}

/* Animación de barras de progreso al entrar en viewport */
function initializeProgressAnimation() {
  const progressObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const card = entry.target;
      const fill = card.querySelector('.progress-fill');
      if (fill && fill.style.width === '0%') {
        const targetWidth = fill.getAttribute('style').match(/width:\s*(\d+)%/)?.[1] || '0';
        requestAnimationFrame(() => { 
          fill.style.width = `${targetWidth}%`; 
        });
      }
      progressObserver.unobserve(card);
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.project-card').forEach(card => progressObserver.observe(card));
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderProjects);
} else {
  renderProjects();
}
