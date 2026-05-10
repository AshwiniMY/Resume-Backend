const { Client } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

async function resetPassword() {
  const client = new Client({
    host: process.env.DATABASE_HOST,
    port: process.env.DATABASE_PORT,
    database: process.env.DATABASE_NAME,
    user: process.env.DATABASE_USERNAME,
    password: process.env.DATABASE_PASSWORD,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to database');

    const newPassword = 'Admin@123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Try both gmail and gamil just in case of a typo during registration
    const emails = ['ashwinimyaraguppi@gamil.com', 'ashwinimyaraguppi@gmail.com'];
    
    for (const email of emails) {
      const res = await client.query(
        'UPDATE admin_users SET password = $1 WHERE email = $2 RETURNING email',
        [hashedPassword, email]
      );

      if (res.rowCount > 0) {
        console.log(`✅ Success! Password for ${res.rows[0].email} has been reset to: Admin@123`);
        return;
      }
    }

    console.log('❌ Error: No admin user found with that email.');
  } catch (err) {
    console.error('Database error:', err);
  } finally {
    await client.end();
  }
}

resetPassword();
