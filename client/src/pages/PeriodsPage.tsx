import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

type Period = {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  _count: { students: number };
};

export function PeriodsPage() {
  const [viewId, setViewId] = useState<number | null>(null);
  const { data: periods = [] } = useQuery({
    queryKey: ['periods'],
    queryFn: () => unwrap<Period[]>(api.get('/periods')),
  });

  type PeriodDetail = Period & {
    students: { id: string; studentId: string; fullName: string }[];
  };

  const { data: periodDetail } = useQuery({
    queryKey: ['period', viewId],
    queryFn: () => unwrap<PeriodDetail>(api.get(`/periods/${viewId}`)),
    enabled: viewId != null,
  });

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader title="Period Management" subtitle="Six daily Computer Studies periods" />
        <CardBody className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Period</th>
                <th className="pb-2 text-left">Start</th>
                <th className="pb-2 text-left">End</th>
                <th className="pb-2 text-left">Students</th>
                <th className="pb-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {periods.map((p) => (
                <tr key={p.id} className="border-b border-outline-variant/50">
                  <td className="py-3 font-medium text-primary">{p.name}</td>
                  <td className="py-3">{p.startTime}</td>
                  <td className="py-3">{p.endTime}</td>
                  <td className="py-3">{p._count.students}</td>
                  <td className="py-3">
                    <Button variant="ghost" className="!px-2 !py-1 text-secondary-accent" onClick={() => setViewId(p.id)}>
                      View students
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>

      {viewId && periodDetail ? (
        <Card>
          <CardHeader
            title={`${periodDetail.name} – Students`}
            action={
              <Button variant="ghost" onClick={() => setViewId(null)}>
                Close
              </Button>
            }
          />
          <CardBody>
            <ul className="space-y-2 text-sm">
              {periodDetail.students?.map((s: { id: string; studentId: string; fullName: string }) => (
                <li key={s.id} className="flex justify-between rounded-lg border border-outline-variant px-3 py-2">
                  <span>{s.fullName}</span>
                  <span className="font-mono text-xs text-on-surface-variant">{s.studentId}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}