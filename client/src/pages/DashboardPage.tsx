import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { BookCheck, ClipboardList, Users, UserCheck } from 'lucide-react';
import api, { unwrap } from '../api/client';
import { StatCard } from '../components/ui/StatCard';
import { Card, CardBody, CardHeader } from '../components/ui/Card';

type DashboardData = {
  summary: {
    totalStudents: number;
    activeStudents: number;
    todayAttendance: number;
    completedExaminations: number;
    pendingExaminations: number;
  };
  attendanceTrend: { date: string; present: number; total: number }[];
  periodOverview: { id: number; name: string; startTime: string; endTime: string; studentCount: number }[];
  recentActivities: { id: string; message: string; createdAt: string }[];
  examProgress: { completed: number; pending: number };
};

export function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => unwrap<DashboardData>(api.get('/dashboard')),
  });

  if (isLoading || !data) {
    return <p className="text-on-surface-variant">Loading dashboard…</p>;
  }

  const { summary } = data;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-headline text-2xl font-bold text-primary">Welcome back, Computer Teacher</h2>
        <p className="text-sm text-on-surface-variant">Here is your academy overview for today.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Students" value={summary.totalStudents} icon={Users} />
        <StatCard label="Active Students" value={summary.activeStudents} icon={UserCheck} accent="green" />
        <StatCard label="Today's Attendance" value={summary.todayAttendance} icon={ClipboardList} accent="accent" />
        <StatCard label="Completed Exams" value={summary.completedExaminations} icon={BookCheck} accent="green" />
        <StatCard label="Pending Exams" value={summary.pendingExaminations} icon={BookCheck} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Attendance Overview" subtitle="Last 7 days" />
          <CardBody className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5eae5" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="present" fill="#12B43C" radius={[4, 4, 0, 0]} name="Present" />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Period Overview" subtitle="Students per period" />
          <CardBody className="space-y-3">
            {data.periodOverview.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg border border-outline-variant px-4 py-3">
                <div>
                  <p className="font-medium text-primary">{p.name}</p>
                  <p className="text-xs text-on-surface-variant">
                    {p.startTime} – {p.endTime}
                  </p>
                </div>
                <span className="font-headline text-lg font-bold text-academy-green">{p.studentCount}</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Recent Activity" />
          <CardBody className="space-y-3">
            {data.recentActivities.map((a) => (
              <div key={a.id} className="border-b border-outline-variant pb-3 last:border-0 last:pb-0">
                <p className="text-sm text-on-surface">{a.message}</p>
                <p className="text-xs text-on-surface-variant">{new Date(a.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Examination Progress" />
          <CardBody>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-lg bg-success-container/50 p-4 text-center">
                <p className="text-3xl font-bold text-academy-green">{data.examProgress.completed}</p>
                <p className="text-sm text-on-surface-variant">Completed</p>
              </div>
              <div className="rounded-lg bg-surface-container p-4 text-center">
                <p className="text-3xl font-bold text-primary">{data.examProgress.pending}</p>
                <p className="text-sm text-on-surface-variant">Pending</p>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}