const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getObstacles,
    createObstacle,
    updateObstacle,
    deleteObstacle
} = require('./obstacles');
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
const obstacle = {
    RoomID: 1,
    ObstacleName: 'Hospital Bed',
    PositionX: 2,
    PositionY: 2
};
const room = {
    recordset: [{ Width: 8, Length: 8 }]
};
// Create
test('Create obstacle', async () => {
    await check(
        createObstacle,
        { body: obstacle },
        [room, {}],
        201,
        { message: 'Obstacle created successfully' }
    );
});
// Read
test('Read obstacles', async () => {
    const obstacles = [{ ObstacleID: 1, ...obstacle }];
    await check(
        getObstacles,
        {},
        [{ recordset: obstacles }],
        200,
        obstacles
    );
});
// Update
test('Update obstacle', async () => {
    await check(
        updateObstacle,
        {
            params: { id: '1' },
            body: obstacle
        },
        [room, { rowsAffected: [1] }],
        200,
        { message: 'Obstacle updated successfully' }
    );
});
// Delete
test('Delete obstacle', async () => {
    await check(
        deleteObstacle,
        { params: { id: '1' } },
        [{ rowsAffected: [1] }],
        200,
        { message: 'Obstacle deleted successfully' }
    );
});
// Invalid coordinates
test('Invalid obstacle coordinates', async () => {
    await check(
        createObstacle,
        { body: { ...obstacle, PositionX: -1 } },
        [],
        400,
        { message: 'Invalid obstacle details' }
    );
});
// Room boundary validation
test('Obstacle outside room boundaries', async () => {
    await check(
        createObstacle,
        { body: { ...obstacle, PositionX: 8 } },
        [room],
        400,
        { message: 'Obstacle position is outside room boundaries' }
    );
});