const fs = require('fs');
const mysql = require('mysql2/promise');
require('dotenv').config();

async function resetDB() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'localserve_user',
    password: process.env.DB_PASSWORD || 'localserve123',
    multipleStatements: true
  });

  try {
    const schema = fs.readFileSync('./schema.sql', 'utf8');
    await connection.query(schema);
    console.log('Database reset successfully.');
  } catch (err) {
    console.error('Error resetting database:', err);
  } finally {
    await connection.end();
  }
}

resetDB();
