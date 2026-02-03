const API_BASE_URL = 'http://localhost:3000/agenda/v1';
const container = document.getElementById('container');
const nav = document.getElementById('nav');

// ==========================================
// 1. NAVEGACIÓN
// ==========================================
const renderNav = () => {
    const buttons = [
        { title: "Contactos", icon: "user.svg", action: loadContacts },
        { title: "Nuevo Contacto", icon: "plus.svg", action: () => loadContactForm() },
        { title: "Tareas", icon: "list.svg", action: loadTasks },
        { title: "Nueva Tarea", icon: "plus.svg", action: () => loadTaskForm() },
        { title: "Perfil", icon: "user.svg", action: loadProfile },
    ];

    nav.innerHTML = '';
    buttons.forEach(btn => {
        const buttonDiv = document.createElement('div');
        buttonDiv.className = 'custom-button';
        buttonDiv.innerHTML = `<img src="./assets/icons/${btn.icon}"><span>${btn.title}</span>`;
        buttonDiv.addEventListener('click', btn.action);
        nav.appendChild(buttonDiv);
    });
};

// ==========================================
// 2. CONTACTOS
// ==========================================
async function loadContacts() {
    container.innerHTML = '<p style="text-align:center">Cargando contactos...</p>';
    try {
        const response = await fetch(`${API_BASE_URL}/contacts`);
        const data = await response.json();

        container.innerHTML = `
            <div class="view-header"><h2>Mis Contactos</h2></div>
            <div class="lista-container" id="lista-contactos"></div>
        `;

        const listDiv = document.getElementById('lista-contactos');
        if (data.contacts.length === 0) {
            listDiv.innerHTML = '<p class="empty-state">No tienes contactos guardados.</p>';
            return;
        }

        data.contacts.forEach(contact => {
            const card = document.createElement('div');
            card.className = 'item-contacto';
            const imgUrl = contact.photo || `https://ui-avatars.com/api/?name=${contact.firstName}`;
            
            card.innerHTML = `
                <div class="contact-info">
                    <img src="${imgUrl}" class="contact-avatar">
                    <div class="contact-text">
                        <h3>${contact.firstName} ${contact.lastName}</h3>
                        <p>${contact.phone}</p>
                    </div>
                </div>
                <button class="btn-icon star-btn">
                    <img src="./assets/icons/star.svg" style="filter: ${contact.isFavorite ? 'sepia(100%) saturate(500%) hue-rotate(0deg) brightness(100%) contrast(100%)' : ''}">
                </button>
            `;
            
            card.querySelector('.contact-info').addEventListener('click', () => loadContactDetail(contact._id));
            
            card.querySelector('.star-btn').addEventListener('click', (e) => toggleFavorite(e, contact._id));

            listDiv.appendChild(card);
        });
    } catch (error) {
        container.innerHTML = '<p class="error">Error de conexión.</p>';
    }
}

async function loadContactDetail(id) {
    container.innerHTML = '<p style="text-align:center">Cargando detalle...</p>';
    try {
        const res = await fetch(`${API_BASE_URL}/contacts/${id}`);
        const { contact } = await res.json();
        
        const imgUrl = contact.photo || `https://ui-avatars.com/api/?name=${contact.firstName}`;

        container.innerHTML = `
            <div class="detail-card">
                <div class="detail-avatar"><img src="${imgUrl}"></div>
                <div class="detail-info">
                    <h2>${contact.firstName} ${contact.lastName}</h2>
                    <p>${contact.phone}</p>
                    <p>${contact.email || 'Sin correo'}</p>
                </div>
                <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                    <button id="btn-edit" class="btn-primary" style="background:#f59e0b">Editar</button>
                    <button id="btn-delete" class="btn-primary" style="background:#ef4444">Eliminar</button>
                </div>
                <button class="btn-secondary" onclick="loadContacts()">Volver</button>
            </div>
        `;

        document.getElementById('btn-edit').addEventListener('click', () => loadContactForm(contact));
        document.getElementById('btn-delete').addEventListener('click', () => deleteContact(contact._id));

    } catch (error) {
        alert('Error al cargar contacto');
    }
}

function loadContactForm(contact = null) {
    const isEdit = !!contact;
    container.innerHTML = `
        <div class="form-card">
            <h3>${isEdit ? 'Editar Contacto' : 'Nuevo Contacto'}</h3>
            <form id="form-contact">
                <div class="input-group"><input type="text" name="firstName" placeholder="Nombre" value="${isEdit ? contact.firstName : ''}" required></div>
                <div class="input-group"><input type="text" name="lastName" placeholder="Apellido" value="${isEdit ? contact.lastName : ''}" required></div>
                <div class="input-group"><input type="tel" name="phone" placeholder="Teléfono" value="${isEdit ? contact.phone : ''}" required></div>
                <div class="input-group"><input type="email" name="email" placeholder="Correo" value="${isEdit ? contact.email || '' : ''}"></div>
                <div class="input-group">
                    <label style="font-size:0.9rem; margin-bottom:5px; display:block">Foto (Dejar vacío para mantener actual)</label>
                    <input type="file" name="image" accept="image/*">
                </div>
                <button type="submit" class="btn-primary">${isEdit ? 'Actualizar' : 'Guardar'}</button>
                ${isEdit ? '<button type="button" class="btn-secondary" style="margin-top:10px" onclick="loadContacts()">Cancelar</button>' : ''}
            </form>
        </div>
    `;

    document.getElementById('form-contact').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const url = isEdit ? `${API_BASE_URL}/contacts/${contact._id}` : `${API_BASE_URL}/contacts`;
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, { method, body: formData });
            if (res.ok) {
                alert(`Contacto ${isEdit ? 'actualizado' : 'creado'}`);
                loadContacts();
            } else {
                const err = await res.json();
                alert('Error: ' + JSON.stringify(err.errors || err.msg));
            }
        } catch (error) { alert('Error de conexión'); }
    });
}

async function deleteContact(id) {
    if(!confirm('¿Estás seguro de eliminar este contacto?')) return;
    try {
        await fetch(`${API_BASE_URL}/contacts/${id}`, { method: 'DELETE' });
        loadContacts();
    } catch (error) { alert('Error al eliminar'); }
}

async function toggleFavorite(e, id) {
    e.stopPropagation();
    await fetch(`${API_BASE_URL}/contacts/favorite/${id}`, { method: 'PUT' });
    loadContacts();
}

// ==========================================
// 3. TAREAS
// ==========================================
async function loadTasks() {
    container.innerHTML = '<p style="text-align:center">Cargando tareas...</p>';
    try {
        const response = await fetch(`${API_BASE_URL}/tasks`);
        const data = await response.json();
        
        container.innerHTML = `
            <div class="view-header"><h2>Mis Tareas</h2></div>
            <div class="lista-container" id="lista-tareas"></div>
        `;
        const listDiv = document.getElementById('lista-tareas');

        if (!data.tasks || data.tasks.length === 0) {
            listDiv.innerHTML = '<p class="empty-state">No hay tareas pendientes.</p>';
            return;
        }

        data.tasks.forEach(task => {
            const item = document.createElement('div');
            item.className = `item-tarea ${task.isCompleted ? 'completed' : ''}`;
            const fecha = new Date(task.date).toISOString().split('T')[0];

            item.innerHTML = `
                <input type="checkbox" ${task.isCompleted ? 'checked' : ''} class="checkbox-tarea">
                <div class="task-content">
                    <div class="task-header">
                        <h4>${task.name}</h4>
                        <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
                    </div>
                    <p>${task.description}</p>
                    <small style="color: #888">Fecha: ${fecha}</small>
                </div>
                <div class="acciones-tarea">
                     <button class="btn-icon edit-task"><img src="./assets/icons/edit.svg"></button>
                     <button class="btn-icon delete-task"><img src="./assets/icons/trash.svg"></button>
                </div>
            `;

            item.querySelector('.checkbox-tarea').addEventListener('change', () => toggleTask(task._id));
            item.querySelector('.edit-task').addEventListener('click', () => loadTaskForm(task));
            item.querySelector('.delete-task').addEventListener('click', () => deleteTask(task._id));

            listDiv.appendChild(item);
        });
    } catch (error) { console.error(error); }
}

function loadTaskForm(task = null) {
    const isEdit = !!task;
    const dateValue = isEdit ? new Date(task.date).toISOString().split('T')[0] : '';

    container.innerHTML = `
        <div class="form-card">
            <h3>${isEdit ? 'Editar Tarea' : 'Nueva Tarea'}</h3>
            <form id="form-task">
                <div class="input-group"><input type="text" name="name" placeholder="Título" value="${isEdit ? task.name : ''}" required></div>
                <div class="input-group"><input type="text" name="description" placeholder="Descripción" value="${isEdit ? task.description : ''}" required></div>
                <div class="input-group"><input type="date" name="date" value="${dateValue}" required></div>
                <div class="input-group">
                    <select name="priority">
                        <option value="ALTA" ${isEdit && task.priority === 'ALTA' ? 'selected' : ''}>Alta</option>
                        <option value="MEDIA" ${(!isEdit || task.priority === 'MEDIA') ? 'selected' : ''}>Media</option>
                        <option value="BAJA" ${isEdit && task.priority === 'BAJA' ? 'selected' : ''}>Baja</option>
                    </select>
                </div>
                <button type="submit" class="btn-primary">${isEdit ? 'Actualizar' : 'Guardar'}</button>
                <button type="button" class="btn-secondary" style="margin-top:10px" onclick="loadTasks()">Cancelar</button>
            </form>
        </div>
    `;

    document.getElementById('form-task').addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());
        
        const url = isEdit ? `${API_BASE_URL}/tasks/${task._id}` : `${API_BASE_URL}/tasks`;
        const method = isEdit ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert(`Tarea ${isEdit ? 'actualizada' : 'creada'}`);
                loadTasks();
            } else {
                alert('Error al guardar tarea');
            }
        } catch (error) { alert('Error de conexión'); }
    });
}

async function deleteTask(id) {
    if(!confirm('¿Borrar esta tarea?')) return;
    try {
        await fetch(`${API_BASE_URL}/tasks/${id}`, { method: 'DELETE' });
        loadTasks();
    } catch (error) { alert('Error al eliminar'); }
}

async function toggleTask(id) {
    await fetch(`${API_BASE_URL}/tasks/toggle/${id}`, { method: 'PUT' });
    loadTasks();
}

function loadProfile() {
    container.innerHTML = `
        <div class="detail-card">
            <div class="detail-avatar"><img src="./assets/icons/user.svg"></div>
            <div class="detail-info"><h2>Usuario</h2><p>Agenda Web v1.0</p></div>
        </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
    renderNav();
    loadContacts();
});