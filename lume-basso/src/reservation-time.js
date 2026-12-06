const pragueClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Prague',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});
const czechDate = new Intl.DateTimeFormat('cs-CZ', {
  dateStyle: 'long',
  timeZone: 'UTC',
});

export function pragueNow(instant = new Date()) {
  const parts = Object.fromEntries(pragueClock.formatToParts(instant)
    .map(({ type, value }) => [type, value]));
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    minute: Number(parts.hour) * 60 + Number(parts.minute)
      + (Number(parts.second) + instant.getUTCMilliseconds() / 1000) / 60,
  };
}

export function asMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function asTime(minutes) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

export function displayTime(time) {
  return time.replace(':', '.');
}

function dateOnCalendar(day) {
  return new Date(`${day}T00:00:00Z`);
}

export function addCalendarDays(day, amount) {
  const date = dateOnCalendar(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

export function displayDate(day) {
  return czechDate.format(dateOnCalendar(day));
}

export function availableSlots(day, schedule, now = pragueNow()) {
  if (!day) return { state: 'empty', times: [] };
  const max = addCalendarDays(now.day, 30);
  const calendar = dateOnCalendar(day);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isFinite(calendar.getTime())
      || calendar.toISOString().slice(0, 10) !== day || day < now.day || day > max) {
    return { state: 'range', times: [] };
  }

  const hours = schedule.find((entry) => entry.days.includes(calendar.getUTCDay()));
  if (!hours?.open) return { state: 'closed', times: [] };

  const last = asMinutes(hours.close) - 90;
  const times = [];
  for (let minute = asMinutes(hours.open); minute <= last; minute += 30) {
    if (day > now.day || minute >= now.minute) times.push(asTime(minute));
  }
  return { state: times.length ? 'open' : 'elapsed', times };
}
