import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ClipboardList, Download, FileSpreadsheet, GraduationCap, Users } from 'lucide-react';
import { useState } from 'react';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody } from '../components/ui/Card';

import { getApiBaseUrl } from '../api/config';

async function download(url: string, filename: string) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${localStorage.getItem('horseed_token')}` },
  });
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

export function ReportsPage() {
  const [batchId, setBatchId] = useState('');
  const { data: batches = [] } = useQuery({
    queryKey: ['batches'],
    queryFn: () => unwrap<{ id: string; name: string }[]>(api.get('/batches')),
  });

  const API_BASE = getApiBaseUrl();
  const batchQs = batchId ? `&batchId=${batchId}` : '';

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-outline-variant bg-gradient-to-br from-primary to-primary/90 px-6 py-8 text-white shadow-md">
        <p className="text-sm font-medium text-white/70">Horseed Academy</p>
        <h2 className="mt-1 font-headline text-2xl font-bold">Reports &amp; exports</h2>
        <p className="mt-2 max-w-xl text-sm text-white/80">
          Professional attendance and examination reports for your academic batches. Filter by batch, preview in the app, or export PDF and Excel.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-sm text-white/90">
            Academic batch
            <select
              value={batchId}
              onChange={(e) => setBatchId(e.target.value)}
              className="ml-2 rounded-lg border-0 bg-white/10 px-3 py-1.5 text-sm text-white backdrop-blur [&>option]:text-primary"
            >
              <option value="">All batches</option>
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="overflow-hidden">
          <div className="h-1.5 bg-academy-green" />
          <CardBody className="space-y-4 p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-academy-green/15 p-3 text-academy-green">
                <ClipboardList className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-headline text-lg font-semibold text-primary">Attendance reports</h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  Daily, period, and student attendance with percentages and export.
                </p>
              </div>
            </div>
            <Link to="/attendance/reports">
              <Button variant="outline" className="w-full sm:w-auto">
                Open interactive report
              </Button>
            </Link>
            <div className="flex flex-wrap gap-2">
              <Button variant="green" onClick={() => download(`${API_BASE}/reports/attendance/export?format=pdf${batchQs}`, 'attendance-report.pdf')}>
                <Download className="h-4 w-4" />
                PDF
              </Button>
              <Button variant="outline" onClick={() => download(`${API_BASE}/reports/attendance/export?format=xlsx${batchQs}`, 'attendance-report.xlsx')}>
                <FileSpreadsheet className="h-4 w-4" />
                Excel
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card className="overflow-hidden">
          <div className="h-1.5 bg-secondary-accent" />
          <CardBody className="space-y-4 p-6">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-secondary-accent/15 p-3 text-secondary-accent">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-headline text-lg font-semibold text-primary">Examination reports</h3>
                <p className="mt-1 text-sm text-on-surface-variant">
                  All six Computer Studies books, totals per student, batch-ready for printing.
                </p>
              </div>
            </div>
            <Link to="/exams/results">
              <Button variant="outline">View results grid</Button>
            </Link>
            <div className="flex flex-wrap gap-2">
              <Button variant="green" onClick={() => download(`${API_BASE}/reports/examination/export?format=pdf${batchQs}`, 'examination-report.pdf')}>
                <Download className="h-4 w-4" />
                PDF
              </Button>
              <Button variant="outline" onClick={() => download(`${API_BASE}/reports/examination/export?format=xlsx${batchQs}`, 'examination-report.xlsx')}>
                <FileSpreadsheet className="h-4 w-4" />
                Excel
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardBody className="flex items-center gap-4 p-6">
          <Users className="h-8 w-8 text-primary" />
          <div>
            <p className="font-semibold text-primary">Tip</p>
            <p className="text-sm text-on-surface-variant">
              Create an academic batch each year, assign students on registration, then filter reports by batch for graduation summaries.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}