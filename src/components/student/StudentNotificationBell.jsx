import React, { useState, useEffect, useCallback } from 'react';
import { base44 } from '@/api/base44Client';
import {
  Bell, X, Megaphone, FileText, ClipboardList,
  CreditCard, Wallet, BookOpen, ClipboardCheck, BarChart2
} from 'lucide-react';

const STORAGE_KEY_READ = 'student_notif_read_ids';
const STORAGE_KEY_READ_TIME = 'student_notif_read_times';
const AUTO_DELETE_MS = 3 * 24 * 60 * 60 * 1000; // 3 hari

function getReadIds() {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY_READ) || '[]')); }
  catch { return new Set(); }
}

function getReadTimes() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY_READ_TIME) || '{}'); }
  catch { return {}; }
}

function markRead(ids) {
  const existing = getReadIds();
  const times = getReadTimes();
  const now = Date.now();
  ids.forEach(id => { existing.add(id); times[id] = now; });
  localStorage.setItem(STORAGE_KEY_READ, JSON.stringify([...existing]));
  localStorage.setItem(STORAGE_KEY_READ_TIME, JSON.stringify(times));
}

// Kembalikan set ID yang sudah dibaca DAN belum kedaluwarsa (belum 7 hari)
function getValidReadIds() {
  const ids = getReadIds();
  const times = getReadTimes();
  const now = Date.now();
  const valid = new Set();
  ids.forEach(id => {
    if (times[id] && (now - times[id]) < AUTO_DELETE_MS) valid.add(id);
    // Jika tidak ada timestamp → anggap sudah expired, tidak dimasukkan
  });
  return valid;
}

// Hanya menu yang ada di StudentDashboard
const TYPE_CONFIG = {
  announcement: { icon: Megaphone,      color: 'bg-blue-100 text-blue-600',     label: 'Pengumuman' },
  grade:        { icon: FileText,        color: 'bg-green-100 text-green-600',   label: 'Nilai / Rapor' },
  exam:         { icon: ClipboardList,   color: 'bg-purple-100 text-purple-600', label: 'Jadwal Ujian' },
  payment:      { icon: CreditCard,      color: 'bg-emerald-100 text-emerald-600', label: 'Pembayaran' },
  savings:      { icon: Wallet,          color: 'bg-indigo-100 text-indigo-600', label: 'Tabungan' },
  assignment:   { icon: BookOpen,        color: 'bg-orange-100 text-orange-600', label: 'Tugas Online' },
  material:     { icon: BookOpen,        color: 'bg-violet-100 text-violet-600', label: 'Materi Pelajaran' },
  attendance:   { icon: ClipboardCheck,  color: 'bg-teal-100 text-teal-600',    label: 'Kehadiran Online' },
  progress:     { icon: BarChart2,       color: 'bg-cyan-100 text-cyan-600',     label: 'Progres Belajar' },
};

export default function StudentNotificationBell({ studentData }) {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState(getValidReadIds());

  const addNotifs = useCallback((newItems) => {
    setNotifications(prev => {
      const existingIds = new Set(prev.map(n => n.id));
      const toAdd = newItems.filter(n => !existingIds.has(n.id));
      if (toAdd.length === 0) return prev;
      return [...toAdd, ...prev].slice(0, 100);
    });
  }, []);

  useEffect(() => {
    if (!studentData?.id) return;

    const sid = studentData.id;
    const kelasId = studentData.kelas_id;

    // 1. Pengumuman aktif
    base44.entities.Announcement.filter({ status: 'Aktif' }).then(items => {
      addNotifs(items.map(a => ({
        id: `ann_${a.id}`, type: 'announcement',
        title: a.judul,
        body: a.konten?.replace(/<[^>]+>/g, '').slice(0, 80) || '',
        time: a.tanggal_publikasi || a.created_date?.split('T')[0] || '',
        created_date: a.created_date || a.tanggal_publikasi || '',
      })));
    }).catch(() => {});

    // 2. Nilai siswa
    base44.entities.StudentGrade.filter({ siswa_id: sid }).then(items => {
      const recent = [...items]
        .sort((a, b) => new Date(b.updated_date) - new Date(a.updated_date))
        .slice(0, 10);
      addNotifs(recent.map(g => ({
        id: `grade_${g.id}`, type: 'grade',
        title: 'Nilai Pelajaran Diperbarui',
        body: `Semester ${g.semester} · Tahun ${g.tahun_ajaran}`,
        time: g.updated_date?.split('T')[0] || '',
        created_date: g.updated_date || '',
      })));
    }).catch(() => {});

    // 3. Jadwal ujian
    base44.entities.ExamSchedule.list('-created_date', 10).then(items => {
      addNotifs(items.map(e => ({
        id: `exam_${e.id}`, type: 'exam',
        title: `Jadwal Ujian: ${e.nama_ujian || e.jenis_ujian || 'Ujian'}`,
        body: `${e.tanggal || ''} · ${e.kelas_nama || ''}`,
        time: e.tanggal || e.created_date?.split('T')[0] || '',
        created_date: e.created_date || '',
      })));
    }).catch(() => {});

    // 4. Pembayaran siswa
    base44.entities.Payment.filter({ siswa_id: sid }).then(items => {
      const recent = [...items]
        .sort((a, b) => new Date(b.updated_date || b.created_date) - new Date(a.updated_date || a.created_date))
        .slice(0, 5);
      addNotifs(recent.map(p => ({
        id: `pay_${p.id}`, type: 'payment',
        title: p.status === 'Lunas' ? 'Pembayaran Dikonfirmasi' : 'Tagihan Pembayaran Baru',
        body: `${p.jenis_pembayaran || 'Pembayaran'} · ${p.status || ''}`,
        time: p.tanggal_bayar || p.created_date?.split('T')[0] || '',
        created_date: p.updated_date || p.created_date || '',
      })));
    }).catch(() => {});

    // 5. Tabungan siswa
    base44.entities.StudentSavings.filter({ siswa_id: sid }).then(items => {
      const recent = [...items]
        .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
        .slice(0, 5);
      addNotifs(recent.map(s => ({
        id: `sav_${s.id}`, type: 'savings',
        title: s.jenis === 'Tarik' ? 'Penarikan Tabungan' : 'Setoran Tabungan',
        body: `Rp ${(s.jumlah || 0).toLocaleString('id-ID')} · ${s.keterangan || ''}`,
        time: s.tanggal || s.created_date?.split('T')[0] || '',
        created_date: s.created_date || '',
      })));
    }).catch(() => {});

    // 6. Tugas online (filter kelas)
    base44.entities.Assignment.list('-created_date', 10).then(items => {
      const filtered = kelasId ? items.filter(a => !a.kelas_id || a.kelas_id === kelasId) : items;
      addNotifs(filtered.slice(0, 5).map(a => ({
        id: `asgn_${a.id}`, type: 'assignment',
        title: `Tugas Baru: ${a.judul || 'Tugas'}`,
        body: `${a.mata_pelajaran || ''} · Batas: ${a.batas_waktu || '-'}`,
        time: a.created_date?.split('T')[0] || '',
        created_date: a.created_date || '',
      })));
    }).catch(() => {});

    // 7. Materi pelajaran (filter kelas)
    if (kelasId) {
      base44.entities.LearningMaterial.filter({ kelas_id: kelasId, status: 'Aktif' }).then(items => {
        const recent = [...items]
          .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
          .slice(0, 5);
        addNotifs(recent.map(m => ({
          id: `mat_${m.id}`, type: 'material',
          title: `Materi Baru: ${m.judul || 'Materi'}`,
          body: m.deskripsi?.slice(0, 80) || '',
          time: m.tanggal_publikasi || m.created_date?.split('T')[0] || '',
          created_date: m.created_date || '',
        })));
      }).catch(() => {});
    }

    // 8. Kehadiran online siswa
    base44.entities.StudentAttendance.filter({ siswa_id: sid }).then(items => {
      const recent = [...items]
        .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal))
        .slice(0, 5);
      addNotifs(recent.map(a => ({
        id: `att_${a.id}`, type: 'attendance',
        title: `Kehadiran Dicatat: ${a.status}`,
        body: `Tanggal ${a.tanggal}${a.jam_masuk ? ` · Masuk ${a.jam_masuk}` : ''}`,
        time: a.tanggal || '',
        created_date: a.created_date || a.tanggal || '',
      })));
    }).catch(() => {});

    // 9. Progres belajar siswa
    base44.entities.StudentProgress.filter({ siswa_id: sid }).then(items => {
      const recent = [...items]
        .sort((a, b) => new Date(b.updated_date || b.created_date) - new Date(a.updated_date || a.created_date))
        .slice(0, 5);
      addNotifs(recent.map(p => ({
        id: `prog_${p.id}`, type: 'progress',
        title: `Progres Belajar: ${p.status || ''}`,
        body: `${p.persentase_selesai || 0}% selesai`,
        time: p.updated_date?.split('T')[0] || p.created_date?.split('T')[0] || '',
        created_date: p.updated_date || p.created_date || '',
      })));
    }).catch(() => {});

    // --- REAL-TIME SUBSCRIPTIONS ---

    const unsubAnn = base44.entities.Announcement.subscribe((ev) => {
      if (ev.type === 'create' && ev.data?.status === 'Aktif') {
        addNotifs([{
          id: `ann_${ev.id}`, type: 'announcement',
          title: ev.data.judul,
          body: ev.data.konten?.replace(/<[^>]+>/g, '').slice(0, 80) || '',
          time: ev.data.tanggal_publikasi || new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubGrade = base44.entities.StudentGrade.subscribe((ev) => {
      if ((ev.type === 'create' || ev.type === 'update') && ev.data?.siswa_id === sid) {
        addNotifs([{
          id: `grade_${ev.id}_${Date.now()}`, type: 'grade',
          title: 'Nilai Pelajaran Diperbarui',
          body: `Semester ${ev.data.semester} · Tahun ${ev.data.tahun_ajaran}`,
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubExam = base44.entities.ExamSchedule.subscribe((ev) => {
      if (ev.type === 'create' || ev.type === 'update') {
        addNotifs([{
          id: `exam_${ev.id}_${Date.now()}`, type: 'exam',
          title: `Jadwal Ujian ${ev.type === 'update' ? 'Diubah' : 'Baru'}: ${ev.data?.nama_ujian || 'Ujian'}`,
          body: `${ev.data?.tanggal || ''} · ${ev.data?.kelas_nama || ''}`,
          time: ev.data?.tanggal || new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubPay = base44.entities.Payment.subscribe((ev) => {
      if ((ev.type === 'create' || ev.type === 'update') && ev.data?.siswa_id === sid) {
        addNotifs([{
          id: `pay_${ev.id}_${Date.now()}`, type: 'payment',
          title: ev.data.status === 'Lunas' ? 'Pembayaran Dikonfirmasi' : 'Tagihan Pembayaran Baru',
          body: `${ev.data.jenis_pembayaran || 'Pembayaran'} · ${ev.data.status || ''}`,
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubSav = base44.entities.StudentSavings.subscribe((ev) => {
      if (ev.type === 'create' && ev.data?.siswa_id === sid) {
        addNotifs([{
          id: `sav_${ev.id}_${Date.now()}`, type: 'savings',
          title: ev.data.jenis === 'Tarik' ? 'Penarikan Tabungan' : 'Setoran Tabungan',
          body: `Rp ${(ev.data.jumlah || 0).toLocaleString('id-ID')}`,
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubAsgn = base44.entities.Assignment.subscribe((ev) => {
      if (ev.type === 'create') {
        addNotifs([{
          id: `asgn_${ev.id}`, type: 'assignment',
          title: `Tugas Baru: ${ev.data?.judul || 'Tugas'}`,
          body: `${ev.data?.mata_pelajaran || ''} · Batas: ${ev.data?.batas_waktu || '-'}`,
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubMat = base44.entities.LearningMaterial.subscribe((ev) => {
      if (ev.type === 'create' && ev.data?.status === 'Aktif') {
        addNotifs([{
          id: `mat_${ev.id}`, type: 'material',
          title: `Materi Baru: ${ev.data?.judul || 'Materi'}`,
          body: ev.data?.deskripsi?.slice(0, 80) || '',
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubAtt = base44.entities.StudentAttendance.subscribe((ev) => {
      if ((ev.type === 'create' || ev.type === 'update') && ev.data?.siswa_id === sid) {
        addNotifs([{
          id: `att_${ev.id}_${Date.now()}`, type: 'attendance',
          title: `Kehadiran Dicatat: ${ev.data.status}`,
          body: `Tanggal ${ev.data.tanggal}${ev.data.jam_masuk ? ` · Masuk ${ev.data.jam_masuk}` : ''}`,
          time: ev.data.tanggal || new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    const unsubProg = base44.entities.StudentProgress.subscribe((ev) => {
      if ((ev.type === 'create' || ev.type === 'update') && ev.data?.siswa_id === sid) {
        addNotifs([{
          id: `prog_${ev.id}_${Date.now()}`, type: 'progress',
          title: `Progres Belajar: ${ev.data.status || ''}`,
          body: `${ev.data.persentase_selesai || 0}% selesai`,
          time: new Date().toISOString().split('T')[0],
          created_date: new Date().toISOString(),
        }]);
      }
    });

    return () => {
      [unsubAnn, unsubGrade, unsubExam, unsubPay, unsubSav,
       unsubAsgn, unsubMat, unsubAtt, unsubProg]
        .forEach(fn => { try { fn(); } catch {} });
    };
  }, [studentData?.id, studentData?.kelas_id, addNotifs]);

  const unreadCount = notifications.filter(n => !readIds.has(n.id)).length;

  const handleMarkAllRead = () => {
    const allIds = notifications.map(n => n.id);
    markRead(allIds);
    setReadIds(new Set(allIds));
  };

  const handleMarkOne = (id) => {
    markRead([id]);
    setReadIds(prev => new Set([...prev, id]));
  };

  const sorted = [...notifications].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(true)}
        className="w-9 h-9 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/30 transition-colors relative"
      >
        <Bell className="w-4 h-4 text-white" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-[9px] font-bold leading-none ring-1 ring-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-[9999] flex flex-col bg-gray-50" onClick={() => setOpen(false)}>
          <div
            className="bg-white px-4 py-4 flex items-center justify-between shadow-sm flex-shrink-0"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2">
              <button
                onClick={() => setOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500"
              >
                <X className="w-4 h-4" />
              </button>
              <p className="font-bold text-gray-800 text-base">Notifikasi</p>
              {unreadCount > 0 && (
                <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount} baru</span>
              )}
            </div>
            {unreadCount > 0 && (
              <button onClick={handleMarkAllRead} className="text-xs text-blue-500 font-semibold">
                Tandai semua dibaca
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2" onClick={e => e.stopPropagation()}>
            {sorted.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-gray-400">
                <Bell className="w-10 h-10 mb-2 opacity-30" />
                <p className="text-sm">Belum ada notifikasi</p>
              </div>
            ) : (
              sorted.map(n => {
                const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.announcement;
                const Icon = cfg.icon;
                const isRead = readIds.has(n.id);
                return (
                  <div
                    key={n.id}
                    onClick={() => handleMarkOne(n.id)}
                    className={`flex items-start gap-3 p-3 rounded-2xl border transition-all cursor-pointer ${
                      isRead ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-100'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${cfg.color}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wide">{cfg.label}</span>
                        {!isRead && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />}
                      </div>
                      <p className={`text-sm font-semibold truncate ${isRead ? 'text-gray-700' : 'text-gray-900'}`}>{n.title}</p>
                      {n.body && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{n.body}</p>}
                      <p className="text-xs text-gray-400 mt-1">{n.time}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}