// Корзина: хранится в localStorage браузера, заказ отправляется на сервер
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

    // Читаем корзину из памяти браузера (если там пусто или ошибка, начинаем с пустой)
    function loadCart() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (error) {
            return [];
        }
    }

    function saveCart() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }

    function formatPrice(value) {
        return Number(value).toLocaleString('ru-RU') + ' ₽';
    }

    // Добавить товар: если он уже есть, увеличиваем количество, иначе добавляем новую строку
    function addToCart(product) {
        const item = cart.find(i => i.id === product.id);

        if (item) {
            item.quantity++;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                image: product.image,
                quantity: 1
            });
        }

        saveCart();
        render();
    }

    // Изменить количество; если стало 0 или меньше, удаляем товар из корзины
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

    function makeButton(text, onClick) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.addEventListener('click', onClick);
        return button;
    }

    // Строка одного товара в корзине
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
            makeButton('✕', () => changeQuantity(item.id, -item.quantity)) // удалить целиком
        );

        const price = document.createElement('span');
        price.textContent = formatPrice(item.price * item.quantity);

        bottom.append(controls, price);
        row.append(name, bottom);
        return row;
    }

    // Перерисовать корзину: список, итоговая сумма и счётчик на иконке
    function render() {
        cartItems.innerHTML = '';

        if (cart.length === 0) {
            const empty = document.createElement('p');
            empty.className = 'cart__empty';
            empty.textContent = 'Корзина пуста';
            cartItems.appendChild(empty);
        }

        cart.forEach(item => cartItems.appendChild(createCartRow(item)));

        const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);

        cartTotal.textContent = formatPrice(total);
        cartCount.textContent = count;
    }

    function openCart() {
        cartPanel.classList.add('open');
        cartOverlay.classList.add('open');
    }

    function closeCart() {
        cartPanel.classList.remove('open');
        cartOverlay.classList.remove('open');
    }

    cartButton.addEventListener('click', openCart);
    cartClose.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeCart();
    });

    // Оформление заказа: отправляем имя, телефон и состав (только id и количество)
    checkoutForm.addEventListener('submit', async event => {
        event.preventDefault();

        if (cart.length === 0) {
            cartMessage.textContent = 'Сначала добавьте товары в корзину.';
            return;
        }

        const formData = new FormData(checkoutForm);

        try {
            const response = await fetch(`${API_URL}/orders`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.get('name'),
                    phone: formData.get('phone'),
                    items: cart.map(item => ({ id: item.id, quantity: item.quantity }))
                })
            });
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error);
            }

            cart = [];
            saveCart();
            render();
            checkoutForm.reset();
            cartMessage.textContent = `Заявка №${result.orderId} оформлена. Мы скоро с вами свяжемся.`;
        } catch (error) {
            cartMessage.textContent = error instanceof TypeError
                ? 'Сервер недоступен. Запущен ли npm start?'
                : error.message;
        }
    });

    // Делаем addToCart доступной для products.js (там кнопки Buy Now)
    window.addToCart = addToCart;

    render();
})();