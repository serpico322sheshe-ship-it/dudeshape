
require('dotenv').config();

const { Pool } = require('pg');

let poolConfig;

if (process.env.DATABASE_URL) {
    // Подключение к Neon
    poolConfig = {
        connectionString: process.env.DATABASE_URL
    };
} else {
    // Запасное подключение к локальной PostgreSQL
    const requiredEnv = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER'];

    const missingEnv = requiredEnv.filter(key => !process.env[key]);

    if (missingEnv.length > 0) {
        throw new Error(
            `Не заданы переменные окружения: ${missingEnv.join(', ')}`
        );
    }

    poolConfig = {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD
    };
}

const pool = new Pool(poolConfig);

module.exports = pool;
