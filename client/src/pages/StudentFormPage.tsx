import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { inputClass, labelClass } from '../components/ui/fieldStyles';
import { useToast } from '../context/ToastContext';

type Batch = { id: string; name: string; isActive: boolean };

type StudentDetail = {
  id: string;
  studentId: string;
  fullName: string;
  gender: string;
  phone: string | null;
  parentPhone: string | null;
  batchId: string;
  periodId: number;
  registrationDate: string;
  status: string;
};

const emptyForm = () => ({
  fullName: '',
  gender: 'MALE',
  phone: '',
  parentPhone: '',
  batchId: '',
  periodId: '1',
  registrationDate: new Date().toISOString().slice(0, 10),
  status: 'ACTIVE',
});

export function StudentFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState(emptyForm);
  const [hydrated, setHydrated] = useState(false);

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => unwrap<Batch[]>(api.get('/batches')),
  });

  const { data: existing, isLoading: loadingStudent } = useQuery({
    queryKey: ['student', id],
    queryFn: () => unwrap<StudentDetail>(api.get(`/students/${id}`)),
    enabled: isEdit && !!id,
  });

  useEffect(() => {
    if (isEdit || hydrated) return;
    const active = batches.find((b) => b.isActive) ?? batches[0];
    if (active) setForm((f) => ({ ...f, batchId: active.id }));
  }, [batches, isEdit, hydrated]);

  useEffect(() => {
    if (!existing || hydrated) return;
    const reg = existing.registrationDate.includes('T')
      ? existing.registrationDate.slice(0, 10)
      : existing.registrationDate;
    setForm({
      fullName: existing.fullName,
      gender: existing.gender,
      phone: existing.phone ?? '',
      parentPhone: existing.parentPhone ?? '',
      batchId: existing.batchId,
      periodId: String(existing.periodId),
      registrationDate: reg,
      status: existing.status,
    });
    setHydrated(true);
  }, [existing, hydrated]);

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        fullName: form.fullName,
        gender: form.gender,
        batchId: form.batchId,
        periodId: Number(form.periodId),
        registrationDate: form.registrationDate,
        status: form.status,
        phone: form.phone || null,
        parentPhone: form.parentPhone || null,
      };
      return isEdit
        ? unwrap(api.put(`/students/${id}`, payload))
        : unwrap(api.post('/students', payload));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      if (isEdit && id) {
        qc.invalidateQueries({ queryKey: ['student', id] });
        qc.invalidateQueries({ queryKey: ['student-profile', id] });
      }
      toast.success(isEdit ? 'Student updated successfully' : 'Student registered successfully');
      navigate(isEdit ? `/students/${id}` : '/students');
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  if (isEdit && loadingStudent) {
    return <p className="text-sm text-on-surface-variant">Loading student…</p>;
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader
        title={isEdit ? 'Edit student' : 'Student Registration'}
        subtitle={
          isEdit
            ? 'Update details — student ID and exam records stay linked'
            : 'Assign an academic batch and all six books automatically'
        }
      />
      <CardBody>
        {isEdit && existing ? (
          <p className="mb-4 rounded-lg bg-surface-container px-3 py-2 font-mono text-sm text-on-surface-variant">
            Student ID: <span className="font-semibold text-primary">{existing.studentId}</span>
          </p>
        ) : null}
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <label className={labelClass}>
            Full name
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Academic batch
            <select
              required
              value={form.batchId}
              onChange={(e) => setForm({ ...form, batchId: e.target.value })}
              className={inputClass}
            >
              <option value="">Select batch</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Gender
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className={inputClass}
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </label>
            <label className={labelClass}>
              Assigned period
              <select
                value={form.periodId}
                onChange={(e) => setForm({ ...form, periodId: e.target.value })}
                className={inputClass}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    Period {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className={labelClass}>
            Parent phone
            <input
              value={form.parentPhone}
              onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
              placeholder="For parent liaison calls"
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Student phone (optional)
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className={inputClass}
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              Registration date
              <input
                type="date"
                required
                value={form.registrationDate}
                onChange={(e) => setForm({ ...form, registrationDate: e.target.value })}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className={inputClass}
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
                <option value="GRADUATED">Graduated</option>
              </select>
            </label>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" disabled={mutation.isPending || !form.batchId}>
              {mutation.isPending
                ? isEdit
                  ? 'Saving…'
                  : 'Registering…'
                : isEdit
                  ? 'Save changes'
                  : 'Register student'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(isEdit && id ? `/students/${id}` : '/students')}
            >
              Cancel
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}