import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import api, { unwrap } from '../api/client';
import { Button } from '../components/ui/Button';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { useToast } from '../context/ToastContext';

type SettingsPayload = {
  settings: {
    academyName: string;
    academyAddress: string;
    academyPhone: string;
    studentIdPrefix: string;
    studentIdNextSequence: number;
    attendanceLateCountsAsPresent: boolean;
  };
  teacher: { email: string; fullName: string };
};

export function SettingsPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const { data } = useQuery({
    queryKey: ['settings'],
    queryFn: () => unwrap<SettingsPayload>(api.get('/settings')),
  });

  const [academy, setAcademy] = useState({ academyName: '', academyAddress: '', academyPhone: '' });
  const [studentId, setStudentId] = useState({ studentIdPrefix: '', studentIdNextSequence: 1 });
  const [attendance, setAttendance] = useState({ attendanceLateCountsAsPresent: true });
  const [teacher, setTeacher] = useState({ fullName: '', email: '', password: '' });

  useEffect(() => {
    if (!data) return;
    setAcademy({
      academyName: data.settings.academyName,
      academyAddress: data.settings.academyAddress,
      academyPhone: data.settings.academyPhone,
    });
    setStudentId({
      studentIdPrefix: data.settings.studentIdPrefix,
      studentIdNextSequence: data.settings.studentIdNextSequence,
    });
    setAttendance({ attendanceLateCountsAsPresent: data.settings.attendanceLateCountsAsPresent });
    setTeacher({ fullName: data.teacher.fullName, email: data.teacher.email, password: '' });
  }, [data]);

  const saveAcademy = useMutation({
    mutationFn: () => unwrap(api.put('/settings/academy', academy)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Academy information saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const saveStudentId = useMutation({
    mutationFn: () => unwrap(api.put('/settings/student-id', studentId)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Student ID settings saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const saveAttendance = useMutation({
    mutationFn: () => unwrap(api.put('/settings/attendance', attendance)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Attendance settings saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });
  const saveTeacher = useMutation({
    mutationFn: () =>
      unwrap(
        api.put('/settings/teacher', {
          fullName: teacher.fullName,
          email: teacher.email,
          ...(teacher.password ? { password: teacher.password } : {}),
        }),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['settings'] });
      toast.success('Teacher profile saved successfully');
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!data) return <p>Loading settings…</p>;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader title="Academy Information" />
        <CardBody className="space-y-3">
          <input value={academy.academyName} onChange={(e) => setAcademy({ ...academy, academyName: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Academy name" />
          <input value={academy.academyAddress} onChange={(e) => setAcademy({ ...academy, academyAddress: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Address" />
          <input value={academy.academyPhone} onChange={(e) => setAcademy({ ...academy, academyPhone: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" placeholder="Phone" />
          <Button onClick={() => saveAcademy.mutate()}>Save academy</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Teacher Profile" />
        <CardBody className="space-y-3">
          <input value={teacher.fullName} onChange={(e) => setTeacher({ ...teacher, fullName: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <input value={teacher.email} onChange={(e) => setTeacher({ ...teacher, email: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <input type="password" value={teacher.password} onChange={(e) => setTeacher({ ...teacher, password: e.target.value })} placeholder="New password (optional)" className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <Button onClick={() => saveTeacher.mutate()}>Save teacher</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Student ID Configuration" />
        <CardBody className="space-y-3">
          <input value={studentId.studentIdPrefix} onChange={(e) => setStudentId({ ...studentId, studentIdPrefix: e.target.value })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <input type="number" value={studentId.studentIdNextSequence} onChange={(e) => setStudentId({ ...studentId, studentIdNextSequence: Number(e.target.value) })} className="w-full rounded-lg border border-outline-variant px-3 py-2 text-sm" />
          <Button onClick={() => saveStudentId.mutate()}>Save ID settings</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Attendance Settings" />
        <CardBody>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={attendance.attendanceLateCountsAsPresent}
              onChange={(e) => setAttendance({ attendanceLateCountsAsPresent: e.target.checked })}
            />
            Count late as present for attendance percentage
          </label>
          <Button className="mt-4" onClick={() => saveAttendance.mutate()}>
            Save attendance settings
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}