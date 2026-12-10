require('dotenv').config();
const express = require('express');
const { connectDB } = require('./db');
const app = express();
app.use(express.json());
app.get('/', (req, res) => {
    res.send('Hospital UV Disinfection Robot API is running');
});
app.get('/api/rooms', async (req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query(
            'SELECT * FROM HospitalRooms'
        );

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({ message: 'Database error' });
    }
});
app.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT);
});