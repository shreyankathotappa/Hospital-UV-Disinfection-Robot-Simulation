// Common functions
function element(id) {
    return document.getElementById(id);
}
function value(id) {
    return element(id).value;
}
function number(id) {
    return parseFloat(value(id));
}
// API communication
async function api(url, method = 'GET', data) {
    const response = await fetch('/api/' + url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) {
        throw new Error(result.message || 'Request failed');
    }
    return result;
}
// Display records
function showTable(id, records) {
    element(id).textContent = '';
    if (records.length === 0) {
        element(id).textContent = 'No records found';
        return;
    }
    const table = document.createElement('table');
    const header = table.insertRow();
    for (const key of Object.keys(records[0])) {
        const th = document.createElement('th');
        th.textContent = key;
        header.appendChild(th);
    }
    for (const record of records) {
        const row = table.insertRow();
        for (const item of Object.values(record)) {
            row.insertCell().textContent = item;
        }
    }
    element(id).appendChild(table);
}
// Collect input data
function getData(module) {
    if (module === 'rooms') {
        return {
            RoomName: value('roomName'),
            RoomType: value('roomType'),
            Width: number('width'),
            Length: number('length')
        };
    }
    if (module === 'requests') {
        return {
            RoomID: number('requestRoomID'),
            Status: value('requestStatus')
        };
    }
    if (module === 'obstacles') {
        return {
            RoomID: number('obstacleRoomID'),
            ObstacleName: value('obstacleName'),
            PositionX: number('positionX'),
            PositionY: number('positionY')
        };
    }
    return {
        RobotName: value('robotName'),
        BatteryLevel: number('batteryLevel'),
        FaultStatus: value('faultStatus') === 'true'
    };
}
// Common CRUD operations
async function crud(module, method) {
    const name = module.slice(0, -1);
    const message = element(name + 'Message');
    try {
        let url = module;
        let data;
        if (method === 'PUT' || method === 'DELETE') {
            const id = number(name + 'ID');
            if (!Number.isInteger(id) || id <= 0) {
                throw new Error('Enter a valid ID');
            }
            url += '/' + id;
        }
        if (method === 'POST' || method === 'PUT') {
            data = getData(module);
        }
        const result = await api(url, method, data);
        const records = method === 'GET' ? result : await api(module);
        showTable(name + 'Table', records);
        message.textContent = result.message || '';
    } catch (error) {
        message.textContent = error.message;
    }
}
// Generate CRUD buttons
const buttons = {
    POST: 'Create',
    GET: 'View',
    PUT: 'Update',
    DELETE: 'Delete'
};
for (const container of document.querySelectorAll('.crud-buttons')) {
    const module = container.dataset.module;
    for (const method in buttons) {
        const button = document.createElement('button');
        button.textContent = buttons[method];
        button.onclick = () => crud(module, method);
        container.appendChild(button);
    }
    crud(module, 'GET');
}
// Robot simulation
async function startSimulation() {
    element('simulationSummary').textContent = '';
    element('simulationGrid').textContent = '';
    try {
        const result = await api('simulation', 'POST', {
            RequestID: number('simulationRequestID'),
            RobotID: number('simulationRobotID')
        });
        element('simulationMessage').textContent = result.message;
        showTable('simulationSummary', [{
            Outcome: result.outcome,
            Coverage: result.uvCoverage + '%',
            Battery: result.remainingBattery + '%',
            VisitedCells: result.visitedCells,
            FreeCells: result.freeCells,
            Movements: result.movements
        }]);
        showGrid(result);
        await crud('requests', 'GET');
        await crud('robots', 'GET');
        await getResults();
    } catch (error) {
        element('simulationMessage').textContent = error.message;
    }
}
// Display room grid
function showGrid(result) {
    const table = document.createElement('table');
    table.className = 'simulation-grid';
    const last = result.path[result.path.length - 1];
    for (let y = 0; y < result.grid.length; y++) {
        const row = table.insertRow();
        for (let x = 0; x < result.grid[y].length; x++) {
            const cell = row.insertCell();
            if (result.grid[y][x] === 1) {
                cell.className = 'obstacle';
                cell.textContent = 'X';
            } else if (x === last.x && y === last.y) {
                cell.className = 'robot';
                cell.textContent = 'R';
            } else if (result.path.some(p => p.x === x && p.y === y)) {
                cell.className = 'visited';
            } else {
                cell.className = 'unvisited';
            }
        }
    }
    element('simulationGrid').appendChild(table);
    element('simulationGrid').append(
        'X = Obstacle | R = Robot | Green = Visited'
    );
}
// Simulation history
async function getResults() {
    try {
        showTable('resultsTable', await api('results'));
        element('resultsMessage').textContent = '';
    } catch (error) {
        element('resultsMessage').textContent = error.message;
    }
}
getResults();
async function checkPlanningDate() {
    const date = document.getElementById('planningDate').value;
    const message = document.getElementById('planningMessage');
    if (!date) {
        message.textContent = 'Please select a date.';
        return;
    }
    try {
        const response = await api('holidays/' + date);
        message.textContent = response.message;
    } catch (err) {
        message.textContent = err.message;
    }
}