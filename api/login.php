<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../includes/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$login = trim($data['login'] ?? '');
$password = $data['password'] ?? '';

$login = $conn->real_escape_string($login);

$result = $conn->query("SELECT * FROM users WHERE login='$login'");

if (!$result || $result->num_rows === 0) {
    echo json_encode(['success' => false, 'error' => 'Неверный логин или пароль']);
    exit;
}

$user = $result->fetch_assoc();

if (!password_verify($password, $user['password'])) {
    echo json_encode(['success' => false, 'error' => 'Неверный логин или пароль']);
    exit;
}

$token = bin2hex(random_bytes(32));

$conn->query("DELETE FROM tokens WHERE user_id = {$user['id']}");

$stmt = $conn->prepare("INSERT INTO tokens (user_id, token) VALUES (?, ?)");
$stmt->bind_param("is", $user['id'], $token);
$stmt->execute();

echo json_encode([
    'success' => true,
    'data' => [
        'token' => $token,
        'user_id' => $user['id'],
        'full_name' => $user['full_name'],
        'is_admin' => $user['is_admin'] == 1
    ]
]);

$conn->close();
?>