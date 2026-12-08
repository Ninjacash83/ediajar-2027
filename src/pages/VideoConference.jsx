import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Video, Plus, Users, Copy, ExternalLink, Trash2, Calendar, Clock } from 'lucide-react';
import { toast } from 'sonner';

const JITSI_DOMAIN = 'meet.jit.si';

export default function VideoConference() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [activeRoom, setActiveRoom] = useState(null);
  const [form, setForm] = useState({ judul: '', deskripsi: '', kelas: '' });
  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  // Simpan sesi meeting di OnlineSession (reuse entity yang ada)
  const { data: rooms = [] } = useQuery({
    queryKey: ['videoRooms'],
    queryFn: async () => {
      const sessions = await base44.entities.OnlineSession.list('-created_date', 50);
      return sessions.filter(s => s.link_meeting && s.link_meeting.includes('meet.jit.si'));
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const roomName = `EduApp-${Date.now()}`;
      const link = `https://${JITSI_DOMAIN}/${roomName}`;
      const today = new Date().toISOString().split('T')[0];
      const now = new Date().toTimeString().slice(0, 5);
      return base44.entities.OnlineSession.create({
        judul_sesi: data.judul,
        deskripsi: data.deskripsi,
        kelas_id: data.kelas,
        mata_pelajaran_id: data.mapel,
        tanggal_sesi: today,
        jam_mulai: now,
        status: 'Berlangsung',
        link_meeting: link,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoRooms'] });
      setShowCreateForm(false);
      setForm({ judul: '', deskripsi: '', kelas: '', mapel: '' });
      toast.success('Ruang meeting berhasil dibuat!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.OnlineSession.update(id, { status: 'Selesai' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['videoRooms'] });
      if (activeRoom) setActiveRoom(null);
      toast.success('Ruang meeting ditutup');
    },
  });

  // Load Jitsi API script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = `https://${JITSI_DOMAIN}/external_api.js`;
    script.async = true;
    document.body.appendChild(script);
    return () => { document.body.removeChild(script); };
  }, []);

  // Init Jitsi when activeRoom changes
  useEffect(() => {
    if (!activeRoom || !jitsiContainerRef.current) return;
    if (jitsiApiRef.current) {
      jitsiApiRef.current.dispose();
      jitsiApiRef.current = null;
    }

    const roomName = activeRoom.link_meeting.split('/').pop();

    const initJitsi = () => {
      if (window.JitsiMeetExternalAPI) {
        jitsiApiRef.current = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
          roomName,
          width: '100%',
          height: '100%',
          parentNode: jitsiContainerRef.current,
          configOverwrite: {
            startWithAudioMuted: true,
            startWithVideoMuted: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: ['microphone', 'camera', 'chat', 'raisehand', 'tileview', 'hangup', 'screenshare'],
            SHOW_JITSI_WATERMARK: false,
            SHOW_WATERMARK_FOR_GUESTS: false,
          },
        });
      } else {
        setTimeout(initJitsi, 300);
      }
    };

    initJitsi();

    return () => {
      if (jitsiApiRef.current) {
        jitsiApiRef.current.dispose();
        jitsiApiRef.current = null;
      }
    };
  }, [activeRoom]);

  const handleCopyLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Link berhasil disalin!');
  };

  const activeRooms = rooms.filter(r => r.status === 'Berlangsung');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-gray-800">Video Conference</h1>
          <p className="text-gray-500 mt-1">Buat dan kelola ruang meeting online untuk pembelajaran</p>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Buat Ruang Meeting
        </Button>
      </div>

      {/* Form Buat Meeting */}
      {showCreateForm && (
        <Card className="border-blue-200 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg text-blue-800">Buat Ruang Meeting Baru</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Judul Meeting *</label>
                <Input
                  placeholder="Contoh: Matematika Kelas VII A"
                  value={form.judul}
                  onChange={e => setForm({ ...form, judul: e.target.value })}
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Kelas</label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  value={form.kelas}
                  onChange={e => setForm({ ...form, kelas: e.target.value })}
                >
                  <option value="">Pilih Kelas</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.nama_kelas}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Mata Pelajaran</label>
                <select
                  className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm"
                  value={form.mapel}
                  onChange={e => setForm({ ...form, mapel: e.target.value })}
                >
                  <option value="">Pilih Mata Pelajaran</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.nama_mapel}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Deskripsi</label>
                <Input
                  placeholder="Deskripsi singkat (opsional)"
                  value={form.deskripsi}
                  onChange={e => setForm({ ...form, deskripsi: e.target.value })}
                />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button
                onClick={() => createMutation.mutate(form)}
                disabled={!form.judul || createMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {createMutation.isPending ? 'Membuat...' : 'Buat Meeting'}
              </Button>
              <Button variant="outline" onClick={() => setShowCreateForm(false)}>Batal</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Jitsi Meeting Embed */}
      {activeRoom && (
        <Card className="shadow-lg border-green-200">
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg text-green-800 flex items-center gap-2">
                <Video className="w-5 h-5" />
                {activeRoom.judul_sesi}
              </CardTitle>
              <p className="text-sm text-gray-500 mt-0.5">{activeRoom.link_meeting}</p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopyLink(activeRoom.link_meeting)}
              >
                <Copy className="w-4 h-4 mr-1" /> Salin Link
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => { setActiveRoom(null); }}
              >
                Tutup
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div ref={jitsiContainerRef} style={{ height: '550px', width: '100%' }} className="rounded-b-xl overflow-hidden" />
          </CardContent>
        </Card>
      )}

      {/* Daftar Ruang Meeting Aktif */}
      <div>
        <h2 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
          <Users className="w-5 h-5 text-blue-600" />
          Ruang Meeting Aktif
          <Badge className="bg-green-100 text-green-700">{activeRooms.length}</Badge>
        </h2>
        {activeRooms.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
            <Video className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Belum ada ruang meeting aktif</p>
            <p className="text-gray-400 text-sm">Klik "Buat Ruang Meeting" untuk memulai</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeRooms.map(room => (
              <Card key={room.id} className="hover:shadow-md transition-shadow border-l-4 border-l-green-500">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-800 text-sm leading-tight">{room.judul_sesi}</h3>
                    <Badge className="bg-green-100 text-green-700 text-xs ml-2 flex-shrink-0">Aktif</Badge>
                  </div>
                  {room.deskripsi && <p className="text-xs text-gray-500 mb-2">{room.deskripsi}</p>}
                  <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
                    <Calendar className="w-3 h-3" />
                    {room.tanggal_sesi}
                    <Clock className="w-3 h-3 ml-2" />
                    {room.jam_mulai}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs"
                      onClick={() => setActiveRoom(room)}
                    >
                      <Video className="w-3 h-3 mr-1" /> Masuk
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => handleCopyLink(room.link_meeting)}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={() => window.open(room.link_meeting, '_blank')}
                    >
                      <ExternalLink className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs text-red-500 hover:text-red-600"
                      onClick={() => deleteMutation.mutate(room.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}