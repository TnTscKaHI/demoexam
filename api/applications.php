<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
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
$user_id = $user['id'];
$is_admin = $user['is_admin'];

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if ($is_admin) {
        $sql = "SELECT a.*, u.full_name as user_name, c.name as course_name 
                FROM applications a 
                JOIN users u ON a.user_id = u.id 
                JOIN courses c ON a.course_id = c.id 
                ORDER BY a.created_at DESC";
    } else {
        $sql = "SELECT a.*, c.name as course_name 
                FROM applications a 
                JOIN courses c ON a.course_id = c.id 
                WHERE a.user_id = $user_id 
                ORDER BY a.created_at DESC";
    }
    
    $result = $conn->query($sql);
    $apps = [];
    
    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $apps[] = $row;
        }
    }
    
    echo json_encode(['success' => true, 'data' => $apps]);
    $conn->close();
    exit;
}

if ($method === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $course_id = (int)($data['course_id'] ?? 0);
    $start_date = $conn->real_escape_string($data['start_date'] ?? '');
    $payment_method = $conn->real_escape_string($data['payment_method'] ?? '');
    
    if (!$course_id || !$start_date || !$payment_method) {
        echo json_encode(['success' => false, 'error' => 'Заполните все поля']);
        $conn->close();
        exit;
    }
    
    $sql = "INSERT INTO applications (user_id, course_id, start_date, payment_method) 
            VALUES ($user_id, $course_id, '$start_date', '$payment_method')";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => 'Заявка создана']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $conn->error]);
    }
    
    $conn->close();
    exit;
}

if ($method === 'PUT') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $app_id = (int)($data['app_id'] ?? 0);
    $review = $conn->real_escape_string($data['review'] ?? '');
    
    if (!$app_id || !$review) {
        echo json_encode(['success' => false, 'error' => 'ID заявки и текст отзыва обязательны']);
        $conn->close();
        exit;
    }
    
    $check = $conn->query("SELECT id FROM applications WHERE id = $app_id AND user_id = $user_id AND status = 'completed' AND review IS NULL");
    
    if (!$check || $check->num_rows === 0) {
        echo json_encode(['success' => false, 'error' => 'Отзыв можно оставить только для завершенных курсов (один раз)']);
        $conn->close();
        exit;
    }
    
    $sql = "UPDATE applications SET review = '$review' WHERE id = $app_id";
    
    if ($conn->query($sql)) {
        echo json_encode(['success' => true, 'message' => 'Отзыв добавлен']);
    } else {
        echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $conn->error]);
    }
    
    $conn->close();
    exit;
}

echo json_encode(['success' => false, 'error' => 'Метод не поддерживается']);
$conn->close();
?>