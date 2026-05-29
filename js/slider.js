$(document).ready(function() {
    let currentSlide = 0;
    const slides = $('.slide');
    const totalSlides = slides.length;
    
    if (totalSlides === 0) return;
    
    // Создание точек навигации
    for (let i = 0; i < totalSlides; i++) {
        $('.slider-dots').append('<span class="dot" data-slide="' + i + '"></span>');
    }
    
    function showSlide(index) {
        if (index < 0) {
            index = totalSlides - 1;
        }
        if (index >= totalSlides) {
            index = 0;
        }
        
        $('.slider').css('transform', 'translateX(-' + (index * 100) + '%)');
        $('.dot').removeClass('active');
        $('.dot[data-slide="' + index + '"]').addClass('active');
        currentSlide = index;
    }
    
    // Обработчики кнопок
    $('.next').click(function() {
        showSlide(currentSlide + 1);
        resetInterval();
    });
    
    $('.prev').click(function() {
        showSlide(currentSlide - 1);
        resetInterval();
    });
    
    // Обработчики точек
    $(document).on('click', '.dot', function() {
        const slideIndex = $(this).data('slide');
        showSlide(slideIndex);
        resetInterval();
    });
    
    // Автоматическая смена слайдов
    let slideInterval = setInterval(function() {
        showSlide(currentSlide + 1);
    }, 3000);
    
    function resetInterval() {
        clearInterval(slideInterval);
        slideInterval = setInterval(function() {
            showSlide(currentSlide + 1);
        }, 3000);
    }
    
    // Пауза при наведении
    $('.slider-container').hover(
        function() {
            clearInterval(slideInterval);
        },
        function() {
            slideInterval = setInterval(function() {
                showSlide(currentSlide + 1);
            }, 3000);
        }
    );
    
    // Показать первый слайд
    showSlide(0);
});