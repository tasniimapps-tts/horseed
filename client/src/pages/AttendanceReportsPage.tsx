import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Download, FileSpreadsheet, Percent } from 'lucide-react';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

import { getApiBaseUrl } from '../api/config';

export function AttendanceReportsPage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [studentId, setStudentId] = useState('');
  const [periodId, setPeriodId] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['attendance-report', from, to, studentId, periodId],
    queryFn: () =>
      unwrap<{
        records: { id: string; date: string; student: { fullName: string }; status: string }[];
        percentage: number | null;
      }>(
        api.get('/attendance/report', {
          params: {
            ...(from ? { from } : {}),
            ...(to ? { to } : {}),
            ...(studentId ? { studentId } : {}),
            ...(periodId ? { periodId } : {}),
          },
        }),
      ),
  });

  const API_BASE = getApiBaseUrl();
  const params: Record<string, string> = {};
  if (from) params.from = from;
  if (to) params.to = to;
  if (studentId) params.studentId = studentId;
  if (periodId) params.periodId = periodId;

  async function download(format: 'pdf' | 'xlsx') {
    const res = await fetch(
      `${API_BASE}/reports/attendance/export?${new URLSearchParams({ ...params, format })}`,
      {
        headers: { Authorization: `Bearer ${localStorage.getItem('horseed_token')}` },
      },
    );
    const blob = await res.blob();
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = format === 'pdf' ? 'attendance-report.pdf' : 'attendance-report.xlsx';
    a.click();
  }

  const records = data?.records ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-outline-variant bg-surface-container-low px-6 py-6">
        <h2 className="font-headline text-xl font-bold text-primary">Attendance report</h2>
        <p className="mt-1 text-sm text-on-surface-variant">
          Filter by date range, student, or period. Export matches the filters below.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardBody className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">Records</p>
            <p className="mt-1 text-2xl font-bold text-primary">{records.length}</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-3 p-4">
            <div className="rounded-lg bg-academy-green/15 p-2 text-academy-green">
              <Percent className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-on-surface-variant">Attendance rate</p>
              <p className="text-2xl font-bold text-primary">
                {data?.percentage != null ? `${data.percentage}%` : '—'}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-3">
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <input placeholder="Student internal ID" value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm" />
            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
              <option value="">All periods</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
            <Button variant="green" onClick={() => download('pdf')}>
              <Download className="h-4 w-4" />
              PDF
            </Button>
            <Button variant="outline" onClick={() => download('xlsx')}>
              <FileSpreadsheet className="h-4 w-4" />
              Excel
            </Button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-outline-variant">
            <table className="w-full text-sm">
              <thead className="bg-primary/5 text-left text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-on-surface-variant">
                      Loading…
                    </td>
                  </tr>
                ) : records.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-on-surface-variant">
                      No records for these filters.
                    </td>
                  </tr>
                ) : (
                  records.map((r) => (
                    <tr key={r.id} className="border-t border-outline-variant/50">
                      <td className="px-4 py-3">{new Date(r.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3 font-medium text-primary">{r.student.fullName}</td>
                      <td className="px-4 py-3">
                        <Badge status={r.status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}