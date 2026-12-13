require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const pool = require('./db');
const app = express();
const PORT = process.env.PORT || 3000;
//Основные настройки сервера
app.disable('x-powered-by');
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '..')));
//Проверка подключения к БД
app.get('/api/test-db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({
            message: 'Подключение к PostgreSQL успешно!',
            time: result.rows[0].now
        });
    } catch (error) {
        console.error('Ошибка подключения к БД:', error);
        res.status(500).json({
            error: 'Не удалось подключиться к базе данных'
        });
    }
});
//Получение товаров
app.get('/api/products', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, name, price, image, room, furniture_type, is_featured
             FROM products
             ORDER BY id`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Ошибка получения товаров:', error);
        res.status(500).json({
            error: 'Не удалось загрузить товары'
        });
    }
});
//Подписка на новости
app.post('/api/subscribe', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email) || email.length > 255) {
        return res.status(400).json({
            error: 'Введите корректный email'
        });
    }
    try {
        const result = await pool.query(
            `INSERT INTO subscribers (email)
             VALUES ($1)
             ON CONFLICT (email) DO NOTHING
             RETURNING id`,
            [email]
        );
        if (result.rows.length === 0) {
            return res.json({
                message: 'Этот email уже подписан.'
            });
        }
        res.status(201).json({
            message: 'Спасибо! Вы подписались на новости.'
        });
    } catch (error) {
        console.error('Ошибка подписки:', error);
        res.status(500).json({
            error: 'Не удалось оформить подписку'
        });
    }
});
//Оформление заказа
app.post('/api/orders', async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();
    const items = Array.isArray(req.body?.items) ? req.body.items : [];
    if (!name || !phone || items.length === 0) {
        return res.status(400).json({
            error: 'Заполните имя и телефон и добавьте товары'
        });
    }
    try {
        // Получаем актуальные цены непосредственно из БД
        // Проверяем идентификаторы товаров
        const ids = items.map(item => Number(item.id));

        // Отклоняем некорректные и повторяющиеся ID
            if (
            ids.some(id => !Number.isInteger(id) || id <= 0) ||
                new Set(ids).size !== ids.length
        ) {
            return res.status(400).json({
                error: 'В заявке некорректные или повторяющиеся товары'
            });
        }
        const found = await pool.query(
            'SELECT id, name, price FROM products WHERE id = ANY($1)',
            [ids]
        );
        let total = 0;
        const orderItems = [];
        for (const item of items) {
            const product = found.rows.find(
                p => p.id === Number(item.id)
            );
            const quantity = Number(item.quantity);
            if (!product || !Number.isInteger(quantity) || quantity < 1) {
                return res.status(400).json({
                    error: 'В заявке некорректный товар'
                });
            }
            total += Number(product.price) * quantity;
            orderItems.push({
                id: product.id,
                name: product.name,
                price: Number(product.price),
                quantity
            });
        }
        const result = await pool.query(
            `INSERT INTO orders
             (customer_name, phone, total, items)
             VALUES ($1, $2, $3, $4)
             RETURNING id`,
            [name, phone, total, JSON.stringify(orderItems)]
        );
        res.status(201).json({
            message: 'Заявка успешно оформлена',
            orderId: result.rows[0].id
        });
    } catch (error) {
        console.error('Ошибка оформления заявки:', error);
        res.status(500).json({
            error: 'Не удалось оформить заявку'
        });
    }
});
//Запуск сервера
app.listen(PORT, () => {
    console.log(`Сервер запущен: http://localhost:${PORT}`);
});
