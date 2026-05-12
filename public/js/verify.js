document.addEventListener('DOMContentLoaded', function() {
    const input = document.getElementById('certificateInput');
    const verifyBtn = document.getElementById('verifyBtn');
    const resultContainer = document.getElementById('verifyResult');

    // Check for URL parameter
    const urlParams = new URLSearchParams(window.location.search);
    const certNo = urlParams.get('cert');
    if (certNo) {
        input.value = certNo;
        verifyCertificate();
    }

    // Handle verify button click
    verifyBtn.addEventListener('click', verifyCertificate);

    // Handle Enter key
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            verifyCertificate();
        }
    });

    async function verifyCertificate() {
        const certificateNo = input.value.trim().toUpperCase();

        if (!certificateNo) {
            showToast('Please enter a certificate number', 'warning');
            return;
        }

        try {
            verifyBtn.disabled = true;
            verifyBtn.textContent = 'Verifying...';
            showLoading();

            const response = await fetch(`/api/verify/${encodeURIComponent(certificateNo)}`);
            const data = await response.json();

            if (data.success && data.verified) {
                showSuccessResult(data.certificate);
            } else {
                showErrorResult(data.message || 'Certificate not found');
            }

            resultContainer.style.display = 'block';
        } catch (error) {
            showErrorResult('Verification failed. Please try again.');
        } finally {
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verify';
            hideLoading();
        }
    }

    function showSuccessResult(cert) {
        resultContainer.innerHTML = `
            <div class="result-success">
                <div class="result-header">
                    <span class="result-badge">✓ VERIFIED</span>
                </div>
                <div class="result-details">
                    <div class="result-row">
                        <span class="result-label">Student Name</span>
                        <span class="result-value">${escapeHtml(cert.studentName)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Certificate No</span>
                        <span class="result-value"><strong>${escapeHtml(cert.certificateNo)}</strong></span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Course</span>
                        <span class="result-value">${escapeHtml(cert.course)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">College</span>
                        <span class="result-value">${escapeHtml(cert.college)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Duration</span>
                        <span class="result-value">${escapeHtml(cert.duration)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Company</span>
                        <span class="result-value">${escapeHtml(cert.companyName)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Issue Date</span>
                        <span class="result-value">${formatDate(cert.issueDate)}</span>
                    </div>
                    <div class="result-row">
                        <span class="result-label">Status</span>
                        <span class="result-value" style="color: var(--accent); font-weight: 600;">✓ Authentic Certificate</span>
                    </div>
                </div>
                <div class="result-actions no-print">
                    <button class="btn btn-primary btn-sm" onclick="window.print()">🖨️ Print</button>
                    <button class="btn btn-outline btn-sm" onclick="verifyAnother()">Verify Another</button>
                </div>
            </div>
        `;
    }

    function showErrorResult(message) {
        resultContainer.innerHTML = `
            <div class="result-error">
                <span class="result-badge error">✕ NOT FOUND</span>
                <h3 style="margin: 20px 0 10px; color: var(--danger);">Certificate Not Found</h3>
                <p style="color: var(--gray-600);">${escapeHtml(message)}</p>
                <div class="result-actions no-print" style="margin-top: 20px;">
                    <button class="btn btn-primary btn-sm" onclick="verifyAnother()">Try Again</button>
                </div>
            </div>
        `;
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});

function verifyAnother() {
    document.getElementById('certificateInput').value = '';
    document.getElementById('verifyResult').style.display = 'none';
    document.getElementById('certificateInput').focus();
}
