// ========================================
// SISTEMA DE FEEDBACK Y NOTAS
// ========================================

class FeedbackSystem {
    constructor() {
        this.feedbackTypes = {
            GENERAL: 'Comentario General',
            TECHNICAL: 'Feedback Técnico',
            IMPROVEMENT: 'Sugerencia de Mejora',
            MOTIVATION: 'Mensaje de Motivación',
            GRADE: 'Calificación'
        };
    }

    // Mostrar formulario de feedback
    showFeedbackForm(studentData) {
        const modal = document.createElement('div');
        modal.className = 'feedback-modal';
        modal.innerHTML = `
            <div class="feedback-content">
                <div class="feedback-header">
                    <h3>📝 Feedback para ${studentData.name}</h3>
                    <button class="close-btn" onclick="this.closest('.feedback-modal').remove()">&times;</button>
                </div>
                <form id="feedbackForm">
                    <div class="form-group">
                        <label>Tipo de Feedback:</label>
                        <select name="feedbackType" required>
                            <option value="">Selecciona un tipo</option>
                            ${Object.entries(this.feedbackTypes).map(([key, value]) => 
                                `<option value="${key}">${value}</option>`
                            ).join('')}
                        </select>
                    </div>
                    
                    <div class="form-group">
                        <label>Comentario:</label>
                        <textarea name="comment" rows="4" placeholder="Escribe tu feedback aquí..." required></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Calificación (1-10):</label>
                        <input type="number" name="rating" min="1" max="10" placeholder="Opcional">
                    </div>
                    
                    <div class="form-actions">
                        <button type="submit" class="btn-submit">Enviar Feedback</button>
                        <button type="button" class="btn-secondary" onclick="this.closest('.feedback-modal').remove()">Cancelar</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Manejar envío del formulario
        modal.querySelector('#feedbackForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.submitFeedback(e.target, studentData);
            modal.remove();
        });
    }

    // Enviar feedback al servidor
    async submitFeedback(form, studentData) {
        const formData = new FormData(form);
        const feedbackData = {
            type: 'feedback',
            studentName: studentData.name,
            studentEmail: studentData.email,
            feedbackType: formData.get('feedbackType'),
            comment: formData.get('comment'),
            rating: formData.get('rating'),
            instructorName: 'Instructor', // Esto podría obtenerse del usuario actual
            timestamp: new Date().toISOString()
        };

        try {
            const response = await fetch(GOOGLE_SCRIPT_URL, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(feedbackData)
            });

            this.showSuccessMessage('Feedback enviado exitosamente');
            
            // Enviar notificación por email al estudiante
            if (studentData.email) {
                this.sendStudentNotification(studentData, feedbackData);
            }
            
        } catch (error) {
            console.error('Error al enviar feedback:', error);
            this.showErrorMessage('Error al enviar feedback');
        }
    }

    // Sistema de calificación avanzado
    addGrade(studentData, grade, notes) {
        const gradeData = {
            type: 'grade',
            studentName: studentData.name,
            studentEmail: studentData.email,
            grade: grade,
            notes: notes,
            timestamp: new Date().toISOString(),
            instructor: 'Instructor'
        };

        // Guardar en el sistema
        google.script.run
            .withSuccessHandler(() => {
                this.showSuccessMessage(`Calificación ${grade} asignada a ${studentData.name}`);
            })
            .addGrade(gradeData);
    }

    // Notificación por email al estudiante
    sendStudentNotification(studentData, feedbackData) {
        const subject = `📚 Nuevo Feedback de tu Instructor`;
        const body = `
            Hola ${studentData.name},
            
            Has recibido nuevo feedback de tu instructor:
            
            Tipo: ${this.feedbackTypes[feedbackData.feedbackType]}
            ${feedbackData.rating ? `Calificación: ${feedbackData.rating}/10` : ''}
            
            Comentario:
            "${feedbackData.comment}"
            
            ---
            Sistema de Gestión del Tiempo
            Continúa mejorando tu productividad!
        `;

        // Esto se ejecutaría en el servidor de Apps Script
        google.script.run.sendStudentEmail(studentData.email, subject, body);
    }

    // Mostrar historial de feedback
    showFeedbackHistory(studentEmail) {
        google.script.run
            .withSuccessHandler((feedbackList) => {
                this.displayFeedbackHistory(feedbackList);
            })
            .getStudentFeedback(studentEmail);
    }

    displayFeedbackHistory(feedbackList) {
        const modal = document.createElement('div');
        modal.className = 'feedback-history-modal';
        
        const historyHTML = feedbackList.map(feedback => `
            <div class="feedback-item">
                <div class="feedback-header">
                    <span class="feedback-type">${this.feedbackTypes[feedback.type]}</span>
                    <span class="feedback-date">${new Date(feedback.timestamp).toLocaleDateString()}</span>
                    ${feedback.rating ? `<span class="feedback-rating">⭐ ${feedback.rating}/10</span>` : ''}
                </div>
                <div class="feedback-comment">${feedback.comment}</div>
                <div class="feedback-instructor">De: ${feedback.instructor}</div>
            </div>
        `).join('');

        modal.innerHTML = `
            <div class="feedback-history-content">
                <div class="modal-header">
                    <h3>📋 Historial de Feedback</h3>
                    <button class="close-btn" onclick="this.closest('.feedback-history-modal').remove()">&times;</button>
                </div>
                <div class="feedback-list">
                    ${historyHTML || '<p>No hay feedback disponible</p>'}
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
    }

    // Sistema de badges y logros
    awardBadge(studentData, badgeType) {
        const badges = {
            FIRST_AUDIT: { name: '🎯 Primer Auditoría', description: 'Completaste tu primera auditoría' },
            CONSISTENT: { name: '📅 Consistente', description: '7 días seguidos de registros' },
            IMPROVED: { name: '📈 Mejora Identificada', description: 'Redujiste ladrones de tiempo' },
            HELPER: { name: '🤝 Colaborador', description: 'Ayudaste a otros estudiantes' },
            EXCELLENT: { name: '⭐ Excelente', description: 'Calificación superior a 9' }
        };

        const badge = badges[badgeType];
        if (badge) {
            const badgeData = {
                studentEmail: studentData.email,
                badgeType: badgeType,
                badgeName: badge.name,
                badgeDescription: badge.description,
                awardedAt: new Date().toISOString()
            };

            // Guardar badge
            this.saveBadge(badgeData);
            
            // Mostrar notificación
            this.showBadgeNotification(badge);
        }
    }

    saveBadge(badgeData) {
        // Guardar en localStorage o enviar al servidor
        const badges = JSON.parse(localStorage.getItem('studentBadges') || '[]');
        badges.push(badgeData);
        localStorage.setItem('studentBadges', JSON.stringify(badges));
    }

    showBadgeNotification(badge) {
        const notification = document.createElement('div');
        notification.className = 'badge-notification';
        notification.innerHTML = `
            <div class="badge-content">
                <div class="badge-icon">🏆</div>
                <div class="badge-text">
                    <h4>¡Logro Desbloqueado!</h4>
                    <p><strong>${badge.name}</strong></p>
                    <p>${badge.description}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 5000);
    }

    // Mensajes de sistema
    showSuccessMessage(message) {
        UIHelper.showAlert(message, 'success');
    }

    showErrorMessage(message) {
        UIHelper.showAlert(message, 'error');
    }

    // Estadísticas de feedback
    getFeedbackStats() {
        return {
            totalFeedback: 0,
            averageRating: 0,
            mostCommonType: 'GENERAL',
            recentFeedback: []
        };
    }
}

// Instancia global del sistema de feedback
const feedbackSystem = new FeedbackSystem();