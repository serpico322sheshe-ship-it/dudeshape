-- Схема базы данных dudeshape (PostgreSQL).
-- Запускается командой: npm run init-db
-- БЕЗОПАСНО для повторного запуска: данные не удаляются.
-- Если осталась старая колонка category (это комнаты), переименовываем её в room
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'products' AND column_name = 'category'
    ) THEN
        ALTER TABLE products RENAME COLUMN category TO room;
    END IF;
END $$;

-- Колонки для вкладок и для блока "популярные"
ALTER TABLE products ADD COLUMN IF NOT EXISTS room           VARCHAR(50); -- Shop By Room
ALTER TABLE products ADD COLUMN IF NOT EXISTS furniture_type VARCHAR(50); -- Shop By Category
ALTER TABLE products ADD COLUMN IF NOT EXISTS style          VARCHAR(50); -- Shop By Style
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_featured    BOOLEAN NOT NULL DEFAULT FALSE;

-- Подписчики: email уникален, повторно один и тот же адрес не запишется
CREATE TABLE IF NOT EXISTS subscribers (
    id         SERIAL PRIMARY KEY,
    email      VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- Заказы: состав заказа хранится одним JSON-полем
CREATE TABLE IF NOT EXISTS orders (
    id            SERIAL PRIMARY KEY,
    customer_name VARCHAR(100)  NOT NULL,
    phone         VARCHAR(30)   NOT NULL,
    total         NUMERIC(12,2) NOT NULL,
    items         JSONB         NOT NULL,
    created_at    TIMESTAMP     NOT NULL DEFAULT NOW()
);

-- Товары: у существующих (по названию) заполняем новые поля, недостающие добавляем
WITH v(name, price, image, room, furniture_type, style, is_featured) AS (VALUES
    ('Белое кресло Nordic',      12990, 'images/furniture-1.jpg', 'Living room', 'Chairs',  'Scandinavian', TRUE),
    ('Диван Green Cloud',        45990, 'images/furniture-2.jpg', 'Living room', 'Sofas',   'Modern',       TRUE),
    ('Обеденный стол Oak',       28500, 'images/furniture-3.jpg', 'Dining room', 'Tables',  'Classic',      TRUE),
    ('Комод Minimal',            19900, 'images/furniture-4.jpg', 'Hallway',     'Storage', 'Minimalism',   FALSE),
    ('Рабочее кресло Focus',     15400, 'images/furniture-5.jpg', 'Office',      'Chairs',  'Modern',       FALSE),
    ('Прикроватная тумба Luna',   6700, 'images/furniture-6.jpg', 'Bedroom',     'Storage', 'Scandinavian', FALSE),
    ('Журнальный столик Round',   8900, 'images/furniture-1.jpg', 'Living room', 'Tables',  'Scandinavian', FALSE),
    ('Барный стул Loft',          5400, 'images/furniture-2.jpg', 'Kitchen',     'Chairs',  'Loft',         FALSE),
    ('Кухонный остров Chef',     37900, 'images/furniture-3.jpg', 'Kitchen',     'Tables',  'Modern',       FALSE),
    ('Стул Classic',              4200, 'images/furniture-4.jpg', 'Dining room', 'Chairs',  'Classic',      FALSE),
    ('Письменный стол Work',     16800, 'images/furniture-5.jpg', 'Office',      'Tables',  'Minimalism',   FALSE),
    ('Кровать Dream',            41500, 'images/furniture-6.jpg', 'Bedroom',     'Beds',    'Classic',      FALSE),
    ('Консоль Entry',             9800, 'images/furniture-1.jpg', 'Hallway',     'Storage', 'Loft',         FALSE)
),
upd AS (
    UPDATE products p
    SET room = v.room, furniture_type = v.furniture_type,
        style = v.style, is_featured = v.is_featured
    FROM v
    WHERE p.name = v.name AND p.style IS NULL
    RETURNING p.id
)
INSERT INTO products (name, price, image, room, furniture_type, style, is_featured)
SELECT v.name, v.price, v.image, v.room, v.furniture_type, v.style, v.is_featured
FROM v
WHERE NOT EXISTS (SELECT 1 FROM products p WHERE p.name = v.name);
