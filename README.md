# 🎯 Sistema de Gestión del Tiempo - Prácticas Interactivas

Un sistema web completo para estudiantes que buscan mejorar sus habilidades de gestión del tiempo a través de prácticas interactivas y evaluación continua.

## ✨ Características Principales

### 📚 **Prácticas Disponibles**

1. **📊 Auditoría de Tiempo**
   - Registro detallado de actividades por bloques de 30 minutos
   - Identificación de "ladrones de tiempo"
   - Análisis de importancia vs urgencia
   - Reflexión personal y metas de mejora

2. **🎯 Matriz de Eisenhower** (Próximamente)
   - Clasificación de tareas en 4 cuadrantes
   - Identificación del cuadrante dominante
   - Estrategias personalizadas para cada tipo de tarea

3. **📅 Plan de Semana** (Próximamente)
   - Definición de metas semanales (rocas)
   - Planificación efectiva del tiempo
   - Sistema de recompensas y motivación

### 🌟 **Funcionalidades Avanzadas**

- ✅ **Sistema de Autenticación** completo con roles (admin/estudiante)
- 📊 **Dashboard Personalizado** con estadísticas en tiempo real
- 📈 **Gráficos interactivos** con Chart.js para visualización de datos
- 🏆 **Sistema de Logros** con badges desbloqueables
- 💬 **Foro de Discusión** para la comunidad estudiantil
- 📧 **Notificaciones por Email** automáticas
- 📝 **Sistema de Feedback** con calificaciones y comentarios
- 📋 **Panel de Administración** avanzado para instructores
- 📤 **Exportación de Datos** a Excel/CSV
- 📱 **Diseño Responsivo** para todos los dispositivos

## 🚀 **Cómo Empezar**

### **Para Estudiantes:**

1. **Registro/Inicio de Sesión:**
   - Crea una nueva cuenta o usa las credenciales demo
   - Usuario demo: `estudiante1` / Contraseña: `pass123`

2. **Comenzar Prácticas:**
   - Accede al dashboard principal
   - Selecciona "Comenzar Auditoría" para iniciar
   - Completa el formulario con honestidad
   - Recibe feedback personalizado

3. **Participar en la Comunidad:**
   - Únete al foro de discusión
   - Comparte tus experiencias
   - Ayuda a otros estudiantes

### **Para Instructores:**

1. **Acceso Admin:**
   - Usuario: `admin` / Contraseña: `admin123`
   - Panel completo de monitoreo y gestión

2. **Monitorear Progreso:**
   - Visualiza estadísticas en tiempo real
   - Exporta reportes detallados
   - Proporciona feedback personalizado

3. **Gestionar Contenido:**
   - Revisa envíos de estudiantes
   - Califica trabajos
   - Administra el foro

## 📁 **Estructura del Proyecto**

```
├── index.html              # Página de login/registro
├── dashboard.html          # Dashboard principal de estudiantes
├── admin.html              # Panel de administración
├── audit.html              # Formulario de auditoría de tiempo
├── app.js                  # Sistema de autenticación y utilidades
├── script.js               # Lógica de formularios
├── feedback-system.js      # Sistema de feedback y calificaciones
├── forum-system.js         # Sistema de foro de discusión
├── google-apps-script.js   # Backend para Google Sheets
├── styles.css              # Estilos principales
└── README.md               # Este archivo
```

## 🛠️ **Tecnologías Utilizadas**

- **Frontend:** HTML5, CSS3, JavaScript (ES6+)
- **Estilos:** CSS personalizado con animaciones
- **Gráficos:** Chart.js para visualización de datos
- **Almacenamiento:** LocalStorage + Google Sheets
- **Backend:** Google Apps Script
- **Email:** Google MailApp para notificaciones
- **Responsive:** Diseño adaptativo para todos los dispositivos

## 📊 **Integración con Google Sheets**

El sistema se integra con Google Sheets para:

- ✅ **Almacenamiento seguro** de todos los datos
- 📈 **Generación automática** de reportes
- 📧 **Notificaciones por email** a instructores
- 📤 **Exportación fácil** de datos para análisis
- 📊 **Métricas avanzadas** y estadísticas

### **Configuración de Google Apps Script:**

1. Crea una nueva hoja de Google Sheets
2. Abre "Extensions" → "Apps Script"
3. Copia el código de `google-apps-script-enhanced.js`
4. Configura las propiedades del script:
   - `INSTRUCTOR_EMAIL`: Tu email para notificaciones
5. Despliega el script como aplicación web
6. Copia la URL del script en `app.js`

## 🎯 **Casos de Uso**

### **Educación Superior:**
- Cursos de desarrollo personal
- Talleres de productividad
- Programas de mentoría
- Evaluación continua

### **Capacitación Corporativa:**
- Entrenamiento en productividad
- Desarrollo profesional
- Evaluación de desempeño
- Mejora continua

### **Autoaprendizaje:**
- Desarrollo personal
- Gestión del tiempo
- Productividad personal
- Metas y objetivos

## 🏆 **Sistema de Logros**

Los estudiantes pueden desbloquear badges:

- 🎯 **Primera Auditoría** - Completar la primera práctica
- 📅 **Consistente** - 7 días seguidos de registros
- 📈 **Mejora Identificada** - Reducir ladrones de tiempo
- 🤝 **Colaborador** - Ayudar en el foro
- ⭐ **Excelente** - Calificación superior a 9
- 🏆 **Maestro del Tiempo** - Completar todas las prácticas

## 📈 **Métricas y Análisis**

El sistema proporciona:

- 📊 **Estadísticas individuales** por estudiante
- 📈 **Progreso semanal** y mensual
- 🎯 **Identificación de patrones** de comportamiento
- ⚡ **Análisis de ladrones de tiempo**
- 📋 **Reportes personalizados** para instructores

## 🔧 **Personalización**

### **Colores y Marca:**
- Modifica las variables CSS en `styles.css`
- Actualiza los gradientes de fondo
- Personaliza los colores de las prácticas

### **Contenido:**
- Adapta las preguntas de la auditoría
- Modifica las categorías del foro
- Personaliza los logros y badges

### **Funcionalidades:**
- Añade nuevas prácticas
- Implementa nuevos gráficos
- Integra con otros sistemas

## 🤝 **Contribuir**

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 **Licencia**

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 👨‍🏫 **Soporte**

Para soporte técnico o preguntas:
- 📧 Email: johantbueno@ejemplo.com
- 💬 Foro de la comunidad
- 📚 Documentación en línea

---

**Desarrollado con ❤️ para mejorar la gestión del tiempo y la productividad estudiantil**