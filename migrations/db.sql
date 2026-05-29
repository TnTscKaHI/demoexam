-- Создание базы данных
CREATE DATABASE IF NOT EXISTS edupro_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE edupro_db;

-- Таблица пользователей
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    login VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    is_admin TINYINT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_login (login),
    INDEX idx_email (email)
);

-- Таблица токенов
CREATE TABLE IF NOT EXISTS tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token)
);

-- Таблица курсов
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    duration VARCHAR(50),
    price DECIMAL(10,2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Таблица заявок
CREATE TABLE IF NOT EXISTS applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    start_date DATE NOT NULL,
    payment_method ENUM('cash', 'transfer') NOT NULL,
    status ENUM('new', 'in_progress', 'completed') DEFAULT 'new',
    review TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id),
    INDEX idx_user (user_id),
    INDEX idx_status (status)
);

-- Вставка курсов
INSERT INTO courses (name, description, duration, price) VALUES
('Python-разработчик с нуля', 'Полный курс по Python: от основ до профессиональной разработки', '4 месяца', 45000),
('Веб-дизайн и UI/UX', 'Проектирование интерфейсов, работа в Figma, создание сайтов', '3 месяца', 35000),
('Аналитик данных', 'SQL, Python, визуализация данных, работа с BI-системами', '5 месяцев', 55000),
('Java-разработчик', 'Core Java, Spring, Hibernate, микросервисы', '6 месяцев', 65000),
('JavaScript / TypeScript', 'Фронтенд-разработка: React, Vue, Node.js', '4 месяца', 48000);

-- Вставка администратора (пароль: admin123)
-- Хэш получен с помощью password_hash('admin123', PASSWORD_DEFAULT)
INSERT INTO users (login, password, full_name, phone, email, is_admin) VALUES
('admin', '$2y$10$YourHashHere', 'Администратор EduPro', '8(999)123-45-67', 'admin@edupro.ru', 1);