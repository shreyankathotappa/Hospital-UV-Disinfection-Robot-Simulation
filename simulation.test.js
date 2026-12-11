const test = require('node:test');
const assert = require('node:assert/strict');
const { runSimulation } = require('./simulation');
const room = { Width: 3, Length: 3 };
const robot = { BatteryLevel: 100, FaultStatus: false };
test('Robot with sufficient battery', () => {
    const result = runSimulation(room, [], robot);
    assert.equal(result.started, true);
});
test('Robot with low battery', () => {
    const result = runSimulation(room, [], {
        BatteryLevel: 15,
        FaultStatus: false
    });
    assert.equal(result.started, false);
    assert.equal(result.message, 'Robot battery is below 20%');
});
test('Robot with a detected fault', () => {
    const result = runSimulation(room, [], {
        BatteryLevel: 100,
        FaultStatus: true
    });
    assert.equal(result.started, false);
    assert.equal(result.message, 'Robot has a detected fault');
});
test('Blocked starting position', () => {
    const obstacles = [{ PositionX: 0, PositionY: 0 }];
    const result = runSimulation(room, obstacles, robot);
    assert.equal(result.started, false);
    assert.equal(result.message, 'Robot starting position is blocked');
});
test('Navigation around obstacles', () => {
    const obstacles = [{ PositionX: 1, PositionY: 1 }];
    const result = runSimulation(room, obstacles, robot);
    const obstacleVisited = result.path.some(
        cell => cell.x === 1 && cell.y === 1
    );
    assert.equal(obstacleVisited, false);
    assert.equal(result.visitedCells, 8);
    assert.equal(result.outcome, 'Completed');
});
test('Battery consumption', () => {
    const result = runSimulation(room, [], robot);
    assert.equal(result.movements, 8);
    assert.equal(result.remainingBattery, 99);
});
test('Full room coverage', () => {
    const result = runSimulation(room, [], robot);
    assert.equal(result.visitedCells, 9);
    assert.equal(result.uvCoverage, 100);
    assert.equal(result.outcome, 'Completed');
});
test('Battery exhaustion', () => {
    const result = runSimulation(
        { Width: 20, Length: 20 },
        [],
        { BatteryLevel: 20, FaultStatus: false }
    );
    assert.equal(result.remainingBattery, 0);
    assert.equal(result.outcome, 'Failed');
    assert.ok(result.uvCoverage < 100);
});
test('Unreachable room cells', () => {
    const obstacles = [
        { PositionX: 1, PositionY: 0 },
        { PositionX: 1, PositionY: 1 },
        { PositionX: 1, PositionY: 2 }
    ];
    const result = runSimulation(room, obstacles, robot);
    assert.equal(result.visitedCells, 3);
    assert.equal(result.uvCoverage, 50);
    assert.equal(result.outcome, 'Failed');
});