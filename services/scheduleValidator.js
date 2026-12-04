/**
 * @file apps/api/services/scheduleValidator.js
 * @description Weekly working schedule validation, routine summary generation, and booking slot compatibility checks
 */

import { ApiError } from '../middleware/error.middleware.js';

export const VALID_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export const SCHEDULE_PRESETS = {
  MON_FRI: 'mon_fri',
  ALL_7_DAYS: 'all_7_days',
  WEEKEND_ONLY: 'weekend_only'
};

/**
 * Returns pre-configured 7-day schedule array for standard presets
 * @param {string} presetName 'mon_fri' | 'all_7_days' | 'weekend_only'
 * @param {Object} options Optional custom startTime/endTime
 */
export function getSchedulePreset(presetName, options = {}, customEndTime = null) {
  let startTime = '10:00';
  let endTime = '17:00';

  if (typeof options === 'string') {
    startTime = options;
    if (typeof customEndTime === 'string') {
      endTime = customEndTime;
    }
  } else if (options && typeof options === 'object') {
    startTime = options.startTime || options.start || '10:00';
    endTime = options.endTime || options.end || '17:00';
  }
  const raw = String(presetName || '').trim().toLowerCase().replace(/[\s-]+/g, '_');

  if (raw === 'mon_fri' || raw === 'monday_friday' || raw === 'monday_to_friday') {
    return VALID_DAYS.map((day) => {
      const isWorking = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].includes(day);
      return {
        day,
        isWorking,
        startTime: isWorking ? startTime : null,
        endTime: isWorking ? endTime : null
      };
    });
  }

  if (raw === 'all_7_days' || raw === 'all_seven' || raw === 'all_days' || raw === '7_days') {
    return VALID_DAYS.map((day) => ({
      day,
      isWorking: true,
      startTime,
      endTime
    }));
  }

  if (raw === 'weekend_only' || raw === 'weekend' || raw === 'sat_sun') {
    return VALID_DAYS.map((day) => {
      const isWorking = ['Saturday', 'Sunday'].includes(day);
      return {
        day,
        isWorking,
        startTime: isWorking ? startTime : null,
        endTime: isWorking ? endTime : null
      };
    });
  }

  throw new ApiError(400, `Unknown schedule preset: "${presetName}". Supported presets: mon_fri, all_7_days, weekend_only`);
}

/**
 * Validates 24-hr time format HH:mm (e.g. "09:30", "17:00")
 */
export function isValidTimeFormat(timeStr) {
  if (typeof timeStr !== 'string') return false;
  const match = timeStr.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  return !!match;
}

/**
 * Converts HH:mm (24hr) or "10:00 AM" to total minutes from midnight
 */
export function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const trimmed = timeStr.trim();

  // Check 12-hour AM/PM format (e.g. "10:00 AM", "05:30 PM")
  const ampmMatch = trimmed.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (ampmMatch) {
    let hours = parseInt(ampmMatch[1], 10);
    const minutes = parseInt(ampmMatch[2], 10);
    const meridiem = ampmMatch[3].toUpperCase();
    if (meridiem === 'PM' && hours < 12) hours += 12;
    if (meridiem === 'AM' && hours === 12) hours = 0;
    return (hours * 60) + minutes;
  }

  // Check 24-hour HH:mm
  const h24Match = trimmed.match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (h24Match) {
    const hours = parseInt(h24Match[1], 10);
    const minutes = parseInt(h24Match[2], 10);
    return (hours * 60) + minutes;
  }

  return null;
}

/**
 * Converts minutes from midnight to 12-hour AM/PM format (e.g. 600 -> "10:00 AM")
 */
export function minutesToAmPm(totalMinutes) {
  if (totalMinutes === null || totalMinutes === undefined || isNaN(totalMinutes)) return '';
  const totalM = Math.max(0, Math.min(1439, Math.round(totalMinutes)));
  let hours = Math.floor(totalM / 60);
  const minutes = totalM % 60;
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  const hStr = String(hours).padStart(2, '0');
  const mStr = String(minutes).padStart(2, '0');
  return `${hStr}:${mStr} ${ampm}`;
}

/**
 * Converts 24-hr "HH:mm" to 12-hr AM/PM string
 */
export function format24ToAmPm(timeStr) {
  const mins = timeToMinutes(timeStr);
  if (mins === null) return timeStr;
  return minutesToAmPm(mins);
}

/**
 * Validates and normalizes provider weekly schedule
 * @param {Array|string} scheduleInput Array of { day, isWorking, startTime, endTime } or preset string
 * @param {Object} options Options e.g. { requireAtLeastOneWorkingDay: true, sameTimeForAllDays: true, commonHours }
 */
export function validateAndNormalizeWeeklySchedule(scheduleInput, options = {}) {
  const {
    requireAtLeastOneWorkingDay = false,
    sameTimeForAllDays = false,
    commonHours = null,
    applyToAll = null
  } = options;

  let scheduleArray = scheduleInput;

  // Support string preset e.g. "mon_fri", "all_7_days"
  if (typeof scheduleInput === 'string' && (scheduleInput in SCHEDULE_PRESETS || ['mon_fri', 'all_7_days', 'all_seven', 'weekend_only', 'weekend'].includes(scheduleInput.toLowerCase()))) {
    scheduleArray = getSchedulePreset(scheduleInput, options);
  } else if (options.preset) {
    scheduleArray = getSchedulePreset(options.preset, options);
  }

  if (!Array.isArray(scheduleArray)) {
    throw new ApiError(400, 'Weekly schedule must be an array of daily schedules or a valid preset string');
  }

  // Resolve common hours if sameTimeForAllDays is requested
  const common = commonHours || applyToAll;
  let commonStart = null;
  let commonEnd = null;
  if (sameTimeForAllDays && common) {
    const s = common.startTime || common.start;
    const e = common.endTime || common.end;
    if (s && e) {
      commonStart = String(s);
      commonEnd = String(e);
    }
  }

  const seenDays = new Set();
  const normalized = [];

  for (const item of scheduleArray) {
    if (!item || typeof item !== 'object') {
      throw new ApiError(400, 'Invalid day schedule entry');
    }

    const day = String(item.day || '').trim();
    if (!VALID_DAYS.includes(day)) {
      throw new ApiError(400, `Invalid day name: "${day}". Supported days are ${VALID_DAYS.join(', ')}`);
    }

    if (seenDays.has(day)) {
      throw new ApiError(400, `Duplicate entry for day: ${day}`);
    }
    seenDays.add(day);

    const isWorking = Boolean(item.isWorking);

    if (isWorking) {
      const rawStart = (sameTimeForAllDays && commonStart) ? commonStart : item.startTime;
      const rawEnd = (sameTimeForAllDays && commonEnd) ? commonEnd : item.endTime;

      if (!rawStart || !rawEnd) {
        throw new ApiError(400, `Working day "${day}" must have both startTime and endTime specified`);
      }

      const startMins = timeToMinutes(String(rawStart));
      const endMins = timeToMinutes(String(rawEnd));

      if (startMins === null || endMins === null) {
        throw new ApiError(400, `Invalid time format for "${day}". Expected HH:mm (24-hour) or 12-hour AM/PM format`);
      }

      if (startMins >= endMins) {
        throw new ApiError(400, `Start time (${rawStart}) must be strictly earlier than end time (${rawEnd}) for "${day}"`);
      }

      // Store in standardized 24-hr format "HH:mm"
      const sh = String(Math.floor(startMins / 60)).padStart(2, '0');
      const sm = String(startMins % 60).padStart(2, '0');
      const eh = String(Math.floor(endMins / 60)).padStart(2, '0');
      const em = String(endMins % 60).padStart(2, '0');

      normalized.push({
        day,
        isWorking: true,
        startTime: `${sh}:${sm}`,
        endTime: `${eh}:${em}`
      });
    } else {
      normalized.push({
        day,
        isWorking: false,
        startTime: null,
        endTime: null
      });
    }
  }

  // Ensure all 7 days exist in standard order if not provided
  for (const day of VALID_DAYS) {
    if (!seenDays.has(day)) {
      normalized.push({
        day,
        isWorking: false,
        startTime: null,
        endTime: null
      });
    }
  }

  // Sort normalized array by standard Monday - Sunday order
  normalized.sort((a, b) => VALID_DAYS.indexOf(a.day) - VALID_DAYS.indexOf(b.day));

  if (requireAtLeastOneWorkingDay) {
    const hasWorkingDay = normalized.some((d) => d.isWorking);
    if (!hasWorkingDay) {
      throw new ApiError(400, 'Provider must have at least one active working day in their weekly schedule');
    }
  }

  return normalized;
}

/**
 * Generates human readable routine summary
 * e.g. "Mon – Fri: 10:00 AM – 05:00 PM • Sat, Sun: Off"
 */
export function generateRoutineSummary(weeklySchedule = [], options = {}) {
  if (!Array.isArray(weeklySchedule) || weeklySchedule.length === 0) {
    return 'No working routine configured';
  }

  const separator = options.separator || ' • ';

  const dayAbbr = {
    Monday: 'Mon',
    Tuesday: 'Tue',
    Wednesday: 'Wed',
    Thursday: 'Thu',
    Friday: 'Fri',
    Saturday: 'Sat',
    Sunday: 'Sun'
  };

  const lines = [];

  // Group consecutive days with identical working hours
  let currentGroup = null;

  for (const item of weeklySchedule) {
    const timeKey = item.isWorking
      ? `${format24ToAmPm(item.startTime)} – ${format24ToAmPm(item.endTime)}`
      : 'Off';

    if (!currentGroup) {
      currentGroup = { days: [item.day], timeKey };
    } else if (currentGroup.timeKey === timeKey) {
      currentGroup.days.push(item.day);
    } else {
      lines.push(formatGroup(currentGroup, dayAbbr));
      currentGroup = { days: [item.day], timeKey };
    }
  }

  if (currentGroup) {
    lines.push(formatGroup(currentGroup, dayAbbr));
  }

  return lines.join(separator);
}

function formatGroup(group, dayAbbr) {
  const { days, timeKey } = group;
  if (days.length === 1) {
    return `${dayAbbr[days[0]] || days[0]}: ${timeKey}`;
  }
  if (days.length === 2 && timeKey === 'Off') {
    return `${dayAbbr[days[0]]}, ${dayAbbr[days[1]]}: Off`;
  }
  const first = dayAbbr[days[0]] || days[0];
  const last = dayAbbr[days[days.length - 1]] || days[days.length - 1];
  return `${first} – ${last}: ${timeKey}`;
}

/**
 * Validates currency
 */
export function validateCurrency(currency) {
  if (!currency) return 'INR';
  const upper = String(currency).trim().toUpperCase();
  if (upper !== 'INR' && upper !== 'USD') {
    throw new ApiError(400, `Invalid currency: "${currency}". Supported currencies are INR and USD`);
  }
  return upper;
}

/**
 * Validates service duration inputs
 */
export function validateServiceDuration(durationInput) {
  if (!durationInput || typeof durationInput !== 'object') {
    return { hours: 1, minutes: 0, totalMinutes: 60 };
  }

  let hours = parseInt(durationInput.hours, 10);
  let minutes = parseInt(durationInput.minutes, 10);

  if (isNaN(hours)) hours = 0;
  if (isNaN(minutes)) minutes = 0;

  if (hours < 0) {
    throw new ApiError(400, 'Duration hours cannot be negative');
  }

  if (minutes < 0 || minutes > 59) {
    throw new ApiError(400, 'Duration minutes must be between 0 and 59');
  }

  const totalMinutes = (hours * 60) + minutes;
  if (totalMinutes <= 0) {
    throw new ApiError(400, 'Service duration must be greater than zero minutes');
  }

  return {
    hours,
    minutes,
    totalMinutes
  };
}

/**
 * Validates booking against provider weekly schedule & service duration
 * @param {Object} params
 * @param {Date|string} params.scheduledDate
 * @param {string} params.scheduledTimeSlot e.g. "10:00 AM - 12:30 PM" or "10:00 - 12:30"
 * @param {Object} params.service
 * @param {Object} params.providerProfile
 * @param {Array} params.existingBookings Existing bookings on the same date for overlap check
 */
export function validateBookingSchedule(params) {
  const { scheduledDate, scheduledTimeSlot, service, providerProfile, existingBookings = [] } = params;

  if (!scheduledDate) {
    throw new ApiError(400, 'Scheduled date is required');
  }

  const dateObj = new Date(scheduledDate);
  if (isNaN(dateObj.getTime())) {
    throw new ApiError(400, 'Invalid scheduled date format');
  }

  // Day of week in English
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeek = dayNames[dateObj.getDay()];

  // Check provider weekly schedule
  const schedule = providerProfile?.weeklySchedule || [];
  const dayConfig = schedule.find((d) => d.day.toLowerCase() === dayOfWeek.toLowerCase());

  if (!dayConfig || !dayConfig.isWorking) {
    throw new ApiError(400, `The service partner does not work on ${dayOfWeek} (Off)`);
  }

  const providerStartMins = timeToMinutes(dayConfig.startTime);
  const providerEndMins = timeToMinutes(dayConfig.endTime);

  if (providerStartMins === null || providerEndMins === null) {
    throw new ApiError(400, `The service partner working hours for ${dayOfWeek} are not properly configured`);
  }

  // Parse booking time slot
  let bookingStartMins = null;
  let bookingEndMins = null;

  const rawSlot = String(scheduledTimeSlot || '').trim();
  const rangeMatch = rawSlot.match(/^(.+?)\s*(?:-|to)\s*(.+)$/i);

  if (rangeMatch) {
    bookingStartMins = timeToMinutes(rangeMatch[1]);
    bookingEndMins = timeToMinutes(rangeMatch[2]);
  } else {
    // Single start time provided, compute end time using service duration
    bookingStartMins = timeToMinutes(rawSlot);
    const serviceDurationMins = service?.duration?.totalMinutes || 60;
    if (bookingStartMins !== null) {
      bookingEndMins = bookingStartMins + serviceDurationMins;
    }
  }

  if (bookingStartMins === null || bookingEndMins === null) {
    throw new ApiError(400, `Invalid booking time slot format: "${scheduledTimeSlot}". Expected format like "10:00 AM - 12:30 PM"`);
  }

  if (bookingStartMins >= bookingEndMins) {
    throw new ApiError(400, 'Booking start time must be strictly before end time');
  }

  // Verify booking duration matches or is >= service duration
  const requestedDuration = bookingEndMins - bookingStartMins;
  const serviceDuration = service?.duration?.totalMinutes || 60;

  if (requestedDuration < serviceDuration) {
    throw new ApiError(400, `Booking duration (${requestedDuration} mins) is shorter than required service duration (${serviceDuration} mins)`);
  }

  // Verify booking fits completely inside provider working hours
  if (bookingStartMins < providerStartMins || bookingEndMins > providerEndMins) {
    const formattedStart = format24ToAmPm(dayConfig.startTime);
    const formattedEnd = format24ToAmPm(dayConfig.endTime);
    throw new ApiError(400, `Booking time must be within provider's working hours on ${dayOfWeek} (${formattedStart} – ${formattedEnd})`);
  }

  // Check for overlapping bookings
  for (const existing of existingBookings) {
    const existingSlot = String(existing.scheduledTimeSlot || '').trim();
    const exRangeMatch = existingSlot.match(/^(.+?)\s*(?:-|to)\s*(.+)$/i);
    let exStart = null;
    let exEnd = null;

    if (exRangeMatch) {
      exStart = timeToMinutes(exRangeMatch[1]);
      exEnd = timeToMinutes(exRangeMatch[2]);
    } else {
      exStart = timeToMinutes(existingSlot);
      exEnd = exStart !== null ? exStart + 60 : null;
    }

    if (exStart !== null && exEnd !== null) {
      // Overlap condition: max(start1, start2) < min(end1, end2)
      const hasOverlap = Math.max(bookingStartMins, exStart) < Math.min(bookingEndMins, exEnd);
      if (hasOverlap) {
        throw new ApiError(409, `Requested time slot overlaps with an existing confirmed booking (${existingSlot})`);
      }
    }
  }

  return {
    valid: true,
    dayOfWeek,
    startMinutes: bookingStartMins,
    endMinutes: bookingEndMins,
    formattedSlot: `${minutesToAmPm(bookingStartMins)} - ${minutesToAmPm(bookingEndMins)}`
  };
}

export default {
  VALID_DAYS,
  isValidTimeFormat,
  timeToMinutes,
  minutesToAmPm,
  format24ToAmPm,
  validateAndNormalizeWeeklySchedule,
  generateRoutineSummary,
  validateCurrency,
  validateServiceDuration,
  validateBookingSchedule
};
