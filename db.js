require('dotenv').config();
const sql = require('mssql');
const config = {
    server: process.env.DB_SERVER,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};
async function connectDB() {
    return await sql.connect(config);
}
module.exports = { sql, connectDB };