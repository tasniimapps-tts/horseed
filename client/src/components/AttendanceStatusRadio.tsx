/** Map stored status to present (checked) vs absent (unchecked). */
export function isAttendancePresent(status: string | undefined | null): boolean {
  return status !== 'ABSENT';
}

export function AttendancePresentCheckbox({
  present,
  onChange,
}: {
  present: boolean;
  onChange: (present: boolean) => void;
}) {
  return (
    <label
      className={`inline-flex min-w-[7.5rem] cursor-pointer select-none items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors ${
        present
          ? 'border-academy-green/50 bg-academy-green/5'
          : 'border-outline-variant/80 bg-surface hover:bg-surface-container'
      }`}
    >
      <input
        type="checkbox"
        checked={present}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 shrink-0 rounded border-outline-variant text-academy-green accent-academy-green focus:ring-2 focus:ring-academy-green/25"
        aria-label={present ? 'Present' : 'Absent'}
      />
      <span className={`text-sm font-medium ${present ? 'text-green-900' : 'text-on-surface-variant'}`}>
        {present ? 'Present' : 'Absent'}
      </span>
    </label>
  );
}