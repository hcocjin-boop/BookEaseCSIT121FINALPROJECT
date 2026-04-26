// ─────────────────────────────────────────────────────────────
//  lib/validation.js  —  Operating hours & overlap detection
//  Mirrors BookingManager::isSlotAvailable() in C++
// ─────────────────────────────────────────────────────────────

export const OPEN_HOUR  = 10   // 10:00 AM
export const CLOSE_HOUR = 22   // 10:00 PM

/**
 * Convert hour + minute to minutes-from-midnight
 */
export function toMinutes(hour, minute) {
  return hour * 60 + minute
}

/**
 * Validate that a booking fits within operating hours
 * Returns { valid: true } or { valid: false, message: string }
 */
export function validateOperatingHours(hour, minute, durationMin) {
  const startMin = toMinutes(hour, minute)
  const endMin   = startMin + durationMin
  const openMin  = toMinutes(OPEN_HOUR, 0)
  const closeMin = toMinutes(CLOSE_HOUR, 0)

  if (hour < OPEN_HOUR || hour >= CLOSE_HOUR) {
    return { valid: false, message: `Start time must be between ${OPEN_HOUR}:00 AM and ${CLOSE_HOUR - 12}:00 PM.` }
  }
  if (endMin > closeMin) {
    return { valid: false, message: `Booking ends after ${CLOSE_HOUR - 12}:00 PM closing time. Reduce duration or choose an earlier slot.` }
  }
  return { valid: true }
}

/**
 * Check for time overlap against existing active bookings on the same date
 * Returns { available: true } or { available: false, message: string }
 */
export function checkSlotAvailability(existingBookings, date, hour, minute, durationMin, excludeId = null) {
  const startMin = toMinutes(hour, minute)
  const endMin   = startMin + durationMin

  const sameDay = existingBookings.filter(b =>
    b.date === date &&
    !b.isCancelled &&
    b.id !== excludeId
  )

  for (const b of sameDay) {
    const bStart    = toMinutes(b.hour, b.minute)
    const bDuration = b.type === 'WALKIN' ? 30 : (b.duration || 30)
    const bEnd      = bStart + bDuration

    // Overlap check: two intervals overlap if start1 < end2 AND start2 < end1
    if (startMin < bEnd && bStart < endMin) {
      return {
        available: false,
        message: `Time slot conflicts with existing booking #${b.id} (${formatTime(b.hour, b.minute)} – ${formatTime(...minutesToHM(bEnd))}).`
      }
    }
  }
  return { available: true }
}

/**
 * Get all available 30-min slots for a date
 */
export function getAvailableSlots(existingBookings, date) {
  const slots = []
  const openMin  = toMinutes(OPEN_HOUR, 0)
  const closeMin = toMinutes(CLOSE_HOUR, 0)

  for (let m = openMin; m < closeMin; m += 30) {
    const [h, min] = minutesToHM(m)
    const check = checkSlotAvailability(existingBookings, date, h, min, 30)
    slots.push({
      hour: h,
      minute: min,
      label: formatTime(h, min),
      available: check.available,
    })
  }
  return slots
}

/**
 * Convert minutes-from-midnight back to [hour, minute]
 */
export function minutesToHM(totalMinutes) {
  return [Math.floor(totalMinutes / 60), totalMinutes % 60]
}

/**
 * Format hour + minute as 12h time string
 */
export function formatTime(hour, minute) {
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const h    = hour % 12 || 12
  const m    = String(minute).padStart(2, '0')
  return `${h}:${m} ${ampm}`
}

/**
 * Validate minute input — must be 0 or 30
 */
export function validateMinute(minute) {
  return minute === 0 || minute === 30
}
