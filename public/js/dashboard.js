let currentPage = 1;
let totalPages = 1;
let currentStatus = 'all';
let searchQuery = '';
let selectedApplicationId = null;

document.addEventListener('DOMContentLoaded', function() {
    // Check authentication
    checkAuth();

    // Load initial data
    loadApplications();

    // Event listeners
    document.getElementById('searchInput').addEventListener('input', debounce(handleSearch, 300));
    document.getElementById('statusFilter').addEventListener('change', handleStatusFilter);
    document.getElementById('prevBtn').addEventListener('click', () => changePage(-1));
    document.getElementById('nextBtn').addEventListener('click', () => changePage(1));
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('exportBtn').addEventListener('click', handleExport);
    document.getElementById('refreshBtn').addEventListener('click', () => loadApplications());
    document.getElementById('confirmRejectBtn').addEventListener('click', confirmReject);
    document.getElementById('confirmDeleteBtn').addEventListener('click', confirmDelete);
});

async function checkAuth() {
    try {
        const response = await fetch('/api/admin/check-auth', {
            credentials: 'same-origin'
        });
        const data = await response.json();
        if (!data.success || !data.authenticated) {
            window.location.href = '/admin/login';
        }
    } catch (error) {
        window.location.href = '/admin/login';
    }
}

async function loadApplications() {
    try {
        showLoading();

        const params = new URLSearchParams({
            page: currentPage,
            limit: 10,
            status: currentStatus,
            search: searchQuery
        });

        const response = await fetch(`/api/admin/applications?${params}`, {
            credentials: 'same-origin'
        });
        const data = await response.json();

        if (data.success) {
            updateStats(data.stats);
            renderTable(data.applications);
            updatePagination(data.pagination);
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showToast(error.message || 'Failed to load applications', 'error');
    } finally {
        hideLoading();
    }
}

function updateStats(stats) {
    document.getElementById('totalCount').textContent = stats.total;
    document.getElementById('approvedCount').textContent = stats.approved;
    document.getElementById('pendingCount').textContent = stats.pending;
    document.getElementById('rejectedCount').textContent = stats.rejected;
}

function renderTable(applications) {
    const tbody = document.getElementById('applicationsTableBody');
    const emptyState = document.getElementById('emptyState');

    if (applications.length === 0) {
        tbody.innerHTML = '';
        emptyState.style.display = 'block';
        return;
    }

    emptyState.style.display = 'none';
    
    tbody.innerHTML = applications.map(app => `
        <tr>
            <td><strong>${escapeHtml(app.studentName)}</strong></td>
            <td>${escapeHtml(app.email)}</td>
            <td>${escapeHtml(app.course)}</td>
            <td>${escapeHtml(app.duration)}</td>
            <td><span class="status-badge ${app.status}">${app.status}</span></td>
            <td>${app.certificateNo || '-'}</td>
            <td>${formatDate(app.createdAt)}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view" onclick="viewApplication('${app._id}')" title="View">👁️</button>
                    ${app.status === 'pending' ? `
                        <button class="action-btn approve" onclick="approveApplication('${app._id}')" title="Approve">✓</button>
                        <button class="action-btn reject" onclick="openRejectModal('${app._id}')" title="Reject">✕</button>
                    ` : ''}
                    <button class="action-btn delete" onclick="openDeleteModal('${app._id}')" title="Delete">🗑️</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function updatePagination(pagination) {
    totalPages = pagination.pages;
    currentPage = pagination.current;

    document.getElementById('paginationInfo').textContent = `Page ${currentPage} of ${totalPages || 1}`;
    document.getElementById('prevBtn').disabled = currentPage <= 1;
    document.getElementById('nextBtn').disabled = currentPage >= totalPages;
}

function changePage(delta) {
    const newPage = currentPage + delta;
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        loadApplications();
    }
}

function handleSearch(e) {
    searchQuery = e.target.value.trim();
    currentPage = 1;
    loadApplications();
}

function handleStatusFilter(e) {
    currentStatus = e.target.value;
    currentPage = 1;
    loadApplications();
}

async function viewApplication(id) {
    try {
        showLoading();
        const response = await fetch(`/api/admin/applications/${id}`, {
            credentials: 'same-origin'
        });
        const data = await response.json();

        if (data.success) {
            const app = data.application;
            document.getElementById('viewModalBody').innerHTML = `
                <div class="detail-grid">
                    ${app.photo ? `
                        <div class="detail-row">
                            <span class="detail-label">Photo</span>
                            <span class="detail-value"><img src="${app.photo}" alt="Student Photo" class="detail-photo"></span>
                        </div>
                    ` : ''}
                    <div class="detail-row">
                        <span class="detail-label">Student Name</span>
                        <span class="detail-value">${escapeHtml(app.studentName)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Email</span>
                        <span class="detail-value">${escapeHtml(app.email)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Phone</span>
                        <span class="detail-value">${escapeHtml(app.phone)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">College</span>
                        <span class="detail-value">${escapeHtml(app.college)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Course</span>
                        <span class="detail-value">${escapeHtml(app.course)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Duration</span>
                        <span class="detail-value">${escapeHtml(app.duration)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Address</span>
                        <span class="detail-value">${escapeHtml(app.address)}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">Status</span>
                        <span class="detail-value"><span class="status-badge ${app.status}">${app.status}</span></span>
                    </div>
                    ${app.certificateNo ? `
                        <div class="detail-row">
                            <span class="detail-label">Certificate No</span>
                            <span class="detail-value"><strong>${app.certificateNo}</strong></span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Issue Date</span>
                            <span class="detail-value">${formatDate(app.issueDate)}</span>
                        </div>
                    ` : ''}
                    ${app.rejectionReason ? `
                        <div class="detail-row">
                            <span class="detail-label">Rejection Reason</span>
                            <span class="detail-value" style="color: var(--danger);">${escapeHtml(app.rejectionReason)}</span>
                        </div>
                    ` : ''}
                    <div class="detail-row">
                        <span class="detail-label">Applied On</span>
                        <span class="detail-value">${formatDate(app.createdAt)}</span>
                    </div>
                </div>
            `;
            openModal('viewModal');
        }
    } catch (error) {
        showToast('Failed to load application details', 'error');
    } finally {
        hideLoading();
    }
}

async function approveApplication(id) {
    if (!confirm('Are you sure you want to approve this application?')) return;

    try {
        showLoading();
        const response = await fetch(`/api/admin/applications/${id}/approve`, {
            method: 'PUT',
            credentials: 'same-origin'
        });
        const data = await response.json();

        if (data.success) {
            showToast(`Application approved! Certificate No: ${data.certificateNo}`, 'success');
            loadApplications();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showToast(error.message || 'Failed to approve application', 'error');
    } finally {
        hideLoading();
    }
}

function openRejectModal(id) {
    selectedApplicationId = id;
    document.getElementById('rejectReason').value = '';
    openModal('rejectModal');
}

async function confirmReject() {
    if (!selectedApplicationId) return;

    try {
        showLoading();
        closeModal('rejectModal');

        const reason = document.getElementById('rejectReason').value.trim();

        const response = await fetch(`/api/admin/applications/${selectedApplicationId}/reject`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ reason })
        });
        const data = await response.json();

        if (data.success) {
            showToast('Application rejected', 'success');
            loadApplications();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showToast(error.message || 'Failed to reject application', 'error');
    } finally {
        hideLoading();
        selectedApplicationId = null;
    }
}

function openDeleteModal(id) {
    selectedApplicationId = id;
    openModal('deleteModal');
}

async function confirmDelete() {
    if (!selectedApplicationId) return;

    try {
        showLoading();
        closeModal('deleteModal');

        const response = await fetch(`/api/admin/applications/${selectedApplicationId}`, {
            method: 'DELETE',
            credentials: 'same-origin'
        });
        const data = await response.json();

        if (data.success) {
            showToast('Application deleted', 'success');
            loadApplications();
        } else {
            throw new Error(data.message);
        }
    } catch (error) {
        showToast(error.message || 'Failed to delete application', 'error');
    } finally {
        hideLoading();
        selectedApplicationId = null;
    }
}

async function handleLogout() {
    try {
        await fetch('/api/admin/logout', {
            method: 'POST',
            credentials: 'same-origin'
        });
        window.location.href = '/admin/login';
    } catch (error) {
        showToast('Logout failed', 'error');
    }
}

async function handleExport() {
    try {
        showLoading();
        const params = new URLSearchParams({ status: currentStatus });
        window.location.href = `/api/admin/export?${params}`;
        showToast('Export started', 'success');
    } catch (error) {
        showToast('Export failed', 'error');
    } finally {
        hideLoading();
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
