import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';

type Student = { id: string; studentId: string; fullName: string };
type BookDetail = {
  book: { id: number; name: string; examConfig: { writingMax: number; practiceMax: number } };
  writingMarks: number | null;
  practiceMarks: number | null;
  status: string;
};

export function ExamMarksPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [studentId, setStudentId] = useState('');
  const [bookId, setBookId] = useState('');
  const [writing, setWriting] = useState('');
  const [practice, setPractice] = useState('');

  const { data: students = [] } = useQuery({
    queryKey: ['students'],
    queryFn: () => unwrap<Student[]>(api.get('/students')),
  });

  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => unwrap<{ id: number; name: string }[]>(api.get('/books')),
  });

  const { data: detail } = useQuery({
    queryKey: ['exam-detail', studentId, bookId],
    queryFn: () => unwrap<BookDetail>(api.get(`/exams/student/${studentId}/book/${bookId}`)),
    enabled: !!studentId && !!bookId,
  });

  const save = useMutation({
    mutationFn: (finalize: boolean) =>
      unwrap(
        api.put(`/exams/student/${studentId}/book/${bookId}`, {
          ...(detail?.book.examConfig.writingMax
            ? { writingMarks: writing ? Number(writing) : detail?.writingMarks }
            : {}),
          ...(detail?.book.examConfig.practiceMax
            ? { practiceMarks: practice ? Number(practice) : detail?.practiceMarks }
            : {}),
          finalizeAll: finalize,
        }),
      ),
    onSuccess: (_d, finalize) => {
      qc.invalidateQueries({ queryKey: ['exam-detail', studentId, bookId] });
      toast.success(finalize ? 'Marks finalized successfully' : 'Marks saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const config = detail?.book.examConfig;
  const total =
    (writing ? Number(writing) : detail?.writingMarks ?? 0) +
    (practice ? Number(practice) : detail?.practiceMarks ?? 0);

  return (
    <Card className="max-w-2xl">
      <CardHeader title="Examination Marks Entry" />
      <CardBody className="space-y-4">
        <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full rounded-lg border border-outline-variant px-3 py-2">
          <option value="">Select student</option>
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.fullName} ({s.studentId})
            </option>
          ))}
        </select>
        <select value={bookId} onChange={(e) => setBookId(e.target.value)} className="w-full rounded-lg border border-outline-variant px-3 py-2">
          <option value="">Select book</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        {detail && config ? (
          <div className="space-y-3 rounded-lg border border-outline-variant p-4">
            {config.writingMax > 0 ? (
              <label className="block text-sm">
                Writing exam (max {config.writingMax})
                <input
                  type="number"
                  min={0}
                  max={config.writingMax}
                  value={writing || detail.writingMarks?.toString() || ''}
                  onChange={(e) => setWriting(e.target.value)}
                  className="mt-1 w-full rounded border border-outline-variant px-3 py-2"
                />
              </label>
            ) : null}
            {config.practiceMax > 0 ? (
              <label className="block text-sm">
                Practice exam (max {config.practiceMax})
                <input
                  type="number"
                  min={0}
                  max={config.practiceMax}
                  value={practice || detail.practiceMarks?.toString() || ''}
                  onChange={(e) => setPractice(e.target.value)}
                  className="mt-1 w-full rounded border border-outline-variant px-3 py-2"
                />
              </label>
            ) : null}
            <p className="font-semibold text-primary">Total: {total}/100</p>
            <p className="text-sm text-on-surface-variant">Status: {detail.status.replace(/_/g, ' ')}</p>
            <div className="flex gap-2">
              <Button onClick={() => save.mutate(false)} disabled={save.isPending}>
                Save marks
              </Button>
              <Button variant="green" onClick={() => save.mutate(true)} disabled={save.isPending}>
                Finalize examination
              </Button>
            </div>
          </div>
        ) : null}
      </CardBody>
    </Card>
  );
}