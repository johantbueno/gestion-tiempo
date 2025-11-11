// ========================================
// SISTEMA DE FORO DE DISCUSIÓN
// ========================================

class ForumSystem {
    constructor() {
        this.categories = [
            { id: 'general', name: '💬 General', description: 'Discusiones generales sobre gestión del tiempo' },
            { id: 'tips', name: '💡 Tips y Consejos', description: 'Comparte tus mejores estrategias' },
            { id: 'challenges', name: '🎯 Desafíos', description: 'Discute los desafíos y cómo superarlos' },
            { id: 'success', name: '🏆 Éxitos', description: 'Comparte tus logros y mejoras' },
            { id: 'questions', name: '❓ Preguntas', description: '¿Tienes dudas? Pregunta a la comunidad' }
        ];
        
        this.posts = JSON.parse(localStorage.getItem('forumPosts') || '[]');
        this.comments = JSON.parse(localStorage.getItem('forumComments') || '[]');
    }

    // Inicializar el foro
    initializeForum() {
        this.renderCategories();
        this.renderRecentPosts();
        this.setupEventListeners();
    }

    // Renderizar categorías
    renderCategories() {
        const container = document.getElementById('forumCategories');
        if (!container) return;

        container.innerHTML = this.categories.map(category => `
            <div class="category-card" data-category="${category.id}">
                <div class="category-icon">${category.name.split(' ')[0]}</div>
                <div class="category-info">
                    <h3>${category.name}</h3>
                    <p>${category.description}</p>
                    <span class="post-count">${this.getPostCount(category.id)} temas</span>
                </div>
            </div>
        `).join('');
    }

    // Renderizar posts recientes
    renderRecentPosts() {
        const container = document.getElementById('recentPosts');
        if (!container) return;

        const recentPosts = this.posts
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 10);

        container.innerHTML = recentPosts.map(post => `
            <div class="post-preview">
                <div class="post-header">
                    <span class="post-category">${this.getCategoryName(post.category)}</span>
                    <span class="post-time">${this.formatTime(post.createdAt)}</span>
                </div>
                <h4 class="post-title">${post.title}</h4>
                <p class="post-excerpt">${post.content.substring(0, 100)}...</p>
                <div class="post-meta">
                    <span class="post-author">👤 ${post.author}</span>
                    <span class="post-comments">💬 ${this.getCommentCount(post.id)}</span>
                </div>
            </div>
        `).join('');
    }

    // Crear nuevo post
    createPost(postData) {
        const post = {
            id: this.generateId(),
            title: postData.title,
            content: postData.content,
            category: postData.category,
            author: postData.author,
            authorEmail: postData.authorEmail,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            views: 0,
            likes: 0,
            tags: postData.tags || []
        };

        this.posts.unshift(post);
        this.savePosts();
        
        // Notificar a otros usuarios
        this.notifyNewPost(post);
        
        return post;
    }

    // Agregar comentario
    addComment(postId, commentData) {
        const comment = {
            id: this.generateId(),
            postId: postId,
            content: commentData.content,
            author: commentData.author,
            authorEmail: commentData.authorEmail,
            createdAt: new Date().toISOString(),
            likes: 0
        };

        this.comments.unshift(comment);
        this.saveComments();
        
        // Notificar al autor del post
        this.notifyNewComment(postId, comment);
        
        return comment;
    }

    // Dar like a un post
    likePost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            post.likes = (post.likes || 0) + 1;
            this.savePosts();
            return post.likes;
        }
        return 0;
    }

    // Buscar posts
    searchPosts(query) {
        return this.posts.filter(post => 
            post.title.toLowerCase().includes(query.toLowerCase()) ||
            post.content.toLowerCase().includes(query.toLowerCase()) ||
            post.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
        );
    }

    // Filtrar por categoría
    filterByCategory(categoryId) {
        return this.posts.filter(post => post.category === categoryId);
    }

    // Obtener post completo
    getPost(postId) {
        const post = this.posts.find(p => p.id === postId);
        if (post) {
            post.views = (post.views || 0) + 1;
            this.savePosts();
            post.comments = this.getPostComments(postId);
            return post;
        }
        return null;
    }

    // Obtener comentarios de un post
    getPostComments(postId) {
        return this.comments
            .filter(comment => comment.postId === postId)
            .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    }

    // Sistema de moderación
    moderateContent(content) {
        // Palabras prohibidas básicas (en producción usar un sistema más robusto)
        const prohibitedWords = ['spam', 'insulto', 'grosería'];
        let moderated = content;
        
        prohibitedWords.forEach(word => {
            const regex = new RegExp(word, 'gi');
            moderated = moderated.replace(regex, '***');
        });
        
        return moderated;
    }

    // Notificaciones
    notifyNewPost(post) {
        // Enviar notificación a usuarios suscritos a la categoría
        console.log(`Nuevo post en ${this.getCategoryName(post.category)}: ${post.title}`);
    }

    notifyNewComment(postId, comment) {
        const post = this.posts.find(p => p.id === postId);
        if (post && post.authorEmail !== comment.authorEmail) {
            console.log(`Nuevo comentario en tu post "${post.title}"`);
        }
    }

    // Funciones auxiliares
    getPostCount(categoryId) {
        return this.posts.filter(post => post.category === categoryId).length;
    }

    getCommentCount(postId) {
        return this.comments.filter(comment => comment.postId === postId).length;
    }

    getCategoryName(categoryId) {
        const category = this.categories.find(c => c.id === categoryId);
        return category ? category.name : 'Sin categoría';
    }

    formatTime(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;
        
        if (diff < 60000) return 'Hace un momento';
        if (diff < 3600000) return `Hace ${Math.floor(diff / 60000)} minutos`;
        if (diff < 86400000) return `Hace ${Math.floor(diff / 3600000)} horas`;
        if (diff < 604800000) return `Hace ${Math.floor(diff / 86400000)} días`;
        
        return date.toLocaleDateString();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    savePosts() {
        localStorage.setItem('forumPosts', JSON.stringify(this.posts));
    }

    saveComments() {
        localStorage.setItem('forumComments', JSON.stringify(this.comments));
    }

    // Setup de event listeners
    setupEventListeners() {
        // Clicks en categorías
        document.addEventListener('click', (e) => {
            if (e.target.closest('.category-card')) {
                const categoryId = e.target.closest('.category-card').dataset.category;
                this.showCategoryPosts(categoryId);
            }
        });

        // Búsqueda
        const searchInput = document.getElementById('forumSearch');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.performSearch(e.target.value);
            });
        }
    }

    // Mostrar posts de una categoría
    showCategoryPosts(categoryId) {
        const posts = this.filterByCategory(categoryId);
        this.displayPosts(posts, this.getCategoryName(categoryId));
    }

    // Realizar búsqueda
    performSearch(query) {
        if (query.trim()) {
            const results = this.searchPosts(query);
            this.displayPosts(results, `Resultados para "${query}"`);
        } else {
            this.renderRecentPosts();
        }
    }

    // Mostrar posts en pantalla
    displayPosts(posts, title) {
        const container = document.getElementById('forumPosts');
        if (!container) return;

        container.innerHTML = `
            <div class="posts-header">
                <h2>${title}</h2>
                <button class="btn-new-post" onclick="forumSystem.showNewPostForm()">Nuevo Tema</button>
            </div>
            <div class="posts-list">
                ${posts.map(post => this.renderPostCard(post)).join('')}
            </div>
        `;
    }

    // Renderizar tarjeta de post
    renderPostCard(post) {
        return `
            <div class="post-card" data-post-id="${post.id}">
                <div class="post-header">
                    <span class="post-category">${this.getCategoryName(post.category)}</span>
                    <span class="post-time">${this.formatTime(post.createdAt)}</span>
                </div>
                <h3 class="post-title">${post.title}</h3>
                <p class="post-excerpt">${post.content.substring(0, 150)}...</p>
                <div class="post-meta">
                    <span class="post-author">👤 ${post.author}</span>
                    <span class="post-views">👁️ ${post.views || 0}</span>
                    <span class="post-likes">❤️ ${post.likes || 0}</span>
                    <span class="post-comments">💬 ${this.getCommentCount(post.id)}</span>
                </div>
            </div>
        `;
    }

    // Mostrar formulario de nuevo post
    showNewPostForm() {
        const modal = document.createElement('div');
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>📝 Nuevo Tema</h3>
                    <button class="close-btn" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                </div>
                <form id="newPostForm">
                    <div class="form-group">
                        <label>Categoría:</label>
                        <select name="category" required>
                            ${this.categories.map(cat => `<option value="${cat.id}">${cat.name}</option>`).join('')}
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Título:</label>
                        <input type="text" name="title" required placeholder="Título del tema">
                    </div>
                    <div class="form-group">
                        <label>Contenido:</label>
                        <textarea name="content" rows="6" required placeholder="Describe tu tema..."></textarea>
                    </div>
                    <div class="form-group">
                        <label>Etiquetas (separadas por comas):</label>
                        <input type="text" name="tags" placeholder="Ej: productividad, consejos">
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn-submit">Publicar Tema</button>
                        <button type="button" class="btn-secondary" onclick="this.closest('.modal-overlay').remove()">Cancelar</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        modal.querySelector('#newPostForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleNewPost(e.target);
            modal.remove();
        });
    }

    // Manejar nuevo post
    handleNewPost(form) {
        const formData = new FormData(form);
        const user = AuthManager.getCurrentUser();
        
        if (!user) {
            alert('Debes iniciar sesión para crear un tema');
            return;
        }
        
        const postData = {
            title: formData.get('title'),
            content: this.moderateContent(formData.get('content')),
            category: formData.get('category'),
            tags: formData.get('tags').split(',').map(tag => tag.trim()).filter(tag => tag),
            author: user.name,
            authorEmail: user.email || user.username
        };
        
        const newPost = this.createPost(postData);
        this.showSuccessMessage(`Tema "${newPost.title}" creado exitosamente`);
        
        // Recargar la vista actual
        this.renderRecentPosts();
    }

    // Mensajes del sistema
    showSuccessMessage(message) {
        UIHelper.showAlert(message, 'success');
    }
}

// Instancia global del sistema de foro
const forumSystem = new ForumSystem();