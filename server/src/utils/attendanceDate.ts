const DEFAULT_TZ = process.env.ATTENDANCE_TIMEZONE ?? 'Africa/Mogadishu';

/** Calendar date YYYY-MM-DD in the academy's timezone (default Mogadishu). */
export function todayAttendanceDateString(now = new Date(), timeZone = DEFAULT_TZ): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isTodayAttendanceDate(dateStr: string, now = new Date(), timeZone = DEFAULT_TZ): boolean {
  return dateStr === todayAttendanceDateString(now, timeZone);
}

/** Calendar part of a Prisma `@db.Date` field as YYYY-MM-DD. */
export function prismaDateToString(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}