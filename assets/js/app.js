const $ = (sel) => document.querySelector(sel);
const bodyEl = $("#studentsBody");
const msgEl = $("#formMsg");

async function fetchStudents() {
  bodyEl.innerHTML = `<tr><td colspan="6" class="muted">Loading...</td></tr>`;
  try {
    const res = await fetch('api/list.php');
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Failed to load');
    renderRows(data.students);
  } catch (e) {
    bodyEl.innerHTML = `<tr><td colspan="6" class="muted">Error loading students</td></tr>`;
    console.error(e);
  }
}

function renderRows(items) {
  if (!items.length) {
    bodyEl.innerHTML = `<tr><td colspan="6" class="muted">No students yet</td></tr>`;
    return;
  }
  bodyEl.innerHTML = items.map(s => `
    <tr data-id="${s.id}">
      <td>${s.id}</td>
      <td>${escapeHtml(s.full_name)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.department)}</td>
      <td>${escapeHtml(s.matric_number)}</td>
      <td>
        <div class="action">
          <button class="btn danger" onclick="deleteStudent(${s.id})">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"'`=\/]/g, function (s) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','/':'&#x2F;','`':'&#x60;','=':'&#x3D;'}[s]);
  });
}

async function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  try {
    const res = await fetch('api/delete.php', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ id })
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Delete failed');
    const tr = document.querySelector(`tr[data-id="${id}"]`);
    if (tr) tr.remove();
    if (!document.querySelector('#studentsBody tr')) {
      fetchStudents();
    }
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  fetchStudents();

  $('#refreshBtn').addEventListener('click', fetchStudents);

  $('#registerForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    msgEl.className = 'msg'; msgEl.textContent = '';
    const form = ev.currentTarget;
    const formData = new FormData(form);
    try {
      const res = await fetch('api/register.php', { method:'POST', body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Registration failed');
      msgEl.classList.add('success');
      msgEl.textContent = 'Student registered successfully!';
      form.reset();
      fetchStudents();
    } catch (e) {
      msgEl.classList.add('error');
      msgEl.textContent = e.message;
    }
  });
});
