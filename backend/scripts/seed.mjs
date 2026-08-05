import pg from 'pg';

const { Client } = pg;
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) throw new Error('DATABASE_URL is required');

const client = new Client({ connectionString: databaseUrl });

async function seed() {
  await client.connect();
  await client.query('BEGIN');
  
  try {
    // Check if seeded
    const usersCount = await client.query('SELECT count(*) FROM iam.users WHERE email = $1', ['seed@local']);
    if (usersCount.rows[0].count > 0) {
      console.log('Database is already seeded.');
      await client.query('ROLLBACK');
      return;
    }

    // Insert mock user
    const userResult = await client.query(
      `INSERT INTO iam.users (phone_e164, email, status, phone_verified_at) 
       VALUES ('+254000000000', 'seed@local', 'active', now()) RETURNING id`
    );
    const userId = userResult.rows[0].id;

    // Insert mock businesses
    const b1Result = await client.query(
      `INSERT INTO business.businesses (primary_owner_user_id, legal_name, trading_name, status, current_trust_level) 
       VALUES ($1, 'Nairobi Mobile Hub Ltd', 'Nairobi Mobile Hub', 'approved', 4) RETURNING id`,
      [userId]
    );
    const b1Id = b1Result.rows[0].id;

    const b2Result = await client.query(
      `INSERT INTO business.businesses (primary_owner_user_id, legal_name, trading_name, status, current_trust_level) 
       VALUES ($1, 'Sound & Vision Kenya Ltd', 'Sound & Vision Kenya', 'approved', 3) RETURNING id`,
      [userId]
    );
    const b2Id = b2Result.rows[0].id;

    const b3Result = await client.query(
      `INSERT INTO business.businesses (primary_owner_user_id, legal_name, trading_name, status, current_trust_level) 
       VALUES ($1, 'Home & Office Direct Ltd', 'Home & Office Direct', 'approved', 5) RETURNING id`,
      [userId]
    );
    const b3Id = b3Result.rows[0].id;

    // Insert mock products
    await client.query(
      `INSERT INTO catalog.products (id, business_id, title, description, price_minor, stock_quantity, status)
       VALUES 
       ('00000000-0000-0000-0000-000000000001', $1, 'Samsung Galaxy S25 256GB', 'Official Kenya-stock smartphone with verified warranty documentation. Delivery is protected by escrow until you inspect your order.', 118999, 10, 'published'),
       ('00000000-0000-0000-0000-000000000002', $2, 'Sony WH-1000XM5 Noise Cancelling Headphones', 'Genuine noise cancelling headphones from a verified audio retailer. Escrow and tracked delivery included.', 42999, 15, 'published'),
       ('00000000-0000-0000-0000-000000000003', $3, 'Ergonomic Mesh Office Chair', 'A durable ergonomic chair from a Trusted Merchant with an excellent delivery record.', 24999, 5, 'published')
      `,
      [b1Id, b2Id, b3Id]
    );

    await client.query('COMMIT');
    console.log('Database seeded successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Failed to seed:', err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

seed();
