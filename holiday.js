async function checkHoliday(date, fetchData = fetch) {
    const year = date.substring(0, 4);
    const url = `https://nagerholidays.com/api/v4/Holidays/IE/${year}`;
   const response = await fetchData(url, {
        signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) {
        throw new Error('Holiday service unavailable');
    }
    const holidays = await response.json();
    for (const holiday of holidays) {
        if (holiday.date === date && holiday.holidayTypes.includes('Public')) {
            return holiday.name + '. Confirm staff availability.';
        }
    }
    const day = new Date(date).getUTCDay();
    if (day === 0 || day === 6) {
        return 'Weekend. Confirm staff availability.';
    }
    return 'Standard working day.';
}
module.exports = { checkHoliday };