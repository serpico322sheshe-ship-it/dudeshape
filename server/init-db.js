// Создаёт таблицы и выполняет SQL-команды из schema.sql.
// Запуск: npm run init-db
const fs = require('fs');
const path = require('path');
const pool = require('./db');
async function init() {
    try {
        const sql = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );
        await pool.query(sql);
        console.log('База данных успешно подготовлена.');
    } catch (error) {
        console.error(
            'Не удалось подготовить базу данных:',
            error.message
        );
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}
init();
