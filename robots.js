const { sql, connectDB } = require('./db');
// Read robot configurations
async function getRobots(req, res, connect = connectDB) {
    try {
        const pool = await connect();

        const result = await pool.request()
            .query('SELECT * FROM RobotConfigurations');

        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: 'Database error'
        });
    }
}
// Create robot
async function createRobot(req, res, connect = connectDB) {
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
            message: 'Invalid robot details'
        });
    }
    try {
        const pool = await connect();
        await pool.request()
            .input('RobotName', sql.VarChar(100), RobotName.trim())
            .input('BatteryLevel', sql.Int, BatteryLevel)
            .input('FaultStatus', sql.Bit, FaultStatus)
            .query(`
                INSERT INTO RobotConfigurations
                (RobotName, BatteryLevel, FaultStatus)
                VALUES
                (@RobotName, @BatteryLevel, @FaultStatus)`);
        res.status(201).json({
            message: 'Robot created successfully'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Database error'
        });
    }
}
// Update robot
async function updateRobot(req, res, connect = connectDB) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            message: 'Invalid robot ID'
        });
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
            message: 'Invalid robot details'
        });
    }
    try {
        const pool = await connect();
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
                WHERE RobotID = @RobotID`);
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
            message: 'Database error'
        });
    }
}
// Delete robot
async function deleteRobot(req, res, connect = connectDB) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0 || id > 2147483647) {
        return res.status(400).json({
            message: 'Invalid robot ID'
        });
    }
    try {
        const pool = await connect();
        const result = await pool.request()
            .input('RobotID', sql.Int, id)
            .query(`
                DELETE FROM RobotConfigurations
                WHERE RobotID = @RobotID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Robot not found'
            });
        }
        res.json({
            message: 'Robot deleted successfully'
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(409).json({
                message: 'Robot has simulation results and cannot be deleted'
            });
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
}
module.exports = {
    getRobots,
    createRobot,
    updateRobot,
    deleteRobot
};