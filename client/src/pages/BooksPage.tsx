import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api, { unwrap } from '../api/client';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

type Book = {
  id: number;
  name: string;
  examConfig: { writingMax: number; practiceMax: number } | null;
};

export function BooksPage() {
  const { data: books = [] } = useQuery({
    queryKey: ['books'],
    queryFn: () => unwrap<Book[]>(api.get('/books')),
  });

  return (
    <div className="space-y-6">
      <Link to="/exams/config">
        <Button variant="outline">Examination configuration</Button>
      </Link>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {books.map((b) => (
          <Card key={b.id}>
            <CardHeader title={b.name} />
            <CardBody className="text-sm text-on-surface-variant">
              <p>Maximum total: 100 marks</p>
              {b.examConfig ? (
                <ul className="mt-2 space-y-1">
                  {b.examConfig.writingMax > 0 ? <li>Writing: {b.examConfig.writingMax} marks</li> : null}
                  {b.examConfig.practiceMax > 0 ? <li>Practice: {b.examConfig.practiceMax} marks</li> : null}
                </ul>
              ) : null}
              <Link to="/exams/marks" className="mt-4 inline-block text-sm font-semibold text-secondary-accent">
                Enter marks →
              </Link>
            </CardBody>
          </Card>
        ))}
      </div>
    </div>
  );
}