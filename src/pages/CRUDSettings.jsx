import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const PAGES = [
  { name: 'Dashboard', label: 'Dashboard', key: 'Dashboard' },
  { name: 'Teachers', label: 'Data Guru', key: 'Teachers' },
  { name: 'Classes', label: 'Data Kelas', key: 'Classes' },
  { name: 'Students', label: 'Data Siswa', key: 'Students' },
  { name: 'Subjects', label: 'Mata Pelajaran', key: 'Subjects' },
  { name: 'Schedule', label: 'Jadwal Pelajaran', key: 'Schedule' },
  { name: 'StudentAttendance', label: 'Kehadiran Siswa', key: 'StudentAttendance' },
  { name: 'TeacherAttendance', label: 'Kehadiran Guru', key: 'TeacherAttendance' },
  { name: 'StudentGrades', label: 'Nilai Siswa', key: 'StudentGrades' },
  { name: 'AcademicCalendar', label: 'Kalender Pendidikan', key: 'AcademicCalendar' },
  { name: 'Extracurricular', label: 'Ekstrakurikuler', key: 'Extracurricular' },
  { name: 'ExtracurricularAttendance', label: 'Kehadiran Ekstrakurikuler', key: 'ExtracurricularAttendance' },
  { name: 'Cocurricular', label: 'Kokurikuler', key: 'Cocurricular' },
  { name: 'CocurricularAttendance', label: 'Kehadiran Kokurikuler', key: 'CocurricularAttendance' },
  { name: 'StudentRegistration', label: 'Pendaftaran Siswa Baru', key: 'StudentRegistration' },
  { name: 'Counseling', label: 'Bimbingan Konseling', key: 'Counseling' },
  { name: 'TataTertib', label: 'Tata Tertib Sekolah', key: 'TataTertib' },
  { name: 'Violations', label: 'Catatan Pelanggaran', key: 'Violations' },
  { name: 'Facilities', label: 'Data Sarana Prasarana', key: 'Facilities' },
  { name: 'Inventory', label: 'Inventaris Barang', key: 'Inventory' },
  { name: 'FacilityBorrowing', label: 'Peminjaman Sarpras', key: 'FacilityBorrowing' },
  { name: 'Books', label: 'Manajemen Buku', key: 'Books' },
  { name: 'LibraryMembers', label: 'Anggota Perpustakaan', key: 'LibraryMembers' },
  { name: 'Borrowings', label: 'Peminjaman Buku', key: 'Borrowings' },
  { name: 'Payments', label: 'Pembayaran Siswa', key: 'Payments' },
  { name: 'Income', label: 'Pendapatan', key: 'Income' },
  { name: 'Expenses', label: 'Pengeluaran', key: 'Expenses' },
  { name: 'PIP', label: 'Program Indonesia Pintar', key: 'PIP' },
  { name: 'Mail', label: 'Surat Menyurat', key: 'Mail' },
];

export default function CRUDSettings() {
  const queryClient = useQueryClient();

  const { data: settings = [] } = useQuery({
    queryKey: ['appSettings'],
    queryFn: () => base44.entities.AppSettings.list()
  });

  const appSettings = settings[0];
  const pageSettings = appSettings?.page_settings || {};

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.AppSettings.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan berhasil disimpan');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.AppSettings.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
      toast.success('Pengaturan berhasil disimpan');
    }
  });

  const handleToggle = (pageName, value) => {
    const newSettings = {
      ...pageSettings,
      [pageName]: {
        enabled: value
      }
    };

    if (appSettings) {
      updateMutation.mutate({
        id: appSettings.id,
        data: { ...appSettings, page_settings: newSettings }
      });
    } else {
      createMutation.mutate({
        password: '',
        page_settings: newSettings
      });
    }
  };

  const isEnabled = (pageName) => {
    return pageSettings[pageName]?.enabled !== false;
  };

  return (
    <div>
      <PageHeader 
          title="⚙️ Pengaturan CRUD" 
          description="Kelola izin akses untuk setiap halaman"
        />

        <div className="space-y-4">
          {PAGES.map((page) => (
            <Card key={page.key}>
              <CardHeader>
                <CardTitle className="text-base">{page.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label htmlFor={`${page.key}-enabled`} className="text-sm font-medium">
                      Tombol Tambah, Edit, Hapus
                    </Label>
                    <p className="text-xs text-gray-500">
                      Aktifkan untuk menampilkan tombol CRUD
                    </p>
                  </div>
                  <Switch
                    id={`${page.key}-enabled`}
                    checked={isEnabled(page.key)}
                    onCheckedChange={(checked) => handleToggle(page.key, checked)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
  );
}