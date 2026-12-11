const test = require('node:test');
const assert = require('node:assert/strict');
const { checkHoliday } = require('./holiday');
// Mock external API response
const mockFetch = async () => ({
    ok: true,
    async json() {
        return [
            {
                date: '2026-12-25',
                name: 'Christmas Day',
                holidayTypes: ['Public']
            },
            {
                date: '2026-04-03',
                name: 'Good Friday',
                holidayTypes: ['Bank', 'School']
            }
        ];
    }
});
// Public holiday
test('Public holiday advisory', async () => {
    const result = await checkHoliday('2026-12-25', mockFetch);

    assert.equal(
        result,
        'Christmas Day. Confirm staff availability.'
    );
});
// Standard working day
test('Standard working day', async () => {
    const result = await checkHoliday('2026-12-10', mockFetch);

    assert.equal(result, 'Standard working day.');
});
// Weekend
test('Weekend advisory', async () => {
    const result = await checkHoliday('2026-12-13', mockFetch);

    assert.equal(
        result,
        'Weekend. Confirm staff availability.'
    );
});
// Non public holiday
test('Non-public holiday', async () => {
    const result = await checkHoliday('2026-04-03', mockFetch);

    assert.equal(result, 'Standard working day.');
});
// External API failure
test('Holiday service failure', async () => {
    const failedFetch = async () => ({
        ok: false
    });
    await assert.rejects(
        checkHoliday('2026-12-25', failedFetch),
        { message: 'Holiday service unavailable' }
    );
});