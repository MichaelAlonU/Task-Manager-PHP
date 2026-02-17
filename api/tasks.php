<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../config/database.php';

$method = $_SERVER['REQUEST_METHOD'];
$task_id = isset($_GET['id']) ? (int)$_GET['id'] : null;

function sendResponse($success, $message = '', $data = null, $code = 200) {
    http_response_code($code);
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

function validateTask($data) {
    $errors = [];
    if (empty($data['title'])) $errors[] = 'Title is required';
    elseif (strlen($data['title']) > 200) $errors[] = 'Title must be less than 200 characters';
    if (!empty($data['status']) && !in_array($data['status'], ['pending', 'in_progress', 'completed']))
        $errors[] = 'Invalid status';
    if (!empty($data['priority']) && !in_array($data['priority'], ['low', 'medium', 'high']))
        $errors[] = 'Invalid priority';
    return $errors;
}

try {
    if ($method === 'GET') {
        if ($task_id) {
            $stmt = $pdo->prepare("SELECT * FROM tasks WHERE id = :id");
            $stmt->execute([':id' => $task_id]);
            $task = $stmt->fetch();
            sendResponse(!!$task, $task ? 'Task found' : 'Task not found', $task, $task ? 200 : 404);
        }
        
        $sql = "SELECT * FROM tasks WHERE 1=1";
        $params = [];
        
        if (!empty($_GET['status']) && in_array($_GET['status'], ['pending', 'in_progress', 'completed'])) {
            $sql .= " AND status = :status";
            $params[':status'] = $_GET['status'];
        }
        if (!empty($_GET['priority']) && in_array($_GET['priority'], ['low', 'medium', 'high'])) {
            $sql .= " AND priority = :priority";
            $params[':priority'] = $_GET['priority'];
        }
        if (!empty($_GET['search'])) {
            $sql .= " AND (title LIKE :search1 OR description LIKE :search2)";
            $params[':search1'] = '%' . $_GET['search'] . '%';
            $params[':search2'] = '%' . $_GET['search'] . '%';
        }        
        $sql .= " ORDER BY created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        sendResponse(true, 'Tasks retrieved', $stmt->fetchAll());
        exit;
        
    } elseif ($method === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        $errors = validateTask($input);
        if ($errors) sendResponse(false, implode(', ', $errors), null, 400);
        
        $stmt = $pdo->prepare("INSERT INTO tasks (title, description, priority) VALUES (:title, :description, :priority)");
        $stmt->execute([
            ':title' => trim($input['title']),
            ':description' => trim($input['description'] ?? ''),
            ':priority' => $input['priority'] ?? 'medium'
        ]);
        sendResponse(true, 'Task created', ['id' => $pdo->lastInsertId()], 201);
        
    } elseif ($method === 'PUT') {
        if (!$task_id) sendResponse(false, 'Task ID required', null, 400);
        
        $input = json_decode(file_get_contents('php://input'), true);
        $errors = validateTask($input);
        if ($errors) sendResponse(false, implode(', ', $errors), null, 400);
        
        $stmt = $pdo->prepare("SELECT id FROM tasks WHERE id = :id");
        $stmt->execute([':id' => $task_id]);
        if (!$stmt->fetch()) sendResponse(false, 'Task not found', null, 404);
        
        $updates = [];
        $params = [':id' => $task_id];
        
        if (isset($input['title'])) {
            $updates[] = "title = :title";
            $params[':title'] = trim($input['title']);
        }
        if (isset($input['description'])) {
            $updates[] = "description = :description";
            $params[':description'] = trim($input['description']);
        }
        if (isset($input['status'])) {
            $updates[] = "status = :status";
            $params[':status'] = $input['status'];
            $updates[] = $input['status'] === 'completed' ? "completed_at = NOW()" : "completed_at = NULL";
        }
        if (isset($input['priority'])) {
            $updates[] = "priority = :priority";
            $params[':priority'] = $input['priority'];
        }
        
        if (!$updates) sendResponse(false, 'No fields to update', null, 400);
        
        $stmt = $pdo->prepare("UPDATE tasks SET " . implode(', ', $updates) . " WHERE id = :id");
        $stmt->execute($params);
        sendResponse(true, 'Task updated');
        
    } elseif ($method === 'DELETE') {
        if (!$task_id) sendResponse(false, 'Task ID required', null, 400);
        
        $stmt = $pdo->prepare("SELECT id FROM tasks WHERE id = :id");
        $stmt->execute([':id' => $task_id]);
        if (!$stmt->fetch()) sendResponse(false, 'Task not found', null, 404);
        
        $stmt = $pdo->prepare("DELETE FROM tasks WHERE id = :id");
        $stmt->execute([':id' => $task_id]);
        sendResponse(true, 'Task deleted');
    } else {
        sendResponse(false, 'Method not allowed', null, 405);
    }
} catch (Exception $e) {
    error_log($e->getMessage());
    sendResponse(false, 'An error occurred', null, 500);
}
