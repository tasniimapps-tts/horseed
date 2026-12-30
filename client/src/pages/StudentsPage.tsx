import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { inputClass } from '../components/ui/fieldStyles';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

type Student = {
  id: string;
  studentId: string;
  fullName: string;
  gender: string;
  period: { name: string };
  batch: { name: string };
  parentPhone: string | null;
  registrationDate: string;
  status: string;
};

export function StudentsPage() {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [periodId, setPeriodId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [status, setStatus] = useState('');

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => unwrap<{ id: string; name: string }[]>(api.get('/batches')),
  });

  const { data: students = [], isLoading } = useQuery({
    queryKey: ['students', search, periodId, batchId, status],
    queryFn: () =>
      unwrap<Student[]>(
        api.get('/students', {
          params: {
            ...(search ? { search } : {}),
            ...(periodId ? { periodId } : {}),
            ...(batchId ? { batchId } : {}),
            ...(status ? { status } : {}),
          },
        }),
      ),
  });

  const remove = useMutation({
    mutationFn: (studentId: string) => unwrap(api.delete(`/students/${studentId}`)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student deleted successfully');
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  function confirmDelete(s: Student) {
    if (
      !window.confirm(
        `Delete ${s.fullName} (${s.studentId})? Attendance and exam records for this student will be removed permanently.`,
      )
    ) {
      return;
    }
    remove.mutate(s.id);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-on-surface-variant">Register, edit, and manage student records</p>
        <Link to="/students/new" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">
            <Plus className="h-4 w-4" />
            Add student
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader title="Student List" />
        <CardBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-on-surface-variant" />
              <input
                placeholder="Search by name or ID"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`${inputClass} pl-9`}
              />
            </div>
            <select value={periodId} onChange={(e) => setPeriodId(e.target.value)} className={inputClass}>
              <option value="">All periods</option>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  Period {n}
                </option>
              ))}
            </select>
            <select value={batchId} onChange={(e) => setBatchId(e.target.value)} className={inputClass}>
              <option value="">All batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`${inputClass} sm:col-span-2`}
            >
              <option value="">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
              <option value="GRADUATED">Graduated</option>
            </select>
          </div>

          <div className="space-y-3 md:hidden">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-on-surface-variant">Loading…</p>
            ) : students.length === 0 ? (
              <p className="py-6 text-center text-sm text-on-surface-variant">No students match your filters.</p>
            ) : (
              students.map((s) => (
                <div key={s.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                  <Link to={`/students/${s.id}`} className="block active:opacity-80">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-primary">{s.fullName}</p>
                        <p className="font-mono text-xs text-on-surface-variant">{s.studentId}</p>
                      </div>
                      <Badge status={s.status} />
                    </div>
                    <p className="mt-2 text-sm text-on-surface-variant">
                      {s.batch.name} · {s.period.name}
                    </p>
                  </Link>
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-outline-variant/50 pt-3">
                    <Link to={`/students/${s.id}/edit`} className="flex-1 sm:flex-none">
                      <Button variant="outline" className="w-full">
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Button>
                    </Link>
                    {isAdmin ? (
                      <Button
                        variant="outline"
                        className="flex-1 text-red-700 sm:flex-none"
                        onClick={() => confirmDelete(s)}
                        disabled={remove.isPending}
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </Button>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[800px] text-left text-sm">
              <thead className="border-b border-outline-variant text-on-surface-variant">
                <tr>
                  <th className="pb-3 font-medium">Student ID</th>
                  <th className="pb-3 font-medium">Name</th>
                  <th className="pb-3 font-medium">Gender</th>
                  <th className="pb-3 font-medium">Batch</th>
                  <th className="pb-3 font-medium">Period</th>
                  <th className="pb-3 font-medium">Parent phone</th>
                  <th className="pb-3 font-medium">Registered</th>
                  <th className="pb-3 font-medium">Status</th>
                  <th className="pb-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-on-surface-variant">
                      Loading…
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-on-surface-variant">
                      No students match your filters.
                    </td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s.id} className="border-b border-outline-variant/60">
                      <td className="py-3 font-mono text-xs">{s.studentId}</td>
                      <td className="py-3 font-medium">
                        <Link to={`/students/${s.id}`} className="text-primary hover:underline">
                          {s.fullName}
                        </Link>
                      </td>
                      <td className="py-3 capitalize">{s.gender.toLowerCase()}</td>
                      <td className="py-3">{s.batch.name}</td>
                      <td className="py-3">{s.period.name}</td>
                      <td className="py-3 font-mono text-xs">{s.parentPhone ?? '—'}</td>
                      <td className="py-3">{new Date(s.registrationDate).toLocaleDateString()}</td>
                      <td className="py-3">
                        <Badge status={s.status} />
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link to={`/students/${s.id}/edit`}>
                            <Button variant="outline" className="h-8 px-2.5 text-xs">
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Button>
                          </Link>
                          {isAdmin ? (
                            <Button
                              variant="outline"
                              className="h-8 px-2.5 text-xs text-red-700"
                              onClick={() => confirmDelete(s)}
                              disabled={remove.isPending}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              Delete
                            </Button>
                          ) : null}
                        </div>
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