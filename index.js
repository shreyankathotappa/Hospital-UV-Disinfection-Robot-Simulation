require('dotenv').config();
const express = require('express');
const { sql, connectDB } = require('./db');
const { runSimulation } = require('./simulation');
const { checkHoliday } = require('./holiday');
const { getRooms, createRoom, updateRoom, deleteRoom } = require('./rooms');
const { getRequests, createRequest, updateRequest, deleteRequest } = require('./requests');
const { getObstacles, createObstacle, updateObstacle, deleteObstacle } = require('./obstacles');
const { getRobots, createRobot, updateRobot, deleteRobot } = require('./robots');
const app = express();
app.use(express.json());
app.use(express.static('public'));
app.get('/', (req, res) => {
    res.send('Hospital UV Disinfection Robot API is running');
});
app.get('/api/rooms', (req, res) => getRooms(req, res));
app.post('/api/rooms', (req, res) => createRoom(req, res));
app.put('/api/rooms/:id', (req, res) => updateRoom(req, res));
app.delete('/api/rooms/:id', (req, res) => deleteRoom(req, res));
// Disinfection Requests CRUD
app.get('/api/requests', (req, res) => getRequests(req, res));
app.post('/api/requests', (req, res) => createRequest(req, res));
app.put('/api/requests/:id', (req, res) => updateRequest(req, res));
app.delete('/api/requests/:id', (req, res) => deleteRequest(req, res));
// Room Obstacles CRUD
app.get('/api/obstacles', (req, res) => getObstacles(req, res));
app.post('/api/obstacles', (req, res) => createObstacle(req, res));
app.put('/api/obstacles/:id', (req, res) => updateObstacle(req, res));
app.delete('/api/obstacles/:id', (req, res) => deleteObstacle(req, res));
// Robot Configurations CRUD
app.get('/api/robots', (req, res) => getRobots(req, res));
app.post('/api/robots', (req, res) => createRobot(req, res));
app.put('/api/robots/:id', (req, res) => updateRobot(req, res));
app.delete('/api/robots/:id', (req, res) => deleteRobot(req, res));
// Run robot simulation
app.post('/api/simulation', async (req, res) => {
    const { RequestID, RobotID } = req.body || {};
    if (
        !Number.isInteger(RequestID) || RequestID <= 0 ||
        !Number.isInteger(RobotID) || RobotID <= 0 ||
        RequestID > 2147483647 || RobotID > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid request or robot ID'});
    }
    let transaction;
    try {
        const pool = await connectDB();
        transaction = new sql.Transaction(pool);
        await transaction.begin();
        // Get request and room details
        const request = await transaction.request()
            .input('RequestID', sql.Int, RequestID)
            .query(`
                SELECT D.*, H.Width, H.Length
                FROM DisinfectionRequests D
                WITH (UPDLOCK, HOLDLOCK)
                INNER JOIN HospitalRooms H
                ON D.RoomID = H.RoomID
                WHERE D.RequestID = @RequestID`);
        if (request.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({
                message: 'Disinfection request not found'
            });
        }
        const room = request.recordset[0];
        if (room.Status !== 'Pending') {
            await transaction.rollback();
            return res.status(409).json({
                message: 'Only pending requests can be simulated'
            });
        }
        // Get robot details
        const robots = await transaction.request()
            .input('RobotID', sql.Int, RobotID)
            .query(`
                SELECT * FROM RobotConfigurations
                WITH (UPDLOCK, HOLDLOCK)
                WHERE RobotID = @RobotID`);
        if (robots.recordset.length === 0) {
            await transaction.rollback();
            return res.status(404).json({
                message: 'Robot not found'
            });
        }
        const robot = robots.recordset[0];
        // Get room obstacles
        const obstacles = await transaction.request()
            .input('RoomID', sql.Int, room.RoomID)
            .query(`
                SELECT * FROM RoomObstacles
                WHERE RoomID = @RoomID`);
        // Run simulation
        const result = runSimulation(
            room,
            obstacles.recordset,
            robot
        );
        if (!result.started) {
            await transaction.rollback();

            return res.status(400).json({
                message: result.message
            });
        }
        // Save simulation results
        await transaction.request()
            .input('RequestID', sql.Int, RequestID)
            .input('RobotID', sql.Int, RobotID)
            .input('RemainingBattery', sql.Int,
                result.remainingBattery)
            .input('UVCoverage', sql.Decimal(5, 2),
                result.uvCoverage)
            .input('Outcome', sql.VarChar(20), result.outcome)
            .query(`
                INSERT INTO SimulationResults
                (RequestID, RobotID, RemainingBattery,
                 UVCoverage, Outcome)
                VALUES
                (@RequestID, @RobotID, @RemainingBattery,
                 @UVCoverage, @Outcome)`);
        // Update request status
        await transaction.request()
            .input('RequestID', sql.Int, RequestID)
            .input('Status', sql.VarChar(20), result.outcome)
            .query(`
                UPDATE DisinfectionRequests
                SET Status = @Status
                WHERE RequestID = @RequestID`);
        // Update robot battery
        await transaction.request()
            .input('RobotID', sql.Int, RobotID)
            .input('BatteryLevel', sql.Int,
                result.remainingBattery)
            .query(`
                UPDATE RobotConfigurations
                SET BatteryLevel = @BatteryLevel
                WHERE RobotID = @RobotID`);
        await transaction.commit();
        res.status(201).json(result);
    } catch (error) {
        if (transaction) {
            try {
                await transaction.rollback();
            } catch (rollbackError) {
                console.log(rollbackError.message);
            }
        }
        console.log(error.message);
        res.status(500).json({
            message: 'Simulation failed'
        });
    }
});
// Retrieve simulation history
app.get('/api/results', async (req, res) => {
    try {
        const pool = await connectDB();
        const result = await pool.request().query(`
            SELECT S.*, H.RoomName, R.RobotName
            FROM SimulationResults S
            INNER JOIN DisinfectionRequests D
            ON S.RequestID = D.RequestID
            INNER JOIN HospitalRooms H
            ON D.RoomID = H.RoomID
            INNER JOIN RobotConfigurations R
            ON S.RobotID = R.RobotID
            ORDER BY S.SimulationDate DESC`);
        res.json(result.recordset);
    } catch (error) {
        res.status(500).json({
            message: 'Database error'
        });
    }
});
app.get('/api/holidays/:date', async (req, res) => {
    const date = req.params.date;
    const selectedDate = new Date(date);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        isNaN(selectedDate.getTime()) ||
        selectedDate.toISOString().substring(0, 10) !== date) {
        return res.status(400).json({
            message: 'Please enter a valid date'
        });
    }
    try {
        const message = await checkHoliday(date);
        res.json({ message });
    } catch (err) {
        res.status(503).json({
            message: 'Holiday service unavailable'
        });
    }
});
app.listen(process.env.PORT, () => {
    console.log('Server running on port ' + process.env.PORT);
});