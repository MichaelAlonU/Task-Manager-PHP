/**
 * UI MODULE
 * =========
 * Handles UI updates and user interface components
 */

const UI = {
    
    /**
     * Show toast notification
     */
    showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? '✅' : 
                     type === 'error' ? '❌' : '⚠️';
        
        toast.innerHTML = `
            <span style="font-size: 1.25rem;">${icon}</span>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },
    
    /**
     * Show loading state
     */
    showLoading() {
        document.getElementById('loadingState').style.display = 'block';
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('tasksGrid').style.display = 'none';
    },
    
    /**
     * Show empty state
     */
    showEmptyState() {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('emptyState').style.display = 'block';
        document.getElementById('tasksGrid').style.display = 'none';
    },
    
    /**
     * Show tasks grid
     */
    showTasksGrid() {
        document.getElementById('loadingState').style.display = 'none';
        document.getElementById('emptyState').style.display = 'none';
        document.getElementById('tasksGrid').style.display = 'grid';
    },
    
    /**
     * Update task count
     */
    updateTaskCount(count) {
        const countEl = document.getElementById('taskCount');
        countEl.textContent = `${count} task${count !== 1 ? 's' : ''}`;
    },
    
    /**
     * Format date
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        const options = { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    },
    
    /**
     * Create task card HTML
     */
    createTaskCard(task) {
        const statusLabels = {
            'pending': 'Pending',
            'in_progress': 'In Progress',
            'completed': 'Completed'
        };
        
        const priorityIcons = {
            'high': '🔴',
            'medium': '🟡',
            'low': '🟢'
        };
        
        return `
            <div class="task-card priority-${task.priority} status-${task.status}" data-task-id="${task.id}">
                <div class="task-header">
                    <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
                </div>
                
                ${task.description ? `
                    <p class="task-description">${this.escapeHtml(task.description)}</p>
                ` : ''}
                
                <div class="task-meta">
                    <span class="task-badge badge-status">${statusLabels[task.status]}</span>
                    <span class="task-badge badge-priority-${task.priority}">
                        ${priorityIcons[task.priority]} ${task.priority.toUpperCase()}
                    </span>
                </div>
                
                <div class="task-date">
                    📅 Created: ${this.formatDate(task.created_at)}
                </div>
                
                <div class="task-actions">
                    ${task.status !== 'completed' ? `
                        <button class="btn btn-primary btn-task complete-task" data-id="${task.id}">
                            ✓ Complete
                        </button>
                    ` : `
                        <button class="btn btn-secondary btn-task uncomplete-task" data-id="${task.id}">
                            ↺ Reopen
                        </button>
                    `}
                    <button class="btn btn-secondary btn-task edit-task" data-id="${task.id}">
                        ✏️ Edit
                    </button>
                    <button class="btn btn-secondary btn-task delete-task" data-id="${task.id}" style="background: var(--danger-color); color: white;">
                        🗑️
                    </button>
                </div>
            </div>
        `;
    },
    
    /**
     * Render tasks
     */
    renderTasks(tasks) {
        const grid = document.getElementById('tasksGrid');
        
        if (tasks.length === 0) {
            this.showEmptyState();
            this.updateTaskCount(0);
            return;
        }
        
        this.showTasksGrid();
        this.updateTaskCount(tasks.length);
        
        grid.innerHTML = tasks.map(task => this.createTaskCard(task)).join('');
    },
    
    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    /**
     * Show modal
     */
    showModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.add('active');
    },
    
    /**
     * Hide modal
     */
    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        modal.classList.remove('active');
    },
    
    /**
     * Toggle dark mode
     */
    toggleDarkMode() {
        const html = document.documentElement;
        const currentTheme = html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        html.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Update icon
        const icon = document.querySelector('#darkModeToggle .icon');
        icon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    },
    
    /**
     * Load saved theme
     */
    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        if (savedTheme === 'dark') {
            const icon = document.querySelector('#darkModeToggle .icon');
            icon.textContent = '☀️';
        }
    }
};
