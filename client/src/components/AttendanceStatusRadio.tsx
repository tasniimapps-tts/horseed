const OPTIONS = [
  { value: 'PRESENT', label: 'Present', color: 'border-academy-green bg-academy-green/10 text-green-900' },
  { value: 'ABSENT', label: 'Absent', color: 'border-red-400 bg-red-50 text-red-800' },
  { value: 'LATE', label: 'Late', color: 'border-amber-400 bg-warning-container text-on-warning-container' },
  { value: 'EXCUSED', label: 'Excused', color: 'border-secondary-accent bg-secondary-accent/10 text-primary' },
] as const;

export function AttendanceStatusRadio({
  value,
  onChange,
  groupName,
}: {
  value: string;
  onChange: (v: string) => void;
  groupName: string;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {OPTIONS.map((opt) => {
        const selected = value === opt.value;
        return (
          <label
            key={opt.value}
            className={`cursor-pointer rounded-full border px-2.5 py-1 text-xs font-semibold transition sm:px-3 ${
              selected ? opt.color : 'border-outline-variant bg-surface text-on-surface-variant hover:bg-surface-container'
            }`}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={selected}
              onChange={() => onChange(opt.value)}
              className="sr-only"
            />
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}