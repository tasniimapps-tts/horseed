import type { UserRole } from '../context/AuthContext';

export const MODULES = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'students', label: 'Students' },
  { key: 'batches', label: 'Academic batches' },
  { key: 'periods', label: 'Periods' },
  { key: 'attendance', label: 'Attendance' },
  { key: 'books', label: 'Books & exams' },
  { key: 'exams', label: 'Examination results' },
  { key: 'reports', label: 'Reports' },
  { key: 'settings', label: 'Settings' },
  { key: 'users', label: 'Users' },
  { key: 'liaison', label: 'Parent calls' },
] as const;

export type ModuleKey = (typeof MODULES)[number]['key'];
export type PermissionAction = 'read' | 'create' | 'update' | 'delete';
export type PermissionsMap = Partial<Record<ModuleKey, PermissionAction[]>>;

const ALL: PermissionAction[] = ['read', 'create', 'update', 'delete'];

export function defaultPermissionsForRole(role: UserRole): PermissionsMap {
  if (role === 'ADMIN') {
    return Object.fromEntries(MODULES.map((m) => [m.key, [...ALL]])) as PermissionsMap;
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
  return { liaison: ['read', 'update'], attendance: ['read'] };
}

export function emptyPermissions(): PermissionsMap {
  return Object.fromEntries(MODULES.map((m) => [m.key, []])) as PermissionsMap;
}