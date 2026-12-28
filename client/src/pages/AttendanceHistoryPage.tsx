import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { unwrap } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Card, CardBody, CardHeader } from '../components/ui/Card';

type RecordRow = {
  id: string;
  date: string;
  student: { fullName: string; studentId: string };
  period: { name: string };
  status: string;
  remarks: string | null;
};

export function AttendanceHistoryPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [periodId, setPeriodId] = useState('');

  const { data: records = [] } = useQuery({
    queryKey: ['attendance-history', from, to, periodId],
    queryFn: () =>
      unwrap<RecordRow[]>(
        api.get('/attendance/history', {
          params: {
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
            ...(periodId ? { periodId } : {}),
          },
        }),
      ),
  });

  return (
    <div className="space-y-4">
      <Link to="/attendance/reports" className="text-sm font-semibold text-secondary-accent hover:underline">
        Open attendance reports →
      </Link>
      <Card>
        <CardHeader title="Attendance History" />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
              <option value="">All periods</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-outline-variant text-on-surface-variant">
                <tr>
                  <th className="pb-2 text-left">Date</th>
                  <th className="pb-2 text-left">Student</th>
                  <th className="pb-2 text-left">Period</th>
                  <th className="pb-2 text-left">Status</th>
                  <th className="pb-2 text-left">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id} className="border-b border-outline-variant/50">
                    <td className="py-2">{new Date(r.date).toLocaleDateString()}</td>
                    <td className="py-2">
                      {r.student.fullName}
                      <span className="ml-2 font-mono text-xs text-on-surface-variant">{r.student.studentId}</span>
                    </td>
                    <td className="py-2">{r.period.name}</td>
                    <td className="py-2">
                      <Badge status={r.status} />
                    </td>
                    <td className="py-2">{r.remarks ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}