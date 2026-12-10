function runSimulation(room, obstacles, robot) {
    // Check robot readiness
    if (robot.FaultStatus) {
        return {
            started: false,
            message: 'Robot has a detected fault'
        };
    }

    if (robot.BatteryLevel < 20) {
        return {
            started: false,
            message: 'Robot battery is below 20%'
        };
    }

    // Create room grid
    const grid = Array.from(
        { length: room.Length },
        () => Array(room.Width).fill(0)
    );

    // Mark obstacles
    for (const obstacle of obstacles) {
        grid[obstacle.PositionY][obstacle.PositionX] = 1;
    }

    // Check starting position
    if (grid[0][0] === 1) {
        return {
            started: false,
            message: 'Robot starting position is blocked'
        };
    }

    let battery = robot.BatteryLevel;
    let movements = 0;

    const visited = new Set();
    const path = [];
    const totalCells = room.Width * room.Length;
    const freeCells = totalCells - obstacles.length;

    // Record robot movement
    function move(x, y) {
        path.push({ x, y });
        movements = path.length - 1;

        if (movements > 0 && movements % 5 === 0) {
            battery--;
        }
    }

    // Navigate using DFS
    function navigate(x, y) {
        visited.add(`${x},${y}`);
        move(x, y);

        const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];

        for (const [dx, dy] of directions) {

            if (battery === 0 || visited.size === freeCells) {
                return;
            }

            const nx = x + dx;
            const ny = y + dy;

            if (
                nx >= 0 && nx < room.Width &&
                ny >= 0 && ny < room.Length &&
                grid[ny][nx] === 0 &&
                !visited.has(`${nx},${ny}`)
            ) {
                navigate(nx, ny);

                if (battery === 0 || visited.size === freeCells) {
                    return;
                }

                // Return to previous position
                move(x, y);
            }
        }
    }

    // Start navigation
    navigate(0, 0);

    // Calculate simulation results
    const coverage = (visited.size / freeCells) * 100;
    const completed = visited.size === freeCells;

    return {
        started: true,
        grid,
        path,
        totalCells,
        freeCells,
        visitedCells: visited.size,
        movements,
        remainingBattery: battery,
        uvCoverage: Number(coverage.toFixed(2)),
        outcome: completed ? 'Completed' : 'Failed',
        message: completed
            ? 'Simulation completed successfully'
            : 'Simulation could not cover the entire room'
    };
}

module.exports = { runSimulation };