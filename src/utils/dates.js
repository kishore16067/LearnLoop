const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTH_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

export const STANDARD_TIME_SLOTS = [
  '10:00 AM - 11:00 AM',
  '11:00 AM - 12:00 PM',
  '02:00 PM - 03:00 PM',
  '03:00 PM - 04:00 PM',
  '04:00 PM - 05:00 PM',
  '05:30 PM - 06:30 PM',
  '06:00 PM - 07:00 PM',
]

/**
 * Format a Date object into YYYY-MM-DD in local time.
 */
export function toISODate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return ''
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Return today's date as YYYY-MM-DD in local time.
 */
export function getTodayISO(now = new Date()) {
  return toISODate(now)
}

/**
 * Return a YYYY-MM-DD date offset by N days from today.
 */
export function getRelativeDateISO(offsetDays = 0, baseDate = new Date()) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays)
  return toISODate(d)
}

/**
 * Parse either YYYY-MM-DD or readable date strings (e.g. "Nov 4, 2026" or "Thursday, Nov 6, 2026")
 * into a local Date at midnight, or null if invalid.
 */
export function parseSessionDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null
  const trimmed = dateStr.trim()

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed)
  if (isoMatch) {
    const year = Number(isoMatch[1])
    const month = Number(isoMatch[2]) - 1
    const day = Number(isoMatch[3])
    const d = new Date(year, month, day)
    if (d.getFullYear() === year && d.getMonth() === month && d.getDate() === day) {
      return d
    }
    return null
  }

  // Fallback for legacy readable strings like "Nov 4, 2026" or "Thursday, Nov 6, 2026"
  const cleaned = trimmed.replace(/^(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday),\s*/i, '')
  const parsed = new Date(cleaned)
  if (!Number.isNaN(parsed.getTime())) {
    return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate())
  }
  return null
}

/**
 * Format a date string (ISO or readable) into "Dec 8, 2026".
 */
export function formatDisplayDate(dateStr) {
  const d = parseSessionDate(dateStr)
  if (!d) return dateStr || ''
  return `${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

/**
 * Format a date string into "Tuesday, Dec 8, 2026".
 */
export function formatDisplayDateWithWeekday(dateStr) {
  const d = parseSessionDate(dateStr)
  if (!d) return dateStr || ''
  return `${WEEKDAY_LONG[d.getDay()]}, ${MONTH_SHORT[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`
}

/**
 * Normalize a date string into YYYY-MM-DD if parseable, otherwise return empty string.
 */
export function normalizeToISODate(dateStr) {
  const d = parseSessionDate(dateStr)
  return d ? toISODate(d) : ''
}

/**
 * Parse time range string like "04:00 PM - 05:00 PM" into start & end minutes from midnight.
 * Rejects malformed strings, invalid hours/minutes, and ranges where end <= start.
 */
export function parseTimeRange(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null
  const parts = timeStr.split('-').map((p) => p.trim())
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null

  const parseSingle = (t) => {
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(t)
    if (!m) return null
    let hours = Number(m[1])
    const minutes = Number(m[2])
    const period = m[3].toUpperCase()
    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 1 ||
      hours > 12 ||
      minutes < 0 ||
      minutes > 59
    ) {
      return null
    }
    if (period === 'AM') {
      if (hours === 12) hours = 0
    } else if (hours !== 12) {
      hours += 12
    }
    return hours * 60 + minutes
  }

  const startMinutes = parseSingle(parts[0])
  const endMinutes = parseSingle(parts[1])
  if (startMinutes === null || endMinutes === null) return null
  if (endMinutes <= startMinutes) return null

  return {
    startMinutes,
    endMinutes,
  }
}

/**
 * Check whether a given date + time slot is in the past relative to `now`.
 * Invalid dates or invalid time ranges always return true so they cannot bypass validation.
 */
export function isDateTimeInPast(dateStr, timeStr, now = new Date(), useEndTime = false) {
  const d = parseSessionDate(dateStr)
  const range = parseTimeRange(timeStr)
  if (!d || !range) return true

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (d.getTime() < today.getTime()) return true
  if (d.getTime() > today.getTime()) return false

  // Same calendar day: compare time of day
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const targetMinutes = useEndTime ? range.endMinutes : range.startMinutes
  return targetMinutes <= nowMinutes
}

/**
 * Determine whether a session's scheduled window has already passed.
 */
export function isSessionInPast(session, now = new Date()) {
  if (!session || !session.date || !session.time) return true
  return isDateTimeInPast(session.date, session.time, now, true)
}

/**
 * Return the 7 calendar days (Monday to Sunday) for a week offset from the current week.
 */
export function getWeekDays(weekOffset = 0, now = new Date()) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const dayOfWeek = today.getDay() // 0 = Sun, 1 = Mon, ...
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
  const monday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + diffToMonday + weekOffset * 7
  )

  const todayISO = toISODate(today)
  const days = []

  for (let i = 0; i < 7; i += 1) {
    const current = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)
    const iso = toISODate(current)
    days.push({
      iso,
      day: WEEKDAY_SHORT[current.getDay()],
      dayNumber: current.getDate(),
      monthShort: MONTH_SHORT[current.getMonth()],
      label: `${MONTH_SHORT[current.getMonth()]} ${current.getDate()}`,
      isToday: iso === todayISO,
      isPast: current.getTime() < today.getTime(),
    })
  }

  const midWeek = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3)
  const monthLabel = `${MONTH_LONG[midWeek.getMonth()]} ${midWeek.getFullYear()}`

  return { days, monthLabel }
}

/**
 * Format current local time as "07:35 PM".
 */
export function formatCurrentTime(now = new Date()) {
  let hours = now.getHours()
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const period = hours >= 12 ? 'PM' : 'AM'
  hours = hours % 12 || 12
  return `${String(hours).padStart(2, '0')}:${minutes} ${period}`
}
