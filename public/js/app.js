/**
 * MAIN APPLICATION
 * ================
 * Coordinates all app functionality
 */

const App = {
    currentFilters: {},
    
    /**
     * Initialize application
     */
    async init() {
        console.log('🚀 Task Manager starting...');
        
        // Load saved theme
        UI.loadTheme();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Load tasks
        await this.loadTasks();
        
        console.log('✅ Task Manager ready!');
    },
    
    /**
     * Setup all event listeners
     */
    setupEventListeners() {
        // Add task form
        document.getElementById('addTaskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleAddTask(e);
        });
        
        // Edit task form
        document.getElementById('editTaskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEditTask(e);
        });
        
        // Filter changes
        document.getElementById('filterStatus').addEventListener('change', () => {
            this.handleFilterChange();
        });
        
        document.getElementById('filterPriority').addEventListener('change', () => {
            this.handleFilterChange();
        });
        
        // Search (with debounce)
        let searchTimeout;
        document.getElementById('searchTasks').addEventListener('input', (e) => {
            clearTimeout(searchTimeout);
            searchTimeout = setTimeout(() => {
                this.handleFilterChange();
            }, 500);
        });
        
        // Refresh button
        document.getElementById('refreshTasks').addEventListener('click', () => {
            this.loadTasks();
        });
        
        // Dark mode toggle
        document.getElementById('darkModeToggle').addEventListener('click', () => {
            UI.toggleDarkMode();
        });
        
        // Modal close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                UI.hideModal('editModal');
            });
        });
        
        // Close modal on outside click
        document.getElementById('editModal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                UI.hideModal('editModal');
            }
        });
        
        // Task actions (using event delegation)
        document.getElementById('tasksGrid').addEventListener('click', (e) => {
            const target = e.target;
            
            if (target.classList.contains('complete-task')) {
                const id = target.getAttribute('data-id');
                this.handleCompleteTask(id);
            }
            
            if (target.classList.contains('uncomplete-task')) {
                const id = target.getAttribute('data-id');
                this.handleUncompleteTask(id);
            }
            
            if (target.classList.contains('edit-task')) {
                const id = target.getAttribute('data-id');
                this.handleShowEdit(id);
            }
            
            if (target.classList.contains('delete-task')) {
                const id = target.getAttribute('data-id');
                this.handleDeleteTask(id);
            }
        });
    },
    
    /**
     * Load tasks from API
     */
    async loadTasks() {
        try {
            UI.showLoading();
            
            const filters = {
                status: document.getElementById('filterStatus').value,
                priority: document.getElementById('filterPriority').value,
                search: document.getElementById('searchTasks').value
            };
            
            this.currentFilters = filters;
            
            const tasks = await API.getTasks(filters);
            UI.renderTasks(tasks);
            
        } catch (error) {
            UI.showToast('Failed to load tasks', 'error');
            UI.showEmptyState();
        }
    },
    
    /**
     * Handle add task
     */
    async handleAddTask(e) {
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');
        
        try {
            // Show loading
            btnText.style.display = 'none';
            btnLoader.style.display = 'inline-block';
            submitBtn.disabled = true;
            
            // Get form data
            const formData = new FormData(form);
            const taskData = {
                title: formData.get('title'),
                description: formData.get('description'),
                priority: formData.get('priority')
            };
            
            // Create task
            await API.createTask(taskData);
            
            // Success
            UI.showToast('Task added successfully!', 'success');
            form.reset();
            
            // Reload tasks
            await this.loadTasks();
            
        } catch (error) {
            UI.showToast(error.message || 'Failed to add task', 'error');
        } finally {
            // Hide loading
            btnText.style.display = 'inline-block';
            btnLoader.style.display = 'none';
            submitBtn.disabled = false;
        }
    },
    
    /**
     * Handle show edit modal
     */
    async handleShowEdit(id) {
        try {
            const task = await API.getTask(id);
            
            // Fill form
            document.getElementById('editTaskId').value = task.id;
            document.getElementById('editTaskTitle').value = task.title;
            document.getElementById('editTaskDescription').value = task.description || '';
            document.getElementById('editTaskStatus').value = task.status;
            document.getElementById('editTaskPriority').value = task.priority;
            
            // Show modal
            UI.showModal('editModal');
            
        } catch (error) {
            UI.showToast('Failed to load task', 'error');
        }
    },
    
    /**
     * Handle edit task
     */
    async handleEditTask(e) {
        const form = e.target;
        const submitBtn = form.querySelector('button[type="submit"]');
        
        try {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Saving...';
            
            const id = document.getElementById('editTaskId').value;
            const formData = new FormData(form);
            
            const taskData = {
                title: formData.get('title'),
                description: formData.get('description'),
                status: formData.get('status'),
                priority: formData.get('priority')
            };
            
            await API.updateTask(id, taskData);
            
            UI.showToast('Task updated successfully!', 'success');
            UI.hideModal('editModal');
            
            await this.loadTasks();
            
        } catch (error) {
            UI.showToast(error.message || 'Failed to update task', 'error');
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Save Changes';
        }
    },
    
    /**
     * Handle complete task
     */
    async handleCompleteTask(id) {
        try {
            await API.updateTask(id, { status: 'completed' });
            UI.showToast('Task completed! 🎉', 'success');
            await this.loadTasks();
        } catch (error) {
            UI.showToast('Failed to complete task', 'error');
        }
    },
    
    /**
     * Handle uncomplete task
     */
    async handleUncompleteTask(id) {
        try {
            await API.updateTask(id, { status: 'pending' });
            UI.showToast('Task reopened', 'success');
            await this.loadTasks();
        } catch (error) {
            UI.showToast('Failed to reopen task', 'error');
        }
    },
    
    /**
     * Handle delete task
     */
    async handleDeleteTask(id) {
        if (!confirm('Are you sure you want to delete this task? This cannot be undone.')) {
            return;
        }
        
        try {
            await API.deleteTask(id);
            UI.showToast('Task deleted', 'success');
            await this.loadTasks();
        } catch (error) {
            UI.showToast('Failed to delete task', 'error');
        }
    },
    
    /**
     * Handle filter change
     */
    async handleFilterChange() {
        await this.loadTasks();
    }
};

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}
