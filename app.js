// ========================================
// SISTEMA DE AUTENTICACIÓN Y GESTIÓN
// ========================================

// Configuración de usuarios (modo demo)
const DEMO_USERS = [
    {
        id: 1,
        username: 'admin',
        password: 'admin123',
        name: 'Administrador',
        role: 'admin'
    },
    {
        id: 2,
        username: 'estudiante1',
        password: 'pass123',
        name: 'Estudiante Demo',
        role: 'student'
    }
];

// Clases de utilidad para manejo de datos
class StorageManager {
    static saveUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    }
    
    static getUser() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    }
    
    static clearUser() {
        localStorage.removeItem('currentUser');
    }
    
    static saveSubmission(submission) {
        const submissions = this.getSubmissions();
        submissions.push(submission);
        localStorage.setItem('submissions', JSON.stringify(submissions));
    }
    
    static getSubmissions() {
        const submissions = localStorage.getItem('submissions');
        return submissions ? JSON.parse(submissions) : [];
    }
    
    static saveUserData(userId, data) {
        const key = `user_${userId}_data`;
        localStorage.setItem(key, JSON.stringify(data));
    }
    
    static getUserData(userId) {
        const key = `user_${userId}_data`;
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    }
}

// Clase para manejo de autenticación
class AuthManager {
    static login(username, password) {
        const user = DEMO_USERS.find(u => 
            u.username === username && u.password === password
        );
        
        if (user) {
            // No guardar la contraseña en el almacenamiento
            const userData = {
                id: user.id,
                username: user.username,
                name: user.name,
                role: user.role
            };
            
            StorageManager.saveUser(userData);
            return { success: true, user: userData };
        }
        
        return { success: false, message: 'Usuario o contraseña incorrectos' };
    }
    
    static logout() {
        StorageManager.clearUser();
        window.location.href = 'index.html';
    }
    
    static isAuthenticated() {
        return StorageManager.getUser() !== null;
    }
    
    static getCurrentUser() {
        return StorageManager.getUser();
    }
    
    static requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'index.html';
            return false;
        }
        return true;
    }
}

// Clase para manejo de la interfaz de usuario
class UIHelper {
    static showAlert(message, type = 'error') {
        const alertContainer = document.getElementById('alertContainer');
        if (!alertContainer) return;
        
        const alert = document.createElement('div');
        alert.className = `alert alert-${type}`;
        alert.textContent = message;
        
        alertContainer.innerHTML = '';
        alertContainer.appendChild(alert);
        
        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            if (alert.parentNode) {
                alert.parentNode.removeChild(alert);
            }
        }, 5000);
    }
    
    static formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-DO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }
    
    static toggleForm(showLogin = true) {
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');
        
        if (loginForm && registerForm) {
            if (showLogin) {
                loginForm.classList.remove('hidden');
                registerForm.classList.add('hidden');
            } else {
                loginForm.classList.add('hidden');
                registerForm.classList.remove('hidden');
            }
        }
    }
}

// ========================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    // Verificar si estamos en la página de login
    if (document.getElementById('loginForm')) {
        initializeLogin();
    }
    
    // Verificar si estamos en el dashboard
    if (document.getElementById('dashboardContainer')) {
        initializeDashboard();
    }
    
    // Verificar si estamos en el admin
    if (document.getElementById('submissionsContent')) {
        initializeAdmin();
    }
});

// Funciones de inicialización
function initializeLogin() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');
    
    // Event listeners para cambiar entre formularios
    if (showRegister) {
        showRegister.addEventListener('click', (e) => {
            e.preventDefault();
            UIHelper.toggleForm(false);
        });
    }
    
    if (showLogin) {
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            UIHelper.toggleForm(true);
        });
    }
    
    // Event listener para el formulario de login
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Event listener para el formulario de registro
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
}

function handleLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!username || !password) {
        UIHelper.showAlert('Por favor, completa todos los campos');
        return;
    }
    
    const result = AuthManager.login(username, password);
    
    if (result.success) {
        UIHelper.showAlert('Inicio de sesión exitoso', 'success');
        
        // Redirigir según el rol del usuario
        setTimeout(() => {
            if (result.user.role === 'admin') {
                window.location.href = 'admin.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        }, 1000);
    } else {
        UIHelper.showAlert(result.message);
    }
}

function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('regName').value;
    const username = document.getElementById('regUsername').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;
    
    // Validaciones
    if (!name || !username || !password) {
        UIHelper.showAlert('Por favor, completa todos los campos');
        return;
    }
    
    if (password.length < 6) {
        UIHelper.showAlert('La contraseña debe tener al menos 6 caracteres');
        return;
    }
    
    if (password !== confirmPassword) {
        UIHelper.showAlert('Las contraseñas no coinciden');
        return;
    }
    
    // Verificar si el usuario ya existe
    const existingUser = DEMO_USERS.find(u => u.username === username);
    if (existingUser) {
        UIHelper.showAlert('El nombre de usuario ya existe');
        return;
    }
    
    // Crear nuevo usuario (en producción esto iría a un servidor)
    const newUser = {
        id: DEMO_USERS.length + 1,
        username: username,
        password: password, // En producción, esto debería estar hasheado
        name: name,
        role: 'student'
    };
    
    DEMO_USERS.push(newUser);
    
    UIHelper.showAlert('Registro exitoso. Por favor, inicia sesión.', 'success');
    
    // Limpiar formulario y mostrar login
    document.getElementById('registerForm').reset();
    setTimeout(() => {
        UIHelper.toggleForm(true);
    }, 1500);
}

function initializeDashboard() {
    // Verificar autenticación
    if (!AuthManager.requireAuth()) return;
    
    const user = AuthManager.getCurrentUser();
    
    // Mostrar nombre del usuario
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = user.name;
    }
    
    // Configurar botón de logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', AuthManager.logout);
    }
    
    // Inicializar funciones específicas del dashboard
    if (typeof initializeAuditForm === 'function') {
        initializeAuditForm();
    }
}

function initializeAdmin() {
    // Verificar autenticación y rol de admin
    if (!AuthManager.requireAuth()) return;
    
    const user = AuthManager.getCurrentUser();
    if (user.role !== 'admin') {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // Configurar botón de logout si existe
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', AuthManager.logout);
    }
}

// ========================================
// FUNCIONES DE UTILIDAD ADICIONALES
// ========================================

// Función para exportar datos (usada en admin.html)
function exportToExcel(data, filename) {
    if (!data || data.length === 0) {
        alert('No hay datos para exportar');
        return;
    }
    
    const csv = convertToCSV(data);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function convertToCSV(data) {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvRows = [];
    
    // Agregar headers
    csvRows.push(headers.join(','));
    
    // Agregar filas
    for (const row of data) {
        const values = headers.map(header => {
            const val = row[header];
            return `"${val}"`;
        });
        csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
}

// Función para limpiar todos los datos (solo admin)
function clearAllData() {
    if (confirm('¿Estás seguro de que quieres limpiar todos los datos? Esta acción no se puede deshacer.')) {
        localStorage.clear();
        alert('Todos los datos han sido limpiados');
        location.reload();
    }
}

// Función para obtener estadísticas (usada en admin.html)
function getStatistics() {
    const submissions = StorageManager.getSubmissions();
    const users = DEMO_USERS.filter(u => u.role === 'student');
    
    return {
        totalSubmissions: submissions.length,
        totalUsers: users.length,
        completionRate: users.length > 0 ? 
            Math.round((submissions.length / (users.length * 3)) * 100) : 0
    };
}