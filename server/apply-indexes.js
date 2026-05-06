const mysql = require('mysql2/promise');
require('dotenv').config();

async function applyIndexes() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'localserve_user',
    password: process.env.DB_PASSWORD || 'localserve123',
    database: process.env.DB_NAME || 'localserve',
  });

  const queries = [
    "CREATE INDEX idx_users_location ON users(location)",
    "CREATE INDEX idx_providers_category ON providers(category)",
    "CREATE INDEX idx_providers_business_name ON providers(business_name)",
    "CREATE INDEX idx_services_provider_id ON services(provider_id)",
    "CREATE INDEX idx_portfolio_provider_id ON portfolio_items(provider_id)",
    "CREATE INDEX idx_bookings_client_id ON bookings(client_id)",
    "CREATE INDEX idx_bookings_provider_id ON bookings(provider_id)"
  ];

  for (const q of queries) {
    try {
      await connection.query(q);
      console.log(`Executed: ${q}`);
    } catch (e) {
      if (e.code === 'ER_DUP_KEYNAME') {
        console.log(`Index already exists, skipping: ${q}`);
      } else {
        console.error(`Error executing ${q}:`, e.message);
      }
    }
  }

  await connection.end();
  console.log('Indexes applied.');
}

applyIndexes();
