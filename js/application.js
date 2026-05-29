$(document).ready(function() {
    // Проверка авторизации
    if (!getToken()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = getUser();
    if (user && user.is_admin) {
        window.location.href = 'admin.html';
        return;
    }
    
    // Загрузка списка курсов
    apiRequest('/courses.php', 'GET')
        .then(function(response) {
            const courses = response.data;
            let html = '<option value="">Выберите курс</option>';
            
            for (let i = 0; i < courses.length; i++) {
                html += '<option value="' + courses[i].id + '">' + escapeHtml(courses[i].name) + '</option>';
            }
            
            $('#course_id').html(html);
        })
        .catch(function(error) {
            console.error('Ошибка загрузки курсов:', error);
        });
    
    // Отправка заявки
    $('#appForm').on('submit', function(e) {
        e.preventDefault();
        
        const course_id = $('#course_id').val();
        const start_date = $('#start_date').val();
        const payment_method = $('#payment_method').val();
        
        if (!course_id) {
            alert('Выберите курс');
            return;
        }
        
        if (!start_date) {
            alert('Выберите дату начала обучения');
            return;
        }
        
        if (!payment_method) {
            alert('Выберите способ оплаты');
            return;
        }
        
        $('#submitBtn').prop('disabled', true).text('Отправка...');
        
        apiRequest('/applications.php', 'POST', {
            course_id: course_id,
            start_date: start_date,
            payment_method: payment_method
        })
        .then(function() {
            window.location.href = 'dashboard.html';
        })
        .catch(function(error) {
            alert('Ошибка: ' + error);
            $('#submitBtn').prop('disabled', false).text('Отправить заявку');
        });
    });
    
    // Выход
    $('#logoutBtn').click(function(e) {
        e.preventDefault();
        removeToken();
        window.location.href = 'login.html';
    });
    
    // Вспомогательная функция для экранирования HTML
    function escapeHtml(text) {
        if (!text) return '';
        return $('<div>').text(text).html();
    }
});