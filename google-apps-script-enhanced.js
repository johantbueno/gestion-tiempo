// ========================================
// GOOGLE APPS SCRIPT - BACKEND MEJORADO
// ========================================
// Este código debe copiarse en Google Apps Script
// Versión mejorada con notas, reportes y métricas

// Configuración
const SHEET_NAME = 'Auditorías';
const ACTIVITIES_SHEET_NAME = 'Actividades Detalle';
const USERS_SHEET_NAME = 'Usuarios';
const FEEDBACK_SHEET_NAME = 'Feedback';
const METRICS_SHEET_NAME = 'Métricas';

// Función principal que maneja las peticiones
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Guardar en diferentes hojas según el tipo de datos
    switch(data.type) {
      case 'audit':
        saveAuditoria(data);
        break;
      case 'feedback':
        saveFeedback(data);
        break;
      case 'registration':
        saveUserRegistration(data);
        break;
      default:
        saveSubmission(data);
    }
    
    // Enviar notificación por email
    if (data.type === 'audit') {
      sendEmailNotification(data);
    }
    
    // Actualizar métricas
    updateMetrics();
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'success', 
        message: 'Datos guardados correctamente',
        timestamp: new Date().toISOString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    Logger.log('Error: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'error', 
        message: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Función para obtener datos (para el panel de admin)
function doGet(e) {
  try {
    const param = e.parameter;
    
    switch(param.action) {
      case 'getSubmissions':
        return getSubmissions();
      case 'getUsers':
        return getUsers();
      case 'getMetrics':
        return getMetrics();
      case 'getFeedback':
        return getFeedback();
      default:
        return getAllData();
    }
    
  } catch (error) {
    Logger.log('Error en doGet: ' + error.toString());
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'error', 
        message: error.toString()
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Guardar auditoría en hoja principal
function saveAuditoria(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  
  // Crear hoja si no existe
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    const headers = [
      'Fecha/Hora Envío',
      'Nombre Estudiante',
      'Cédula',
      'Fecha Auditoría',
      'Institución',
      'Actividades (JSON)',
      'Ladrón de Tiempo 1',
      'Ladrón de Tiempo 2',
      'Ladrón de Tiempo 3',
      '% Importante',
      '% Urgente',
      'Reflexión',
      'Email',
      'Notas Instructor'
    ];
    sheet.appendRow(headers);
    
    // Formato del header
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#2563eb');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    headerRange.setHorizontalAlignment('center');
  }
  
  // Agregar datos
  const row = [
    data.timestamp,
    data.nombreEstudiante,
    data.cedula || '',
    data.fechaAuditoria,
    data.institucion || '',
    JSON.stringify(data.actividades),
    data.analisis.ladrones[0] || '',
    data.analisis.ladrones[1] || '',
    data.analisis.ladrones[2] || '',
    data.analisis.porcentajeImportante,
    data.analisis.porcentajeUrgente,
    data.analisis.reflexion || '',
    data.email || '',
    '' // Espacio para notas del instructor
  ];
  
  sheet.appendRow(row);
  sheet.autoResizeColumns(1, 14);
  
  // Guardar actividades detalladas
  saveActivities(data);
}

// Guardar feedback del instructor
function saveFeedback(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(FEEDBACK_SHEET_NAME);
  
  if (!sheet) {
    sheet = ss.insertSheet(FEEDBACK_SHEET_NAME);
    const headers = [
      'Fecha/Hora',
      'Estudiante',
      'Email Estudiante',
      'Tipo de Feedback',
      'Comentario',
      'Calificación',
      'Instructor'
    ];
    sheet.appendRow(headers);
    
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#f59e0b');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
  }
  
  const row = [
    new Date().toISOString(),
    data.studentName,
    data.studentEmail,
    data.feedbackType,
    data.comment,
    data.rating || '',
    data.instructorName || 'Sistema'
  ];
  
  sheet.appendRow(row);
}

// Sistema de notas y calificaciones
function addGrade(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (sheet) {
    const dataRange = sheet.getDataRange();
    const values = dataRange.getValues();
    
    // Buscar la fila del estudiante por email o nombre
    for (let i = 1; i < values.length; i++) {
      if (values[i][1] === data.studentName || values[i][12] === data.studentEmail) {
        sheet.getRange(i + 1, 14).setValue(data.grade + ' - ' + data.notes);
        break;
      }
    }
  }
}

// Función para limpiar datos (solo para admin)
function clearAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = [SHEET_NAME, ACTIVITIES_SHEET_NAME, USERS_SHEET_NAME, FEEDBACK_SHEET_NAME];
  
  sheets.forEach(sheetName => {
    const sheet = ss.getSheetByName(sheetName);
    if (sheet) {
      const lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        sheet.deleteRows(2, lastRow - 1);
      }
    }
  });
  
  Logger.log('Datos limpiados exitosamente');
}

// Función mejorada de reportes semanales
function generateWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet || sheet.getLastRow() <= 1) {
    Logger.log('No hay datos para generar reporte');
    return null;
  }
  
  const data = sheet.getDataRange().getValues();
  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  let report = {
    totalSubmissions: 0,
    avgImportante: 0,
    avgUrgente: 0,
    topLadrones: {},
    students: new Set(),
    dailyActivity: {},
    recommendations: []
  };
  
  for (let i = 1; i < data.length; i++) {
    const timestamp = new Date(data[i][0]);
    
    if (timestamp >= weekAgo) {
      report.totalSubmissions++;
      report.avgImportante += parseFloat(data[i][9] || 0);
      report.avgUrgente += parseFloat(data[i][10] || 0);
      report.students.add(data[i][1]);
      
      // Contar ladrones de tiempo
      [data[i][6], data[i][7], data[i][8]].forEach(ladron => {
        if (ladron) {
          report.topLadrones[ladron] = (report.topLadrones[ladron] || 0) + 1;
        }
      });
      
      // Análisis diario
      const day = timestamp.toLocaleDateString('es-DO', { weekday: 'long' });
      report.dailyActivity[day] = (report.dailyActivity[day] || 0) + 1;
    }
  }
  
  // Calcular promedios
  if (report.totalSubmissions > 0) {
    report.avgImportante = (report.avgImportante / report.totalSubmissions).toFixed(1);
    report.avgUrgente = (report.avgUrgente / report.totalSubmissions).toFixed(1);
  }
  
  // Ordenar ladrones por frecuencia
  report.topLadrones = Object.entries(report.topLadrones)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .reduce((obj, [key, val]) => {
      obj[key] = val;
      return obj;
    }, {});
  
  // Generar recomendaciones
  report.recommendations = generateRecommendations(report);
  
  // Guardar reporte en hoja de métricas
  saveWeeklyReport(report);
  
  return report;
}

// Función para generar recomendaciones personalizadas
function generateRecommendations(report) {
  const recommendations = [];
  
  if (report.avgImportante < 50) {
    recommendations.push("📈 Aumenta el tiempo en tareas importantes (Cuadrante 2)");
  }
  
  if (report.avgUrgente > 60) {
    recommendations.push("🚨 Reduce las tareas urgentes mediante mejor planificación");
  }
  
  const topLadron = Object.keys(report.topLadrones)[0];
  if (topLadron) {
    recommendations.push(`📱 Considera estrategias para reducir: ${topLadron}`);
  }
  
  if (report.students.size < 5) {
    recommendations.push("👥 Motiva a más estudiantes a participar");
  }
  
  return recommendations;
}

// Función mejorada de notificación por email
function sendEmailNotification(data) {
  const instructorEmail = PropertiesService.getScriptProperties().getProperty('INSTRUCTOR_EMAIL') || 'instructor@ejemplo.com';
  
  const subject = `🎯 Nueva Auditoría de Tiempo - ${data.nombreEstudiante}`;
  
  const body = `
    📊 NUEVA AUDITORÍA REGISTRADA
    
    Estudiante: ${data.nombreEstudiante}
    Email: ${data.email || 'No proporcionado'}
    Institución: ${data.institucion || 'No especificada'}
    Fecha de Auditoría: ${data.fechaAuditoria}
    Actividades registradas: ${data.actividades.length}
    
    📈 ANÁLISIS DE TIEMPO:
    % Tareas Importantes: ${data.analisis.porcentajeImportante}%
    % Tareas Urgentes: ${data.analisis.porcentajeUrgente}%
    
    🕐 LADRONES DE TIEMPO IDENTIFICADOS:
    1. ${data.analisis.ladrones[0] || 'No especificado'}
    2. ${data.analisis.ladrones[1] || 'No especificado'}
    3. ${data.analisis.ladrones[2] || 'No especificado'}
    
    💭 REFLEXIÓN:
    ${data.analisis.reflexion || 'Sin reflexión'}
    
    ---
    Sistema de Auditoría de Tiempo
    Generado automáticamente
  `;
  
  try {
    MailApp.sendEmail(instructorEmail, subject, body);
    Logger.log('Email enviado exitosamente');
  } catch (error) {
    Logger.log('Error al enviar email: ' + error.toString());
  }
}

// Función auxiliar para actualizar métricas
function updateMetrics() {
  const report = generateWeeklyReport();
  if (report) {
    Logger.log('Métricas actualizadas: ' + JSON.stringify(report));
  }
}