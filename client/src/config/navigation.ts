import {
  LayoutDashboard,
  Users,
  Clock,
  ClipboardCheck,
  BookOpen,
  GraduationCap,
  FileBarChart,
  Settings,
  Layers,
  Phone,
  UserCog,
} from 'lucide-react';
import type { UserRole } from '../context/AuthContext';

export type NavItem = { to: string; label: string; icon: typeof LayoutDashboard };

const staffNavAfterDashboard: NavItem[] = [
  { to: '/students', label: 'Students', icon: Users },
  { to: '/batches', label: 'Academic Batches', icon: Layers },
  { to: '/periods', label: 'Periods', icon: Clock },
  { to: '/attendance', label: 'Attendance', icon: ClipboardCheck },
  { to: '/books', label: 'Books & Exams', icon: BookOpen },
  { to: '/exams/results', label: 'Examination Results', icon: GraduationCap },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const dashboardItem: NavItem = { to: '/', label: 'Dashboard', icon: LayoutDashboard };
const usersItem: NavItem = { to: '/users', label: 'Users', icon: UserCog };

const liaisonNav: NavItem[] = [{ to: '/liaison', label: 'Parent Calls', icon: Phone }];

export function navForRole(role: UserRole | undefined): NavItem[] {
  if (role === 'PARENT_LIAISON') return liaisonNav;
  if (role === 'ADMIN') {
    return [dashboardItem, usersItem, ...staffNavAfterDashboard];
  }
  return [dashboardItem, ...staffNavAfterDashboard];
}

/** Shortcuts for mobile bottom bar (full list stays in side drawer). */
export function mobileNavPrimary(role: UserRole | undefined): NavItem[] {
  if (role === 'PARENT_LIAISON') return liaisonNav;
  return [
    dashboardItem,
    { to: '/students', label: 'Students', icon: Users },
    { to: '/attendance', label: 'Attendance', icon: ClipboardCheck },
    { to: '/reports', label: 'Reports', icon: FileBarChart },
  ];
}