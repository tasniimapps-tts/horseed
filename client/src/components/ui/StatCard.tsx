import type { LucideIcon } from 'lucide-react';
import { Card, CardBody } from './Card';

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  accent?: 'primary' | 'green' | 'accent';
}) {
  const iconBg =
    accent === 'green'
      ? 'bg-academy-green/10 text-academy-green'
      : accent === 'accent'
        ? 'bg-secondary-accent/10 text-secondary-accent'
        : 'bg-primary/10 text-primary';
  return (
    <Card>
      <CardBody className="flex items-center justify-between">
        <div>
          <p className="text-sm text-on-surface-variant">{label}</p>
          <p className="mt-1 font-headline text-2xl font-bold text-primary">{value}</p>
        </div>
        <div className={`rounded-lg p-3 ${iconBg}`}>
          <Icon className="h-5 w-5" />
        </div>
      </CardBody>
    </Card>
  );
}