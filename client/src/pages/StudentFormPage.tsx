import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import api, { getApiErrorMessage, unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';

type Batch = { id: string; name: string; isActive: boolean };

export function StudentFormPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const toast = useToast();
  const [form, setForm] = useState({
    fullName: '',
    gender: 'MALE',
    phone: '',
    parentPhone: '',
    batchId: '',
    periodId: '1',
    registrationDate: new Date().toISOString().slice(0, 10),
    status: 'ACTIVE',
  });

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => unwrap<Batch[]>(api.get('/batches')),
  });

  useEffect(() => {
    const active = batches.find((b) => b.isActive) ?? batches[0];
    if (active && !form.batchId) setForm((f) => ({ ...f, batchId: active.id }));
  }, [batches, form.batchId]);

  const mutation = useMutation({
    mutationFn: () =>
      unwrap(
        api.post('/students', {
          ...form,
          periodId: Number(form.periodId),
          phone: form.phone || null,
          parentPhone: form.parentPhone || null,
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['students'] });
      toast.success('Student registered successfully');
      navigate('/students');
    },
    onError: (e: unknown) => toast.error(getApiErrorMessage(e)),
  });

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader title="Student Registration" subtitle="Assign an academic batch and all six books automatically" />
      <CardBody>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            mutation.mutate();
          }}
        >
          <label className="block text-sm font-medium">
            Full name
            <input
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Academic batch
            <select
              required
              value={form.batchId}
              onChange={(e) => setForm({ ...form, batchId: e.target.value })}
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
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
            <label className="block text-sm font-medium">
              Gender
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
              >
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
              </select>
            </label>
            <label className="block text-sm font-medium">
              Assigned period
              <select
                value={form.periodId}
                onChange={(e) => setForm({ ...form, periodId: e.target.value })}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    Period {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">
            Parent phone
            <input
              value={form.parentPhone}
              onChange={(e) => setForm({ ...form, parentPhone: e.target.value })}
              placeholder="For parent liaison calls"
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
            />
          </label>
          <label className="block text-sm font-medium">
            Student phone (optional)
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
            />
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Registration date
              <input
                type="date"
                required
                value={form.registrationDate}
                onChange={(e) => setForm({ ...form, registrationDate: e.target.value })}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium">
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="mt-1 w-full rounded-lg border border-outline-variant px-3 py-2"
              >
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </label>
          </div>
          {mutation.isError ? (
            <p className="text-sm text-red-600">{(mutation.error as Error).message}</p>
          ) : null}
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={mutation.isPending || !form.batchId}>
              Register student
            </Button>
            <Button type="button" variant="outline" onClick={() => navigate('/students')}>
              Cancel
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}