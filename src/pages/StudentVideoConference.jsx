import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Video, Users, Copy, ExternalLink, Calendar, Clock, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

const JITSI_DOMAIN = 'meet.jit.si';

export default function StudentVideoConference() {
  const navigate = useNavigate();
  const { studentWord } = useSchoolTerminology();
  const [activeRoom, setActiveRoom] = useState(null);
  const jitsiContainerRef = useRef(null);
  const jitsiApiRef = useRef(null);

  const identity = (() => {
    try { return JSON.parse(localStorage.getItem('app_identity')); } catch { return null; }
  })();

  const { data: rooms = [], isLoading } = useQuery({
    queryKey: ['videoRooms'],
    queryFn: async () => {
      const sessions = await base44.entities.OnlineSession.list('-created_date', 50);
      return sessions.filter(s => s.link_meeting && s.link_meeting.includes('meet.jit.si') && s.status === 'Berlangsung');
    },
    refetchInterval: 15000,
  });

  const { data: classes = [] } = useQuery({
    queryKey: ['classes'],
    queryFn: () => base44.entities.Class.list(),
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ['subjects'],
    queryFn: () => base44.entities.Subject.list(),
  });

  // Load Jitsi script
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
          userInfo: { displayName: identity?.name || studentWord },
          configOverwrite: {
            startWithAudioMuted: true,
            startWithVideoMuted: false,
            disableDeepLinking: true,
          },
          interfaceConfigOverwrite: {
            TOOLBAR_BUTTONS: ['microphone', 'camera', 'chat', 'raisehand', 'tileview', 'hangup'],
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
      if (jitsiApiRef.current) { jitsiApiRef.current.dispose(); jitsiApiRef.current = null; }
    };
  }, [activeRoom]);

  const handleCopyLink = (link) => {
    navigator.clipboard.writeText(link);
    toast.success('Link berhasil disalin!');
  };

  const getClassName = (id) => classes.find(c => c.id === id)?.nama_kelas || '';
  const getSubjectName = (id) => subjects.find(s => s.id === id)?.nama_mapel || '';

  return (
    <div className="min-h-screen bg-[#111b21]">
      {/* Header */}
      <div className="bg-[#202c33] px-4 py-4 flex items-center gap-3 sticky top-0 z-10 shadow-lg">
        <button onClick={() => activeRoom ? setActiveRoom(null) : navigate('/StudentDashboard')} className="text-[#8696a0] hover:text-white p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
            <Video className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-white font-bold text-sm">{activeRoom ? activeRoom.judul_sesi : 'Video Conference'}</p>
            <p className="text-[#8696a0] text-xs">{activeRoom ? 'Sedang berlangsung' : 'Ruang Meeting Aktif'}</p>
          </div>
        </div>
      </div>

      {/* Jitsi Embed */}
      {activeRoom && (
        <div className="h-[calc(100vh-64px)]">
          <div ref={jitsiContainerRef} style={{ height: '100%', width: '100%' }} />
        </div>
      )}

      {/* Daftar Ruang */}
      {!activeRoom && (
        <div className="px-4 pb-8 mt-4 space-y-3">
          {isLoading ? (
            <div className="text-center py-12 text-[#8696a0]">Memuat ruang meeting...</div>
          ) : rooms.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-[#1f2c34] rounded-full flex items-center justify-center mx-auto mb-4">
                <Video className="w-8 h-8 text-[#8696a0]" />
              </div>
              <p className="text-[#8696a0] font-medium">Tidak ada ruang meeting aktif</p>
              <p className="text-[#8696a0] text-sm mt-1">Tunggu guru memulai sesi video conference</p>
            </div>
          ) : (
            <>
              <p className="text-[#8696a0] text-[11px] uppercase tracking-wider font-semibold px-1 mb-3">
                {rooms.length} Ruang Meeting Tersedia
              </p>
              {rooms.map(room => (
                <div key={room.id} className="bg-[#1f2c34] rounded-2xl p-4 border border-[#2a3942]">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold text-sm">{room.judul_sesi}</h3>
                      {room.deskripsi && <p className="text-[#8696a0] text-xs mt-0.5">{room.deskripsi}</p>}
                    </div>
                    <Badge className="bg-green-900/50 text-green-400 border-green-800 text-xs ml-2 flex-shrink-0">● Aktif</Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-[#8696a0] mb-3">
                    {getClassName(room.kelas_id) && (
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" />{getClassName(room.kelas_id)}</span>
                    )}
                    {getSubjectName(room.mata_pelajaran_id) && (
                      <span className="text-blue-400">{getSubjectName(room.mata_pelajaran_id)}</span>
                    )}
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{room.tanggal_sesi}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{room.jam_mulai}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-sm h-9"
                      onClick={() => setActiveRoom(room)}
                    >
                      <Video className="w-4 h-4 mr-2" /> Bergabung
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-[#2a3942] text-[#8696a0] hover:text-white bg-transparent h-9 w-9 p-0"
                      onClick={() => handleCopyLink(room.link_meeting)}
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-[#2a3942] text-[#8696a0] hover:text-white bg-transparent h-9 w-9 p-0"
                      onClick={() => window.open(room.link_meeting, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}