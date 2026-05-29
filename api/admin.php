<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: PUT, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

require_once __DIR__ . '/../includes/db.php';

$headers = getallheaders();
$token = '';

if (isset($headers['Authorization'])) {
    $token = str_replace('Bearer ', '', $headers['Authorization']);
}

if (!$token) {
    echo json_encode(['success' => false, 'error' => 'Нет токена']);
    exit;
}

$token = $conn->real_escape_string($token);

$userSql = "SELECT u.id, u.is_admin FROM tokens t JOIN users u ON t.user_id = u.id WHERE t.token = '$token'";
$userResult = $conn->query($userSql);

if (!$userResult || $userResult->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'Неверный токен']);
    exit;
}

$user = $userResult->fetch_assoc();

if (!$user['is_admin']) {
    echo json_encode(['success' => false, 'error' => 'Нет прав администратора']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $app_id = (int)($data['app_id'] ?? 0);
    $status = $conn->real_escape_string($data['status'] ?? '');
    
    $allowedStatuses = ['new', 'in_progress', 'completed'];
    
    if (!$app_id || !in_array($status, $allowedStatuses)) {
        echo json_encode(['success' => false, 'error' => 'Неверные параметры']);
        $conn->close();
        exit;
    }
    
    $sql = "UPDATE applications SET status = '$status' WHERE id = $app_id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => 'Статус обновлен']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $conn->error]);
    }
    
    $conn->close();
    exit;
}

if ($method === 'GET') {
    $usersRes = $conn->query("SELECT COUNT(*) as c FROM users WHERE is_admin = 0");
    $usersCount = $usersRes->fetch_assoc()['c'];
    
    $appsRes = $conn->query("SELECT COUNT(*) as c FROM applications");
    $appsCount = $appsRes->fetch_assoc()['c'];
    
    $newRes = $conn->query("SELECT COUNT(*) as c FROM applications WHERE status = 'new'");
    $newCount = $newRes->fetch_assoc()['c'];
    
    $progressRes = $conn->query("SELECT COUNT(*) as c FROM applications WHERE status = 'in_progress'");
    $progressCount = $progressRes->fetch_assoc()['c'];
    
    $completedRes = $conn->query("SELECT COUNT(*) as c FROM applications WHERE status = 'completed'");
    $completedCount = $completedRes->fetch_assoc()['c'];
    
    echo json_encode([
        'success' => true,
        'data' => [
            'users' => $usersCount,
            'applications' => $appsCount,
            'new' => $newCount,
            'in_progress' => $progressCount,
            'completed' => $completedCount
        ]
    ]);
    
    $conn->close();
    exit;
}

echo json_encode(['success' => false, 'error' => 'Метод не поддерживается']);
$conn->close();
?>