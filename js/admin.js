$(document).ready(function() {
    // Проверка авторизации
    if (!getToken()) {
        window.location.href = 'login.html';
        return;
    }
    
    const user = getUser();
    if (!user || !user.is_admin) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    $('#adminName').text(user.full_name);
    
    loadStats();
    loadApplications();
    
    // Фильтр по статусу
    $('#statusFilter').on('change', function() {
        const status = $(this).val();
        
        if (status) {
            $('.application-row').hide();
            $('.application-row[data-status="' + status + '"]').show();
        } else {
            $('.application-row').show();
        }
    });
    
    // Загрузка статистики
    function loadStats() {
        apiRequest('/admin.php', 'GET')
            .then(function(response) {
                const stats = response.data;
                $('#totalUsers').text(stats.users || 0);
                $('#totalApps').text(stats.applications || 0);
                $('#newCount').text(stats.new || 0);
                $('#progressCount').text(stats.in_progress || 0);
                $('#completedCount').text(stats.completed || 0);
            })
            .catch(function(error) {
                console.error('Ошибка загрузки статистики:', error);
            });
    }
    
    // Загрузка заявок
    function loadApplications() {
        $('#loading').show();
        
        apiRequest('/applications.php', 'GET')
            .then(function(response) {
                $('#loading').hide();
                const applications = response.data;
                
                if (!applications.length) {
                    $('#appsContainer').html('<p>Нет заявок</p>');
                    return;
                }
                
                let html = '<div class="table-container">';
                html += '<table>';
                html += '<thead>';
                html += '<tr>';
                html += '<th>ID</th>';
                html += '<th>Пользователь</th>';
                html += '<th>Курс</th>';
                html += '<th>Дата начала</th>';
                html += '<th>Статус</th>';
                html += '<th>Отзыв</th>';
                html += '<th>Действие</th>';
                html += '</tr>';
                html += '</thead>';
                html += '<tbody>';
                
                for (let i = 0; i < applications.length; i++) {
                    const app = applications[i];
                    
                    html += '<tr class="application-row" data-status="' + app.status + '">';
                    html += '<td>' + app.id + '</td>';
                    html += '<td>' + escapeHtml(app.user_name) + '</td>';
                    html += '<td>' + escapeHtml(app.course_name) + '</td>';
                    html += '<td>' + app.start_date + '</td>';
                    html += '<td>';
                    html += '<select class="status-select" data-id="' + app.id + '">';
                    html += '<option value="new"' + (app.status === 'new' ? ' selected' : '') + '>Новая</option>';
                    html += '<option value="in_progress"' + (app.status === 'in_progress' ? ' selected' : '') + '>В обучении</option>';
                    html += '<option value="completed"' + (app.status === 'completed' ? ' selected' : '') + '>Завершена</option>';
                    html += '</select>';
                    html += '</td>';
                    
                    const reviewText = app.review ? (app.review.length > 30 ? app.review.substring(0, 30) + '...' : app.review) : '-';
                    html += '<td>' + escapeHtml(reviewText) + '</td>';
                    html += '<td><button class="btn btn-sm" onclick="updateStatus(' + app.id + ', this)">Обновить</button></td>';
                    html += '</tr>';
                }
                
                html += '</tbody>';
                html += '</table>';
                html += '</div>';
                
                $('#appsContainer').html(html);
            })
            .catch(function(error) {
                $('#loading').hide();
                $('#appsContainer').html('<div class="error">Ошибка загрузки: ' + error + '</div>');
            });
    }
    
    // Обновление статуса
    window.updateStatus = function(id, button) {
        const select = $(button).closest('tr').find('.status-select');
        const status = select.val();
        
        $(button).prop('disabled', true).text('...');
        
        apiRequest('/admin.php', 'PUT', {
            app_id: id,
            status: status
        })
        .then(function() {
            loadStats();
            loadApplications();
        })
        .catch(function(error) {
            alert('Ошибка: ' + error);
            $(button).prop('disabled', false).text('Обновить');
        });
    };
    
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