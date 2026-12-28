import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';

type Book = {
  id: number;
  name: string;
  examConfig: { writingMax: number; practiceMax: number } | null;
};

export function ExamConfigPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => unwrap<Book[]>(api.get('/books')),
  });
  const [editing, setEditing] = useState<Record<number, { writingMax: number; practiceMax: number }>>({});

  const save = useMutation({
    mutationFn: ({ id, writingMax, practiceMax }: { id: number; writingMax: number; practiceMax: number }) =>
      unwrap(api.put(`/books/${id}/config`, { writingMax, practiceMax })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['books'] });
      toast.success('Exam configuration saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Card>
      <CardHeader title="Examination Configuration" subtitle="Combined maximum must equal 100 for each book" />
      <CardBody className="space-y-6">
        {books.map((b) => {
          const cfg = editing[b.id] ?? b.examConfig ?? { writingMax: 0, practiceMax: 100 };
          const total = cfg.writingMax + cfg.practiceMax;
          const canEditWriting = b.name !== 'MS Excel';
          const canEditPractice = b.name !== 'Computer Hardware';
          return (
            <div key={b.id} className="rounded-lg border border-outline-variant p-4">
              <h3 className="font-semibold text-primary">{b.name}</h3>
              <div className="mt-3 flex flex-wrap gap-4">
                {canEditWriting && cfg.writingMax > 0 || b.name === 'Computer Hardware' || b.name === 'MS Word' || b.name === 'MS Windows' || b.name === 'MS Access' || b.name === 'MS PowerPoint' ? (
                  canEditWriting ? (
                    <label className="text-sm">
                      Writing max
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={b.name === 'Computer Hardware' ? 100 : cfg.writingMax}
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            [b.id]: { ...cfg, writingMax: Number(e.target.value) },
                          })
                        }
                        disabled={b.name === 'Computer Hardware'}
                        className="ml-2 w-20 rounded border border-outline-variant px-2 py-1"
                      />
                    </label>
                  ) : null
                ) : null}
                {canEditPractice && (cfg.practiceMax > 0 || b.name !== 'Computer Hardware') ? (
                  <label className="text-sm">
                    Practice max
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={cfg.practiceMax}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          [b.id]: { ...cfg, practiceMax: Number(e.target.value) },
                        })
                      }
                      className="ml-2 w-20 rounded border border-outline-variant px-2 py-1"
                    />
                  </label>
                ) : null}
              </div>
              <p className={`mt-2 text-sm ${total === 100 ? 'text-academy-green' : 'text-error'}`}>Total: {total}/100</p>
              <Button
                className="mt-3"
                disabled={total !== 100 || save.isPending}
                onClick={() => save.mutate({ id: b.id, ...cfg })}
              >
                Save configuration
              </Button>
            </div>
          );
        })}
      </CardBody>
    </Card>
  );
}