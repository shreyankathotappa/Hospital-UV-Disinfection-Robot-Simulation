const { sql, connectDB } = require('./db');
// Read disinfection requests
async function getRequests(req, res, connect = connectDB) {
    try {
        const pool = await connect();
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
            message: 'Database error'
        });
    }
}
// Create disinfection request
async function createRequest(req, res, connect = connectDB) {
    const { RoomID } = req.body || {};
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid room ID'
        });
    }
    try {
        const pool = await connect();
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
                message: 'Selected room does not exist'
            });
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
}
// Update disinfection request
async function updateRequest(req, res, connect = connectDB) {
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
            message: 'Invalid request ID'
        });
    }
    if (
        !Number.isInteger(RoomID) ||
        RoomID <= 0 ||
        RoomID > 2147483647 ||
        !validStatuses.includes(Status)
    ) {
        return res.status(400).json({
            message: 'Invalid disinfection request details'
        });
    }
    try {
        const pool = await connect();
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
                    message: 'Disinfection request not found'
                });
            }
            return res.status(409).json({
                message: 'Request has simulation results and cannot be updated'
            });
        }
        res.json({
            message: 'Disinfection request updated successfully'
        });
    } catch (error) {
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
// Delete disinfection request
async function deleteRequest(req, res, connect = connectDB) {
    const id = Number(req.params.id);
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: 'Invalid request ID'
        });
    }
    try {
        const pool = await connect();
        const result = await pool.request()
            .input('RequestID', sql.Int, id)
            .query(`
                DELETE FROM DisinfectionRequests
                WHERE RequestID = @RequestID`);
        if (result.rowsAffected[0] === 0) {
            return res.status(404).json({
                message: 'Disinfection request not found'
            });
        }
        res.json({
            message: 'Disinfection request deleted successfully'
        });
    } catch (error) {
        if (error.number === 547) {
            return res.status(409).json({
                message: 'Request has simulation results and cannot be deleted'
            });
        }
        res.status(500).json({
            message: 'Database error'
        });
    }
}
module.exports = {
    getRequests,
    createRequest,
    updateRequest,
    deleteRequest
};