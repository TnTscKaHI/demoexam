<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../includes/db.php';

$data = json_decode(file_get_contents('php://input'), true);

$login = trim($data['login'] ?? '');
$password = $data['password'] ?? '';
$full_name = trim($data['full_name'] ?? '');
$phone = trim($data['phone'] ?? '');
$email = trim($data['email'] ?? '');

if (!preg_match('/^[a-zA-Z0-9]{6,}$/', $login)) {
    echo json_encode(['success' => false, 'error' => 'Логин не менее 6 символов (латиница/цифры)']);
    exit;
}
if (strlen($password) < 8) {
    echo json_encode(['success' => false, 'error' => 'Пароль не менее 8 символов']);
    exit;
}
if (!preg_match('/^[а-яА-ЯёЁ\s]+$/u', $full_name)) {
    echo json_encode(['success' => false, 'error' => 'ФИО только кириллица']);
    exit;
}
if (!preg_match('/^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/', $phone)) {
    echo json_encode(['success' => false, 'error' => 'Телефон 8(XXX)XXX-XX-XX']);
    exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success' => false, 'error' => 'Неверный email']);
    exit;
}

$login = $conn->real_escape_string($login);
$full_name = $conn->real_escape_string($full_name);
$phone = $conn->real_escape_string($phone);
$email = $conn->real_escape_string($email);

$check = $conn->query("SELECT id FROM users WHERE login='$login' OR email='$email'");
if ($check->num_rows > 0) {
    echo json_encode(['success' => false, 'error' => 'Логин или email уже занят']);
    exit;
}

$hashed = password_hash($password, PASSWORD_DEFAULT);
$sql = "INSERT INTO users (login, password, full_name, phone, email) VALUES ('$login', '$hashed', '$full_name', '$phone', '$email')";

if ($conn->query($sql)) {
    echo json_encode(['success' => true, 'message' => 'Регистрация успешна']);
} else {
    echo json_encode(['success' => false, 'error' => 'Ошибка: ' . $conn->error]);
}

$conn->close();
?>