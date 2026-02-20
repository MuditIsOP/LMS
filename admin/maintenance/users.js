document.addEventListener('DOMContentLoaded', loadUsers);

// --- MODAL CONTROLS ---

const modal = document.getElementById('user-modal');
const form = document.getElementById('user-form');
const modalTitle = document.querySelector('.modal-content h3');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const roleSelect = document.getElementById('user_type');
const statusGroup = document.getElementById('status-group');
const isActiveCheckbox = document.getElementById('is_active');
const editModeInput = document.getElementById('edit-mode');
const originalUsernameInput = document.getElementById('original-username');

function openAddModal() {
    modal.classList.remove('hidden');
    modalTitle.innerText = "Add New User";
    form.reset();

    // Add Mode Setup
    usernameInput.disabled = false;
    usernameInput.required = true;
    passwordInput.required = true;
    passwordInput.placeholder = "Enter password";
    statusGroup.classList.add('hidden'); // Status is auto-active on create
    editModeInput.value = "false";
}

function openEditModal(user) {
    modal.classList.remove('hidden');
    modalTitle.innerText = "Edit User";

    // Edit Mode Setup
    usernameInput.value = user.username;
    usernameInput.disabled = true; // Cannot change username
    usernameInput.required = false;

    passwordInput.value = "";
    passwordInput.required = false;
    passwordInput.placeholder = "Enter new password to change";

    roleSelect.value = user.user_type;

    statusGroup.classList.remove('hidden');
    isActiveCheckbox.checked = user.is_active === 1;

    editModeInput.value = "true";
    originalUsernameInput.value = user.username;
}

function closeModal() {
    modal.classList.add('hidden');
}

// Close modal on outside click
window.onclick = function (event) {
    if (event.target == modal) {
        closeModal();
    }
}

// --- API INTERACTIONS ---

async function loadUsers() {
    const listContainer = document.getElementById('users-list');
    listContainer.innerHTML = '<p>Loading...</p>';

    try {
        const response = await fetch('/api/users');
        const result = await response.json();

        if (result.success) {
            listContainer.innerHTML = '';
            result.users.forEach(user => {
                const card = createUserCard(user);
                listContainer.appendChild(card);
            });
        } else {
            listContainer.innerHTML = `<p style="color: red;">Error: ${result.message}</p>`;
        }
    } catch (error) {
        console.error('Error:', error);
        listContainer.innerHTML = `<p style="color: red;">Failed to load users.</p>`;
    }
}

function createUserCard(user) {
    const div = document.createElement('div');
    div.className = 'user-card';

    const roleClass = user.user_type === 'Admin' ? 'role-admin' : 'role-user';
    const statusClass = user.is_active ? 'status-active' : 'status-inactive';
    const statusText = user.is_active ? 'Active' : 'Inactive';

    div.innerHTML = `
        <div class="user-header">
            <span style="font-weight: 700; font-size: 1.125rem;">${user.username}</span>
            <span class="role-badge ${roleClass}">${user.user_type}</span>
        </div>
        <div style="font-size: 0.875rem; color: var(--text-muted); margin-bottom: 1rem;">
            <span class="status-indicator ${statusClass}"></span> ${statusText}
        </div>
        <button class="btn btn-secondary" style="width: 100%; font-size: 0.875rem; padding: 0.5rem;" 
            onclick='openEditModal(${JSON.stringify(user)})'>
            Manage User
        </button>
    `;
    return div;
}

// --- FORM SUBMISSION ---

form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const isEdit = editModeInput.value === "true";
    const username = isEdit ? originalUsernameInput.value : usernameInput.value;

    const data = {
        username: username,
        password: passwordInput.value || undefined, // undefined sends nothing if JSON.stringify handles it, but safer to check
        user_type: roleSelect.value
    };

    if (isEdit) {
        data.is_active = isActiveCheckbox.checked;
    }

    // Clean undefined
    if (!data.password) delete data.password;

    try {
        const url = isEdit ? `/api/users/${username}` : '/api/users';
        const method = isEdit ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (result.success) {
            closeModal();
            loadUsers(); // Refresh list
        } else {
            alert(`Error: ${result.message}`);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to save user.');
    }
});
