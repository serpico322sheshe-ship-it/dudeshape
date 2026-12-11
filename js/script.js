// Общие функции страницы: Explore More, бургер-меню, подписка на новости
(function () {
    const API_URL = '/api';

    // ---------- 1. Кнопка Explore More: плавно прокручивает к популярным товарам ----------
    const exploreButton = document.querySelector('.hero__content button');
    const featuresSection = document.getElementById('features');

    if (exploreButton && featuresSection) {
        exploreButton.addEventListener('click', () => {
            featuresSection.scrollIntoView({ behavior: 'smooth' });
        });
    }
    // Боковое меню с правого края
(function () {
    const burgerButton = document.getElementById('burgerButton');
    const sideNav = document.getElementById('sideNav');
    const navOverlay = document.getElementById('navOverlay');
    const closeNavButton = document.getElementById('closeNavButton');

    if (!burgerButton || !sideNav || !navOverlay || !closeNavButton) return;

    function openSideNav() {
        sideNav.classList.add('open');
        navOverlay.classList.add('open');
    }

    function closeSideNav() {
        sideNav.classList.remove('open');
        navOverlay.classList.remove('open');
    }

    burgerButton.addEventListener('click', openSideNav);
    closeNavButton.addEventListener('click', closeSideNav);
    navOverlay.addEventListener('click', closeSideNav);

    sideNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', closeSideNav);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeSideNav();
    });

    // Позволяет корзине закрывать боковое меню при своём открытии
    window.closeSideNav = closeSideNav;
})();

    // ---------- 3. Подписка: обе формы Register (в блоке Subscribe и в футере) ----------
    const subscribeForms = document.querySelectorAll('.subscribe__form, .footer__column form');

    subscribeForms.forEach(form => {
        // под каждой формой создаём абзац для сообщения пользователю
        const message = document.createElement('p');
        message.className = 'form-message';
        form.after(message);

        form.addEventListener('submit', async event => {
            event.preventDefault(); // отменяем обычную отправку, страница не перезагружается

            const email = form.querySelector('input[type="email"]').value.trim();

            try {
                const response = await fetch(`${API_URL}/subscribe`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email })
                });
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error); // ошибка от сервера, например «Введите корректный email»
                }

                message.classList.remove('form-message--error');
                message.textContent = data.message;
                form.reset();
            } catch (error) {
                message.classList.add('form-message--error');
                // TypeError значит, что до сервера вообще не достучались
                message.textContent = error instanceof TypeError
                    ? 'Сервер недоступен. Запущен ли npm start?'
                    : error.message;
            }
        });
    });
})();