// Корзина хранится в localStorage,
// заказ отправляется на сервер.
(function () {
    const API_URL = '/api';
    const STORAGE_KEY = 'dudeshape_cart';
    const cartButton = document.getElementById('cartButton');
    const cartCount = document.getElementById('cartCount');
    const cartPanel = document.getElementById('cart');
    const cartOverlay = document.getElementById('cartOverlay');
    const cartClose = document.getElementById('cartClose');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutForm = document.getElementById('checkoutForm');
    const cartMessage = document.getElementById('cartMessage');
    let cart = loadCart();
    let isSubmitting = false;
    // Проверка сохранённой корзины
    function loadCart() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
            if (!Array.isArray(saved)) return [];
            return saved.filter(item =>
                item &&
                item.id !== undefined &&
                typeof item.name === 'string' &&
                Number.isFinite(Number(item.price)) &&
                Number(item.price) >= 0 &&
                Number.isInteger(Number(item.quantity)) &&
                Number(item.quantity) > 0
            ).map(item => ({
                id: item.id,
                name: item.name,
                price: Number(item.price),
                image: item.image || '',
                quantity: Number(item.quantity)
            }));
        } catch (error) {
            console.error('Ошибка чтения корзины:', error);
            return [];
        }
    }
    // Сохранение корзины
    function saveCart() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
        } catch (error) {
            console.error('Не удалось сохранить корзину:', error);
            if (cartMessage) {
                cartMessage.textContent =
                    'Не удалось сохранить корзину в браузере.';
            }
        }
    }
    // Форматирование цены
    function formatPrice(value) {
        return Number(value).toLocaleString('ru-RU') + ' ₽';
    }
    // Добавление товара
    function addToCart(product) {
        if (
            !product ||
            product.id === undefined ||
            !Number.isFinite(Number(product.price)) ||
            Number(product.price) < 0
        ) {
            console.error('Некорректные данные товара:', product);
            return;
        }
        const item = cart.find(i => i.id === product.id);
        if (item) {
            item.quantity++;
        } else {
            cart.push({
                id: product.id,
                name: String(product.name || 'Без названия'),
                price: Number(product.price),
                image: product.image || '',
                quantity: 1
            });
        }
        saveCart();
        render();
    }
    // Изменение количества товара
    function changeQuantity(id, delta) {
        const item = cart.find(i => i.id === id);
        if (!item) return;
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(i => i.id !== id);
        }
        saveCart();
        render();
    }
    // Создание кнопки
    function makeButton(text, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', onClick);
        return button;
    }
    // Создание строки корзины
    function createCartRow(item) {
        const row = document.createElement('div');
        row.className = 'cart-item';
        const name = document.createElement('span');
        name.className = 'cart-item__name';
        name.textContent = item.name;
        const bottom = document.createElement('div');
        bottom.className = 'cart-item__row';
        const controls = document.createElement('div');
        controls.className = 'cart-item__controls';
        const quantity = document.createElement('span');
        quantity.textContent = item.quantity;
        controls.append(
            makeButton('−', () => changeQuantity(item.id, -1)),
            quantity,
            makeButton('+', () => changeQuantity(item.id, 1)),
            makeButton('✕', () => changeQuantity(item.id, -item.quantity))
        );
        const price = document.createElement('span');
        price.textContent = formatPrice(item.price * item.quantity); 
        bottom.append(controls, price);
        row.append(name, bottom);
        return row;
    }
    // Обновление корзины
    function render() {
        if (!cartItems || !cartTotal || !cartCount) return;
        cartItems.innerHTML = '';
        if (cart.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'cart__empty';
            empty.textContent = 'Корзина пуста';
            cartItems.appendChild(empty);
        }
        cart.forEach(item => {
            cartItems.appendChild(createCartRow(item));
        });
        const total = cart.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );
        const count = cart.reduce(
            (sum, item) => sum + item.quantity,
            0
        );
        cartTotal.textContent = formatPrice(total);
        cartCount.textContent = count;
    }
    // Открытие корзины
    function openCart() {
        window.closeSideNav?.();
        cartPanel?.classList.add('open');
        cartOverlay?.classList.add('open');
    }
    // Закрытие корзины
    function closeCart() {
        cartPanel?.classList.remove('open');
        cartOverlay?.classList.remove('open');
    }
    // Обработчики кнопок корзины
    cartButton?.addEventListener('click', openCart);
    cartClose?.addEventListener('click', closeCart);
    cartOverlay?.addEventListener('click', closeCart);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            closeCart();
        }
    });
    // Оформление заказа
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async event => {
            event.preventDefault();
            if (isSubmitting) return;
            if (cart.length === 0) {
                if (cartMessage) {
                    cartMessage.textContent =
                        'Сначала добавьте товары в корзину.';
                }
                return;
            }
            const submitButton = checkoutForm.querySelector(
                '[type="submit"]'
            );
            const originalButtonText = submitButton?.textContent;
            isSubmitting = true;
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Отправка...';
            }
            if (cartMessage) {
                cartMessage.textContent = '';
            }
            const formData = new FormData(checkoutForm);
            try {
                const response = await fetch(`${API_URL}/orders`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: formData.get('name'),
                        phone: formData.get('phone'),
                        items: cart.map(item => ({
                            id: item.id,
                            quantity: item.quantity
                        }))
                    })
                });
                let result;
                try {
                    result = await response.json();
                } catch {
                    throw new Error('Сервер вернул некорректный ответ.');
                }
                if (!response.ok) {
                    throw new Error(
                        result.error || 'Не удалось оформить заказ.'
                    );
                }
                cart = [];
                saveCart();
                render();
                checkoutForm.reset();
                if (cartMessage) {
                    cartMessage.textContent =
                        `Заявка №${result.orderId} оформлена. ` +
                        'Мы скоро с вами свяжемся.';
                }
            } catch (error) {
                console.error('Ошибка оформления заказа:', error);
                if (cartMessage) {
                    cartMessage.textContent =
                        error instanceof TypeError
                            ? 'Сервер недоступен. Запущен ли npm start?'
                            : error.message;
                }
            } finally {
                isSubmitting = false;
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = originalButtonText;
                }
            }
        });
    }
    // Функция доступна другим скриптам сайта
    window.addToCart = addToCart;
    // Первоначальное отображение
    render();
})();
