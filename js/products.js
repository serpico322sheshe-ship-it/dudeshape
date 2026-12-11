const API_URL = '/api';
const FEATURED_COUNT = 3; // сколько карточек показываем на главной

const productsList = document.getElementById('productsList');
const catalogToggle = document.getElementById('catalogToggle');

const tabButtons = document.querySelectorAll('.all-furniture__tabs [data-tab]');
const filterGroups = document.querySelectorAll('.all-furniture__categories');
const filterButtons = document.querySelectorAll('.all-furniture__categories [data-field]');
const searchInput = document.querySelector('.search input');

let allProducts = [];   // все товары из БД
let filter = null;      // выбранный фильтр, например { field: 'room', value: 'Kitchen' }
let searchText = '';    // текст из поиска
let showAll = false;    // нажата ли кнопка «Весь каталог»

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';

    const img = document.createElement('img');
    img.src = product.image || 'images/furniture-1.jpg';
    img.alt = product.name;

    const body = document.createElement('div');
    body.className = 'product-card__body';

    const title = document.createElement('h3');
    title.textContent = product.name;

    const price = document.createElement('span');
    price.textContent = Number(product.price).toLocaleString('ru-RU') + ' ₽';

    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Заказать';

    // Добавляем товар в корзину и на секунду показываем подтверждение на кнопке
    button.addEventListener('click', () => {
        addToCart(product); // Добавление в корзину       
            button.textContent = 'В корзине';
    });

    body.append(title, price, button);
    card.append(img, body);
    return card;
}

function displayProducts(products) {
    productsList.innerHTML = '';

    if (products.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'Товары не найдены.';
        productsList.appendChild(message);
        return;
    }

    products.forEach(product => productsList.appendChild(createProductCard(product)));
}

// Три главных товара (is_featured), а если таких нет, то первые три
function getFeatured() {
    const featured = allProducts.filter(p => p.is_featured).slice(0, FEATURED_COUNT);
    return featured.length ? featured : allProducts.slice(0, FEATURED_COUNT);
}

// Главная функция: решает, что показать, и обновляет заголовок, кнопку и подсветку
function render() {
    const isFiltered = Boolean(filter || searchText);
    let products;
    let title;

    if (isFiltered) {
        products = allProducts.filter(p =>
            (!filter || p[filter.field] === filter.value) &&
            p.name.toLowerCase().includes(searchText)
        );
        title = filter ? `Фильтр: ${filter.value}` : 'Результаты поиска';
    } else if (showAll) {
        products = allProducts;
        title = 'Весь каталог';
    } else {
        products = getFeatured();
        title = 'Популярные товары';
    }

    displayProducts(products);
    catalogToggle.textContent = (!isFiltered && !showAll) ? 'Весь каталог' : 'Показать популярные';

    // подсвечиваем выбранную кнопку фильтра
    filterButtons.forEach(button => {
        const isActive = Boolean(filter) &&
            button.dataset.field === filter.field &&
            button.dataset.value === filter.value;
        button.classList.toggle('active', isActive);
    });
}

function scrollToProducts() {
    document.getElementById('features').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function loadProducts() {
    try {
        const response = await fetch(`${API_URL}/products`);
        if (!response.ok) throw new Error('Ошибка загрузки товаров');

        allProducts = await response.json();
        render();
    } catch (error) {
        console.error('Ошибка:', error);
        productsList.textContent = 'Не удалось загрузить товары. Проверьте, что сервер запущен.';
    }
}

// Кнопка «Весь каталог» / «Показать популярные»
catalogToggle.addEventListener('click', () => {
    const isDefault = !filter && !searchText && !showAll;

    if (isDefault) {
        showAll = true;
    } else {
        // сбрасываем всё к исходному виду
        showAll = false;
        filter = null;
        searchText = '';
        if (searchInput) searchInput.value = '';
    }
    render();
});

// Вкладки Room / Category / Style: показываем нужную группу кнопок
tabButtons.forEach(tab => {
    tab.addEventListener('click', () => {
        tabButtons.forEach(t => t.classList.toggle('active', t === tab));
        filterGroups.forEach(group => {
            group.classList.toggle('is-hidden', group.dataset.group !== tab.dataset.tab);
        });

        // при смене вкладки сбрасываем фильтр, чтобы не было путаницы, какая кнопка активна
        filter = null;
        showAll = false;
        render();
    });
});

// Кнопки фильтра (комната, тип мебели или стиль). Повторный клик снимает фильтр
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const field = button.dataset.field;
        const value = button.dataset.value;
        const isSame = filter && filter.field === field && filter.value === value;

        filter = isSame ? null : { field, value };
        showAll = false;
        render();
        if (filter) scrollToProducts();
    });
});

// Поиск
if (searchInput) {
    searchInput.addEventListener('input', () => {
        searchText = searchInput.value.toLowerCase().trim();
        render();
    });

    const searchForm = searchInput.closest('form');
    if (searchForm) {
        searchForm.addEventListener('submit', event => {
            event.preventDefault();
            searchText = searchInput.value.toLowerCase().trim();
            render();
            scrollToProducts();
        });
    }
}

async function loadProducts() {
    try {
        const response = await fetch('./products.json');
        if (!response.ok) throw new Error('Ошибка загрузки товаров');

        allProducts = await response.json();
        render();
    } catch (error) {
        console.error('Ошибка:', error);
        productsList.textContent = 'Не удалось загрузить товары.';
    }
}