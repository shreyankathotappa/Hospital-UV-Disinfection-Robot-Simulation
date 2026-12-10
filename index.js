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
// Disinfection Requests CRUD
// Read disinfection requests
app.get('/api/requests', async (req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query(`
            SELECT
                D.RequestID,
                D.RoomID,
                H.RoomName,
                D.RequestDate,
                D.Status
            FROM DisinfectionRequests D
            INNER JOIN HospitalRooms H
                ON D.RoomID = H.RoomID`);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Create disinfection request
app.post('/api/requests', async (req, res) => {
    const { RoomID } = req.body || {};
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid room ID'});
    }
    try {
        const pool = await connectDB();
        await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .query(`
                INSERT INTO DisinfectionRequests
                (RoomID, Status)
                VALUES (@RoomID, 'Pending')`);
        res.status(201).json({
            message: 'Disinfection request created successfully'
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
});
// Update disinfection request
app.put('/api/requests/:id', async (req, res) => {
    const id = Number(req.params.id);
    const { RoomID, Status } = req.body || {};
    const validStatuses = [
        'Pending',
        'In Progress',
        'Completed',
        'Failed'
    ];
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid request ID'});
    }
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647 ||
        !validStatuses.includes(Status)
    ) {
        return res.status(400).json({
            message: 'Invalid disinfection request details'});
    }
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('RequestID', sql.Int, id)
            .input('RoomID', sql.Int, RoomID)
            .input('Status', sql.VarChar(20), Status)
            .query(`
                UPDATE DisinfectionRequests
                SET RoomID = @RoomID,
                    Status = @Status
                WHERE RequestID = @RequestID
                AND NOT EXISTS (
                    SELECT 1 FROM SimulationResults
                    WHERE RequestID = @RequestID)`);
        if (result.rowsAffected[0] === 0) {
            const request = await pool.request()
                .input('RequestID', sql.Int, id)
                .query(`
                    SELECT RequestID
                    FROM DisinfectionRequests
                    WHERE RequestID = @RequestID`);
            if (request.recordset.length === 0) {
                return res.status(404).json({
                    message: 'Disinfection request not found'});
            }
            return res.status(409).json({
                message: 'Request has simulation results and cannot be updated'});
        }
        res.json({
            message: 'Disinfection request updated successfully'});
    } catch (error) {
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
// Delete disinfection request
app.delete('/api/requests/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid request ID'});
    }
    try {
        const pool = await connectDB();

        const result = await pool.request()
            .input('RequestID', sql.Int, id)
            .query(`
                DELETE FROM DisinfectionRequests
                WHERE RequestID = @RequestID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Disinfection request not found'});
        }
        res.json({
            message: 'Disinfection request deleted successfully'});
    } catch (error) {
        if (error.number === 547) {
            return res.status(409).json({
                message: 'Request has simulation results and cannot be deleted'
            });
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
// Room Obstacles CRUD
// Read room obstacles
app.get('/api/obstacles', async (req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query(`
            SELECT
                O.ObstacleID,
                O.RoomID,
                H.RoomName,
                O.ObstacleName,
                O.PositionX,
                O.PositionY
            FROM RoomObstacles O
            INNER JOIN HospitalRooms H
                ON O.RoomID = H.RoomID`);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Create room obstacle
app.post('/api/obstacles', async (req, res) => {
    const {
        RoomID,
        ObstacleName,
        PositionX,
        PositionY
    } = req.body || {};
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647 ||
        typeof ObstacleName !== 'string' ||
        !ObstacleName.trim() ||
        ObstacleName.length > 100 ||
        !Number.isInteger(PositionX) ||
        !Number.isInteger(PositionY) ||
        PositionX < 0 ||
        PositionY < 0
    ) {
        return res.status(400).json({
            message: 'Invalid obstacle details'});
    }
    try {
        const pool = await connectDB();
        const room = await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .query(`
                SELECT Width, Length
                FROM HospitalRooms
                WHERE RoomID = @RoomID`);
        if (room.recordset.length === 0) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        const { Width, Length } = room.recordset[0];
        if (PositionX >= Width || PositionY >= Length) {
            return res.status(400).json({
                message: 'Obstacle position is outside room boundaries'
            });
        }
        await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .input('ObstacleName', sql.VarChar(100), ObstacleName)
            .input('PositionX', sql.Int, PositionX)
            .input('PositionY', sql.Int, PositionY)
            .query(`
                INSERT INTO RoomObstacles
                (RoomID, ObstacleName, PositionX, PositionY)
                VALUES
                (@RoomID, @ObstacleName, @PositionX, @PositionY)`);
        res.status(201).json({
            message: 'Obstacle created successfully'});
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                message: 'An obstacle already exists at this position'});
        }
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
// Update room obstacle
app.put('/api/obstacles/:id', async (req, res) => {
    const id = Number(req.params.id);
    const {
        RoomID,
        ObstacleName,
        PositionX,
        PositionY
    } = req.body || {};
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid obstacle ID'});
    }
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647 ||
        typeof ObstacleName !== 'string' ||
        !ObstacleName.trim() ||
        ObstacleName.length > 100 ||
        !Number.isInteger(PositionX) ||
        !Number.isInteger(PositionY) ||
        PositionX < 0 ||
        PositionY < 0
    ) {
        return res.status(400).json({
            message: 'Invalid obstacle details'});
    }
    try {
        const pool = await connectDB();
        const room = await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .query(`
                SELECT Width, Length
                FROM HospitalRooms
                WHERE RoomID = @RoomID`);
        if (room.recordset.length === 0) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        const { Width, Length } = room.recordset[0];
        if (PositionX >= Width || PositionY >= Length) {
            return res.status(400).json({
                message: 'Obstacle position is outside room boundaries'});
        }
        const result = await pool.request()
            .input('ObstacleID', sql.Int, id)
            .input('RoomID', sql.Int, RoomID)
            .input('ObstacleName', sql.VarChar(100), ObstacleName)
            .input('PositionX', sql.Int, PositionX)
            .input('PositionY', sql.Int, PositionY)
            .query(`
                UPDATE RoomObstacles
                SET RoomID = @RoomID,
                    ObstacleName = @ObstacleName,
                    PositionX = @PositionX,
                    PositionY = @PositionY
                WHERE ObstacleID = @ObstacleID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Obstacle not found'});
        }
        res.json({
            message: 'Obstacle updated successfully'});
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                message: 'An obstacle already exists at this position'});
        }
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'});
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
// Delete room obstacle
app.delete('/api/obstacles/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid obstacle ID'});
    }
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('ObstacleID', sql.Int, id)
            .query(`
                DELETE FROM RoomObstacles
                WHERE ObstacleID = @ObstacleID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Obstacle not found'});
        }
        res.json({
            message: 'Obstacle deleted successfully'});
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Robot Configurations - GET
app.get('/api/robots', async (req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .query('SELECT * FROM RobotConfigurations');
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Robot Configurations - POST
app.post('/api/robots', async (req, res) => {
    const { RobotName, BatteryLevel, FaultStatus } = req.body || {};
    if (
        typeof RobotName !== 'string' ||
        RobotName.trim() === '' ||
        RobotName.length > 100 ||
        !Number.isInteger(BatteryLevel) ||
        BatteryLevel < 0 ||
        BatteryLevel > 100 ||
        typeof FaultStatus !== 'boolean'
    ) {
        return res.status(400).json({
            message: 'Invalid robot details'});
    }
    try {
        const pool = await connectDB();
        await pool.request()
            .input('RobotName', sql.VarChar(100), RobotName.trim())
            .input('BatteryLevel', sql.Int, BatteryLevel)
            .input('FaultStatus', sql.Bit, FaultStatus)
            .query(`
                INSERT INTO RobotConfigurations
                (RobotName, BatteryLevel, FaultStatus)
                VALUES
                (@RobotName, @BatteryLevel, @FaultStatus)
            `);
        res.status(201).json({
            message: 'Robot created successfully'});
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Robot Configurations - PUT
app.put('/api/robots/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            message: 'Invalid robot ID'});
    }
    const { RobotName, BatteryLevel, FaultStatus } = req.body || {};
    if (
        typeof RobotName !== 'string' ||
        RobotName.trim() === '' ||
        RobotName.length > 100 ||
        !Number.isInteger(BatteryLevel) ||
        BatteryLevel < 0 ||
        BatteryLevel > 100 ||
        typeof FaultStatus !== 'boolean'
    ) {
        return res.status(400).json({
            message: 'Invalid robot details'});
    }
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('RobotID', sql.Int, id)
            .input('RobotName', sql.VarChar(100), RobotName.trim())
            .input('BatteryLevel', sql.Int, BatteryLevel)
            .input('FaultStatus', sql.Bit, FaultStatus)
            .query(`
                UPDATE RobotConfigurations
                SET RobotName = @RobotName,
                    BatteryLevel = @BatteryLevel,
                    FaultStatus = @FaultStatus
                WHERE RobotID = @RobotID
            `);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Robot not found'
            });
        }
        res.json({
            message: 'Robot updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Database error'});
    }
});
// Robot Configurations - DELETE
app.delete('/api/robots/:id', async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            message: 'Invalid robot ID'});
    }
    try {
        const pool = await connectDB();
        const result = await pool.request()
            .input('RobotID', sql.Int, id)
            .query(`
                DELETE FROM RobotConfigurations
                WHERE RobotID = @RobotID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Robot not found'});
        }
        res.json({
            message: 'Robot deleted successfully'});
    } catch (error) {
        if (error.number === 547) {
            return res.status(409).json({
                message: 'Robot has simulation results and cannot be deleted'});
        }
        res.status(500).json({
            message: 'Database error'});
    }
});
app.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT);
});