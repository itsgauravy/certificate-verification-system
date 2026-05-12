document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('applicationForm');
    const photoInput = document.getElementById('photo');
    const fileLabel = document.getElementById('fileLabel');
    const submitBtn = document.getElementById('submitBtn');

    // Handle file selection
    photoInput.addEventListener('change', function(e) {
        if (this.files && this.files[0]) {
            const file = this.files[0];
            
            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                showToast('File size must be less than 5MB', 'error');
                this.value = '';
                fileLabel.textContent = 'Click to upload photo';
                return;
            }

            fileLabel.textContent = file.name;
        } else {
            fileLabel.textContent = 'Click to upload photo';
        }
    });

    // Handle form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoading = submitBtn.querySelector('.btn-loading');

        // Validate form
        const phone = document.getElementById('phone').value;
        if (!/^[0-9]{10,15}$/.test(phone)) {
            showToast('Please enter a valid phone number (10-15 digits)', 'error');
            return;
        }

        try {
            submitBtn.disabled = true;
            btnText.style.display = 'none';
            btnLoading.style.display = 'inline';
            showLoading();

            const formData = new FormData(form);

            const response = await fetch('/api/application/submit', {
                method: 'POST',
                body: formData,
                credentials: 'same-origin'
            });

            const data = await response.json();

            if (data.success) {
                showToast(data.message, 'success');
                form.reset();
                fileLabel.textContent = 'Click to upload photo';
                
                // Redirect to home after 2 seconds
                setTimeout(() => {
                    window.location.href = '/';
                }, 2000);
            } else {
                if (data.errors) {
                    data.errors.forEach(err => showToast(err.msg, 'error'));
                } else {
                    showToast(data.message, 'error');
                }
            }
        } catch (error) {
            showToast(error.message || 'Failed to submit application', 'error');
        } finally {
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            hideLoading();
        }
    });
});
