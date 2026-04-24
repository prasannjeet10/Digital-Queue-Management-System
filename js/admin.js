// admin.js - Admin dashboard logic (Robust Version)

document.addEventListener('DOMContentLoaded', () => {
    initAdminDashboard();
});

async function initAdminDashboard() {
    const user = await checkSession();
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    // Initial load
    loadStats();
    loadQueue();
    loadServices();

    // Setup form if it exists
    initServiceForm();

    // Refresh queue data every 10 seconds
    setInterval(() => {
        loadStats();
        loadQueue();
    }, 10000);
}

async function loadStats() {
    try {
        const response = await fetch('php/admin_api.php?action=get_stats');
        const data = await response.json();
        if (data.status === 'success') {
            const totalEl = document.getElementById('statTotal');
            const activeEl = document.getElementById('statActive');
            const waitEl = document.getElementById('statWait');
            
            if (totalEl) totalEl.textContent = data.stats.total_today;
            if (activeEl) activeEl.textContent = data.stats.active_queue;
            if (waitEl) waitEl.textContent = data.stats.avg_wait;
        }
    } catch (err) {
        console.error('Stats load failed', err);
    }
}

async function loadQueue() {
    try {
        const response = await fetch('php/admin_api.php?action=get_all_tokens');
        const data = await response.json();
        
        if (data.status === 'success') {
            const tbody = document.getElementById('queueTable');
            if (!tbody) return;

            if (data.tokens.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center">No active tokens in queue</td></tr>';
                return;
            }
            
            tbody.innerHTML = '';
            data.tokens.forEach(token => {
                const tr = document.createElement('tr');
                const statusClass = token.status.toLowerCase();
                tr.innerHTML = `
                    <td><strong>#${token.token_id}</strong></td>
                    <td>${token.user_name}</td>
                    <td>${token.service_name || 'General'}</td>
                    <td><span class="token-status status-${statusClass}">${token.status}</span></td>
                    <td>
                        <div class="action-buttons">
                            ${token.status === 'Pending' ? `
                                <button onclick="updateStatus(${token.token_id}, 'Serving')" class="btn btn-success btn-sm">Call</button>
                                <button onclick="updateStatus(${token.token_id}, 'Skipped')" class="btn btn-outline btn-sm">Skip</button>
                            ` : ''}
                            ${token.status === 'Serving' ? `
                                <button onclick="updateStatus(${token.token_id}, 'Completed')" class="btn btn-primary btn-sm">Complete</button>
                            ` : ''}
                        </div>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (err) {
        console.error('Queue load failed', err);
    }
}

async function updateStatus(tokenId, newStatus) {
    const params = new URLSearchParams();
    params.append('action', 'update_status');
    params.append('token_id', tokenId);
    params.append('status', newStatus);
    
    try {
        const response = await fetch('php/admin_api.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params 
        });
        const data = await response.json();
        if (data.status === 'success') {
            loadQueue();
            loadStats();
        } else {
            showAlert(data.message);
        }
    } catch (err) {
        showAlert('Error updating token');
    }
}

async function loadServices() {
    try {
        const response = await fetch('php/admin_api.php?action=get_services');
        const data = await response.json();
        if (data.status === 'success') {
            const list = document.getElementById('servicesList');
            if (!list) return;

            list.innerHTML = '';
            data.data.forEach(service => {
                const div = document.createElement('div');
                div.className = 'service-item card';
                div.innerHTML = `
                    <div class="service-info">
                        <div class="service-name">${service.name}</div>
                        <div class="service-meta">${service.avg_wait_time} min avg</div>
                    </div>
                    <button onclick="deleteService(${service.id})" class="btn btn-danger btn-sm">Delete</button>
                `;
                list.appendChild(div);
            });
        }
    } catch (err) {
        console.error('Services load failed', err);
    }
}

function initServiceForm() {
    const form = document.getElementById('serviceForm');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        formData.append('action', 'add_service');
        
        try {
            const response = await fetch('php/admin_api.php', { method: 'POST', body: formData });
            const data = await response.json();
            if (data.status === 'success') {
                showAlert('Service added', 'success');
                form.reset();
                loadServices();
            } else {
                showAlert(data.message);
            }
        } catch (err) {
            showAlert('Error adding service');
        }
    });
}

async function deleteService(id) {
    if (!confirm('Are you sure? This will not affect existing tokens.')) return;
    
    const params = new URLSearchParams();
    params.append('action', 'delete_service');
    params.append('id', id);
    
    try {
        const response = await fetch('php/admin_api.php', { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params 
        });
        const data = await response.json();
        if (data.status === 'success') {
            loadServices();
        } else {
            showAlert(data.message);
        }
    } catch (err) {
        showAlert('Error deleting service');
    }
}