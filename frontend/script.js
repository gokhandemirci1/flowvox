// API Base URL
const API_BASE_URL = window.location.origin.includes('localhost') 
    ? 'http://localhost:8000' 
    : window.location.origin;

// ===== UTILITY FUNCTIONS =====
function showMessage(elementId, message = '') {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.remove('hidden');
        if (message && element.querySelector('p')) {
            element.querySelector('p').textContent = message;
        }
    }
}

function hideMessage(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
        element.classList.add('hidden');
    }
}

function getToken() {
    return localStorage.getItem('admin_token');
}

function setToken(token) {
    localStorage.setItem('admin_token', token);
}

function removeToken() {
    localStorage.removeItem('admin_token');
}

function checkAdminAuth() {
    const token = getToken();
    if (!token) {
        window.location.href = '/admin-login';
        return false;
    }
    return true;
}

// ===== SPACE CANVAS ANIMATION =====
function initSpaceCanvas() {
    const canvas = document.getElementById('spaceCanvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const particles = [];
    const particleCount = 100;
    
    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2;
            this.speedX = (Math.random() - 0.5) * 0.5;
            this.speedY = (Math.random() - 0.5) * 0.5;
            this.opacity = Math.random();
        }
        
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            
            if (this.x < 0) this.x = canvas.width;
            if (this.x > canvas.width) this.x = 0;
            if (this.y < 0) this.y = canvas.height;
            if (this.y > canvas.height) this.y = 0;
        }
        
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(139, 92, 246, ${this.opacity})`;
            ctx.fill();
        }
    }
    
    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(particle => {
            particle.update();
            particle.draw();
        });
        requestAnimationFrame(animate);
    }
    
    animate();
    
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// ===== APPOINTMENT FORM HANDLING =====
function handleAppointmentForm() {
    const form = document.getElementById('appointmentForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Hide previous messages
        hideMessage('successMessage');
        hideMessage('errorMessage');
        
        // Get form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            email: document.getElementById('email').value.trim(),
            service_type: document.getElementById('service_type').value,
            appointment_date: document.getElementById('appointment_date').value,
            appointment_time: document.getElementById('appointment_time').value,
            notes: document.getElementById('notes').value.trim()
        };
        
        // Validate required fields
        if (!formData.name || !formData.phone || !formData.email || 
            !formData.service_type || !formData.appointment_date || !formData.appointment_time) {
            showMessage('errorMessage', 'Please fill in all required fields.');
            return;
        }
        
        // Validate email
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(formData.email)) {
            showMessage('errorMessage', 'Please enter a valid email address.');
            return;
        }
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/appointment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // Show success message
                form.style.display = 'none';
                showMessage('successMessage');
            } else {
                // Show error message
                showMessage('errorMessage', data.detail || 'Failed to submit appointment. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('errorMessage', 'An error occurred. Please check your connection and try again.');
        }
    });
    
    // Set minimum date to today
    const dateInput = document.getElementById('appointment_date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }
}

// ===== ADMIN LOGIN HANDLING =====
function handleAdminLogin() {
    const form = document.getElementById('adminLoginForm');
    if (!form) return;
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        hideMessage('loginErrorMessage');
        
        const email = document.getElementById('admin_email').value.trim();
        const password = document.getElementById('admin_password').value;
        
        try {
            const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });
            
            const data = await response.json();
            
            if (response.ok && data.access_token) {
                // Store token and redirect
                setToken(data.access_token);
                window.location.href = '/admin-panel';
            } else {
                showMessage('loginErrorMessage', data.detail || 'Invalid credentials. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            showMessage('loginErrorMessage', 'An error occurred. Please try again.');
        }
    });
}

// ===== ADMIN PANEL FUNCTIONS =====
async function loadAppointments() {
    const token = getToken();
        if (!token) {
            window.location.href = '/admin-login';
            return;
        }
    
    const loadingState = document.getElementById('loadingState');
    const appointmentsContainer = document.getElementById('appointmentsContainer');
    const appointmentsTableBody = document.getElementById('appointmentsTableBody');
    const noAppointments = document.getElementById('noAppointments');
    
    try {
        if (loadingState) loadingState.classList.remove('hidden');
        if (appointmentsContainer) appointmentsContainer.classList.add('hidden');
        if (noAppointments) noAppointments.classList.add('hidden');
        
        const response = await fetch(`${API_BASE_URL}/api/appointments`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        if (response.status === 401) {
            removeToken();
            window.location.href = '/admin-login';
            return;
        }
        
        const appointments = await response.json();
        
        if (loadingState) loadingState.classList.add('hidden');
        
        if (appointments.length === 0) {
            if (noAppointments) {
                noAppointments.classList.remove('hidden');
                if (appointmentsContainer) appointmentsContainer.classList.remove('hidden');
            }
            updateStats(0);
            return;
        }
        
        // Filter appointments
        const filteredAppointments = filterAppointments(appointments);
        
        if (filteredAppointments.length === 0) {
            if (noAppointments) {
                noAppointments.classList.remove('hidden');
                if (appointmentsContainer) appointmentsContainer.classList.remove('hidden');
            }
        } else {
            if (appointmentsTableBody) {
                appointmentsTableBody.innerHTML = '';
                
                filteredAppointments.forEach(appointment => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${appointment.id}</td>
                        <td>${escapeHtml(appointment.name)}</td>
                        <td>${escapeHtml(appointment.phone)}</td>
                        <td>${escapeHtml(appointment.email)}</td>
                        <td>${escapeHtml(appointment.service_type)}</td>
                        <td>${formatDate(appointment.appointment_date)}</td>
                        <td>${escapeHtml(appointment.appointment_time)}</td>
                        <td>${escapeHtml(appointment.notes || '-')}</td>
                        <td>${formatDateTime(appointment.created_at)}</td>
                    `;
                    appointmentsTableBody.appendChild(row);
                });
                
                if (appointmentsContainer) appointmentsContainer.classList.remove('hidden');
                if (noAppointments) noAppointments.classList.add('hidden');
            }
        }
        
        updateStats(appointments.length);
        
    } catch (error) {
        console.error('Error loading appointments:', error);
        if (loadingState) {
            loadingState.innerHTML = '<p>Error loading appointments. Please refresh the page.</p>';
        }
    }
}

function filterAppointments(appointments) {
    const serviceTypeFilter = document.getElementById('filterServiceType')?.value || '';
    const dateFilter = document.getElementById('filterDate')?.value || '';
    
    return appointments.filter(apt => {
        if (serviceTypeFilter && apt.service_type !== serviceTypeFilter) {
            return false;
        }
        if (dateFilter && apt.appointment_date !== dateFilter) {
            return false;
        }
        return true;
    });
}

function updateStats(total) {
    const totalElement = document.getElementById('totalAppointments');
    if (totalElement) {
        totalElement.textContent = total;
    }
}

function setupFilters() {
    const serviceTypeFilter = document.getElementById('filterServiceType');
    const dateFilter = document.getElementById('filterDate');
    const clearFiltersBtn = document.getElementById('clearFilters');
    
    if (serviceTypeFilter) {
        serviceTypeFilter.addEventListener('change', loadAppointments);
    }
    
    if (dateFilter) {
        dateFilter.addEventListener('change', loadAppointments);
    }
    
    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            if (serviceTypeFilter) serviceTypeFilter.value = '';
            if (dateFilter) dateFilter.value = '';
            loadAppointments();
        });
    }
}

function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            removeToken();
            window.location.href = '/admin-login';
        });
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    if (!dateString) return '-';
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
    } catch (e) {
        return dateString;
    }
}

function formatDateTime(dateTimeString) {
    if (!dateTimeString) return '-';
    try {
        const date = new Date(dateTimeString);
        return date.toLocaleString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    } catch (e) {
        return dateTimeString;
    }
}

// ===== INITIALIZE ON PAGE LOAD =====
document.addEventListener('DOMContentLoaded', () => {
    // Initialize space canvas if on hero page
    initSpaceCanvas();
    
    // Handle appointment form
    handleAppointmentForm();
    
    // Handle admin login
    handleAdminLogin();
    
    // Handle admin panel
            const currentPage = window.location.pathname;
    if (currentPage === '/admin-panel' || currentPage.includes('admin-panel')) {
        if (checkAdminAuth()) {
            setupFilters();
            setupLogout();
            loadAppointments();
        }
    }
});

