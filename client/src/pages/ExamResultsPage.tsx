import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Card, CardBody, CardHeader } from '../components/ui/Card';

type Row = {
  student: { id: string; studentId: string; fullName: string; period: { name: string } };
  books: { book: { name: string }; totalMarks: number | null; status: string }[];
  completedBooks: number;
  pendingBooks: number;
  totalMarks: number;
};

export function ExamResultsPage() {
  const [periodId, setPeriodId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [search, setSearch] = useState('');

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => unwrap<{ id: string; name: string }[]>(api.get('/batches')),
  });

  const { data: rows = [] } = useQuery({
    queryKey: ['exam-results', periodId, batchId, search],
    queryFn: () =>
      unwrap<Row[]>(
        api.get('/exams/results', {
          params: {
            ...(periodId ? { periodId } : {}),
            ...(batchId ? { batchId } : {}),
            ...(search ? { search } : {}),
          },
        }),
      ),
  });

  const bookNames = ['MS Windows', 'MS Word', 'MS Excel', 'MS Access', 'MS PowerPoint', 'Computer Hardware'];

  return (
    <Card>
      <CardHeader title="Examination Results" />
      <CardBody className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <input
            placeholder="Search student"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-lg border border-outline-variant px-3 py-2 text-sm"
          />
          <select value={batchId} onChange={(e) => setBatchId(e.target.value)} className="rounded-lg border border-outline-variant px-3 py-2 text-sm">
            <option value="">All batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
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
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Student</th>
                <th className="pb-2 text-left">Period</th>
                {bookNames.map((n) => (
                  <th key={n} className="pb-2 text-left text-xs">
                    {n.replace('MS ', '')}
                  </th>
                ))}
                <th className="pb-2 text-left">Total</th>
                <th className="pb-2 text-left">Print</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.student.id} className="border-b border-outline-variant/50">
                  <td className="py-2">
                    <div className="font-medium">{r.student.fullName}</div>
                    <div className="font-mono text-xs text-on-surface-variant">{r.student.studentId}</div>
                  </td>
                  <td className="py-2">{r.student.period.name}</td>
                  {r.books.map((b, i) => (
                    <td key={i} className="py-2">
                      {b.totalMarks ?? '—'}
                    </td>
                  ))}
                  <td className="py-2 font-semibold">{r.totalMarks}</td>
                  <td className="py-2">
                    <Link to={`/exams/results/${r.student.id}/print`} className="text-secondary-accent hover:underline">
                      Sheet
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-on-surface-variant">
          Completed / pending book exams are tracked per student ({rows[0]?.completedBooks ?? 0} completed typical).
        </p>
      </CardBody>
    </Card>
  );
}