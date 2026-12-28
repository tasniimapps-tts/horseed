const styles: Record<string, string> = {
  PRESENT: 'bg-success-container text-green-900',
  ABSENT: 'bg-red-100 text-red-800',
  LATE: 'bg-warning-container text-on-warning-container',
  EXCUSED: 'bg-primary-container text-on-primary-container',
  ACTIVE: 'bg-success-container text-green-900',
  INACTIVE: 'bg-surface-container text-on-surface-variant',
  GRADUATED: 'bg-primary-container text-on-primary-container',
  NOT_STARTED: 'bg-surface-container text-on-surface-variant',
  IN_PROGRESS: 'bg-secondary-accent/15 text-secondary-accent',
  COMPLETED: 'bg-academy-green/15 text-academy-green',
};

export function Badge({ status }: { status: string }) {
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${styles[status] ?? 'bg-surface-container text-on-surface-variant'}`}
    >
      {label}
    </span>
  );
}