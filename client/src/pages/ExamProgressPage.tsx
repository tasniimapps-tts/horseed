import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Card, CardBody, CardHeader } from '../components/ui/Card';

type StudentBook = {
  status: string;
  writingMarks: number | null;
  practiceMarks: number | null;
  totalMarks: number | null;
  completedAt: string | null;
  book: { name: string; examConfig: { writingMax: number; practiceMax: number } };
};

export function ExamProgressPage() {
  const { studentId: paramId } = useParams();
  const [selected, setSelected] = useState(paramId ?? '');

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => unwrap<{ id: string; fullName: string; studentId: string }[]>(api.get('/students')),
  });

  const { data: books = [] } = useQuery({
    queryKey: ['exam-progress', selected],
    queryFn: () => unwrap<StudentBook[]>(api.get(`/exams/student/${selected}/books`)),
    enabled: !!selected,
  });

  return (
    <Card>
      <CardHeader title="Student Examination Progress" />
      <CardBody className="space-y-4">
        <select value={selected} onChange={(e) => setSelected(e.target.value)} className="max-w-md rounded-lg border border-outline-variant px-3 py-2">
          <option value="">Select student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName} ({s.studentId})
            </option>
          ))}
        </select>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Book</th>
                <th className="pb-2 text-left">Exam types</th>
                <th className="pb-2 text-left">Marks</th>
                <th className="pb-2 text-left">Status</th>
                <th className="pb-2 text-left">Completed</th>
              </tr>
            </thead>
            <tbody>
              {books.map((b, i) => (
                <tr key={i} className="border-b border-outline-variant/50">
                  <td className="py-2 font-medium">{b.book.name}</td>
                  <td className="py-2 text-on-surface-variant">
                    {[b.book.examConfig.writingMax > 0 ? 'Writing' : null, b.book.examConfig.practiceMax > 0 ? 'Practice' : null]
                      .filter(Boolean)
                      .join(', ')}
                  </td>
                  <td className="py-2">
                    {b.writingMarks != null ? `W: ${b.writingMarks}` : ''}
                    {b.practiceMarks != null ? ` P: ${b.practiceMarks}` : ''}
                    {b.totalMarks != null ? ` → ${b.totalMarks}/100` : '—'}
                  </td>
                  <td className="py-2">
                    <Badge status={b.status} />
                  </td>
                  <td className="py-2">{b.completedAt ? new Date(b.completedAt).toLocaleDateString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}