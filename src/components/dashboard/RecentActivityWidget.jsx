import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Clock, Monitor, ArrowRight, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

const activityIcons = {
  login: '🔑', logout: '🚪', page_view: '📄', create: '➕',
  update: '✏️', delete: '🗑️', upload: '📤', download: '📥',
  profile_change: '👤', academic: '📚', agenda: '📅', other: 'ℹ️'
};

const activityLabels = {
  login: 'Login', logout: 'Logout', page_view: 'Buka Halaman', create: 'Tambah Data',
  update: 'Ubah Data', delete: 'Hapus Data', upload: 'Upload', download: 'Download',
  profile_change: 'Ubah Profil', academic: 'Akademik', agenda: 'Agenda', other: 'Lainnya'
};

export default function RecentActivityWidget() {
  // Cek apakah user adalah admin
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('app_identity');
      const identity = saved ? JSON.parse(saved) : null;
      setIsAdmin(identity?.isAdmin === true);
    } catch {}
  }, []);

  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['recentActivityLogs'],
    queryFn: () => base44.entities.ActivityLog.list('-created_date', 5),
    enabled: isAdmin,
  });

  if (!isAdmin) return null;

  return (
    <Card className="mb-8 border-purple-200 rounded-2xl">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="text-lg font-bold text-gray-800">Aktivitas Terbaru</h2>
          </div>
          <Link
            to={createPageUrl('LogHistori')}
            className="text-sm text-purple-600 hover:text-purple-800 font-medium flex items-center gap-1"
          >
            Lihat Semua Histori <ArrowRight className="w-3 h-3" />
          </Link>
        </div>

        {isLoading && (
          <div className="flex items-center justify-center py-6">
            <div className="w-6 h-6 border-3 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
          </div>
        )}

        {!isLoading && logs.length === 0 && (
          <div className="text-center py-6 text-gray-400">
            <Activity className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm">Belum ada aktivitas tercatat</p>
          </div>
        )}

        {!isLoading && logs.length > 0 && (
          <div className="space-y-2">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-purple-50/50 transition-colors">
                <div className="flex-shrink-0 text-lg">{activityIcons[log.activity_type] || 'ℹ️'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-gray-800">{log.user_name}</span>
                    <Badge variant="outline" className="text-[10px]">{log.user_type}</Badge>
                    <span className="text-sm text-gray-600">— {activityLabels[log.activity_type] || log.activity_type}</span>
                    {log.result === 'success' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-red-500" />
                    )}
                  </div>
                  {log.description && <p className="text-xs text-gray-500 mt-0.5 truncate">{log.description}</p>}
                  <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {log.created_date ? format(new Date(log.created_date), 'HH:mm', { locale: id }) : '-'}
                    </span>
                    {log.device_info && <span className="flex items-center gap-1"><Monitor className="w-3 h-3" />{log.device_info}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}