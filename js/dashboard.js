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
    
    if (user) {
        $('#userName').text(user.full_name);
    }
    
    loadApplications();
    
    // Закрытие модального окна
    $('.modal-close, .modal').click(function(e) {
        if ($(e.target).hasClass('modal') || $(e.target).hasClass('modal-close')) {
            $('#reviewModal').removeClass('active');
        }
    });
    
    // Загрузка заявок
    function loadApplications() {
        $('#loading').show();
        
        apiRequest('/applications.php', 'GET')
            .then(function(response) {
                $('#loading').hide();
                const applications = response.data;
                
                if (!applications.length) {
                    $('#appsContainer').html('<p>У вас пока нет заявок. <a href="application.html">Создать заявку</a></p>');
                    return;
                }
                
                let html = '<div class="table-container">';
                html += '<table>';
                html += '<thead>';
                html += '<tr>';
                html += '<th>Курс</th>';
                html += '<th>Дата начала</th>';
                html += '<th>Способ оплаты</th>';
                html += '<th>Статус</th>';
                html += '<th>Отзыв</th>';
                html += '<th>Действие</th>';
                html += '</tr>';
                html += '</thead>';
                html += '<tbody>';
                
                for (let i = 0; i < applications.length; i++) {
                    const app = applications[i];
                    
                    let statusClass = '';
                    let statusText = '';
                    
                    if (app.status === 'new') {
                        statusClass = 'status-new';
                        statusText = 'Новая';
                    } else if (app.status === 'in_progress') {
                        statusClass = 'status-in_progress';
                        statusText = 'Идет обучение';
                    } else {
                        statusClass = 'status-completed';
                        statusText = 'Обучение завершено';
                    }
                    
                    const paymentText = app.payment_method === 'cash' ? 'Наличными' : 'Перевод по номеру телефона';
                    const reviewText = app.review ? (app.review.length > 50 ? app.review.substring(0, 50) + '...' : app.review) : '-';
                    
                    html += '<tr>';
                    html += '<td>' + escapeHtml(app.course_name) + '</td>';
                    html += '<td>' + app.start_date + '</td>';
                    html += '<td>' + paymentText + '</td>';
                    html += '<td><span class="status-badge ' + statusClass + '">' + statusText + '</span></td>';
                    html += '<td>' + escapeHtml(reviewText) + '</td>';
                    html += '<td>';
                    
                    if (app.status === 'completed' && !app.review) {
                        html += '<button class="btn btn-sm" onclick="openReview(' + app.id + ')">Оставить отзыв</button>';
                    }
                    
                    html += '</td>';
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
    
    // Открыть форму отзыва
    window.openReview = function(id) {
        $('#reviewId').val(id);
        $('#reviewModal').addClass('active');
    };
    
    // Отправка отзыва
    $('#reviewForm').on('submit', function(e) {
        e.preventDefault();
        
        $('#submitReview').prop('disabled', true).text('Отправка...');
        
        apiRequest('/applications.php', 'PUT', {
            app_id: $('#reviewId').val(),
            review: $('#review').val()
        })
        .then(function() {
            $('#reviewModal').removeClass('active');
            $('#review').val('');
            loadApplications();
        })
        .catch(function(error) {
            alert('Ошибка: ' + error);
        })
        .finally(function() {
            $('#submitReview').prop('disabled', false).text('Отправить');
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