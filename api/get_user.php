<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Authorization');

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

$sql = "SELECT u.id, u.login, u.full_name, u.is_admin 
        FROM tokens t 
        JOIN users u ON t.user_id = u.id 
        WHERE t.token = '$token'";

$result = $conn->query($sql);

if (!$result || $result->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'Неверный токен']);
    exit;
}

$user = $result->fetch_assoc();

echo json_encode(['success' => true, 'data' => $user]);

$conn->close();
?>