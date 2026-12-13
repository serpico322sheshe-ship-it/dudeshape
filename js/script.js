// Общие функции страницы: Explore More, бургер-меню, подписка на новости.
(function () {
    const API_URL = '/api';
    //Кнопка Explore More
    const exploreButton = document.querySelector('.hero__content button');
    const featuresSection = document.getElementById('features');
    if (exploreButton && featuresSection) {
        exploreButton.addEventListener('click', () => {
            featuresSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        });
    }
    //Боковое меню
    const burgerButton = document.getElementById('burgerButton');
    const sideNav = document.getElementById('sideNav');
    const navOverlay = document.getElementById('navOverlay');
    const closeNavButton = document.getElementById('closeNavButton');
    function openSideNav() {
        sideNav?.classList.add('open');
        navOverlay?.classList.add('open');
    }
    function closeSideNav() {
        sideNav?.classList.remove('open');
        navOverlay?.classList.remove('open');
    }
    if (burgerButton && sideNav && navOverlay && closeNavButton) {
        burgerButton.addEventListener('click', openSideNav);
        closeNavButton.addEventListener('click', closeSideNav);
        navOverlay.addEventListener('click', closeSideNav);
        sideNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', closeSideNav);
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') {
                closeSideNav();
            }
        });
    }
    window.closeSideNav = closeSideNav;
    //Подписка на новости
    const subscribeForms = document.querySelectorAll(
        '.subscribe__form, .footer__column form'
    );
    subscribeForms.forEach(form => {
        const emailInput = form.querySelector('input[type="email"]');
        if (!emailInput) {
            console.error('В форме подписки не найдено поле email.');
            return;
        }
        const message = document.createElement('p');
        message.className = 'form-message';
        form.after(message);
        let isSubmitting = false;
        form.addEventListener('submit', async event => {
            event.preventDefault();
            if (isSubmitting) return;
            const email = emailInput.value.trim();
            if (!email) {
                message.classList.add('form-message--error');
                message.textContent = 'Введите адрес электронной почты.';
                return;
            }
            const submitButton = form.querySelector(
                '[type="submit"]'
            );
            const originalButtonText = submitButton?.textContent;
            isSubmitting = true;
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Отправка...';
            }
            message.classList.remove('form-message--error');
            message.textContent = '';
            try {
                const response = await fetch(`${API_URL}/subscribe`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email })
                });
                let data;
                try {
                    data = await response.json();
                } catch {
                    throw new Error('Сервер вернул некорректный ответ.');
                }
                if (!response.ok) {
                    throw new Error(
                        data.error || 'Не удалось оформить подписку.'
                    );
                }
                message.textContent =
                    data.message || 'Вы успешно подписались!';
                form.reset();
            } catch (error) {
                cnsole.error('Ошибка подписки:', error);
                message.classList.add('form-message--error');
                message.textContent =
                    error instanceof TypeError
                        ? 'Сервер недоступен. Запущен ли npm start?'
                        : error.message;
            } finally {
                isSubmitting = false;
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalButtonText;
                }
            }
        });
    });
})();