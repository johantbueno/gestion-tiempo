// ========================================
// GOOGLE APPS SCRIPT - BACKEND
// ========================================
// Este código debe copiarse en Google Apps Script
// Instrucciones completas en README.md

// Configuración
const SHEET_NAME = 'Auditorías';
const ACTIVITIES_SHEET_NAME = 'Actividades Detalle';

// Función principal que maneja las peticiones
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Guardar en hoja principal
    saveSubmission(data);
    
    // Guardar actividades en hoja de detalle
    saveActivities(data);
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'success', 
        message: 'Datos guardados correctamente' 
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
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME);
    
    if (!sheet) {
      return ContentService
        .createTextOutput(JSON.stringify({ 
          status: 'error', 
          message: 'Hoja no encontrada' 
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const submissions = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      const submission = {
        timestamp: row[0],
        nombreEstudiante: row[1],
        cedula: row[2],
        fechaAuditoria: row[3],
        institucion: row[4],
        actividades: JSON.parse(row[5] || '[]'),
        analisis: {
          ladrones: [row[6], row[7], row[8]],
          porcentajeImportante: row[9],
          porcentajeUrgente: row[10],
          reflexion: row[11]
        }
      };
      submissions.push(submission);
    }
    
    return ContentService
      .createTextOutput(JSON.stringify({ 
        status: 'success', 
        submissions: submissions 
      }))
      .setMimeType(ContentService.MimeType.JSON);
      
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
function saveSubmission(data) {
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
      'Reflexión'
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
    data.analisis.reflexion || ''
  ];
  
  sheet.appendRow(row);
  
  // Auto-ajustar columnas
  sheet.autoResizeColumns(1, 12);
}

// Guardar actividades detalladas en otra hoja
function saveActivities(data) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(ACTIVITIES_SHEET_NAME);
  
  // Crear hoja si no existe
  if (!sheet) {
    sheet = ss.insertSheet(ACTIVITIES_SHEET_NAME);
    const headers = [
      'Fecha/Hora Envío',
      'Nombre Estudiante',
      'Cédula',
      'Fecha Auditoría',
      'Hora',
      'Actividad',
      'Planificado',
      'Interrupción',
      'Tipo (I/U)'
    ];
    sheet.appendRow(headers);
    
    // Formato del header
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground('#10b981');
    headerRange.setFontColor('#ffffff');
    headerRange.setFontWeight('bold');
    headerRange.setHorizontalAlignment('center');
  }
  
  // Agregar cada actividad como una fila
  data.actividades.forEach(actividad => {
    const row = [
      data.timestamp,
      data.nombreEstudiante,
      data.cedula || '',
      data.fechaAuditoria,
      actividad.hora,
      actividad.actividad,
      actividad.planificado,
      actividad.interrupcion,
      actividad.tipo
    ];
    sheet.appendRow(row);
  });
  
  // Auto-ajustar columnas
  sheet.autoResizeColumns(1, 9);
}

// Función para limpiar datos (solo para admin)
function clearAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Limpiar hoja principal
  const mainSheet = ss.getSheetByName(SHEET_NAME);
  if (mainSheet) {
    const lastRow = mainSheet.getLastRow();
    if (lastRow > 1) {
      mainSheet.deleteRows(2, lastRow - 1);
    }
  }
  
  // Limpiar hoja de actividades
  const activitiesSheet = ss.getSheetByName(ACTIVITIES_SHEET_NAME);
  if (activitiesSheet) {
    const lastRow = activitiesSheet.getLastRow();
    if (lastRow > 1) {
      activitiesSheet.deleteRows(2, lastRow - 1);
    }
  }
  
  Logger.log('Datos limpiados exitosamente');
}

// Función para crear reportes automáticos
function generateWeeklyReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEET_NAME);
  
  if (!sheet || sheet.getLastRow() <= 1) {
    Logger.log('No hay datos para generar reporte');
    return;
  }
  
  const data = sheet.getDataRange().getValues();
  const today = new Date();
  const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  let report = {
    totalSubmissions: 0,
    avgImportante: 0,
    avgUrgente: 0,
    topLadrones: {}
  };
  
  for (let i = 1; i < data.length; i++) {
    const timestamp = new Date(data[i][0]);
    
    if (timestamp >= weekAgo) {
      report.totalSubmissions++;
      report.avgImportante += parseFloat(data[i][9] || 0);
      report.avgUrgente += parseFloat(data[i][10] || 0);
      
      // Contar ladrones
      [data[i][6], data[i][7], data[i][8]].forEach(ladron => {
        if (ladron) {
          report.topLadrones[ladron] = (report.topLadrones[ladron] || 0) + 1;
        }
      });
    }
  }
  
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
  
  Logger.log('Reporte Semanal:', report);
  return report;
}

// Función para enviar notificación por email cuando hay un nuevo registro
function sendEmailNotification(data) {
  const recipient = 'tu-email@ejemplo.com'; // CAMBIAR ESTO
  const subject = 'Nueva Auditoría de Tiempo Registrada';
  
  const body = `
    Se ha registrado una nueva auditoría de tiempo:
    
    Estudiante: ${data.nombreEstudiante}
    Institución: ${data.institucion || 'No especificada'}
    Fecha de Auditoría: ${data.fechaAuditoria}
    Actividades registradas: ${data.actividades.length}
    
    % Tareas Importantes: ${data.analisis.porcentajeImportante}%
    % Tareas Urgentes: ${data.analisis.porcentajeUrgente}%
    
    Ladrones de Tiempo:
    1. ${data.analisis.ladrones[0]}
    2. ${data.analisis.ladrones[1]}
    3. ${data.analisis.ladrones[2]}
    
    ---
    Sistema de Auditoría de Tiempo
    Dr. Johan Pineda
  `;
  
  try {
    MailApp.sendEmail(recipient, subject, body);
  } catch (error) {
    Logger.log('Error al enviar email: ' + error.toString());
  }
}
