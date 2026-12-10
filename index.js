require('dotenv').config();
const express = require('express');
const { sql, connectDB } = require('./db');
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
app.post('/api/rooms', async (req, res) => {
    const { RoomName, RoomType, Width, Length } = req.body || {};
    if (
        typeof RoomName !== 'string' ||
        !RoomName.trim() ||
        RoomName.length > 100 ||
        typeof RoomType !== 'string' ||
        !RoomType.trim() ||
        RoomType.length > 50 ||
        !Number.isInteger(Width) ||
        !Number.isInteger(Length) ||
        Width <= 0 ||
        Length <= 0 ||
        Width > 50 ||
        Length > 50
    ) {
        return res.status(400).json({
            message: 'Please enter valid room details'
        });
    }
    try {
        const pool = await connectDB();
        await pool.request()
            .input('RoomName', sql.VarChar(100), RoomName)
            .input('RoomType', sql.VarChar(50), RoomType)
            .input('Width', sql.Int, Width)
            .input('Length', sql.Int, Length)
            .query(`
                INSERT INTO HospitalRooms
                (RoomName, RoomType, Width, Length)
                VALUES (@RoomName, @RoomType, @Width, @Length)`);
        res.status(201).json({
            message: 'Room created successfully'});
    } catch (error) {
        res.status(500).json({
            message: 'Database error'
        });
    }
});
app.put('/api/rooms/:id', async (req, res) => {
    const id = Number(req.params.id);
if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
    return res.status(400).json({
        message: 'Invalid room ID'
    });
}
    const { RoomName, RoomType, Width, Length } = req.body || {};
    if (
        typeof RoomName !== 'string' ||
        !RoomName.trim() ||
        RoomName.length > 100 ||
        typeof RoomType !== 'string' ||
        !RoomType.trim() ||
        RoomType.length > 50 ||
        !Number.isInteger(Width) ||
        !Number.isInteger(Length) ||
       Width <= 0 ||
       Length <= 0 ||
       Width > 50 ||
       Length > 50
    ) {
        return res.status(400).json({
            message: 'Please enter valid room details'});
    }
    try {
        const pool = await connectDB();
        const obstacles = await pool.request()
    .input('RoomID', sql.Int, id)
    .input('Width', sql.Int, Width)
    .input('Length', sql.Int, Length)
    .query(`
        SELECT ObstacleID FROM RoomObstacles
        WHERE RoomID = @RoomID
        AND (PositionX >= @Width OR PositionY >= @Length)`);

if (obstacles.recordset.length > 0) {
    return res.status(409).json({
        message: 'Room dimensions cannot exclude existing obstacles'});
}
        const result = await pool.request()
            .input('RoomID', sql.Int, id)
            .input('RoomName', sql.VarChar(100), RoomName)
            .input('RoomType', sql.VarChar(50), RoomType)
            .input('Width', sql.Int, Width)
            .input('Length', sql.Int, Length)
            .query(`
                UPDATE HospitalRooms
                SET RoomName = @RoomName,
                    RoomType = @RoomType,
                    Width = @Width,
                    Length = @Length
                WHERE RoomID = @RoomID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Room not found'
            });
        }
        res.json({
            message: 'Room updated successfully'});
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
app.delete('/api/rooms/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            message: 'Invalid room ID'});
    }
    try {
        const pool = await connectDB();

        const result = await pool.request()
            .input('RoomID', sql.Int, id)
            .query(`
                DELETE FROM HospitalRooms
                WHERE RoomID = @RoomID`);

        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Room not found'});
        }
        res.json({
            message: 'Room deleted successfully'});
    } catch (error) {
        if (error.number === 547) {
            return res.status(409).json({
                message: 'Room has related records and cannot be deleted'
            });
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
app.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT);
});