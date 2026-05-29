<?php
// Параметры подключения к базе данных EduPro
$host = 'localhost';
$user = 'root';
$pass = '';
$dbname = 'edupro_db';

// Создание подключения
$conn = new mysqli($host, $user, $pass, $dbname);

// Проверка подключения
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'error' => 'Ошибка подключения к БД: ' . $conn->connect_error]));
}

// Установка кодировки
$conn->set_charset('utf8mb4');
?>