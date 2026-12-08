import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Printer, Users, Mail, KeyRound, Search, FileText, AlertCircle } from 'lucide-react';
import { buildAkunGuruHTML, buildAkunGuruBulkHTML, printHTML } from '@/components/teacher/CetakAkunGuruPrint';
import { format } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';
import { logActivity } from '@/lib/activityLogger';

const DEFAULT_PASSWORD = 'KDB20219183';
const DEFAULT_LOGIN_URL = 'https://smkkdb.base44.app';

export default function CetakAkunGuru() {
  const [searchTerm, setSearchTerm] = useState('');
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [loginUrl, setLoginUrl] = useState(DEFAULT_LOGIN_URL);

  const { data: teachers = [], isLoading } = useQuery({
    queryKey: ['teachers'],
    queryFn: () => base44.entities.Teacher.list(),
  });

  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {
      const profiles = await base44.entities.SchoolProfile.list();
      return profiles[0] || null;
    },
  });

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const result = await base44.entities.AppSettings.list();
      return result[0] || null;
    },
  });

  React.useEffect(() => {
    logActivity({ activity_type: 'page_view', module: 'Cetak Akun Guru', description: 'Membuka halaman Cetak Akun Login Guru' });
  }, []);

  const appName = settings?.app_name || 'E-DIAJAR';

  const filteredTeachers = teachers.filter(t =>
    !searchTerm ||
    t.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const teachersWithEmail = filteredTeachers.filter(t => t.email);
  const teachersWithoutEmail = filteredTeachers.filter(t => !t.email);

  const handlePrintSingle = (teacher) => {
    if (!teacher.email) {
      alert(`Guru ${teacher.nama} belum memiliki email. Mohon isi email terlebih dahulu di Data Guru.`);
      return;
    }
    const html = buildAkunGuruHTML({
      teacher,
      school: schoolProfile,
      appName,
      loginUrl,
      password,
    });
    printHTML(html);
    logActivity({ activity_type: 'download', module: 'Cetak Akun Guru', description: `Cetak akun login: ${teacher.nama}` });
  };

  const handlePrintAll = () => {
    if (teachersWithEmail.length === 0) {
      alert('Tidak ada guru yang memiliki email. Mohon isi email guru terlebih dahulu.');
      return;
    }
    const html = buildAkunGuruBulkHTML({
      teachers: teachersWithEmail,
      school: schoolProfile,
      appName,
      loginUrl,
      password,
    });
    printHTML(html);
    logActivity({ activity_type: 'download', module: 'Cetak Akun Guru', description: `Cetak semua akun login (${teachersWithEmail.length} guru)` });
  };

  return (
    <div>
      <PageHeader
        title="Cetak Akun Login Guru"
        description="Cetak surat pemberitahuan akun login aplikasi untuk masing-masing guru"
        actions={
          <Button
            onClick={handlePrintAll}
            className="bg-emerald-600 hover:bg-emerald-700"
            disabled={isLoading || teachersWithEmail.length === 0}
          >
            <Printer className="w-4 h-4 mr-2" />
            Cetak Semua Akun ({teachersWithEmail.length})
          </Button>
        }
      />

      {/* Settings Card */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="mb-1.5 block">Password Default Akun Guru</Label>
              <Input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password default"
              />
              <p className="text-xs text-gray-500 mt-1">Password yang dicetak di surat (default: {DEFAULT_PASSWORD})</p>
            </div>
            <div>
              <Label className="mb-1.5 block">URL Login Aplikasi</Label>
              <Input
                type="text"
                value={loginUrl}
                onChange={(e) => setLoginUrl(e.target.value)}
                placeholder="https://..."
              />
              <p className="text-xs text-gray-500 mt-1">Alamat URL untuk login aplikasi</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <div className="mb-4 relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <Input
          type="text"
          placeholder="Cari nama atau email guru..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10 max-w-md"
        />
      </div>

      {/* Warning for teachers without email */}
      {teachersWithoutEmail.length > 0 && (
        <Card className="mb-4 border-amber-200 bg-amber-50">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-800">
                {teachersWithoutEmail.length} guru belum memiliki email
              </p>
              <p className="text-xs text-amber-700 mt-1">
                Guru berikut tidak akan dicetak karena belum memiliki email. Mohon lengkapi email di Data Guru:
              </p>
              <p className="text-xs text-amber-600 mt-1">
                {teachersWithoutEmail.map(t => t.nama).join(', ')}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Teacher List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTeachers.map((teacher, idx) => (
            <Card key={teacher.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <span className="font-bold text-emerald-700">
                      {teacher.nama?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-800 truncate">{teacher.nama}</p>
                    <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                      <Mail className="w-3 h-3" />
                      {teacher.email || <span className="text-amber-600">Belum ada email</span>}
                    </p>
                    {teacher.jabatan && (
                      <Badge className="mt-1 text-xs bg-blue-50 text-blue-700">{teacher.jabatan}</Badge>
                    )}
                  </div>
                </div>
                <Button
                  onClick={() => handlePrintSingle(teacher)}
                  size="sm"
                  variant="outline"
                  className="w-full mt-3 border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                  disabled={!teacher.email}
                >
                  <Printer className="w-3.5 h-3.5 mr-1.5" />
                  Cetak Akun
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!isLoading && filteredTeachers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center text-gray-500">
            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
            <p className="text-lg font-medium">Tidak ada guru</p>
            <p className="text-sm">Belum ada data guru yang tersedia</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}