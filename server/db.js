require('dotenv').config();
const { Pool } = require('pg');
const requiredEnv = [
    'DB_HOST',
    'DB_PORT',
    'DB_NAME',
    'DB_USER'
];
const missingEnv = requiredEnv.filter(
    key => !process.env[key]
);
if (missingEnv.length > 0) {
    throw new Error(
        `Не заданы переменные окружения: ${missingEnv.join(', ')}`
    );
}
const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
});
module.exports = pool;
