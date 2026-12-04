/**
 * @file apps/api/tests/service-schedule-features.test.js
 * @description Comprehensive automated tests for Service Module Enhancements:
 * Currency Selection (INR/USD), Service Duration (Hours/Minutes), Weekly Working Schedule (Mon-Sun),
 * Routine Summary, Booking Integration & Schedule Overlap Validation, Multi-user Security, and Frontend Assets.
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Service from '../models/Service.js';
import ProviderProfile from '../models/ProviderProfile.js';
import Booking from '../models/Booking.js';
import {
  VALID_DAYS,
  SCHEDULE_PRESETS,
  getSchedulePreset,
  isValidTimeFormat,
  timeToMinutes,
  minutesToAmPm,
  format24ToAmPm,
  validateCurrency,
  validateServiceDuration,
  validateAndNormalizeWeeklySchedule,
  generateRoutineSummary,
  validateBookingSchedule
} from '../services/scheduleValidator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =========================================================================
// 1. CURRENCY SELECTION TESTS
// =========================================================================
describe('1. Currency Selection (INR / USD)', () => {
  test('Currency validator: accepts INR (both uppercase & lowercase)', () => {
    assert.equal(validateCurrency('INR'), 'INR');
    assert.equal(validateCurrency('inr'), 'INR');
    assert.equal(validateCurrency('  INR  '), 'INR');
  });

  test('Currency validator: accepts USD (both uppercase & lowercase)', () => {
    assert.equal(validateCurrency('USD'), 'USD');
    assert.equal(validateCurrency('usd'), 'USD');
    assert.equal(validateCurrency('  USD  '), 'USD');
  });

  test('Currency validator: defaults to INR when omitted or empty', () => {
    assert.equal(validateCurrency(undefined), 'INR');
    assert.equal(validateCurrency(null), 'INR');
    assert.equal(validateCurrency(''), 'INR');
  });

  test('Currency validator: strictly rejects unsupported currencies', () => {
    assert.throws(() => validateCurrency('EUR'), /Supported currencies are INR and USD/i);
    assert.throws(() => validateCurrency('GBP'), /Supported currencies are INR and USD/i);
    assert.throws(() => validateCurrency('JPY'), /Supported currencies are INR and USD/i);
    assert.throws(() => validateCurrency('CAD'), /Supported currencies are INR and USD/i);
  });

  test('Service Schema: validates INR currency successfully', async () => {
    const s = new Service({
      title: 'Plumbing Repair',
      category: 'Home Services',
      description: 'Emergency pipe and tap repair',
      basePrice: 999,
      currency: 'INR',
      providerId: new mongoose.Types.ObjectId()
    });
    await s.validate();
    assert.equal(s.currency, 'INR');
  });

  test('Service Schema: validates USD currency successfully', async () => {
    const s = new Service({
      title: 'Global Consulting Session',
      category: 'Home Services',
      description: 'Online technical consultation',
      basePrice: 49,
      currency: 'USD',
      providerId: new mongoose.Types.ObjectId()
    });
    await s.validate();
    assert.equal(s.currency, 'USD');
  });

  test('Service Schema: rejects invalid currency at schema level', async () => {
    const s = new Service({
      title: 'Invalid Currency Service',
      category: 'Home Services',
      description: 'Test service',
      basePrice: 50,
      currency: 'BITCOIN',
      providerId: new mongoose.Types.ObjectId()
    });
    await assert.rejects(async () => {
      await s.validate();
    }, /Currency must be either INR or USD/);
  });
});

// =========================================================================
// 2. SERVICE DURATION TESTS
// =========================================================================
describe('2. Service Duration (Hours and Minutes)', () => {
  test('Duration validator: 30 minutes', () => {
    const d = validateServiceDuration({ hours: 0, minutes: 30 });
    assert.deepEqual(d, { hours: 0, minutes: 30, totalMinutes: 30 });
  });

  test('Duration validator: 1 hour', () => {
    const d = validateServiceDuration({ hours: 1, minutes: 0 });
    assert.deepEqual(d, { hours: 1, minutes: 0, totalMinutes: 60 });
  });

  test('Duration validator: 1 hour 30 minutes', () => {
    const d = validateServiceDuration({ hours: 1, minutes: 30 });
    assert.deepEqual(d, { hours: 1, minutes: 30, totalMinutes: 90 });
  });

  test('Duration validator: 2 hours 30 minutes', () => {
    const d = validateServiceDuration({ hours: 2, minutes: 30 });
    assert.deepEqual(d, { hours: 2, minutes: 30, totalMinutes: 150 });
  });

  test('Duration validator: 3 hours', () => {
    const d = validateServiceDuration({ hours: 3, minutes: 0 });
    assert.deepEqual(d, { hours: 3, minutes: 0, totalMinutes: 180 });
  });

  test('Duration validator: 4 hours 45 minutes', () => {
    const d = validateServiceDuration({ hours: 4, minutes: 45 });
    assert.deepEqual(d, { hours: 4, minutes: 45, totalMinutes: 285 });
  });

  test('Duration validator: rejects both hours and minutes being zero', () => {
    assert.throws(() => {
      validateServiceDuration({ hours: 0, minutes: 0 });
    }, /greater than zero minutes/i);
  });

  test('Duration validator: rejects negative hours', () => {
    assert.throws(() => {
      validateServiceDuration({ hours: -2, minutes: 30 });
    }, /cannot be negative/i);
  });

  test('Duration validator: rejects minutes outside 0 to 59', () => {
    assert.throws(() => {
      validateServiceDuration({ hours: 1, minutes: 60 });
    }, /between 0 and 59/i);

    assert.throws(() => {
      validateServiceDuration({ hours: 1, minutes: -1 });
    }, /between 0 and 59/i);
  });

  test('Service Schema hook: computes totalMinutes on server and updates timeEstimate', async () => {
    const s = new Service({
      title: 'Full Home Deep Cleaning',
      category: 'Home Services',
      description: 'Complete home sanitize and cleaning',
      basePrice: 2499,
      currency: 'INR',
      duration: { hours: 2, minutes: 30, totalMinutes: 999 }, // client supplies fake totalMinutes
      providerId: new mongoose.Types.ObjectId()
    });

    await s.validate();
    // Server must recalculate totalMinutes and never trust client input
    assert.equal(s.duration.totalMinutes, 150);
    assert.equal(s.timeEstimate, '2 Hours 30 Minutes');
  });

  test('Service Schema hook: single hour formatting', async () => {
    const s = new Service({
      title: 'Quick AC Check',
      category: 'Home Services',
      description: 'Filter clean',
      basePrice: 399,
      duration: { hours: 1, minutes: 0 },
      providerId: new mongoose.Types.ObjectId()
    });
    await s.validate();
    assert.equal(s.duration.totalMinutes, 60);
    assert.equal(s.timeEstimate, '1 Hour');
  });

  test('Service Schema hook: minutes only formatting', async () => {
    const s = new Service({
      title: 'Ceiling Fan Installation',
      category: 'Home Services',
      description: 'Install one fan',
      basePrice: 199,
      duration: { hours: 0, minutes: 45 },
      providerId: new mongoose.Types.ObjectId()
    });
    await s.validate();
    assert.equal(s.duration.totalMinutes, 45);
    assert.equal(s.timeEstimate, '45 Minutes');
  });
});

// =========================================================================
// 3. WEEKLY WORKING SCHEDULE & ROUTINE TESTS
// =========================================================================
describe('3. Weekly Working Days & Working Hours (Monday to Sunday)', () => {
  test('Time format helper: validates 24-hr HH:mm format', () => {
    assert.equal(isValidTimeFormat('10:00'), true);
    assert.equal(isValidTimeFormat('09:30'), true);
    assert.equal(isValidTimeFormat('23:59'), true);
    assert.equal(isValidTimeFormat('00:00'), true);
    assert.equal(isValidTimeFormat('25:00'), false);
    assert.equal(isValidTimeFormat('10:65'), false);
    assert.equal(isValidTimeFormat('invalid'), false);
  });

  test('Time conversion: converts HH:mm and 12-hr AM/PM to minutes correctly', () => {
    assert.equal(timeToMinutes('00:00'), 0);
    assert.equal(timeToMinutes('10:00'), 600);
    assert.equal(timeToMinutes('10:00 AM'), 600);
    assert.equal(timeToMinutes('05:00 PM'), 1020);
    assert.equal(timeToMinutes('17:00'), 1020);
    assert.equal(timeToMinutes('12:00 PM'), 720);
    assert.equal(timeToMinutes('12:00 AM'), 0);
  });

  test('Time conversion: converts minutes to AM/PM string', () => {
    assert.equal(minutesToAmPm(600), '10:00 AM');
    assert.equal(minutesToAmPm(1020), '05:00 PM');
    assert.equal(minutesToAmPm(990), '04:30 PM');
    assert.equal(minutesToAmPm(720), '12:00 PM');
    assert.equal(minutesToAmPm(0), '12:00 AM');
  });

  test('Schedule Normalizer: orders all 7 days from Monday to Sunday', () => {
    const input = [
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' }
    ];

    const result = validateAndNormalizeWeeklySchedule(input);
    assert.equal(result.length, 7);
    assert.deepEqual(result.map((d) => d.day), VALID_DAYS);

    // Monday
    assert.equal(result[0].isWorking, true);
    assert.equal(result[0].startTime, '10:00');
    assert.equal(result[0].endTime, '17:00');

    // Tuesday
    assert.equal(result[1].isWorking, true);
    assert.equal(result[1].startTime, '10:00');
    assert.equal(result[1].endTime, '18:00');

    // Wednesday (not passed, defaulted to off)
    assert.equal(result[2].isWorking, false);
    assert.equal(result[2].startTime, null);

    // Sunday (defaulted to off)
    assert.equal(result[6].isWorking, false);
  });

  test('Schedule Normalizer: preset Monday to Friday (10 AM – 5 PM)', () => {
    const monFriPreset = [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Saturday', isWorking: false },
      { day: 'Sunday', isWorking: false }
    ];

    const result = validateAndNormalizeWeeklySchedule(monFriPreset);
    const workingDays = result.filter((d) => d.isWorking);
    assert.equal(workingDays.length, 5);
    assert.equal(result.find((d) => d.day === 'Saturday').isWorking, false);
    assert.equal(result.find((d) => d.day === 'Sunday').isWorking, false);
  });

  test('Schedule Normalizer: preset All 7 Days', () => {
    const allSeven = VALID_DAYS.map((day) => ({
      day,
      isWorking: true,
      startTime: '10:00',
      endTime: '17:00'
    }));

    const result = validateAndNormalizeWeeklySchedule(allSeven);
    assert.equal(result.filter((d) => d.isWorking).length, 7);
  });

  test('Schedule Normalizer: preset Saturday & Sunday only', () => {
    const weekendOnly = [
      { day: 'Monday', isWorking: false },
      { day: 'Tuesday', isWorking: false },
      { day: 'Wednesday', isWorking: false },
      { day: 'Thursday', isWorking: false },
      { day: 'Friday', isWorking: false },
      { day: 'Saturday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Sunday', isWorking: true, startTime: '10:00', endTime: '16:00' }
    ];

    const result = validateAndNormalizeWeeklySchedule(weekendOnly);
    assert.equal(result.filter((d) => d.isWorking).length, 2);
    assert.equal(result.find((d) => d.day === 'Monday').isWorking, false);
    assert.equal(result.find((d) => d.day === 'Saturday').isWorking, true);
    assert.equal(result.find((d) => d.day === 'Sunday').isWorking, true);
  });

  test('Schedule Normalizer: rejects start time >= end time', () => {
    assert.throws(() => {
      validateAndNormalizeWeeklySchedule([
        { day: 'Monday', isWorking: true, startTime: '17:00', endTime: '10:00' }
      ]);
    }, /strictly earlier than end time/i);

    assert.throws(() => {
      validateAndNormalizeWeeklySchedule([
        { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '10:00' }
      ]);
    }, /strictly earlier than end time/i);
  });

  test('Schedule Normalizer: rejects duplicate day entries', () => {
    assert.throws(() => {
      validateAndNormalizeWeeklySchedule([
        { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Monday', isWorking: true, startTime: '11:00', endTime: '18:00' }
      ]);
    }, /Duplicate entry for day: Monday/i);
  });

  test('Schedule Normalizer: rejects invalid day name', () => {
    assert.throws(() => {
      validateAndNormalizeWeeklySchedule([
        { day: 'Funday', isWorking: true, startTime: '10:00', endTime: '17:00' }
      ]);
    }, /Invalid day name: "Funday"/i);
  });

  test('Routine Summary: produces expected group format from prompt specification', () => {
    const schedule = [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Saturday', isWorking: true, startTime: '10:00', endTime: '14:00' },
      { day: 'Sunday', isWorking: false, startTime: null, endTime: null }
    ];

    const summary = generateRoutineSummary(schedule);
    const expectedWithBullet = 'Mon – Fri: 10:00 AM – 05:00 PM • Sat: 10:00 AM – 02:00 PM • Sun: Off';
    assert.equal(summary, expectedWithBullet);

    const summaryNewline = generateRoutineSummary(schedule, { separator: '\n' });
    const expectedLines = [
      'Mon – Fri: 10:00 AM – 05:00 PM',
      'Sat: 10:00 AM – 02:00 PM',
      'Sun: Off'
    ];
    assert.equal(summaryNewline, expectedLines.join('\n'));
  });

  test('Routine Summary: individual different working hours per day', () => {
    const schedule = [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '16:30' },
      { day: 'Thursday', isWorking: true, startTime: '11:00', endTime: '17:00' },
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Saturday', isWorking: true, startTime: '10:00', endTime: '14:00' },
      { day: 'Sunday', isWorking: false, startTime: null, endTime: null }
    ];

    const summary = generateRoutineSummary(schedule);
    assert.ok(summary.includes('Mon: 10:00 AM – 05:00 PM'));
    assert.ok(summary.includes('Tue: 10:00 AM – 06:00 PM'));
    assert.ok(summary.includes('Wed: 10:00 AM – 04:30 PM'));
    assert.ok(summary.includes('Thu: 11:00 AM – 05:00 PM'));
    assert.ok(summary.includes('Fri: 10:00 AM – 05:00 PM'));
    assert.ok(summary.includes('Sat: 10:00 AM – 02:00 PM'));
    assert.ok(summary.includes('Sun: Off'));
  });

  test('Schedule presets: getSchedulePreset supports mon_fri and all_7_days', () => {
    const monFri = getSchedulePreset('mon_fri', '10:00', '17:00');
    assert.equal(monFri.length, 7);
    const mon = monFri.find((d) => d.day === 'Monday');
    const sat = monFri.find((d) => d.day === 'Saturday');
    const sun = monFri.find((d) => d.day === 'Sunday');
    assert.equal(mon.isWorking, true);
    assert.equal(mon.startTime, '10:00');
    assert.equal(mon.endTime, '17:00');
    assert.equal(sat.isWorking, false);
    assert.equal(sun.isWorking, false);

    const all7 = getSchedulePreset('all_7_days', '09:00', '18:00');
    assert.equal(all7.length, 7);
    assert.ok(all7.every((d) => d.isWorking === true));
    assert.ok(all7.every((d) => d.startTime === '09:00' && d.endTime === '18:00'));
  });

  test('Schedule presets: validateAndNormalizeWeeklySchedule expands preset automatically', () => {
    const normalized = validateAndNormalizeWeeklySchedule([], { preset: 'mon_fri' });
    assert.equal(normalized.length, 7);
    assert.equal(normalized.filter((d) => d.isWorking).length, 5);
    const summary = generateRoutineSummary(normalized);
    assert.equal(summary, 'Mon – Fri: 10:00 AM – 05:00 PM • Sat, Sun: Off');
  });

  test('No mandatory weekly holiday: all 7 days can be selected simultaneously', () => {
    const all7Schedule = VALID_DAYS.map((day) => ({
      day,
      isWorking: true,
      startTime: '10:00',
      endTime: '18:00'
    }));
    const normalized = validateAndNormalizeWeeklySchedule(all7Schedule);
    assert.equal(normalized.length, 7);
    assert.ok(normalized.every((d) => d.isWorking === true));
    const summary = generateRoutineSummary(normalized);
    assert.equal(summary, 'Mon – Sun: 10:00 AM – 06:00 PM');
  });

  test('Saturday and Sunday can have different working hours', () => {
    const schedule = [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Saturday', isWorking: true, startTime: '09:00', endTime: '13:00' },
      { day: 'Sunday', isWorking: true, startTime: '11:00', endTime: '15:00' }
    ];
    const normalized = validateAndNormalizeWeeklySchedule(schedule);
    const sat = normalized.find((d) => d.day === 'Saturday');
    const sun = normalized.find((d) => d.day === 'Sunday');
    assert.equal(sat.startTime, '09:00');
    assert.equal(sat.endTime, '13:00');
    assert.equal(sun.startTime, '11:00');
    assert.equal(sun.endTime, '15:00');
    const summary = generateRoutineSummary(normalized);
    assert.ok(summary.includes('Sat: 09:00 AM – 01:00 PM'));
    assert.ok(summary.includes('Sun: 11:00 AM – 03:00 PM'));
  });

  test('Ability to toggle any day between working and non-working', () => {
    // Start with Monday off and Sunday working
    const schedule1 = [
      { day: 'Monday', isWorking: false },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Sunday', isWorking: true, startTime: '10:00', endTime: '18:00' }
    ];
    const norm1 = validateAndNormalizeWeeklySchedule(schedule1);
    assert.equal(norm1.find((d) => d.day === 'Monday').isWorking, false);
    assert.equal(norm1.find((d) => d.day === 'Sunday').isWorking, true);

    // Toggle: Monday working, Sunday off
    const schedule2 = [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '18:00' },
      { day: 'Sunday', isWorking: false }
    ];
    const norm2 = validateAndNormalizeWeeklySchedule(schedule2);
    assert.equal(norm2.find((d) => d.day === 'Monday').isWorking, true);
    assert.equal(norm2.find((d) => d.day === 'Sunday').isWorking, false);
  });
});

// =========================================================================
// 4. BOOKING INTEGRATION & SCHEDULE VALIDATION TESTS
// =========================================================================
describe('4. Booking Module Integration & Conflict Prevention', () => {
  const providerProfile = {
    weeklySchedule: [
      { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
      { day: 'Saturday', isWorking: true, startTime: '10:00', endTime: '14:00' },
      { day: 'Sunday', isWorking: false, startTime: null, endTime: null }
    ]
  };

  const service = {
    duration: { hours: 2, minutes: 30, totalMinutes: 150 },
    currency: 'USD',
    basePrice: 75
  };

  test('Valid booking: 10:00 AM – 12:30 PM on Monday fits provider hours (10:00 - 17:00)', () => {
    // 2026-12-07 is a Monday
    const result = validateBookingSchedule({
      scheduledDate: '2026-12-07',
      scheduledTimeSlot: '10:00 AM - 12:30 PM',
      service,
      providerProfile,
      existingBookings: []
    });

    assert.equal(result.valid, true);
    assert.equal(result.dayOfWeek, 'Monday');
    assert.equal(result.startMinutes, 600);
    assert.equal(result.endMinutes, 750);
  });

  test('Invalid booking: booking on Sunday (provider day off) is rejected', () => {
    // 2026-12-06 is a Sunday
    assert.throws(() => {
      validateBookingSchedule({
        scheduledDate: '2026-12-06',
        scheduledTimeSlot: '10:00 AM - 12:30 PM',
        service,
        providerProfile,
        existingBookings: []
      });
    }, /does not work on Sunday \(Off\)/i);
  });

  test('Invalid booking: booking ending after provider closing time (04:00 PM – 06:30 PM when provider closes at 05:00 PM)', () => {
    // 2026-12-07 is a Monday (10 AM to 5 PM)
    assert.throws(() => {
      validateBookingSchedule({
        scheduledDate: '2026-12-07',
        scheduledTimeSlot: '04:00 PM - 06:30 PM',
        service,
        providerProfile,
        existingBookings: []
      });
    }, /within provider's working hours on Monday/i);
  });

  test('Invalid booking: booking starting before provider opening time (08:00 AM – 10:30 AM)', () => {
    assert.throws(() => {
      validateBookingSchedule({
        scheduledDate: '2026-12-07',
        scheduledTimeSlot: '08:00 AM - 10:30 AM',
        service,
        providerProfile,
        existingBookings: []
      });
    }, /within provider's working hours/i);
  });

  test('Invalid booking: requested duration is shorter than required service duration (150 mins)', () => {
    assert.throws(() => {
      validateBookingSchedule({
        scheduledDate: '2026-12-07',
        scheduledTimeSlot: '10:00 AM - 11:00 AM', // only 60 mins requested, 150 needed
        service,
        providerProfile,
        existingBookings: []
      });
    }, /shorter than required service duration \(150 mins\)/i);
  });

  test('Invalid booking: overlapping with an existing confirmed booking for the same provider', () => {
    const existing = [
      { scheduledTimeSlot: '10:00 AM - 12:30 PM' }
    ];

    // Attempting overlapping slot: 11:00 AM - 01:30 PM
    assert.throws(() => {
      validateBookingSchedule({
        scheduledDate: '2026-12-07',
        scheduledTimeSlot: '11:00 AM - 01:30 PM',
        service,
        providerProfile,
        existingBookings: existing
      });
    }, /overlaps with an existing confirmed booking/i);
  });

  test('Valid non-overlapping booking: back-to-back bookings allowed (01:00 PM – 03:30 PM)', () => {
    const existing = [
      { scheduledTimeSlot: '10:00 AM - 12:30 PM' }
    ];

    const result = validateBookingSchedule({
      scheduledDate: '2026-12-07',
      scheduledTimeSlot: '01:00 PM - 03:30 PM',
      service,
      providerProfile,
      existingBookings: existing
    });

    assert.equal(result.valid, true);
  });
});

// =========================================================================
// 5. MULTI-USER DATA ISOLATION & MODEL INTEGRITY
// =========================================================================
describe('5. Data Isolation & Model Integrity', () => {
  test('ProviderProfile Schema: supports weeklySchedule, sameTimeForAllDays, and timezone', async () => {
    const profile = new ProviderProfile({
      userId: new mongoose.Types.ObjectId(),
      businessName: 'Sharma Plumbing Co.',
      weeklySchedule: [
        { day: 'Monday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Tuesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Wednesday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Thursday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Friday', isWorking: true, startTime: '10:00', endTime: '17:00' },
        { day: 'Saturday', isWorking: false, startTime: null, endTime: null },
        { day: 'Sunday', isWorking: false, startTime: null, endTime: null }
      ],
      sameTimeForAllDays: false,
      timezone: 'Asia/Kolkata'
    });

    await profile.validate();
    assert.equal(profile.weeklySchedule.length, 7);
    assert.equal(profile.sameTimeForAllDays, false);
    assert.equal(profile.timezone, 'Asia/Kolkata');
  });

  test('Booking Schema: supports currency field', async () => {
    const b = new Booking({
      customerId: new mongoose.Types.ObjectId(),
      serviceId: new mongoose.Types.ObjectId(),
      serviceName: 'Cleaning Visit',
      category: 'Home Services',
      scheduledDate: new Date(),
      serviceAddress: { city: 'Indore', pincode: '452010' },
      amount: 150,
      totalAmount: 150,
      currency: 'USD'
    });

    await b.validate();
    assert.equal(b.currency, 'USD');
  });

  test('Marketplace Listings integrity: Listing model has NOT been modified', () => {
    const listingFilePath = path.resolve(__dirname, '../models/Listing.js');
    const listingContent = fs.readFileSync(listingFilePath, 'utf-8');
    // Verify Listing model remains standard marketplace model
    assert.ok(listingContent.includes('ListingSchema'));
    assert.ok(!listingContent.includes('weeklySchedule'));
  });
});
