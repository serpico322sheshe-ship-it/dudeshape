const FEATURED_COUNT = 3;
const productsList = document.getElementById('productsList');
const catalogToggle = document.getElementById('catalogToggle');
const tabButtons = document.querySelectorAll('.all-furniture__tabs [data-tab]');
const filterGroups = document.querySelectorAll('.all-furniture__categories');
const filterButtons = document.querySelectorAll('.all-furniture__categories [data-field]');
const searchInput = document.querySelector('.search input');
let allProducts = [];
let filter = null;
let searchText = '';
let showAll = false;
// Создание карточки товара
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    const img = document.createElement('img');
    img.src = product.image || 'images/furniture-1.jpg';
    img.alt = product.name || 'Мебель';
    img.onerror = () => {
        img.onerror = null;
        img.src = 'images/furniture-1.jpg';
    };
    const body = document.createElement('div');
    body.className = 'product-card__body';
    const title = document.createElement('h3');
    title.textContent = product.name || 'Без названия';
    const price = document.createElement('span');
    const numericPrice = Number(product.price);
    price.textContent = Number.isFinite(numericPrice)
        ? numericPrice.toLocaleString('ru-RU') + ' ₽'
        : 'Цена не указана';
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = 'Заказать';
    button.addEventListener('click', () => {
        if (typeof window.addToCart !== 'function') {
            console.error('Функция добавления в корзину не найдена.');
            return;
        }
        window.addToCart(product);
        button.textContent = 'В корзине';
    });
    body.append(title, price, button);
    card.append(img, body);
    return card;
}
// Отображение товаров
function displayProducts(products) {
    if (!productsList) return;
    productsList.innerHTML = '';
    if (products.length === 0) {
        const message = document.createElement('p');
        message.textContent = 'Товары не найдены.';
        productsList.appendChild(message);
        return;
    }
    products.forEach(product => {
        productsList.appendChild(createProductCard(product));
    });
}
// Получение популярных товаров
function getFeatured() {
    const featured = allProducts
        .filter(product => product.is_featured)
        .slice(0, FEATURED_COUNT);
    return featured.length
        ? featured
        : allProducts.slice(0, FEATURED_COUNT);
}
// Обновление каталога
function render() {
    if (!productsList) return;
    const isFiltered = Boolean(filter || searchText);
    let products;
    if (isFiltered) {
        products = allProducts.filter(product => {
            const matchesFilter = !filter ||
                product[filter.field] === filter.value;
            const matchesSearch = String(product.name || '')
                .toLowerCase()
                .includes(searchText);
            return matchesFilter && matchesSearch;
        });
    } else if (showAll) {
        products = allProducts;
    } else {
        products = getFeatured();
    }
    displayProducts(products);
    if (catalogToggle) {
        catalogToggle.textContent =
            (!isFiltered && !showAll)
                ? 'Весь каталог'
                : 'Показать популярные';
    }
    filterButtons.forEach(button => {
        const isActive = Boolean(filter) &&
            button.dataset.field === filter.field &&
            button.dataset.value === filter.value;
        button.classList.toggle('active', isActive);
    });
}
// Прокрутка к каталогу
function scrollToProducts() {
    const features = document.getElementById('features');
    if (features) {
        features.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}
// Кнопка «Весь каталог» / «Показать популярные»
if (catalogToggle) {
    catalogToggle.addEventListener('click', () => {
        const isDefault = !filter && !searchText && !showAll;
        if (isDefault) {
            showAll = true;
        } else {
            showAll = false;
            filter = null;
            searchText = '';
            if (searchInput) {
                searchInput.value = '';
            }
        }
        render();
    });
}
// Вкладки каталога
tabButtons.forEach(tab => {
    tab.addEventListener('click', () => {
        tabButtons.forEach(button => {
            button.classList.toggle('active', button === tab);
        });
        filterGroups.forEach(group => {
            group.classList.toggle(
                'is-hidden',
                group.dataset.group !== tab.dataset.tab
            );
        });
        filter = null;
        showAll = false;
        render();
    });
});
// Кнопки фильтров
filterButtons.forEach(button => {
    button.addEventListener('click', () => {
        const field = button.dataset.field;
        const value = button.dataset.value;
        const isSame = filter &&
            filter.field === field &&
            filter.value === value;
        filter = isSame ? null : { field, value };
        showAll = false;
        render();
        if (filter) {
            scrollToProducts();
        }
    });
});
// Поиск товаров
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
// Загрузка товаров из базы данных
async function loadProducts() {
    if (!productsList) {
        console.error('Элемент productsList не найден.');
        return;
    }
    try {
        const response = await fetch('/api/products');
        if (!response.ok) {
            throw new Error(`Ошибка сервера: ${response.status}`);
        }
        const data = await response.json();
        if (!Array.isArray(data)) {
            throw new Error('Сервер вернул некорректный список товаров.');
        }
        allProducts = data;
        render();
    } catch (error) {
        console.error('Ошибка загрузки товаров:', error);
        productsList.textContent = 'Не удалось загрузить товары.';
    }
}
loadProducts();