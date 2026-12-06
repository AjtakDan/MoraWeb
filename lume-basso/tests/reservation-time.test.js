import { readFile } from 'node:fs/promises';
import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { addCalendarDays, availableSlots, pragueNow } from '../src/reservation-time.js';

const hours = JSON.parse(await readFile(new URL('../src/hours.json', import.meta.url), 'utf8'));
const now = { day: '2026-12-05', minute: 12 * 60 };

test('Pátek a neděle odvozují poslední čas od hodiny zavření', () => {
  const friday = availableSlots('2026-12-11', hours, now);
  const sunday = availableSlots('2026-12-06', hours, now);
  assert.equal(friday.times[0], '17:30');
  assert.equal(friday.times.at(-1), '21:30');
  assert.equal(friday.times.length, 9);
  assert.equal(sunday.times.at(-1), '20:00');
  assert.equal(sunday.times.length, 6);
});

test('Zavřený den a oba okraje třicetidenního okna', () => {
  assert.equal(availableSlots('', hours, now).state, 'empty');
  assert.equal(availableSlots('2026-12-07', hours, now).state, 'closed');
  assert.equal(availableSlots('2026-12-04', hours, now).state, 'range');
  assert.equal(availableSlots('2027-01-05', hours, now).state, 'range');
  assert.equal(addCalendarDays(now.day, 30), '2027-01-04');
  assert.equal(availableSlots('2027-01-04', hours, now).state, 'closed');
  assert.equal(availableSlots('2026-02-31', hours, now).state, 'range');
});

test('Dnes se minulý čas vyřadí i krátce po začátku daného slotu', () => {
  assert.equal(availableSlots(now.day, hours, { ...now, minute: 18 * 60 }).times[0], '18:00');
  assert.equal(availableSlots(now.day, hours, { ...now, minute: 18 * 60 + 0.1 }).times[0], '18:30');
  assert.equal(availableSlots(now.day, hours, { ...now, minute: 22 * 60 }).state, 'elapsed');
});

test('Pražský čas a datum fungují při půlnoci i při změně na letní čas', () => {
  assert.deepEqual(pragueNow(new Date('2026-12-05T23:15:00Z')), { day: '2026-12-06', minute: 15 });
  assert.equal(pragueNow(new Date('2026-03-29T00:30:00Z')).minute, 90);
  assert.equal(pragueNow(new Date('2026-03-29T01:30:00Z')).minute, 210);
  assert.equal(addCalendarDays('2026-03-27', 30), '2026-04-26');
});
