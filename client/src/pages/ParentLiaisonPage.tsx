import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';
import { inputClass } from '../components/ui/fieldStyles';
import { formatDisplayDate, todayLocalDateString } from '../utils/date';

type Row = {
  id: string;
  status: string;
  parentCallReason: string | null;
  student: {
    fullName: string;
    studentId: string;
    parentPhone: string | null;
    period: { name: string };
    batch: { name: string };
  };
};

function AbsenceReasonForm({
  recordId,
  initialReason,
  onSaved,
}: {
  recordId: string;
  initialReason: string;
  onSaved: () => void;
}) {
  const toast = useToast();
  const [reason, setReason] = useState(initialReason);

  const save = useMutation({
    mutationFn: () =>
      unwrap(
        api.patch(`/liaison/attendance/${recordId}/parent-call`, {
          parentCallReason: reason.trim(),
        }),
      ),
    onSuccess: () => {
      toast.success('Absence reason saved');
      onSaved();
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  const canSave = reason.trim().length >= 2;

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Why is the student off? (from parent)"
        className="min-h-[2.75rem] w-full flex-1 rounded-lg border border-outline-variant px-3 py-2 text-sm"
        rows={2}
      />
      <Button
        className="shrink-0 sm:mt-0"
        disabled={!canSave || save.isPending}
        onClick={() => save.mutate()}
      >
        {save.isPending ? 'Saving…' : 'Save'}
      </Button>
    </div>
  );
}

export function ParentLiaisonPage() {
  const qc = useQueryClient();
  const today = todayLocalDateString();
  const [periodId, setPeriodId] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['liaison-attendance', today, periodId],
    queryFn: () =>
      unwrap<{ rows: Row[] }>(
        api.get('/liaison/attendance', {
          params: {
            date: today,
            focus: 'absent',
            ...(periodId ? { periodId } : {}),
          },
        }),
      ),
  });

  const rows = data?.rows ?? [];

  return (
    <Card>
      <CardHeader
        title="Absent students — today"
        subtitle="Record why each absent student is off (from the parent)"
      />
      <CardBody className="space-y-4">
        <p className="rounded-lg bg-surface-container px-3 py-2 text-sm text-on-surface-variant">
          <span className="font-medium text-primary">Date:</span> {formatDisplayDate(today)}
          <span className="mx-2">·</span>
          Only today&apos;s absences can be updated here
        </p>

        <div className="max-w-xs">
          <label className="block text-sm font-medium text-on-surface-variant">
            Filter by period
            <select
              value={periodId}
              onChange={(e) => setPeriodId(e.target.value)}
              className={`${inputClass} mt-1`}
            >
              <option value="">All periods</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
          </label>
        </div>

        {isLoading ? (
          <p className="text-sm text-on-surface-variant">Loading…</p>
        ) : rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-outline-variant px-4 py-8 text-center text-sm text-on-surface-variant">
            No absent students for today. When teachers mark someone absent, they will appear here.
          </p>
        ) : (
          <>
            <div className="space-y-4 md:hidden">
              {rows.map((r) => (
                <div key={r.id} className="rounded-xl border border-outline-variant p-4">
                  <p className="font-semibold text-primary">{r.student.fullName}</p>
                  <p className="font-mono text-xs text-on-surface-variant">{r.student.studentId}</p>
                  <p className="mt-1 text-sm text-on-surface-variant">
                    {r.student.batch.name} · {r.student.period.name}
                  </p>
                  <p className="mt-1 font-mono text-sm">{r.student.parentPhone ?? 'No parent phone'}</p>
                  <div className="mt-3">
                    <AbsenceReasonForm
                      recordId={r.id}
                      initialReason={r.parentCallReason ?? ''}
                      onSaved={() => qc.invalidateQueries({ queryKey: ['liaison-attendance'] })}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="border-b border-outline-variant text-on-surface-variant">
                  <tr>
                    <th className="pb-2 text-left">Student</th>
                    <th className="pb-2 text-left">Batch / period</th>
                    <th className="pb-2 text-left">Parent phone</th>
                    <th className="pb-2 text-left">Reason off (from parent)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-outline-variant/50 align-top">
                      <td className="py-3">
                        <div className="font-medium">{r.student.fullName}</div>
                        <div className="font-mono text-xs text-on-surface-variant">{r.student.studentId}</div>
                      </td>
                      <td className="py-3 text-on-surface-variant">
                        {r.student.batch.name}
                        <br />
                        {r.student.period.name}
                      </td>
                      <td className="py-3 font-mono">{r.student.parentPhone ?? '—'}</td>
                      <td className="py-3 min-w-[280px]">
                        <AbsenceReasonForm
                          recordId={r.id}
                          initialReason={r.parentCallReason ?? ''}
                          onSaved={() => qc.invalidateQueries({ queryKey: ['liaison-attendance'] })}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}