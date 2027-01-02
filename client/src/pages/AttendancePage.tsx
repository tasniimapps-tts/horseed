import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { formatDisplayDate, todayLocalDateString } from '../utils/date';
import { Link } from 'react-router-dom';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { AttendancePresentCheckbox, isAttendancePresent } from '../components/AttendanceStatusRadio';
import { ParentCallLogs } from '../components/ParentCallLogs';
import { useToast } from '../context/ToastContext';

type AttendanceRow = {
  student: { id: string; studentId: string; fullName: string };
  record: { status: string; remarks: string | null } | null;
};


export function AttendancePage() {
  const qc = useQueryClient();
  const toast = useToast();
  const today = todayLocalDateString();
  const date = today;
  const [periodId, setPeriodId] = useState('1');
  const [draft, setDraft] = useState<Record<string, { status: string; remarks: string }>>({});

  const { data } = useQuery({
    queryKey: ['attendance-session', date, periodId],
    queryFn: () =>
      unwrap<{
        rows: AttendanceRow[];
        summary: Record<string, number>;
      }>(api.get('/attendance/session', { params: { date, periodId } })),
  });

  const rows = data?.rows ?? [];
  const statuses = useMemo(() => {
    const map: Record<string, { status: string; remarks: string }> = {};
    for (const r of rows) {
      const rawStatus = draft[r.student.id]?.status ?? r.record?.status ?? 'PRESENT';
      const status = isAttendancePresent(rawStatus) ? 'PRESENT' : 'ABSENT';
      map[r.student.id] = {
        status,
        remarks: draft[r.student.id]?.remarks ?? r.record?.remarks ?? '',
      };
    }
    return map;
  }, [rows, draft]);

  const save = useMutation({
    mutationFn: () =>
      unwrap(
        api.post('/attendance/session', {
          date,
          periodId: Number(periodId),
          entries: rows.map((r) => ({
            studentId: r.student.id,
            status: statuses[r.student.id]?.status ?? 'PRESENT',
            remarks: statuses[r.student.id]?.remarks || null,
          })),
        }),
      ),
    onSuccess: () => {
      setDraft({});
      qc.invalidateQueries({ queryKey: ['attendance-session', date, periodId] });
      toast.success('Attendance saved successfully');
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  function markAll(status: string) {
    const next: typeof draft = {};
    for (const r of rows) next[r.student.id] = { status, remarks: statuses[r.student.id]?.remarks ?? '' };
    setDraft(next);
  }

  const summary = data?.summary;

  return (
    <div className="space-y-6">
      <Link to="/attendance/history" className="text-sm font-semibold text-secondary-accent hover:underline">
        View attendance history →
      </Link>
      <Card>
        <CardHeader title="Daily Attendance" />
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <p className="rounded-lg bg-surface-container px-3 py-2 text-sm text-on-surface-variant">
              <span className="font-medium text-primary">Today:</span> {formatDisplayDate(date)}
            </p>
            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
            <Button variant="outline" onClick={() => markAll('PRESENT')}>
              Mark all present
            </Button>
            <Button variant="outline" onClick={() => markAll('ABSENT')}>
              Mark all absent
            </Button>
            <Button onClick={() => save.mutate()} disabled={save.isPending}>
              Save attendance
            </Button>
          </div>

          {summary ? (
            <div className="flex flex-wrap gap-4 text-sm text-on-surface-variant">
              <span>Total: {summary.total}</span>
              <span className="text-green-900">Present: {summary.present + (summary.late ?? 0) + (summary.excused ?? 0)}</span>
              <span className="text-red-800">Absent: {summary.absent}</span>
            </div>
          ) : null}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b border-outline-variant text-on-surface-variant">
                <tr>
                  <th className="pb-2 text-left">ID</th>
                  <th className="pb-2 text-left">Name</th>
                  <th className="pb-2 text-left">Attendance</th>
                  <th className="pb-2 text-left">Remarks</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.student.id} className="border-b border-outline-variant/50">
                    <td className="py-2 font-mono text-xs">{r.student.studentId}</td>
                    <td className="py-2">{r.student.fullName}</td>
                    <td className="py-2">
                      <AttendancePresentCheckbox
                        present={isAttendancePresent(statuses[r.student.id]?.status)}
                        onChange={(present) =>
                          setDraft({
                            ...draft,
                            [r.student.id]: {
                              status: present ? 'PRESENT' : 'ABSENT',
                              remarks: statuses[r.student.id]?.remarks ?? '',
                            },
                          })
                        }
                      />
                    </td>
                    <td className="py-2">
                      <input
                        value={statuses[r.student.id]?.remarks ?? ''}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            [r.student.id]: {
                              status: statuses[r.student.id]?.status ?? 'PRESENT',
                              remarks: e.target.value,
                            },
                          })
                        }
                        className="w-full rounded border border-outline-variant px-2 py-1"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
      <ParentCallLogs />
    </div>
  );
}