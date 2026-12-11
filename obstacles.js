const { sql, connectDB } = require('./db');
// Read room obstacles
async function getObstacles(req, res, connect = connectDB) {
    try {
        const pool = await connect();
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
            message: 'Database error'
        });
    }
}
// Create room obstacle
async function createObstacle(req, res, connect = connectDB) {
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
            message: 'Invalid obstacle details'
        });
    }
    try {
        const pool = await connect();
        const room = await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .query(`
                SELECT Width, Length
                FROM HospitalRooms
                WHERE RoomID = @RoomID`);
        if (room.recordset.length === 0) {
            return res.status(400).json({
                message: 'Selected room does not exist'
            });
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
            message: 'Obstacle created successfully'
        });
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                message: 'An obstacle already exists at this position'
            });
        }
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'
            });
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
}
// Update room obstacle
async function updateObstacle(req, res, connect = connectDB) {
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
            message: 'Invalid obstacle ID'
        });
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
            message: 'Invalid obstacle details'
        });
    }
    try {
        const pool = await connect();
        const room = await pool.request()
            .input('RoomID', sql.Int, RoomID)
            .query(`
                SELECT Width, Length
                FROM HospitalRooms
                WHERE RoomID = @RoomID`);
        if (room.recordset.length === 0) {
            return res.status(400).json({
                message: 'Selected room does not exist'
            });
        }
        const { Width, Length } = room.recordset[0];
        if (PositionX >= Width || PositionY >= Length) {
            return res.status(400).json({
                message: 'Obstacle position is outside room boundaries'
            });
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
                message: 'Obstacle not found'
            });
        }
        res.json({
            message: 'Obstacle updated successfully'
        });
    } catch (error) {
        if (error.number === 2627 || error.number === 2601) {
            return res.status(409).json({
                message: 'An obstacle already exists at this position'
            });
        }
        if (error.number === 547) {
            return res.status(400).json({
                message: 'Selected room does not exist'
            });
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
}
// Delete room obstacle
async function deleteObstacle(req, res, connect = connectDB) {
    const id = Number(req.params.id);
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid obstacle ID'
        });
    }
    try {
        const pool = await connect();
        const result = await pool.request()
            .input('ObstacleID', sql.Int, id)
            .query(`
                DELETE FROM RoomObstacles
                WHERE ObstacleID = @ObstacleID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Obstacle not found'
            });
        }
        res.json({
            message: 'Obstacle deleted successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Database error'
        });
    }
}
module.exports = {
    getObstacles,
    createObstacle,
    updateObstacle,
    deleteObstacle
};