// user.js - User dashboard logic (Fixed version)

document.addEventListener('DOMContentLoaded', () => {
    initUserDashboard();
});

async function initUserDashboard() {
    const user = await checkSession();
    if (!user || user.role !== 'user') {
        window.location.href = 'index.html';
        return;
    }

    loadServices();
    loadStatus();
    loadHistory();

    // Auto refresh status every 10 seconds
    setInterval(loadStatus, 10000);
}

async function loadServices() {
    const select = document.getElementById('service_id');
    try {
        const data = await apiFetch('php/user_api.php?action=get_services');
        if (data && data.status === 'success') {
            select.innerHTML = '<option value="" disabled selected>Choose a service...</option>';
            data.data.forEach(service => {
                const opt = document.createElement('option');
                opt.value = service.id;
                opt.textContent = `${service.name} (~${service.avg_wait_time} min)`;
                select.appendChild(opt);
            });
        }
    } catch (err) {
        console.error('Failed to load services', err);
    }
}

async function loadStatus() {
    try {
        const data = await apiFetch('php/user_api.php?action=get_status');
        if (data && data.status === 'success') {
            updateStatusUI(data);
            document.getElementById('globalServing').textContent = data.serving_token ? `#${data.serving_token}` : 'None';
        }
    } catch (err) {
        console.error('Failed to load status', err);
    }
}

function updateStatusUI(data) {
    const container = document.getElementById('statusContent');
    
    // Fix: Properly check if token object is returned, handle null safely
    if (!data.my_token) {
        container.innerHTML = `
            <div class="empty-state">
                <i>🎫</i>
                <p>You don't have an active token.</p>
            </div>
        `;
        return;
    }

    const tokenObj = data.my_token;
    const statusClass = tokenObj.status.toLowerCase();
    
    container.innerHTML = `
        <div class="token-display">
            <span class="token-status status-${statusClass}">${tokenObj.status}</span>
            <div class="token-number">#${tokenObj.token_id}</div>
            <p style="color: var(--text-muted); margin-bottom: 10px;">${tokenObj.service_name || 'General'}</p>
            
            ${tokenObj.status === 'Pending' ? `
                <div class="wait-time-indicator" style="justify-content: center; margin-bottom: 20px;">
                    Tokens ahead: <span>${data.tokens_ahead}</span>
                    &nbsp;|&nbsp;
                    Est. Wait: <span>${data.est_wait} min</span>
                </div>
                <button onclick="cancelToken(${tokenObj.token_id})" class="btn btn-outline btn-block">Cancel Token</button>
            ` : ''}
            
            ${tokenObj.status === 'Serving' ? `
                <p class="mt-2" style="color: var(--success); font-weight: 600;">It's your turn! Please proceed to the counter.</p>
            ` : ''}
        </div>
    `;
}

async function loadHistory() {
    try {
        const data = await apiFetch('php/user_api.php?action=get_history');
        if (data && data.status === 'success') {
            const tbody = document.getElementById('historyTable');
            if (data.data.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center">No history available</td></tr>';
                return;
            }
            
            tbody.innerHTML = '';
            data.data.forEach(item => {
                const date = new Date(item.created_at).toLocaleDateString();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>#${item.token_id}</td>
                    <td>${item.service_name || 'General'}</td>
                    <td><span class="token-status status-${item.status.toLowerCase()}" style="padding: 2px 8px; font-size: 0.7rem;">${item.status}</span></td>
                    <td>${date}</td>
                `;
                tbody.appendChild(tr);
            });
        }
    } catch (err) {
        console.error('Failed to load history', err);
    }
}

document.getElementById('tokenForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append('action', 'generate_token');
    
    try {
        const data = await apiFetch('php/user_api.php', { method: 'POST', body: formData });
        if (data && data.status === 'success') {
            showAlert('Token generated successfully!', 'success');
            loadStatus();
            loadHistory();
        } else {
            showAlert(data ? data.message : 'Error generating token');
        }
    } catch (err) {
        showAlert('Error generating token');
    }
});

async function cancelToken(tokenId) {
    if (!confirm('Are you sure you want to cancel this token?')) return;
    
    const formData = new URLSearchParams();
    formData.append('action', 'cancel_token');
    formData.append('token_id', tokenId);
    
    try {
        const data = await apiFetch('php/user_api.php', { method: 'POST', body: formData });
        if (data && data.status === 'success') {
            showAlert('Token cancelled', 'success');
            loadStatus();
            loadHistory();
        } else {
            showAlert(data ? data.message : 'Error cancelling token');
        }
    } catch (err) {
        showAlert('Error cancelling token');
    }
}
