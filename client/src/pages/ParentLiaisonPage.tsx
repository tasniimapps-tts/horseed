import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { ParentCallLogs } from '../components/ParentCallLogs';
import { useToast } from '../context/ToastContext';
import { inputClass } from '../components/ui/fieldStyles';

type Row = {
  id: string;
  status: string;
  parentCallReason: string | null;
  parentCalledAt: string | null;
  student: {
    fullName: string;
    studentId: string;
    parentPhone: string | null;
    period: { name: string };
    batch: { name: string };
  };
};

export function ParentLiaisonPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [focus, setFocus] = useState('all');
  const [activeRecord, setActiveRecord] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');

  const { data } = useQuery({
    queryKey: ['liaison-attendance', date, focus],
    queryFn: () =>
      unwrap<{ rows: Row[] }>(
        api.get('/liaison/attendance', { params: { date, focus } }),
      ),
  });

  const saveCall = useMutation({
    mutationFn: (recordId: string) =>
      unwrap(
        api.patch(`/liaison/attendance/${recordId}/parent-call`, {
          parentCallReason: reason,
          parentCallNotes: notes || null,
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['liaison-attendance'] });
      qc.invalidateQueries({ queryKey: ['parent-call-logs'] });
      setActiveRecord(null);
      setReason('');
      setNotes('');
      toast.success('Parent call saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const rows = data?.rows ?? [];

  return (
    <div className="space-y-6">
    <Card>
      <CardHeader title="Parent Contact — Attendance" subtitle="View present/absent students and log parent calls" />
      <CardBody className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
          <select value={focus} onChange={(e) => setFocus(e.target.value)} className={inputClass}>
            <option value="all">All attendance</option>
            <option value="absent">Absent / late only</option>
            <option value="needs_call">Needs parent call</option>
          </select>
        </div>

        <div className="space-y-3 md:hidden">
          {rows.map((r) => (
            <div key={r.id} className="rounded-xl border border-outline-variant p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-primary">{r.student.fullName}</p>
                  <p className="font-mono text-xs text-on-surface-variant">{r.student.studentId}</p>
                </div>
                <Badge status={r.status} />
              </div>
              <p className="mt-2 text-sm text-on-surface-variant">
                {r.student.batch.name} · {r.student.period.name}
              </p>
              <p className="mt-1 font-mono text-sm">{r.student.parentPhone ?? 'No parent phone'}</p>
              {r.parentCallReason ? (
                <p className="mt-2 text-sm">{r.parentCallReason}</p>
              ) : null}
              {(r.status === 'ABSENT' || r.status === 'LATE' || r.status === 'EXCUSED') && r.student.parentPhone ? (
                <Button variant="outline" className="mt-3 w-full" onClick={() => setActiveRecord(r.id)}>
                  Log call
                </Button>
              ) : null}
            </div>
          ))}
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Student</th>
                <th className="pb-2 text-left">Batch</th>
                <th className="pb-2 text-left">Period</th>
                <th className="pb-2 text-left">Status</th>
                <th className="pb-2 text-left">Parent phone</th>
                <th className="pb-2 text-left">Call log</th>
                <th className="pb-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="border-b border-outline-variant/50 align-top">
                  <td className="py-2">
                    <div className="font-medium">{r.student.fullName}</div>
                    <div className="font-mono text-xs text-on-surface-variant">{r.student.studentId}</div>
                  </td>
                  <td className="py-2">{r.student.batch.name}</td>
                  <td className="py-2">{r.student.period.name}</td>
                  <td className="py-2">
                    <Badge status={r.status} />
                  </td>
                  <td className="py-2 font-mono">{r.student.parentPhone ?? '—'}</td>
                  <td className="py-2 max-w-xs">
                    {r.parentCallReason ? (
                      <>
                        <p>{r.parentCallReason}</p>
                        {r.parentCalledAt ? (
                          <p className="text-xs text-on-surface-variant">{new Date(r.parentCalledAt).toLocaleString()}</p>
                        ) : null}
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2">
                    {(r.status === 'ABSENT' || r.status === 'LATE' || r.status === 'EXCUSED') && r.student.parentPhone ? (
                      <Button variant="outline" className="!py-1 !text-xs" onClick={() => setActiveRecord(r.id)}>
                        Log call
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {activeRecord ? (
          <div className="rounded-lg border border-outline-variant bg-surface-container-low p-4">
            <h3 className="font-semibold text-primary">Parent call reason</h3>
            <textarea
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Why was the student absent? (from parent)"
              className="mt-2 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
              rows={3}
            />
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional notes"
              className="mt-2 w-full rounded-lg border border-outline-variant px-3 py-2 text-sm"
            />
            <div className="mt-3 flex gap-2">
              <Button onClick={() => saveCall.mutate(activeRecord)} disabled={reason.length < 2 || saveCall.isPending}>
                Save call
              </Button>
              <Button variant="ghost" onClick={() => setActiveRecord(null)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : null}
      </CardBody>
    </Card>
    <ParentCallLogs />
    </div>
  );
}