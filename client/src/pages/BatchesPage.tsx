import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';
import api from '../api/client';
import { callApi, successMessage } from '../api/callApi';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { inputClass, labelClass } from '../components/ui/fieldStyles';

type Batch = {
  id: string;
  name: string;
  startYear: number;
  endYear: number | null;
  isActive: boolean;
  _count: { students: number };
};

type BatchForm = {
  name: string;
  startYear: number;
  endYear: number;
  isActive: boolean;
};

const emptyForm = (): BatchForm => ({
  name: '',
  startYear: new Date().getFullYear(),
  endYear: new Date().getFullYear() + 1,
  isActive: true,
});

export function BatchesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [createForm, setCreateForm] = useState<BatchForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<BatchForm>(emptyForm);

  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: async () => (await callApi<Batch[]>(api.get('/batches'))).data,
  });

  const create = useMutation({
    mutationFn: () =>
      callApi(
        api.post('/batches', {
          name: createForm.name,
          startYear: createForm.startYear,
          endYear: createForm.endYear || null,
          isActive: createForm.isActive,
        }),
      ),
    onSuccess: ({ message }) => {
      qc.invalidateQueries({ queryKey: ['batches'] });
      setCreateForm(emptyForm());
      toast.success(successMessage(message, 'Batch created successfully'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const update = useMutation({
    mutationFn: (id: string) =>
      callApi(
        api.put(`/batches/${id}`, {
          name: editForm.name,
          startYear: editForm.startYear,
          endYear: editForm.endYear || null,
          isActive: editForm.isActive,
        }),
      ),
    onSuccess: ({ message }) => {
      qc.invalidateQueries({ queryKey: ['batches'] });
      setEditingId(null);
      toast.success(successMessage(message, 'Batch updated successfully'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => callApi(api.delete(`/batches/${id}`)),
    onSuccess: ({ message }) => {
      qc.invalidateQueries({ queryKey: ['batches'] });
      toast.success(successMessage(message, 'Batch deleted successfully'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function startEdit(b: Batch) {
    setEditingId(b.id);
    setEditForm({
      name: b.name,
      startYear: b.startYear,
      endYear: b.endYear ?? b.startYear + 1,
      isActive: b.isActive,
    });
  }

  function confirmDelete(b: Batch) {
    if (b._count.students > 0) {
      toast.error('Move or remove students before deleting this batch.');
      return;
    }
    if (window.confirm(`Delete batch “${b.name}”? This cannot be undone.`)) {
      remove.mutate(b.id);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Card>
        <CardHeader title="New academic batch" subtitle="Rename anytime — used for reports and registration" />
        <CardBody className="space-y-3">
          <label className={labelClass}>
            Batch name
            <input
              placeholder="e.g. Computer Studies 2025–2026"
              value={createForm.name}
              onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              className={inputClass}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className={labelClass}>
              Start year
              <input
                type="number"
                value={createForm.startYear}
                onChange={(e) => setCreateForm({ ...createForm, startYear: Number(e.target.value) })}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              End year
              <input
                type="number"
                value={createForm.endYear}
                onChange={(e) => setCreateForm({ ...createForm, endYear: Number(e.target.value) })}
                className={inputClass}
              />
            </label>
          </div>
          <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-on-surface">
            <input
              type="checkbox"
              checked={createForm.isActive}
              onChange={(e) => setCreateForm({ ...createForm, isActive: e.target.checked })}
              className="h-5 w-5 accent-academy-green"
            />
            Active batch
          </label>
          <Button className="w-full sm:w-auto" onClick={() => create.mutate()} disabled={!createForm.name.trim() || create.isPending}>
            Create batch
          </Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="All batches" />
        <CardBody className="space-y-3">
          {batches.length === 0 ? (
            <p className="text-sm text-on-surface-variant">No batches yet. Create one above.</p>
          ) : (
            batches.map((b) => (
              <div key={b.id} className="rounded-xl border border-outline-variant bg-surface-container-low p-4">
                {editingId === b.id ? (
                  <div className="space-y-3">
                    <label className={labelClass}>
                      Name
                      <input
                        value={editForm.name}
                        onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                        className={inputClass}
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className={labelClass}>
                        Start
                        <input
                          type="number"
                          value={editForm.startYear}
                          onChange={(e) => setEditForm({ ...editForm, startYear: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </label>
                      <label className={labelClass}>
                        End
                        <input
                          type="number"
                          value={editForm.endYear}
                          onChange={(e) => setEditForm({ ...editForm, endYear: Number(e.target.value) })}
                          className={inputClass}
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-2 text-sm font-medium">
                      <input
                        type="checkbox"
                        checked={editForm.isActive}
                        onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                        className="h-5 w-5 accent-academy-green"
                      />
                      Active
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <Button className="flex-1 sm:flex-none" onClick={() => update.mutate(b.id)} disabled={update.isPending}>
                        Save changes
                      </Button>
                      <Button variant="ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-primary">{b.name}</p>
                        <p className="mt-1 text-sm text-on-surface-variant">
                          {b.startYear}
                          {b.endYear ? ` – ${b.endYear}` : ''}
                          {' · '}
                          {b._count.students} student{b._count.students === 1 ? '' : 's'}
                        </p>
                        <span
                          className={`mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            b.isActive ? 'bg-academy-green/15 text-academy-green' : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          {b.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => startEdit(b)}
                          className="rounded-lg p-2.5 text-primary hover:bg-surface-container"
                          aria-label="Edit batch"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => confirmDelete(b)}
                          disabled={remove.isPending}
                          className="rounded-lg p-2.5 text-error hover:bg-red-50 disabled:opacity-40"
                          aria-label="Delete batch"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </CardBody>
      </Card>
    </div>
  );
}