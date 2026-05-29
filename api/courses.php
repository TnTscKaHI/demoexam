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

$check = $conn->query("SELECT id FROM tokens WHERE token = '$token'");
if (!$check || $check->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'Неверный токен']);
    exit;
}

$result = $conn->query("SELECT * FROM courses ORDER BY name");

$courses = [];
while ($row = $result->fetch_assoc()) {
    $courses[] = $row;
}

echo json_encode(['success' => true, 'data' => $courses]);

$conn->close();
?>