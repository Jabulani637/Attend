require('dotenv').config();
const mysql = require('mysql2/promise');

async function migrate() {
  console.log('Connecting to database...');
  const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });

  try {
    console.log('Running migration...');
    const queries = [
      "ALTER TABLE providers ADD COLUMN address VARCHAR(255);",
      "ALTER TABLE providers ADD COLUMN description TEXT;",
      "ALTER TABLE providers ADD COLUMN logo_url VARCHAR(255);",
      "ALTER TABLE providers ADD COLUMN banner_url VARCHAR(255);",
      "ALTER TABLE providers ADD COLUMN weekday_open TIME DEFAULT '09:00:00';",
      "ALTER TABLE providers ADD COLUMN weekday_close TIME DEFAULT '17:00:00';",
      "ALTER TABLE providers ADD COLUMN weekend_open TIME DEFAULT '10:00:00';",
      "ALTER TABLE providers ADD COLUMN weekend_close TIME DEFAULT '15:00:00';"
    ];

    for (const query of queries) {
      try {
        await pool.query(query);
        console.log(`Executed: ${query}`);
      } catch (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
          console.log(`Column already exists, skipping: ${query}`);
        } else {
          console.error(`Error executing ${query}:`, err.message);
        }
      }
    }
    
    console.log('Migration completed successfully.');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await pool.end();
  }
}

migrate();
