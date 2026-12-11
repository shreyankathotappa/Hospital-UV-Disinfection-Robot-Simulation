const test = require('node:test');
const assert = require('node:assert/strict');
const { getRooms, createRoom, updateRoom, deleteRoom } = require('./rooms');
// Common test function
async function check(fn, req, results, status, expected) {
    const db = async () => ({
        request: () => ({
            input() { return this; },
            query: async () => results.shift()
        })
    });
    const res = {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(data) { this.body = data; }
    };
    await fn(req, res, db);
    assert.equal(res.statusCode, status);
    assert.deepEqual(res.body, expected);
}
const room = { RoomName: 'Test Ward', RoomType: 'General Ward', Width: 7, Length: 8 };
const req = { params: { id: '1' }, body: room };
const success = { rowsAffected: [1] };
test('Create room', () => check(createRoom, req, [success],
    201, { message: 'Room created successfully' }));
test('Read rooms', () => check(getRooms, {}, [{ recordset: [room] }],
    200, [room]));
test('Update room', () => check(updateRoom, req, [{ recordset: [] }, success],
    200, { message: 'Room updated successfully' }));
test('Delete room', () => check(deleteRoom, req, [success],
    200, { message: 'Room deleted successfully' }));
test('Invalid dimensions', () => check(createRoom, { body: { ...room, Width: -5 } }, [],
    400, { message: 'Please enter valid room details' }));
test('Room not found', () => check(deleteRoom, req, [{ rowsAffected: [0] }],
    404, { message: 'Room not found' }));