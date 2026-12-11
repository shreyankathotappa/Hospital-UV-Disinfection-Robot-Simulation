const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getRequests,
    createRequest,
    updateRequest,
    deleteRequest
} = require('./requests');
// Mock database and response
async function check(fn, req, results, status, expected) {
    const connect = async () => ({
        request() {
            return {
                input() {
                    return this;
                },
                async query() {
                    return results.shift();
                }
            };
        }
    });
    const res = {
        statusCode: 200,
        body: null,
        status(code) {
            this.statusCode = code;
            return this;
        },
        json(data) {
            this.body = data;
            return this;
        }
    };
    await fn(req, res, connect);
    assert.equal(res.statusCode, status);
    assert.deepEqual(res.body, expected);
}
// Create
test('Create disinfection request', async () => {
    await check(
        createRequest,
        { body: { RoomID: 1 } },
        [{}],
        201,
        { message: 'Disinfection request created successfully' }
    );
});
// Read
test('Read disinfection requests', async () => {
    const requests = [
        { RequestID: 1, RoomID: 1, Status: 'Pending' }
    ];
    await check(
        getRequests,
        {},
        [{ recordset: requests }],
        200,
        requests
    );
});
// Update
test('Update disinfection request', async () => {
    await check(
        updateRequest,
        {
            params: { id: '1' },
            body: { RoomID: 2, Status: 'In Progress' }
        },
        [{ rowsAffected: [1] }],
        200,
        { message: 'Disinfection request updated successfully' }
    );
});
// Delete
test('Delete disinfection request', async () => {
    await check(
        deleteRequest,
        { params: { id: '1' } },
        [{ rowsAffected: [1] }],
        200,
        { message: 'Disinfection request deleted successfully' }
    );
});
// Invalid status
test('Invalid disinfection request status', async () => {
    await check(
        updateRequest,
        {
            params: { id: '1' },
            body: { RoomID: 1, Status: 'Invalid' }
        },
        [],
        400,
        { message: 'Invalid disinfection request details' }
    );
});
// Protect requests with simulation results
test('Prevent updating request with simulation results', async () => {
    await check(
        updateRequest,
        {
            params: { id: '1' },
            body: { RoomID: 1, Status: 'Pending' }
        },
        [
            { rowsAffected: [0] },
            { recordset: [{ RequestID: 1 }] }
        ],
        409,
        {
            message: 'Request has simulation results and cannot be updated'
        }
    );
});