import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import api, { unwrap } from '../api/client';
import type { UserRole } from '../context/AuthContext';
import {
  defaultPermissionsForRole,
  type PermissionsMap,
} from '../config/permissions';
import { PermissionMatrix } from '../components/PermissionMatrix';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { inputClass } from '../components/ui/fieldStyles';
import { useToast } from '../context/ToastContext';
import { callApi, successMessage } from '../api/callApi';

type UserRow = {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  permissions: PermissionsMap | null;
};

export function UsersPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    email: '',
    fullName: '',
    password: '',
    role: 'PARENT_LIAISON' as UserRole,
    permissions: defaultPermissionsForRole('PARENT_LIAISON'),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => unwrap<UserRow[]>(api.get('/users')),
  });

  useEffect(() => {
    if (!editingId) return;
    const u = users.find((x) => x.id === editingId);
    if (!u) return;
    setForm({
      email: u.email,
      fullName: u.fullName,
      password: '',
      role: u.role,
      permissions:
        u.permissions && Object.keys(u.permissions).length > 0
          ? u.permissions
          : defaultPermissionsForRole(u.role),
    });
  }, [editingId, users]);

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        email: form.email,
        fullName: form.fullName,
        role: form.role,
        permissions: form.permissions,
        ...(form.password ? { password: form.password } : {}),
      };
      return editingId
        ? callApi(api.put(`/users/${editingId}`, payload))
        : callApi(api.post('/users', { ...payload, password: form.password }));
    },
    onSuccess: ({ message }) => {
      const wasEdit = Boolean(editingId);
      qc.invalidateQueries({ queryKey: ['users'] });
      setEditingId(null);
      setForm({
        email: '',
        fullName: '',
        password: '',
        role: 'PARENT_LIAISON',
        permissions: defaultPermissionsForRole('PARENT_LIAISON'),
      });
      toast.success(
        successMessage(message, wasEdit ? 'User updated successfully' : 'User created successfully'),
      );
    },
    onError: (e: Error) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => callApi(api.delete(`/users/${id}`)),
    onSuccess: ({ message }) => {
      qc.invalidateQueries({ queryKey: ['users'] });
      toast.success(successMessage(message, 'User deleted successfully'));
    },
    onError: (e: Error) => toast.error(e.message),
  });

  function confirmRemove(u: UserRow) {
    if (window.confirm(`Delete user ${u.fullName}?`)) remove.mutate(u.id);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Card>
        <CardHeader
          title={editingId ? 'Edit user' : 'Create user'}
          subtitle="Set role defaults, then fine-tune CRUD access per section"
        />
        <CardBody className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input placeholder="Full name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className={inputClass} />
            <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
            <input type="password" placeholder={editingId ? 'New password (optional)' : 'Password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
            <select
              value={form.role}
              onChange={(e) => {
                const role = e.target.value as UserRole;
                setForm({
                  ...form,
                  role,
                  permissions: defaultPermissionsForRole(role),
                });
              }}
              className={inputClass}
            >
              <option value="PARENT_LIAISON">Parent liaison</option>
              <option value="TEACHER">Teacher</option>
              <option value="ADMIN">Admin (full access)</option>
            </select>
          </div>
          {form.role !== 'ADMIN' ? (
            <PermissionMatrix
              value={form.permissions}
              onChange={(permissions) => setForm({ ...form, permissions })}
            />
          ) : (
            <p className="rounded-lg bg-primary/5 px-3 py-2 text-sm text-primary">
              Admins have full create, read, update, and delete on every section.
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button className="flex-1 sm:flex-none" onClick={() => save.mutate()} disabled={save.isPending}>
              {editingId ? 'Update user' : 'Create user'}
            </Button>
            {editingId ? (
              <Button variant="ghost" onClick={() => setEditingId(null)}>
                Cancel
              </Button>
            ) : null}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="All users" />
        <CardBody className="space-y-3">
          <div className="space-y-3 md:hidden">
            {users.map((u) => (
              <div key={u.id} className="rounded-xl border border-outline-variant p-4">
                <p className="font-semibold text-primary">{u.fullName}</p>
                <p className="text-sm text-on-surface-variant">{u.email}</p>
                <p className="mt-1 text-xs capitalize text-on-surface-variant">{u.role.replace(/_/g, ' ').toLowerCase()}</p>
                <div className="mt-3 flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setEditingId(u.id)}>
                    Edit
                  </Button>
                  <Button variant="ghost" className="flex-1 text-red-700" onClick={() => confirmRemove(u)}>
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="border-b border-outline-variant text-on-surface-variant">
              <tr>
                <th className="pb-2 text-left">Name</th>
                <th className="pb-2 text-left">Email</th>
                <th className="pb-2 text-left">Role</th>
                <th className="pb-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-outline-variant/50">
                  <td className="py-2 font-medium">{u.fullName}</td>
                  <td className="py-2">{u.email}</td>
                  <td className="py-2 capitalize">{u.role.replace(/_/g, ' ').toLowerCase()}</td>
                  <td className="py-2">
                    <div className="flex gap-2">
                      <Button variant="ghost" className="!px-2 !py-1 text-xs" onClick={() => setEditingId(u.id)}>
                        Edit
                      </Button>
                      <Button variant="ghost" className="!px-2 !py-1 text-xs text-red-700" onClick={() => confirmRemove(u)}>
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}