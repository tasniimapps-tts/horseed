import { useQuery } from '@tanstack/react-query';
import api, { unwrap } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Card, CardBody, CardHeader } from './ui/Card';

type LogRow = {
  id: string;
  date: string;
  status: string;
  parentCallReason: string | null;
  parentCallNotes: string | null;
  parentCalledAt: string | null;
  student: {
    studentId: string;
    fullName: string;
    parentPhone: string | null;
    batch: { name: string };
  };
  period: { name: string };
  parentCalledBy: { fullName: string } | null;
};

export function ParentCallLogs() {
  const { isLiaison } = useAuth();
  const path = isLiaison ? '/liaison/parent-logs' : '/attendance/parent-logs';

  const { data: logs = [] } = useQuery({
    queryKey: ['parent-call-logs', path],
    queryFn: () => unwrap<LogRow[]>(api.get(path, { params: { limit: 40 } })),
  });

  return (
    <Card>
      <CardHeader title="Parent contact log" subtitle="Recorded reasons when parents were called about absences" />
      <CardBody className="overflow-x-auto">
        {logs.length === 0 ? (
          <p className="text-sm text-on-surface-variant">No parent calls logged yet.</p>
        ) : (
          <table className="w-full min-w-[800px] text-sm">
            <thead className="border-b border-outline-variant text-left text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              <tr>
                <th className="pb-3">Date</th>
                <th className="pb-3">Student</th>
                <th className="pb-3">Parent phone</th>
                <th className="pb-3">Status</th>
                <th className="pb-3">Reason (from parent)</th>
                <th className="pb-3">Called by</th>
                <th className="pb-3">Called at</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-outline-variant/40">
                  <td className="py-3">{new Date(log.date).toLocaleDateString()}</td>
                  <td className="py-3">
                    <div className="font-medium text-primary">{log.student.fullName}</div>
                    <div className="font-mono text-xs text-on-surface-variant">{log.student.studentId}</div>
                  </td>
                  <td className="py-3 font-mono text-xs">{log.student.parentPhone ?? '—'}</td>
                  <td className="py-3 capitalize">{log.status.toLowerCase()}</td>
                  <td className="py-3 max-w-xs">
                    <p>{log.parentCallReason}</p>
                    {log.parentCallNotes ? <p className="mt-1 text-xs text-on-surface-variant">{log.parentCallNotes}</p> : null}
                  </td>
                  <td className="py-3">{log.parentCalledBy?.fullName ?? '—'}</td>
                  <td className="py-3 text-xs">
                    {log.parentCalledAt ? new Date(log.parentCalledAt).toLocaleString() : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardBody>
    </Card>
  );
}