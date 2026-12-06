
require('dotenv').config();

const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
});

const connectDB = async () => {
    try {
        await pool.query('SELECT 1');
        console.log("Connected to Neon PostgreSQL!");
        return pool;
    } catch (err) {
        console.log("Database connection failed:", err.message);
        throw err;
    }
};

module.exports = { pool, connectDB };
