import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';

type PrintData = {
  student: {
    studentId: string;
    fullName: string;
    period: { name: string };
    books: {
      book: { name: string };
      writingMarks: number | null;
      practiceMarks: number | null;
      totalMarks: number | null;
      status: string;
    }[];
  };
  settings: { academyName: string; academyAddress: string } | null;
};

export function PrintResultPage() {
  const { studentId } = useParams();
  const { data } = useQuery({
    queryKey: ['print', studentId],
    queryFn: () => unwrap<PrintData>(api.get(`/exams/print/${studentId}`)),
    enabled: !!studentId,
  });

  if (!data) return <p>Loading…</p>;

  return (
    <div>
      <div className="no-print mb-4 flex gap-2">
        <Button onClick={() => window.print()}>Print result sheet</Button>
      </div>
      <div className="mx-auto max-w-3xl rounded-xl border border-outline-variant bg-white p-8 print:border-0">
        <div className="border-b border-outline-variant pb-4 text-center">
          <p className="font-headline text-xl font-bold text-primary">{data.settings?.academyName}</p>
          <p className="text-sm text-on-surface-variant">{data.settings?.academyAddress}</p>
          <h1 className="mt-4 font-headline text-lg font-semibold">Computer Studies – Individual Result Sheet</h1>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <p>
            <strong>Name:</strong> {data.student.fullName}
          </p>
          <p>
            <strong>ID:</strong> {data.student.studentId}
          </p>
          <p>
            <strong>Period:</strong> {data.student.period.name}
          </p>
          <p>
            <strong>Date:</strong> {new Date().toLocaleDateString()}
          </p>
        </div>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-outline-variant">
              <th className="py-2 text-left">Book</th>
              <th className="py-2 text-left">Writing</th>
              <th className="py-2 text-left">Practice</th>
              <th className="py-2 text-left">Total /100</th>
              <th className="py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {data.student.books.map((b, i) => (
              <tr key={i} className="border-b border-outline-variant/50">
                <td className="py-2">{b.book.name}</td>
                <td className="py-2">{b.writingMarks ?? '—'}</td>
                <td className="py-2">{b.practiceMarks ?? '—'}</td>
                <td className="py-2">{b.totalMarks ?? '—'}</td>
                <td className="py-2 capitalize">{b.status.replace(/_/g, ' ').toLowerCase()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-8 text-center text-xs text-on-surface-variant">Authorized signature: Computer Studies Teacher</p>
      </div>
    </div>
  );
}