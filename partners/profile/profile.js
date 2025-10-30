// Helpers de almacenamiento
const STORAGE_KEY = 'provider-profile';
const FILTER_PREFS_KEY = 'projects-filter-preferences';
const FILTER_DEFAULT_KEY = 'projects-filter';

// UI
const form = document.getElementById('provider-form');
const statusEl = document.getElementById('status');
const anexoInput = document.getElementById('anexo');
const anexoInfo = document.getElementById('anexo-info');
const btnSave = document.getElementById('btn-save');
const btnCancel = document.getElementById('btn-cancel');
const btnExport = document.getElementById('btn-export');
const btnImport = document.getElementById('btn-import');
const btnReset = document.getElementById('btn-reset');
const btnEditMode = document.getElementById('btn-edit-mode');
const providerInfoCard = document.querySelector('.provider-info-card');

// Modo edición
let isEditMode = false;

// Función para actualizar la tarjeta de información
function updateProviderInfoCard() {
  const empresaLegal = form.querySelector('[name="empresaLegal"]').value;
  const contactoNombre = form.querySelector('[name="contactoNombre"]').value;
  const contactoEmail = form.querySelector('[name="contactoEmail"]').value;
  const contactoTelefono = form.querySelector('[name="contactoTelefono"]').value;
  
  document.getElementById('display-empresaLegal').textContent = empresaLegal || 'No especificado';
  document.getElementById('display-contactoNombre').textContent = contactoNombre || 'No especificado';
  document.getElementById('display-contactoEmail').textContent = contactoEmail || 'No especificado';
  document.getElementById('display-contactoTelefono').textContent = contactoTelefono || 'No especificado';
}

// Función para bloquear/desbloquear formulario
function setFormEditable(editable) {
  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.disabled = !editable;
  });
  
  // Mostrar/ocultar botones de acción
  btnSave.style.display = editable ? 'inline-flex' : 'none';
  btnCancel.style.display = editable ? 'inline-flex' : 'none';
  btnExport.style.display = editable ? 'none' : 'inline-flex';
  btnImport.parentElement.style.display = editable ? 'none' : 'inline-flex';
  btnReset.style.display = editable ? 'none' : 'inline-flex';
  
  // Cambiar estilo visual del formulario
  if (editable) {
    form.style.opacity = '1';
    form.style.pointerEvents = 'auto';
  } else {
    form.style.opacity = '0.6';
    form.style.pointerEvents = 'none';
  }
}

// Botón editar - hacer scroll al formulario y habilitar edición
btnEditMode?.addEventListener('click', () => {
  if (isEditMode) {
    // Si ya está en modo edición, cancelar
    isEditMode = false;
    setFormEditable(false);
    loadFromStorage(); // Recargar datos guardados
    
    btnEditMode.textContent = 'Editar Perfil';
    btnEditMode.classList.remove('btn-danger');
    btnEditMode.classList.add('btn-secondary');
    
    providerInfoCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else {
    // Activar modo edición
    isEditMode = true;
    setFormEditable(true);
    btnEditMode.textContent = 'Cancelar Edición';
    btnEditMode.classList.remove('btn-secondary');
    btnEditMode.classList.add('btn-danger');
    
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Enfocar el primer campo después del scroll
    setTimeout(() => {
      form.querySelector('input:not([disabled])')?.focus();
    }, 500);
  }
});

btnCancel?.addEventListener('click', () => {
  isEditMode = false;
  setFormEditable(false);
  loadFromStorage(); // Recargar datos guardados
  
  btnEditMode.textContent = 'Editar Perfil';
  btnEditMode.classList.remove('btn-danger');
  btnEditMode.classList.add('btn-secondary');
  
  providerInfoCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// Inicializar formulario bloqueado
setFormEditable(false);

// Navbar: drawer
const menuBtn = document.getElementById('pt-menu-btn');
const drawer = document.getElementById('pt-drawer');
function setDrawer(open){
  if (!drawer || !menuBtn) return;
  if (open) { drawer.classList.add('open'); drawer.removeAttribute('hidden'); }
  else { drawer.classList.remove('open'); drawer.setAttribute('hidden',''); }
  menuBtn.setAttribute('aria-expanded', String(open));
}
menuBtn?.addEventListener('click', () => setDrawer(!drawer.classList.contains('open')));
drawer?.addEventListener('click', (e) => { if (e.target.matches('a')) setDrawer(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer?.classList.contains('open')) setDrawer(false); });

// Navbar: menú de perfil (menu button)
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

// Validación de anexo (1 archivo, <=10MB, tipos permitidos)
anexoInput?.addEventListener('change', () => {
  anexoInfo.textContent = '';
  const f = anexoInput.files?.[0];
  if (!f) return;
  const maxBytes = 10 * 1024 * 1024;
  if (f.size > maxBytes) {
    anexoInfo.textContent = `Archivo demasiado grande (${(f.size/1024/1024).toFixed(1)}MB) — máximo 10MB`;
    anexoInput.value = '';
    return;
  }
  anexoInfo.textContent = `Seleccionado: ${f.name} (${(f.size/1024).toFixed(0)} KB)`;
});

// Serializar formulario a objeto
function serializeForm(formEl){
  const data = {};
  const fd = new FormData(formEl);

  // Campos simples
  ['empresaLegal','contactoNombre','contactoEmail','contactoTelefono','descripcionProveedor','tecnologias','casosUso','otros'].forEach(k=>{
    data[k] = fd.get(k) || '';
  });

  // Grupo múltiple (checkbox)
  data.tipoProveedor = fd.getAll('tipoProveedor');
  data.ecosistema = fd.getAll('ecosistema');
  data.areas = fd.getAll('areas');

  // Radios
  data.rol = fd.get('rol') || '';
  data.experiencia = fd.get('experiencia') || '';
  data.evaluacion = fd.get('evaluacion') || '';

  // Criterios
  data.criterios = {
    capacidad: fd.get('crit_capacidad') || '',
    necesidades: fd.get('crit_necesidades') || '',
    innovacion: fd.get('crit_innovacion') || '',
    coste: fd.get('crit_coste') || '',
    fiabilidad: fd.get('crit_fiabilidad') || ''
  };

  // Preferencias de filtros
  data.prefFiltros = {
    tipos: fd.getAll('prefTipos'),
    default: fd.get('prefDefault') || 'all'
  };

  // Anexo: solo metadatos locales (no almacenar binario en localStorage)
  const f = anexoInput?.files?.[0];
  if (f) {
    data.anexo = { name: f.name, size: f.size, type: f.type };
  } else {
    data.anexo = null;
  }
  return data;
}

// Cargar objeto al formulario
function fillForm(data){
  if (!data) return;
  const set = (name, value)=>{ const el = form.elements[name]; if (!el) return; if (el instanceof RadioNodeList) { Array.from(el).forEach(inp => { if (inp.type==='radio') inp.checked = inp.value===value; }); } else if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) { el.value = value ?? ''; } };

  set('empresaLegal', data.empresaLegal);
  set('contactoNombre', data.contactoNombre);
  set('contactoEmail', data.contactoEmail);
  set('contactoTelefono', data.contactoTelefono);
  set('descripcionProveedor', data.descripcionProveedor);
  set('tecnologias', data.tecnologias);
  set('casosUso', data.casosUso);
  set('otros', data.otros);

  // checkbox múltiples
  const checkAll = (name, arr)=>{ const nodes = form.querySelectorAll(`input[name="${name}"]`); nodes.forEach(n=>{ n.checked = Array.isArray(arr) && arr.includes(n.value); }); };
  checkAll('tipoProveedor', data.tipoProveedor);
  checkAll('ecosistema', data.ecosistema);
  checkAll('areas', data.areas);

  // Radios
  const checkRadio = (name,val)=>{ const nodes = form.querySelectorAll(`input[name="${name}"]`); nodes.forEach(n=>{ n.checked = n.value===val; }); };
  checkRadio('rol', data.rol);
  checkRadio('experiencia', data.experiencia);
  checkRadio('evaluacion', data.evaluacion);

  // Criterios
  if (data.criterios){
    form.elements['crit_capacidad'].value = data.criterios.capacidad || '';
    form.elements['crit_necesidades'].value = data.criterios.necesidades || '';
    form.elements['crit_innovacion'].value = data.criterios.innovacion || '';
    form.elements['crit_coste'].value = data.criterios.coste || '';
    form.elements['crit_fiabilidad'].value = data.criterios.fiabilidad || '';
  }

  // Preferencias
  checkAll('prefTipos', data.prefFiltros?.tipos || []);
  if (data.prefFiltros?.default) document.getElementById('prefDefault').value = data.prefFiltros.default;

  // Anexo info
  if (data.anexo) {
    anexoInfo.textContent = `Cargado (no almacenado): ${data.anexo.name} (${(data.anexo.size/1024).toFixed(0)} KB)`;
  }
}

// Guardar
function saveProfile(){
  // Validación nativa básica
  if (!form.checkValidity()){
    form.reportValidity();
    return;
  }
  const data = serializeForm(form);

  // Persistencia
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

  // Sincroniza filtro por defecto para la galería
  if (data.prefFiltros?.default) {
    localStorage.setItem(FILTER_DEFAULT_KEY, data.prefFiltros.default);
  }
  localStorage.setItem(FILTER_PREFS_KEY, JSON.stringify(data.prefFiltros || {}));

  // Actualizar tarjeta de información
  updateProviderInfoCard();

  // Bloquear formulario después de guardar
  isEditMode = false;
  setFormEditable(false);
  
  btnEditMode.textContent = 'Editar Perfil';
  btnEditMode.classList.remove('btn-danger');
  btnEditMode.classList.add('btn-secondary');

  // Mensaje
  statusEl.textContent = 'Perfil guardado correctamente';
  setTimeout(()=> {
    statusEl.textContent = '';
    // Scroll a la tarjeta de información después de guardar
    providerInfoCard?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 1500);
}

// Exportar JSON
function exportJSON(){
  const raw = localStorage.getItem(STORAGE_KEY) || JSON.stringify(serializeForm(form), null, 2);
  const blob = new Blob([raw], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'perfil-proveedor.json';
  a.click();
  URL.revokeObjectURL(url);
}

// Importar JSON
btnImport?.addEventListener('change', () => {
  const f = btnImport.files?.[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(String(reader.result||'{}'));
      fillForm(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      if (data?.prefFiltros?.default) localStorage.setItem(FILTER_DEFAULT_KEY, data.prefFiltros.default);
      if (data?.prefFiltros) localStorage.setItem(FILTER_PREFS_KEY, JSON.stringify(data.prefFiltros));
      statusEl.textContent = 'Perfil importado y aplicado';
      setTimeout(()=> statusEl.textContent = '', 2500);
    } catch(e){
      statusEl.textContent = 'Archivo inválido';
    }
  };
  reader.readAsText(f);
});

// Restablecer
function resetProfile(){
  form.reset();
  localStorage.removeItem(STORAGE_KEY);
  localStorage.removeItem(FILTER_PREFS_KEY);
  // opcional: no tocar projects-filter global para no romper páginas abiertas
  statusEl.textContent = 'Perfil restablecido';
  setTimeout(()=> statusEl.textContent = '', 2000);
}

// Eventos
btnSave?.addEventListener('click', saveProfile);
btnExport?.addEventListener('click', exportJSON);
btnReset?.addEventListener('click', resetProfile);

// Inicializar
(function init(){
  // Carga desde storage
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw){
    try { fillForm(JSON.parse(raw)); } catch{}
  }
})();
