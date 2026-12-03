const sql = require('mssql/msnodesqlv8');
require('dotenv').config();

const config = {
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,

    driver: 'ODBC Driver 18 for SQL Server',

    options: {
        trustedConnection: true,
        trustServerCertificate: true
    }
};

const connectDB = async () => {
    try {
        const pool = await sql.connect(config);
        console.log("Connected to SQL Server!");
        return pool;
    }
    catch (err) {
        console.log("Database connection failed:", err.message);
        throw err;
    }
};

module.exports = { sql, connectDB };