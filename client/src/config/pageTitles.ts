/** Page titles for TopBar — works with BrowserRouter (no data router). */
export function getPageTitle(pathname: string): string {
  const path = pathname.replace(/\/$/, '') || '/';

  const exact: Record<string, string> = {
    '/': 'Dashboard',
    '/students': 'Students',
    '/batches': 'Academic Batches',
    '/users': 'Users',
    '/liaison': 'Parent Calls',
    '/students/new': 'Student Registration',
    '/periods': 'Period Management',
    '/attendance': 'Daily Attendance',
    '/attendance/history': 'Attendance History',
    '/attendance/reports': 'Attendance Reports',
    '/books': 'Books & Exams',
    '/exams/config': 'Examination Configuration',
    '/exams/marks': 'Examination Marks Entry',
    '/exams/results': 'Examination Results',
    '/reports': 'Reports',
    '/settings': 'Settings',
  };

  if (exact[path]) return exact[path];
  if (/^\/students\/[^/]+\/edit$/.test(path)) return 'Edit Student';
  if (/^\/students\/[^/]+$/.test(path)) return 'Student Profile';
  if (path.startsWith('/exams/progress')) return 'Student Examination Progress';
  if (/^\/exams\/results\/[^/]+\/print$/.test(path)) return 'Printable Result Sheet';

  return 'Dashboard';
}