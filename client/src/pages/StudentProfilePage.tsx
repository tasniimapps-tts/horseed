import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';

type Profile = {
  student: {
    id: string;
    studentId: string;
    fullName: string;
    gender: string;
    phone: string | null;
    parentPhone: string | null;
    period: { id: number; name: string };
    batch: { name: string };
    registrationDate: string;
    status: string;
    books: Array<{
      status: string;
      writingMarks: number | null;
      practiceMarks: number | null;
      totalMarks: number | null;
      book: { name: string };
    }>;
  };
  attendanceSummary: {
    totalSessions: number;
    present: number;
    absent: number;
    late: number;
    percentage: number;
  };
};

export function StudentProfilePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ['student-profile', id],
    queryFn: () => unwrap<Profile>(api.get(`/students/${id}/profile`)),
    enabled: !!id,
  });

  const [periodId, setPeriodId] = useState('1');

  const toggleStatus = useMutation({
    mutationFn: (status: string) => unwrap(api.patch(`/students/${id}/status`, { status })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student-profile', id] });
      toast.success('Student status updated successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const changePeriod = useMutation({
    mutationFn: () => unwrap(api.patch(`/students/${id}/period`, { periodId: Number(periodId) })),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['student-profile', id] });
      toast.success('Period updated successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: () => unwrap(api.delete(`/students/${id}`)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student deleted successfully');
      navigate('/students');
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  useEffect(() => {
    if (data?.student.period?.id) setPeriodId(String(data.student.period.id));
  }, [data?.student.period?.id]);

  if (isLoading || !data) return <p>Loading profile…</p>;
  const { student, attendanceSummary } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3">
        <Link to={`/students/${student.id}/edit`}>
          <Button variant="outline">
            <Pencil className="h-4 w-4" />
            Edit student
          </Button>
        </Link>
        <Link to={`/exams/progress/${student.id}`}>
          <Button variant="outline">Examination progress</Button>
        </Link>
        <Button
          variant="outline"
          onClick={() =>
            toggleStatus.mutate(student.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')
          }
        >
          {student.status === 'ACTIVE' ? 'Deactivate' : 'Activate'} student
        </Button>
        {student.status === 'ACTIVE' ? (
          <Button variant="outline" onClick={() => toggleStatus.mutate('GRADUATED')}>
            Mark as graduated
          </Button>
        ) : null}
        {isAdmin ? (
          <Button
            variant="outline"
            className="text-red-700"
            disabled={remove.isPending}
            onClick={() => {
              if (
                window.confirm(
                  `Delete ${student.fullName} (${student.studentId})? This removes attendance and exam data permanently.`,
                )
              ) {
                remove.mutate();
              }
            }}
          >
            <Trash2 className="h-4 w-4" />
            Delete student
          </Button>
        ) : null}
      </div>

      <Card>
        <CardHeader title="Change period" subtitle="If the student moves to another daily period" />
        <CardBody className="flex flex-wrap items-end gap-3">
          <label className="text-sm">
            New period
            <select
              value={periodId}
              onChange={(e) => setPeriodId(e.target.value)}
              className="ml-2 rounded-lg border border-outline-variant px-3 py-2"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
          </label>
          <Button onClick={() => changePeriod.mutate()} disabled={changePeriod.isPending}>
            Update period
          </Button>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Personal Information" />
          <CardBody className="grid gap-2 text-sm">
            <p>
              <span className="text-on-surface-variant">Student ID:</span> {student.studentId}
            </p>
            <p>
              <span className="text-on-surface-variant">Name:</span> {student.fullName}
            </p>
            <p>
              <span className="text-on-surface-variant">Gender:</span> {student.gender}
            </p>
            <p>
              <span className="text-on-surface-variant">Parent phone:</span> {student.parentPhone ?? '—'}
            </p>
            <p>
              <span className="text-on-surface-variant">Student phone:</span> {student.phone ?? '—'}
            </p>
            <p>
              <span className="text-on-surface-variant">Batch:</span> {student.batch.name}
            </p>
            <p>
              <span className="text-on-surface-variant">Period:</span> {student.period.name}
            </p>
            <p>
              <span className="text-on-surface-variant">Registered:</span>{' '}
              {new Date(student.registrationDate).toLocaleDateString()}
            </p>
            <p className="flex items-center gap-2">
              <span className="text-on-surface-variant">Status:</span> <Badge status={student.status} />
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Attendance Summary" />
          <CardBody>
            <p className="font-headline text-4xl font-bold text-academy-green">{attendanceSummary.percentage}%</p>
            <p className="text-sm text-on-surface-variant">Attendance percentage</p>
            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-lg bg-surface-container p-3">
                <p className="font-bold text-primary">{attendanceSummary.present}</p>
                <p className="text-on-surface-variant">Present</p>
              </div>
              <div className="rounded-lg bg-surface-container p-3">
                <p className="font-bold text-primary">{attendanceSummary.absent}</p>
                <p className="text-on-surface-variant">Absent</p>
              </div>
              <div className="rounded-lg bg-surface-container p-3">
                <p className="font-bold text-primary">{attendanceSummary.late}</p>
                <p className="text-on-surface-variant">Late</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Examination Progress" />
        <CardBody className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Book</th>
                <th className="pb-2 text-left">Writing</th>
                <th className="pb-2 text-left">Practice</th>
                <th className="pb-2 text-left">Total</th>
                <th className="pb-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {student.books.map((b, i) => (
                <tr key={i} className="border-b border-outline-variant/50">
                  <td className="py-2 font-medium">{b.book.name}</td>
                  <td className="py-2">{b.writingMarks ?? '—'}</td>
                  <td className="py-2">{b.practiceMarks ?? '—'}</td>
                  <td className="py-2">{b.totalMarks != null ? `${b.totalMarks}/100` : '—'}</td>
                  <td className="py-2">
                    <Badge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardBody>
      </Card>
    </div>
  );
}