// ==========================================
// CONFIGURACIÓN DE FIREBASE
// ==========================================
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://TU_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_PROJECT_ID.firebasestorage.app",
  messagingSenderId: "TU_SENDER_ID",
  appId: "TU_APP_ID"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const ref = db.ref('abonos');

// ==========================================
// GUARDAR NUEVO REGISTRO
// ==========================================
function save() {
  const name = document.getElementById('name').value.trim();
  const amount = parseFloat(document.getElementById('amount').value);

  if (!name) { alert('Falta el nombre'); return; }
  if (!amount || amount <= 0) { alert('Falta un monto válido'); return; }

  ref.push({ name, amount, time: Date.now() }).then(() => {
    // Mensaje de éxito personalizado
    alert('¡Qué chimba Leodoro! 🐴💨');
  }).catch((error) => {
    alert('Error al guardar: ' + error.message);
  });

  document.getElementById('name').value = '';
  document.getElementById('amount').value = '';
  document.getElementById('name').focus();
}

// ==========================================
// ESCUCHAR CAMBIOS Y RENDERIZAR LISTA
// ==========================================
ref.on('value', snapshot => {
  const data = snapshot.val();
  const listEl = document.getElementById('list');
  const totalEl = document.getElementById('total');
  const countEl = document.getElementById('count');

  if (!data) {
    listEl.innerHTML = '<div class="empty">Aún no hay registros</div>';
    totalEl.textContent = '';
    countEl.textContent = '0 registros';
    return;
  }

  const entries = Object.entries(data).sort((a, b) => b[1].time - a[1].time);

  let html = '';
  let total = 0;
  const count = entries.length;

  entries.forEach(([id, item]) => {
    total += item.amount;
    html += `
      <div class="item">
        <div class="item-info">
          <span class="item-name">${escapeHtml(item.name)}</span>
          <span class="item-amount">$${item.amount.toLocaleString('es-CO')}</span>
        </div>
        <div class="actions">
          <button class="btn-edit" onclick="edit('${id}', '${escapeHtml(item.name)}', ${item.amount})">✏️</button>
          <button class="btn-delete" onclick="del('${id}')">🗑️</button>
        </div>
      </div>
    `;
  });

  listEl.innerHTML = html;
  totalEl.textContent = `Total: $${total.toLocaleString('es-CO')}`;
  countEl.textContent = `${count} ${count === 1 ? 'registro' : 'registros'}`;
});

// ==========================================
// EDITAR REGISTRO
// ==========================================
function edit(id, oldName, oldAmount) {
  const newName = prompt('Nuevo nombre:', oldName);
  if (newName === null) return;
  const newAmount = prompt('Nuevo monto:', oldAmount);
  if (newAmount === null) return;
  const parsed = parseFloat(newAmount);
  if (!newName.trim() || !parsed || parsed <= 0) {
    alert('Datos inválidos');
    return;
  }
  ref.child(id).update({ name: newName.trim(), amount: parsed });
}

// ==========================================
// BORRAR REGISTRO
// ==========================================
function del(id) {
  if (confirm('¿Borrar este registro?')) {
    ref.child(id).remove();
  }
}

// ==========================================
// EVITAR INYECCIÓN DE HTML
// ==========================================
function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, s => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[s]));
}
