-- =====================================================
-- TASK MANAGER DATABASE SCHEMA
-- =====================================================
-- Modern task management application
-- Features: Tasks with priority, status, timestamps

-- Create database
CREATE DATABASE IF NOT EXISTS task_manager;
USE task_manager;

-- =====================================================
-- TASKS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS tasks (
    -- Primary key
    id INT AUTO_INCREMENT PRIMARY KEY,
    
    -- Task details
    title VARCHAR(200) NOT NULL,
    description TEXT,
    
    -- Status: pending, in_progress, completed
    status ENUM('pending', 'in_progress', 'completed') DEFAULT 'pending',
    
    -- Priority: low, medium, high
    priority ENUM('low', 'medium', 'high') DEFAULT 'medium',
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    
    -- Indexes for better performance
    INDEX idx_status (status),
    INDEX idx_priority (priority),
    INDEX idx_created (created_at)
    
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- SAMPLE DATA (Optional - for testing)
-- =====================================================
INSERT INTO tasks (title, description, status, priority) VALUES
('Learn PHP Basics', 'Complete the PHP fundamentals guide', 'completed', 'high'),
('Build CRUD Application', 'Create a fullstack task manager', 'in_progress', 'high'),
('Study JavaScript', 'Learn modern ES6+ features', 'pending', 'medium'),
('Practice SQL', 'Write complex queries', 'pending', 'low'),
('Deploy Application', 'Host on production server', 'pending', 'medium');

-- Update completed task
UPDATE tasks SET completed_at = NOW() WHERE status = 'completed';
