import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import PageHeader from '@/components/ui/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Activity, Search, Filter, CheckCircle2, XCircle, User, Monitor, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { logActivity } from '@/lib/activityLogger';

export default function LogHistori() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterResult, setFilterResult] = useState('all');

  useEffect(() => {
    logActivity({ activity_type: 'page_view', module: 'Log Histori', description: 'Membuka halaman Log/Histori Aktivitas' });
  }, []);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['activityLogs', 'all'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 500)
  });

  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      if (filterType !== 'all' && log.activity_type !== filterType) return false;
      if (filterResult !== 'all' && log.result !== filterResult) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const haystack = `${log.user_name} ${log.module} ${log.description} ${log.device_info}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [logs, searchTerm, filterType, filterResult]);

  const activityLabels = {
    login: 'Login',
    logout: 'Logout',
    page_view: 'Buka Halaman',
    create: 'Tambah Data',
    update: 'Ubah Data',
    delete: 'Hapus Data',
    upload: 'Upload',
    download: 'Download',
    profile_change: 'Ubah Profil',
    academic: 'Akademik',
    agenda: 'Agenda',
    other: 'Lainnya'
  };

  const activityIcons = {
    login: '🔑',
    logout: '🚪',
    page_view: '📄',
    create: '➕',
    update: '✏️',
    delete: '🗑️',
    upload: '📤',
    download: '📥',
    profile_change: '👤',
    academic: '📚',
    agenda: '📅',
    other: 'ℹ️'
  };

  return (
    <div>
      <PageHeader
        title="Log / Histori Aktivitas"
        description="Monitor aktivitas pengguna EDIAJAR — khusus Superadmin"
      />

      {/* Filter Bar */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Cari nama, modul, deskripsi..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="all">Semua Aktivitas</option>
              {Object.entries(activityLabels).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={filterResult}
              onChange={(e) => setFilterResult(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="all">Semua Hasil</option>
              <option value="success">Berhasil</option>
              <option value="failed">Gagal</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-blue-600">{logs.length}</p><p className="text-xs text-gray-500">Total Log</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-green-600">{logs.filter(l => l.result === 'success').length}</p><p className="text-xs text-gray-500">Berhasil</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-red-600">{logs.filter(l => l.result === 'failed').length}</p><p className="text-xs text-gray-500">Gagal</p></CardContent></Card>
        <Card><CardContent className="p-4 text-center"><p className="text-2xl font-bold text-purple-600">{new Set(logs.map(l => l.user_id)).size}</p><p className="text-xs text-gray-500">Pengguna Unik</p></CardContent></Card>
      </div>

      {/* Log List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full animate-spin"></div>
        </div>
      ) : filteredLogs.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-gray-500">
          <Activity className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="text-lg font-medium">Tidak ada log ditemukan</p>
          <p className="text-sm">Belum ada aktivitas yang tercatat atau tidak ada yang cocok dengan filter</p>
        </CardContent></Card>
      ) : (
        <div className="space-y-2">
          {filteredLogs.slice(0, 100).map((log) => (
            <Card key={log.id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-3">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-2xl">{activityIcons[log.activity_type] || 'ℹ️'}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-gray-800">{log.user_name}</span>
                      <Badge variant="outline" className="text-xs">{log.user_type}</Badge>
                      <span className="text-sm text-gray-600">— {activityLabels[log.activity_type] || log.activity_type}</span>
                      {log.result === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    {log.description && (
                      <p className="text-xs text-gray-500 mt-1">{log.description}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      {log.module && <span className="flex items-center gap-1"><Filter className="w-3 h-3" />{log.module}</span>}
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {log.created_date ? format(new Date(log.created_date), 'dd MMM yyyy, HH:mm:ss', { locale: id }) : '-'}
                      </span>
                      {log.device_info && <span className="flex items-center gap-1"><Monitor className="w-3 h-3" />{log.device_info}</span>}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {filteredLogs.length > 100 && (
            <p className="text-center text-sm text-gray-400 py-4">
              Menampilkan 100 dari {filteredLogs.length} log. Gunakan filter untuk mempersempit hasil.
            </p>
          )}
        </div>
      )}
    </div>
  );
}