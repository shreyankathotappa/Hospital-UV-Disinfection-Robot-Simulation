const test = require('node:test');
const assert = require('node:assert/strict');
const {
    getRobots,
    createRobot,
    updateRobot,
    deleteRobot
} = require('./robots');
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
const robot = {
    RobotName: 'Test Robot',
    BatteryLevel: 100,
    FaultStatus: false
};
// Create
test('Create robot', async () => {
    await check(
        createRobot,
        { body: robot },
        [{}],
        201,
        { message: 'Robot created successfully' }
    );
});
// Read
test('Read robots', async () => {
    const robots = [{ RobotID: 1, ...robot }];
    await check(
        getRobots,
        {},
        [{ recordset: robots }],
        200,
        robots
    );
});
// Update
test('Update robot', async () => {
    await check(
        updateRobot,
        {
            params: { id: '1' },
            body: robot
        },
        [{ rowsAffected: [1] }],
        200,
        { message: 'Robot updated successfully' }
    );
});
// Delete
test('Delete robot', async () => {
    await check(
        deleteRobot,
        { params: { id: '1' } },
        [{ rowsAffected: [1] }],
        200,
        { message: 'Robot deleted successfully' }
    );
});
// Invalid battery
test('Invalid robot battery level', async () => {
    await check(
        createRobot,
        { body: { ...robot, BatteryLevel: 110 } },
        [],
        400,
        { message: 'Invalid robot details' }
    );
});
// Invalid fault status
test('Invalid robot fault status', async () => {
    await check(
        createRobot,
        { body: { ...robot, FaultStatus: 'false' } },
        [],
        400,
        { message: 'Invalid robot details' }
    );
});