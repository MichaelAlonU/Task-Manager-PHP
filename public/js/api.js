/**
 * API MODULE
 * ==========
 * Handles all communication with the REST API
 */

const API = {
    BASE_URL: '../api/tasks.php',
    
    /**
     * GET all tasks with optional filters
     */
    async getTasks(filters = {}) {
        try {
            const params = new URLSearchParams();
            
            if (filters.status) params.append('status', filters.status);
            if (filters.priority) params.append('priority', filters.priority);
            if (filters.search) params.append('search', filters.search);
            
            const url = params.toString() 
                ? `${this.BASE_URL}?${params.toString()}`
                : this.BASE_URL;
            
            const response = await fetch(url);
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Failed to fetch tasks');
            }
            
            return data.data;
        } catch (error) {
            console.error('Error fetching tasks:', error);
            throw error;
        }
    },
    
    /**
     * GET single task by ID
     */
    async getTask(id) {
        try {
            const response = await fetch(`${this.BASE_URL}?id=${id}`);
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Task not found');
            }
            
            return data.data;
        } catch (error) {
            console.error('Error fetching task:', error);
            throw error;
        }
    },
    
    /**
     * POST - Create new task
     */
    async createTask(taskData) {
        try {
            const response = await fetch(this.BASE_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Failed to create task');
            }
            
            return data;
        } catch (error) {
            console.error('Error creating task:', error);
            throw error;
        }
    },
    
    /**
     * PUT - Update existing task
     */
    async updateTask(id, taskData) {
        try {
            const response = await fetch(`${this.BASE_URL}?id=${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(taskData)
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Failed to update task');
            }
            
            return data;
        } catch (error) {
            console.error('Error updating task:', error);
            throw error;
        }
    },
    
    /**
     * DELETE task
     */
    async deleteTask(id) {
        try {
            const response = await fetch(`${this.BASE_URL}?id=${id}`, {
                method: 'DELETE'
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.message || 'Failed to delete task');
            }
            
            return data;
        } catch (error) {
            console.error('Error deleting task:', error);
            throw error;
        }
    }
};
