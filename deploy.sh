#!/bin/bash

# ========================================
# SCRIPT DE DESPLIEGUE PARA GITHUB PAGES
# ========================================
# Este script configura y despliega el sistema en GitHub Pages

# Colores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Función para imprimir con formato
print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificar si git está instalado
if ! command -v git &> /dev/null; then
    print_error "Git no está instalado. Por favor, instala Git primero."
    exit 1
fi

# Verificar si estamos en un repositorio git
if ! git rev-parse --is-inside-work-tree &> /dev/null; then
    print_error "No estás en un repositorio Git."
    print_info "Por favor, inicializa un repositorio Git primero:"
    echo "  git init"
    echo "  git remote add origin https://github.com/TU_USUARIO/gestion-tiempo.git"
    exit 1
fi

# Paso 1: Configurar GitHub Pages
print_header "CONFIGURANDO GITHUB PAGES"

# Crear o actualizar el archivo CNAME (opcional)
read -p "¿Tienes un dominio personalizado? (s/n): " has_domain
if [ "$has_domain" == "s" ] || [ "$has_domain" == "S" ]; then
    read -p "Ingresa tu dominio (ej: midominio.com): " domain
    echo "$domain" > CNAME
    print_success "Dominio configurado: $domain"
else
    print_info "Usando el dominio por defecto de GitHub Pages"
    # Eliminar CNAME si existe
    rm -f CNAME
fi

# Paso 2: Preparar archivos para producción
print_header "PREPARANDO ARCHIVOS PARA PRODUCCIÓN"

# Crear directorio temporal para build
BUILD_DIR="build"
rm -rf $BUILD_DIR
mkdir -p $BUILD_DIR

# Copiar todos los archivos necesarios
print_info "Copiando archivos..."
cp index.html $BUILD_DIR/
cp dashboard.html $BUILD_DIR/
cp admin.html $BUILD_DIR/
cp audit.html $BUILD_DIR/
cp app.js $BUILD_DIR/
cp script.js $BUILD_DIR/
cp feedback-system.js $BUILD_DIR/
cp forum-system.js $BUILD_DIR/
cp styles.css $BUILD_DIR/
cp google-apps-script-enhanced.js $BUILD_DIR/
cp README.md $BUILD_DIR/

print_success "Archivos copiados al directorio build"

# Paso 3: Optimizar para producción
print_header "OPTIMIZANDO PARA PRODUCCIÓN"

# Minificar CSS (si tienes uglifycss instalado)
if command -v uglifycss &> /dev/null; then
    print_info "Minificando CSS..."
    uglifycss styles.css > $BUILD_DIR/styles.min.css
    mv $BUILD_DIR/styles.min.css $BUILD_DIR/styles.css
    print_success "CSS minificado"
else
    print_warning "uglifycss no encontrado. Los archivos CSS no serán minificados."
    print_info "Para instalar: npm install -g uglifycss"
fi

# Minificar JavaScript (si tienes terser instalado)
if command -v terser &> /dev/null; then
    print_info "Minificando JavaScript..."
    terser app.js -o $BUILD_DIR/app.min.js
    terser script.js -o $BUILD_DIR/script.min.js
    terser feedback-system.js -o $BUILD_DIR/feedback-system.min.js
    terser forum-system.js -o $BUILD_DIR/forum-system.min.js
    
    # Renombrar archivos minificados
    mv $BUILD_DIR/app.min.js $BUILD_DIR/app.js
    mv $BUILD_DIR/script.min.js $BUILD_DIR/script.js
    mv $BUILD_DIR/feedback-system.min.js $BUILD_DIR/feedback-system.js
    mv $BUILD_DIR/forum-system.min.js $BUILD_DIR/forum-system.js
    
    print_success "JavaScript minificado"
else
    print_warning "terser no encontrado. Los archivos JS no serán minificados."
    print_info "Para instalar: npm install -g terser"
fi

# Paso 4: Configurar la rama gh-pages
print_header "CONFIGURANDO RAMA GH-PAGES"

# Crear y cambiar a la rama gh-pages
git checkout -b gh-pages 2>/dev/null || git checkout gh-pages

# Limpiar la rama gh-pages
git rm -rf . 2>/dev/null || true

# Mover archivos del build al directorio raíz
mv $BUILD_DIR/* .
rm -rf $BUILD_DIR

# Crear archivo .gitignore para la rama gh-pages
cat > .gitignore << EOF
# Ignorar archivos de desarrollo
node_modules/
*.log
.DS_Store
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# Ignorar archivos de configuración de IDEs
.vscode/
.idea/
*.swp
*.swo
*~

# Ignorar archivos de build
dist/
build/
coverage/
EOF

# Agregar todos los archivos a git
print_info "Agregando archivos a Git..."
git add .

# Paso 5: Hacer commit y push
print_header "HACIENDO DEPLOY"

# Commit con mensaje personalizado
read -p "Ingresa un mensaje para el commit (opcional, por defecto: 'Deploy to GitHub Pages'): " commit_message
if [ -z "$commit_message" ]; then
    commit_message="Deploy to GitHub Pages"
fi

git commit -m "$commit_message"

# Push a la rama gh-pages
print_info "Subiendo archivos a GitHub..."
git push origin gh-pages --force

# Volver a la rama main
git checkout main

# Paso 6: Configurar GitHub Pages (si es la primera vez)
print_header "CONFIGURACIÓN FINAL"

print_info "Para completar la configuración:"
echo "1. Ve a tu repositorio en GitHub"
echo "2. Ve a Settings → Pages"
echo "3. Selecciona 'Deploy from a branch'"
echo "4. Elige la rama 'gh-pages' y la carpeta '/ (root)'"
echo "5. Haz clic en 'Save'"

if [ "$has_domain" == "s" ] || [ "$has_domain" == "S" ]; then
    echo "6. Ve a Settings → Pages → Custom domain"
    echo "7. Ingresa tu dominio: $domain"
    echo "8. Configura los DNS según las instrucciones de GitHub"
fi

print_success "¡Deploy completado!"
print_info "Tu sitio estará disponible en:"
if [ "$has_domain" == "s" ] || [ "$has_domain" == "S" ]; then
    echo "   https://$domain"
else
    echo "   https://TU_USUARIO.github.io/gestion-tiempo"
fi

print_info "Puede tomar 5-10 minutos para que los cambios se reflejen."

# Paso 7: Instrucciones para actualizaciones futuras
print_header "INSTRUCCIONES PARA ACTUALIZACIONES"

cat << EOF

Para actualizaciones futuras:

1. Haz cambios en la rama 'main'
2. Ejecuta este script nuevamente
3. El script automatizará todo el proceso

Comandos útiles:
- Ver logs del deploy: git log gh-pages --oneline
- Forzar redeploy: bash deploy.sh
- Limpiar gh-pages: git push origin --delete gh-pages

EOF

print_success "¡Proceso completado! 🎉"