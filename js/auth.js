$(document).ready(function() {
    // Проверка - если уже авторизован, перенаправляем
    if (getToken()) {
        apiRequest('/get_user.php', 'GET')
            .then(function(response) {
                setUser(response.data);
                if (response.data.is_admin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            })
            .catch(function() {
                removeToken();
            });
    }
    
    // Обработка формы регистрации
    $('#registerForm').on('submit', function(e) {
        e.preventDefault();
        
        const data = {
            login: $('#login').val(),
            password: $('#password').val(),
            full_name: $('#full_name').val(),
            phone: $('#phone').val(),
            email: $('#email').val()
        };
        
        // Удаляем старые сообщения
        $('.error, .success').remove();
        
        $('#regBtn').prop('disabled', true).text('Регистрация...');
        
        fetch(API_URL + '/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        })
        .then(function(response) {
            return response.json();
        })
        .then(function(result) {
            if (result.success) {
                $('<div class="success">Регистрация успешна! Перенаправление на страницу входа...</div>')
                    .prependTo('#registerForm');
                setTimeout(function() {
                    window.location.href = 'login.html';
                }, 2000);
            } else {
                throw result.error;
            }
        })
        .catch(function(error) {
            $('<div class="error">' + error + '</div>').prependTo('#registerForm');
        })
        .finally(function() {
            $('#regBtn').prop('disabled', false).text('Зарегистрироваться');
        });
    });
    
    // Обработка формы входа
    $('#loginForm').on('submit', function(e) {
        e.preventDefault();
        
        $('.error, .success').remove();
        $('#loginBtn').prop('disabled', true).text('Вход...');
        
        fetch(API_URL + '/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                login: $('#login').val(),
                password: $('#password').val()
            })
        })
        .then(function(response) {
            return response.json();
        })
        .then(function(result) {
            if (result.success) {
                setToken(result.data.token);
                setUser({
                    user_id: result.data.user_id,
                    full_name: result.data.full_name,
                    is_admin: result.data.is_admin
                });
                
                if (result.data.is_admin) {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'dashboard.html';
                }
            } else {
                throw result.error;
            }
        })
        .catch(function(error) {
            $('<div class="error">' + error + '</div>').prependTo('#loginForm');
        })
        .finally(function() {
            $('#loginBtn').prop('disabled', false).text('Войти');
        });
    });
});