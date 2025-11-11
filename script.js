// Configuración - REEMPLAZAR CON TU URL DE GOOGLE APPS SCRIPT
const GOOGLE_SCRIPT_URL = 'TU_URL_AQUI'; // Ver instrucciones en README.md

// Horarios de auditoría (9:00 AM - 5:00 PM)
const timeSlots = [
    '9:00 - 9:30', '9:30 - 10:00', '10:00 - 10:30', '10:30 - 11:00',
    '11:00 - 11:30', '11:30 - 12:00', '12:00 - 12:30', '12:30 - 1:00',
    '1:00 - 1:30', '1:30 - 2:00', '2:00 - 2:30', '2:30 - 3:00',
    '3:00 - 3:30', '3:30 - 4:00', '4:00 - 4:30', '4:30 - 5:00'
];

// Inicializar formulario cuando cargue la página
document.addEventListener('DOMContentLoaded', function() {
    generateActivityBlocks();
    setupFormValidation();
    setupFormSubmit();
    setDefaultDate();
});

// Establecer fecha actual como default
function setDefaultDate() {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('fechaAuditoria').value = today;
}

// Generar bloques de actividades dinámicamente
function generateActivityBlocks() {
    const container = document.getElementById('activityBlocks');
    
    timeSlots.forEach((time, index) => {
        const block = createActivityBlock(time, index);
        container.appendChild(block);
    });
}

// Crear un bloque de actividad
function createActivityBlock(time, index) {
    const block = document.createElement('div');
    block.className = 'activity-block';
    block.innerHTML = `
        <div class="time-label">⏰ ${time}</div>
        <div class="activity-grid">
            <div class="form-group">
                <label for="actividad_${index}">Actividad Realizada</label>
                <input type="text" 
                       id="actividad_${index}" 
                       name="actividad_${index}"
                       placeholder="Ej: Revisar correos, Reunión con equipo, Trabajar en proyecto X..."
                       data-time="${time}">
            </div>
            
            <div class="form-group">
                <label>¿Estaba Planificado?</label>
                <div class="radio-group">
                    <label class="radio-item">
                        <input type="radio" name="planificado_${index}" value="Sí" id="planificado_si_${index}">
                        <span>✅ Sí</span>
                    </label>
                    <label class="radio-item">
                        <input type="radio" name="planificado_${index}" value="No" id="planificado_no_${index}">
                        <span>❌ No</span>
                    </label>
                </div>
            </div>
            
            <div class="form-group">
                <label>¿Fue una Interrupción?</label>
                <div class="radio-group">
                    <label class="radio-item">
                        <input type="radio" name="interrupcion_${index}" value="Sí" id="interrupcion_si_${index}">
                        <span>🔔 Sí</span>
                    </label>
                    <label class="radio-item">
                        <input type="radio" name="interrupcion_${index}" value="No" id="interrupcion_no_${index}">
                        <span>⛔ No</span>
                    </label>
                </div>
            </div>
            
            <div class="form-group">
                <label>Importante (I) o Urgente (U)?</label>
                <div class="radio-group">
                    <label class="radio-item">
                        <input type="radio" name="tipo_${index}" value="I" id="tipo_i_${index}">
                        <span>🎯 Importante</span>
                    </label>
                    <label class="radio-item">
                        <input type="radio" name="tipo_${index}" value="U" id="tipo_u_${index}">
                        <span>⚡ Urgente</span>
                    </label>
                    <label class="radio-item">
                        <input type="radio" name="tipo_${index}" value="Ambas" id="tipo_ambas_${index}">
                        <span>🔥 Ambas</span>
                    </label>
                </div>
            </div>
        </div>
    `;
    
    // Agregar evento para marcar el bloque como completado
    const actividadInput = block.querySelector(`#actividad_${index}`);
    actividadInput.addEventListener('input', function() {
        if (this.value.trim() !== '') {
            block.classList.add('filled');
        } else {
            block.classList.remove('filled');
        }
    });
    
    return block;
}

// Configurar validación del formulario
function setupFormValidation() {
    const form = document.getElementById('auditForm');
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });
    
    // Validar porcentajes
    const porcentajes = ['porcentajeImportante', 'porcentajeUrgente'];
    porcentajes.forEach(id => {
        document.getElementById(id).addEventListener('input', function() {
            if (this.value < 0) this.value = 0;
            if (this.value > 100) this.value = 100;
        });
    });
}

// Validar un campo individual
function validateField(field) {
    if (field.hasAttribute('required') && !field.value.trim()) {
        field.style.borderColor = 'var(--danger-color)';
        return false;
    } else {
        field.style.borderColor = 'var(--border-color)';
        return true;
    }
}

// Configurar envío del formulario
function setupFormSubmit() {
    const form = document.getElementById('auditForm');
    
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validar que al menos una actividad esté registrada
        if (!validateAtLeastOneActivity()) {
            alert('⚠️ Por favor, registra al menos una actividad antes de enviar.');
            return;
        }
        
        // Deshabilitar botón y mostrar loader
        const submitBtn = document.getElementById('submitBtn');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        submitBtn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline';
        
        try {
            const formData = collectFormData();
            await submitToGoogleSheets(formData);
            showSuccessMessage();
        } catch (error) {
            console.error('Error al enviar:', error);
            alert('❌ Hubo un error al enviar tu auditoría. Por favor, intenta nuevamente.');
            
            // Rehabilitar botón
            submitBtn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';
        }
    });
}

// Validar que al menos una actividad esté registrada
function validateAtLeastOneActivity() {
    for (let i = 0; i < timeSlots.length; i++) {
        const actividad = document.getElementById(`actividad_${i}`).value.trim();
        if (actividad !== '') {
            return true;
        }
    }
    return false;
}

// Recolectar datos del formulario
function collectFormData() {
    const formData = {
        timestamp: new Date().toISOString(),
        nombreEstudiante: document.getElementById('nombreEstudiante').value,
        cedula: document.getElementById('cedula').value,
        fechaAuditoria: document.getElementById('fechaAuditoria').value,
        institucion: document.getElementById('institucion').value,
        actividades: [],
        analisis: {
            ladrones: [
                document.getElementById('ladrones1').value,
                document.getElementById('ladrones2').value,
                document.getElementById('ladrones3').value
            ],
            porcentajeImportante: document.getElementById('porcentajeImportante').value,
            porcentajeUrgente: document.getElementById('porcentajeUrgente').value,
            reflexion: document.getElementById('reflexion').value
        }
    };
    
    // Recoger actividades
    timeSlots.forEach((time, index) => {
        const actividad = document.getElementById(`actividad_${index}`).value.trim();
        
        if (actividad !== '') {
            const planificadoRadio = document.querySelector(`input[name="planificado_${index}"]:checked`);
            const interrupcionRadio = document.querySelector(`input[name="interrupcion_${index}"]:checked`);
            const tipoRadio = document.querySelector(`input[name="tipo_${index}"]:checked`);
            
            formData.actividades.push({
                hora: time,
                actividad: actividad,
                planificado: planificadoRadio ? planificadoRadio.value : 'No especificado',
                interrupcion: interrupcionRadio ? interrupcionRadio.value : 'No especificado',
                tipo: tipoRadio ? tipoRadio.value : 'No especificado'
            });
        }
    });
    
    return formData;
}

// Enviar datos a Google Sheets
async function submitToGoogleSheets(formData) {
    // Si la URL no está configurada, simular envío exitoso
    if (GOOGLE_SCRIPT_URL === 'TU_URL_AQUI') {
        console.log('Datos del formulario (modo prueba):', formData);
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simular delay
        return;
    }
    
    const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
    });
    
    // En modo no-cors no podemos leer la respuesta, asumimos éxito
    return response;
}

// Mostrar mensaje de éxito
function showSuccessMessage() {
    document.getElementById('successMessage').style.display = 'flex';
    
    // Scroll al top
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Función para exportar a Excel (para el panel de admin)
function exportToExcel(data, filename) {
    // Esta función se usará en admin.html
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

// Convertir datos a CSV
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

// Utilidades para el panel de administración
const AdminUtils = {
    formatDate: function(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('es-DO', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },
    
    calculateStats: function(submissions) {
        if (!submissions || submissions.length === 0) {
            return {
                total: 0,
                promedioImportante: 0,
                promedioUrgente: 0,
                ladronesComunes: []
            };
        }
        
        const stats = {
            total: submissions.length,
            promedioImportante: 0,
            promedioUrgente: 0,
            ladronesComunes: []
        };
        
        // Calcular promedios
        let sumImportante = 0;
        let sumUrgente = 0;
        const ladronesMap = new Map();
        
        submissions.forEach(sub => {
            if (sub.analisis) {
                sumImportante += parseFloat(sub.analisis.porcentajeImportante || 0);
                sumUrgente += parseFloat(sub.analisis.porcentajeUrgente || 0);
                
                // Contar ladrones de tiempo
                if (sub.analisis.ladrones) {
                    sub.analisis.ladrones.forEach(ladron => {
                        if (ladron && ladron.trim()) {
                            const key = ladron.toLowerCase().trim();
                            ladronesMap.set(key, (ladronesMap.get(key) || 0) + 1);
                        }
                    });
                }
            }
        });
        
        stats.promedioImportante = (sumImportante / submissions.length).toFixed(1);
        stats.promedioUrgente = (sumUrgente / submissions.length).toFixed(1);
        
        // Top 5 ladrones más comunes
        stats.ladronesComunes = Array.from(ladronesMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([ladron, count]) => ({ ladron, count }));
        
        return stats;
    }
};

// Exponer utilidades globalmente para admin.html
window.AdminUtils = AdminUtils;
window.exportToExcel = exportToExcel;
