import type { UserRole } from '@prisma/client';

export const MODULES = [
  'dashboard',
  'students',
  'batches',
  'periods',
  'attendance',
  'books',
  'exams',
  'reports',
  'settings',
  'users',
  'liaison',
] as const;

export type ModuleKey = (typeof MODULES)[number];
export type PermissionAction = 'read' | 'create' | 'update' | 'delete';

export type UserPermissions = Partial<Record<ModuleKey, PermissionAction[]>>;

const ALL: PermissionAction[] = ['read', 'create', 'update', 'delete'];

export function defaultPermissions(role: UserRole): UserPermissions {
  if (role === 'ADMIN') {
    return Object.fromEntries(MODULES.map((m) => [m, ALL])) as UserPermissions;
  }
  if (role === 'TEACHER') {
    return {
      dashboard: ALL,
      students: ALL,
      batches: ALL,
      periods: ['read'],
      attendance: ALL,
      books: ALL,
      exams: ALL,
      reports: ALL,
      settings: ['read', 'update'],
      liaison: ['read'],
    };
  }
  return {
    liaison: ['read', 'update'],
    attendance: ['read'],
  };
}

export function can(
  role: UserRole,
  custom: UserPermissions | null | undefined,
  module: ModuleKey,
  action: PermissionAction,
): boolean {
  if (role === 'ADMIN') return true;
  const perms = custom && Object.keys(custom).length > 0 ? custom : defaultPermissions(role);
  const list = perms[module] ?? [];
  return list.includes(action);
}