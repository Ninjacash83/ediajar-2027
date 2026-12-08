import React, { useState, useEffect, useRef, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import usePageLock from '@/components/utils/usePageLock';
import { Label } from '@/components/ui/label';
import {
  MessageCircle, Send, LogOut, Users, Globe,
  Paperclip, LogIn, GraduationCap, UserCheck, Search,
  MoreVertical, Smile, Mic, ChevronLeft, User, Lock,
  Pencil, Trash2, Check, X, QrCode, Download, Copy, ExternalLink, Eraser
} from 'lucide-react';
import { format } from 'date-fns';
import { id as localeId } from 'date-fns/locale';
import moment from 'moment';
import { toast } from 'sonner';
import QRCode from 'qrcode.react';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';

// Ruang tetap (non-kelas)
const FIXED_ROOMS = [
  { id: 'global', name: 'Pengumuman Umum', type: 'Umum', icon: 'globe', color: 'bg-[#25d366]' },
  { id: 'guru',   name: 'Ruang Guru',      type: 'Guru', icon: 'users', color: 'bg-[#9b59b6]' },
];

const CLASS_COLORS = ['bg-[#00a884]', 'bg-[#2196f3]', 'bg-[#e67e22]', 'bg-[#e91e63]', 'bg-[#9c27b0]', 'bg-[#009688]', 'bg-[#ff5722]', 'bg-[#607d8b]'];

function makeDmRoomId(idA, idB) {
  return [idA, idB].sort().join('__dm__');
}

export default function SchoolChat() {
  const { t } = useSchoolTerminology();
  const queryClient = useQueryClient();
  const { isViewOnly } = usePageLock('school_chat');
  const [passwordInput, setPasswordInput] = useState('');
  const [unlocked, setUnlocked]           = useState(false);

  const { data: settings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => { const r = await base44.entities.AppSettings.list(); return r[0] || null; },
  });

  const isPasswordProtected = settings?.page_settings?.['school_chat']?.password_protected || false;
  const correctPassword = settings?.page_passwords?.['school_chat'] || settings?.password || '';

  const handleUnlockWithPassword = () => {
    if (passwordInput === correctPassword) {
      setUnlocked(true);
      setPasswordInput('');
    } else {
      toast.error('Password salah');
      setPasswordInput('');
    }
  };

  const [identity, setIdentity]         = useState(() => {
    try {
      // Auto-login dari FakeLogin (app_identity) untuk Guru maupun Siswa
      const appId = localStorage.getItem('app_identity');
      if (appId) {
        const parsed = JSON.parse(appId);
        if (parsed && (parsed.type === 'Guru' || parsed.type === 'Siswa')) return parsed;
      }
      // Fallback ke identity khusus schoolchat
      const saved = localStorage.getItem('schoolchat_identity');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });
  const [loginMode, setLoginMode]       = useState('siswa');
  const [nisInput, setNisInput]         = useState('');
  const [nisnInput, setNisnInput]       = useState('');
  const [guruId, setGuruId]             = useState('');
  const [nikInput, setNikInput]         = useState('');
  const [activeRoom, setActiveRoom]     = useState(null);
  const [messageText, setMessageText]   = useState('');
  const [sending, setSending]           = useState(false);
  const [fileUploading, setFileUploading] = useState(false);
  const [searchQuery, setSearchQuery]   = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [showNewDm, setShowNewDm]       = useState(false);
  const [dmSearch, setDmSearch]         = useState('');
  const [editingMsg, setEditingMsg]     = useState(null);
  const [menuMsgId, setMenuMsgId]       = useState(null);
  const [showQrPanel, setShowQrPanel]   = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [dmMenuRoomId, setDmMenuRoomId] = useState(null); // id room DM yang sedang dibuka menunya
  const [showDeleteDmConfirm, setShowDeleteDmConfirm] = useState(null); // room object yang akan dihapus dari daftar
  const fileInputRef  = useRef(null);
  const messagesEndRef = useRef(null);

  const publicChatUrl = `${window.location.origin}/SchoolChatPublic`;

  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: students = [] } = useQuery({ queryKey: ['students'], queryFn: () => base44.entities.Student.list() });
  const { data: classes = [] } = useQuery({ queryKey: ['classes'], queryFn: () => base44.entities.Class.list() });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => { const p = await base44.entities.SchoolProfile.list(); return p[0] || null; }
  });

  // ── Sesi Online ──
  const ONLINE_THRESHOLD_MS = 90 * 1000; // 90 detik — lebih akurat

  const { data: sessions = [] } = useQuery({
    queryKey: ['chatSessions'],
    queryFn: () => base44.entities.ChatSession.list(),
  });

  const onlineIds = useMemo(() => {
    const now = Date.now();
    return new Set(
      sessions
        .filter(s => s.user_id !== identity?.id && (now - new Date(s.last_active).getTime()) < ONLINE_THRESHOLD_MS)
        .map(s => s.user_id)
    );
  }, [sessions, identity]);

  const sessionIdRef = useRef(null);

  // Buat/update sesi saat login
  useEffect(() => {
    if (!identity) return;
    const register = async () => {
      const existing = await base44.entities.ChatSession.filter({ user_id: identity.id });
      const now = new Date().toISOString();
      if (existing.length > 0) {
        await base44.entities.ChatSession.update(existing[0].id, { last_active: now });
        sessionIdRef.current = existing[0].id;
      } else {
        const s = await base44.entities.ChatSession.create({
          user_id: identity.id,
          user_name: identity.name,
          user_type: identity.type,
          last_active: now,
        });
        sessionIdRef.current = s.id;
      }
    };
    register();
    // Heartbeat setiap 30 detik
    const interval = setInterval(async () => {
      if (sessionIdRef.current) {
        try {
          await base44.entities.ChatSession.update(sessionIdRef.current, { last_active: new Date().toISOString() });
        } catch {
          sessionIdRef.current = null;
          const s = await base44.entities.ChatSession.create({
            user_id: identity.id,
            user_name: identity.name,
            user_type: identity.type,
            last_active: new Date().toISOString(),
          });
          sessionIdRef.current = s.id;
        }
      }
    }, 30000);

    // Hapus session saat tab/browser ditutup
    const handleUnload = () => {
      if (sessionIdRef.current) {
        base44.entities.ChatSession.delete(sessionIdRef.current).catch(() => {});
        sessionIdRef.current = null;
      }
    };
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [identity]);

  // Hapus sesi saat logout
  const handleLogout = async () => {
    if (sessionIdRef.current) {
      await base44.entities.ChatSession.delete(sessionIdRef.current);
      sessionIdRef.current = null;
    }
    localStorage.removeItem('schoolchat_identity');
    setIdentity(null);
  };

  // Semua kontak untuk DM — tampilkan semua, tidak hanya yang online
  const allContacts = useMemo(() => {
    const list = [];
    teachers.forEach(t => list.push({ id: t.id, name: t.nama, role: 'Guru' }));
    students.forEach(s => list.push({ id: s.id, name: s.nama, role: 'Siswa' }));
    return list.filter(c => c.id !== identity?.id);
  }, [teachers, students, identity]);

  const filteredContacts = useMemo(() =>
    allContacts.filter(c => c.name.toLowerCase().includes(dmSearch.toLowerCase())),
    [allContacts, dmSearch]
  );

  // Daftar DM aktif (room id mengandung __dm__ dan identity.id)
  const { data: allDmMessages = [] } = useQuery({
    queryKey: ['dmRooms', identity?.id],
    queryFn: async () => {
      if (!identity) return [];
      const msgs = await base44.entities.ChatMessage.filter({ room_type: 'DM' });
      return msgs;
    },
    enabled: !!identity,
  });

  // Semua kontak (online maupun offline) untuk resolving nama DM
  const allContactsAll = useMemo(() => {
    const list = [];
    teachers.forEach(t => list.push({ id: t.id, name: t.nama, role: 'Guru' }));
    students.forEach(s => list.push({ id: s.id, name: s.nama, role: 'Siswa' }));
    return list;
  }, [teachers, students]);

  const dmRooms = useMemo(() => {
    if (!identity) return [];
    let savedDms = [];
    try { savedDms = JSON.parse(localStorage.getItem('schoolchat_saved_dms') || '[]'); } catch {}

    const roomMap = {};

    allDmMessages.forEach(m => {
      if (!m.room_id.includes(identity.id)) return;
      const otherId = m.room_id.replace('__dm__', ' ').replace(identity.id, '').trim();
      if (!roomMap[m.room_id]) {
        const other = allContactsAll.find(c => c.id === otherId) || 
                      { id: otherId, name: m.sender_name || 'Unknown', role: m.sender_type };
        roomMap[m.room_id] = { id: m.room_id, name: other.name, type: 'DM', role: other.role, lastMsg: m };
      } else {
        if (new Date(m.created_date) > new Date(roomMap[m.room_id].lastMsg.created_date)) {
          roomMap[m.room_id].lastMsg = m;
        }
      }
    });

    // Tambahkan saved DM rooms yang tidak punya pesan (setelah kosongkan chat)
    savedDms.forEach(r => {
      if (!roomMap[r.id] && r.id.includes(identity.id)) {
        roomMap[r.id] = { id: r.id, name: r.name, type: 'DM', role: r.role, lastMsg: null };
      }
    });

    return Object.values(roomMap).sort((a, b) => {
      if (!a.lastMsg) return 1;
      if (!b.lastMsg) return -1;
      return new Date(b.lastMsg.created_date) - new Date(a.lastMsg.created_date);
    });
  }, [allDmMessages, identity, allContactsAll]);

  // ── Hitung unread per room ──
  const unreadCountByRoom = useMemo(() => {
    if (!identity) return {};
    const counts = {};
    allDmMessages.forEach(m => {
      if (m.sender_id === identity.id) return;
      if (!m.room_id.includes(identity.id)) return;
      const readBy = m.read_by ? JSON.parse(m.read_by) : [];
      if (!readBy.includes(identity.id)) {
        counts[m.room_id] = (counts[m.room_id] || 0) + 1;
      }
    });
    return counts;
  }, [allDmMessages, identity]);

  // Fetch semua pesan grup untuk hitung unread
  const { data: allGroupMessages = [] } = useQuery({
    queryKey: ['allGroupMessages', identity?.id],
    queryFn: async () => {
      if (!identity) return [];
      const msgs = await base44.entities.ChatMessage.filter({ room_type: { $ne: 'DM' } });
      return msgs;
    },
    enabled: !!identity,
  });

  const unreadGroupByRoom = useMemo(() => {
    if (!identity) return {};
    const counts = {};
    allGroupMessages.forEach(m => {
      if (m.sender_id === identity.id) return;
      const readBy = m.read_by ? JSON.parse(m.read_by) : [];
      if (!readBy.includes(identity.id)) {
        counts[m.room_id] = (counts[m.room_id] || 0) + 1;
      }
    });
    return counts;
  }, [allGroupMessages, identity]);

  // Ruang yang tampil di sidebar
  const classRooms = useMemo(() =>
    classes.map((c, idx) => ({
      id: `kelas_${c.id}`,
      name: c.nama_kelas,
      type: 'Kelas',
      icon: 'users',
      color: CLASS_COLORS[idx % CLASS_COLORS.length],
    })),
    [classes]
  );

  const visibleRooms = useMemo(() => {
    if (!identity) return [];
    let groups = [...FIXED_ROOMS, ...classRooms];
    if (identity.type === 'Siswa') {
      groups = groups.filter(r => r.id !== 'guru');
      // Siswa hanya boleh lihat kelas mereka sendiri
      groups = groups.filter(r => r.type !== 'Kelas' || r.id === `kelas_${identity.kelas_id}`);
    }
    return groups;
  }, [identity, classRooms]);

  const allSidebarItems = useMemo(() => {
    const rooms = visibleRooms.map(r => ({ ...r, category: 'grup' }));
    const dms = dmRooms.map(r => ({ ...r, category: 'dm' }));
    return [...rooms, ...dms];
  }, [visibleRooms, dmRooms]);

  const filteredSidebar = useMemo(() =>
    allSidebarItems.filter(r => r.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [allSidebarItems, searchQuery]
  );

  // ── Clear chat per-user (tersimpan di localStorage, tidak hapus dari DB) ──
  const CLEAR_TS_KEY = 'schoolchat_cleared_at';
  const getClearedAt = () => {
    try { return JSON.parse(localStorage.getItem(CLEAR_TS_KEY) || '{}'); } catch { return {}; }
  };

  // Fetch pesan room aktif + filter per-user cleared timestamp
  const { data: rawMessages = [] } = useQuery({
    queryKey: ['chatMessages', activeRoom?.id],
    queryFn: () => activeRoom ? base44.entities.ChatMessage.filter({ room_id: activeRoom.id }, 'created_date') : [],
    enabled: !!activeRoom,
  });

  const messages = useMemo(() => {
    if (!identity || !activeRoom) return rawMessages;
    const map = getClearedAt();
    const clearedAt = map[`${identity.id}__${activeRoom.id}`];
    if (!clearedAt) return rawMessages;
    return rawMessages.filter(m => new Date(m.created_date) > new Date(clearedAt));
  }, [rawMessages, identity, activeRoom]);

  // ── Auto-delete pesan > 7 hari ──
  useEffect(() => {
    if (!activeRoom) return;
    const cleanup = async () => {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const old = await base44.entities.ChatMessage.filter({ room_id: activeRoom.id, created_date: { $lt: sevenDaysAgo } });
      if (old.length > 0) {
        await Promise.all(old.map(m => base44.entities.ChatMessage.delete(m.id)));
        queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
      }
    };
    cleanup();
  }, [activeRoom?.id]);

  // Tandai semua pesan yang belum dibaca sebagai sudah dibaca
  useEffect(() => {
    if (!identity || !activeRoom || messages.length === 0) return;
    const unread = messages.filter(msg => {
      if (msg.sender_id === identity.id) return false; // pesan sendiri tidak perlu ditandai
      const readBy = msg.read_by ? JSON.parse(msg.read_by) : [];
      return !readBy.includes(identity.id);
    });
    unread.forEach(msg => {
      const readBy = msg.read_by ? JSON.parse(msg.read_by) : [];
      readBy.push(identity.id);
      base44.entities.ChatMessage.update(msg.id, { read_by: JSON.stringify(readBy) });
    });
  }, [messages, identity, activeRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Realtime subscriptions ──
  useEffect(() => {
    const unsubMsg = base44.entities.ChatMessage.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['chatMessages'] });
      queryClient.invalidateQueries({ queryKey: ['dmRooms'] });
      queryClient.invalidateQueries({ queryKey: ['allGroupMessages'] });
    });
    const unsubSession = base44.entities.ChatSession.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['chatSessions'] });
    });
    return () => { unsubMsg(); unsubSession(); };
  }, [queryClient]);

  // ── Login ──
  const handleLoginSiswa = async (e) => {
    e.preventDefault();
    if (!nisInput || !nisnInput) { toast.error('NIS dan NISN harus diisi'); return; }
    const ss = await base44.entities.Student.filter({ nis: nisInput, nisn: nisnInput });
    if (ss.length === 0) { toast.error('NIS atau NISN tidak ditemukan'); return; }
    const s = ss[0];
    const id = { type: 'Siswa', id: s.id, name: s.nama, kelas_id: s.kelas_id };
    localStorage.setItem('schoolchat_identity', JSON.stringify(id));
    setIdentity(id);
    toast.success(`Selamat datang, ${s.nama}!`);
  };

  const handleLoginGuru = async (e) => {
    e.preventDefault();
    if (!nikInput.trim()) { toast.error('NIK harus diisi'); return; }
    const guru = teachers.find(t => t.nik === nikInput.trim());
    if (!guru) { toast.error('NIK tidak ditemukan'); return; }
    const id = { type: 'Guru', id: guru.id, name: guru.nama };
    localStorage.setItem('schoolchat_identity', JSON.stringify(id));
    setIdentity(id);
    toast.success(`Selamat datang, ${guru.nama}!`);
  };

  // ── Kirim Pesan ──
  const handleSendMessage = async () => {
    if (!messageText.trim() || !activeRoom || !identity) return;
    setSending(true);
    try {
      await base44.entities.ChatMessage.create({
        room_id: activeRoom.id,
        room_type: activeRoom.type,
        sender_type: identity.type,
        sender_id: identity.id,
        sender_name: identity.name,
        message: messageText.trim(),
      });
      setMessageText('');
      // Invalidate dengan delay kecil untuk ensure DB write selesai
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
        queryClient.invalidateQueries({ queryKey: ['dmRooms', identity.id] });
      }, 100);
    } catch (error) {
      toast.error('Gagal mengirim pesan');
      console.error('Send message error:', error);
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !activeRoom || !identity) return;
    setFileUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.ChatMessage.create({
      room_id: activeRoom.id,
      room_type: activeRoom.type,
      sender_type: identity.type,
      sender_id: identity.id,
      sender_name: identity.name,
      message: `📎 ${file.name}`,
      file_url,
      file_name: file.name,
    });
    queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
    queryClient.invalidateQueries({ queryKey: ['dmRooms', identity.id] });
    setFileUploading(false);
    toast.success('File berhasil dikirim');
    e.target.value = '';
  };

  // ── Edit & Hapus Pesan ──
  const handleEditMessage = async () => {
    if (!editingMsg || !editingMsg.text.trim()) return;
    await base44.entities.ChatMessage.update(editingMsg.id, { message: editingMsg.text.trim() });
    queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
    setEditingMsg(null);
    toast.success('Pesan diperbarui');
  };

  const handleDeleteMessage = async (msgId) => {
    await base44.entities.ChatMessage.delete(msgId);
    queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
    queryClient.invalidateQueries({ queryKey: ['dmRooms', identity.id] });
    setMenuMsgId(null);
    toast.success('Pesan dihapus');
  };



  const handleClearChat = async () => {
    if (!activeRoom) return;
    setClearing(true);
    try {
      // Hapus semua pesan dari database
      const allMsgs = await base44.entities.ChatMessage.filter({ room_id: activeRoom.id });
      await Promise.all(allMsgs.map(m => base44.entities.ChatMessage.delete(m.id)));

      // Untuk DM: simpan info room di localStorage agar daftar tetap muncul
      if (activeRoom.type === 'DM') {
        const saved = JSON.parse(localStorage.getItem('schoolchat_saved_dms') || '[]');
        if (!saved.find(r => r.id === activeRoom.id)) {
          saved.push({ id: activeRoom.id, name: activeRoom.name, role: activeRoom.role });
          localStorage.setItem('schoolchat_saved_dms', JSON.stringify(saved));
        }
      }

      queryClient.invalidateQueries({ queryKey: ['chatMessages', activeRoom.id] });
      queryClient.invalidateQueries({ queryKey: ['dmRooms', identity.id] });
      setShowClearConfirm(false);
      toast.success('Riwayat chat berhasil dihapus');
    } catch (error) {
      toast.error('Gagal menghapus riwayat chat');
      console.error('Clear chat error:', error);
    } finally {
      setClearing(false);
    }
  };

  const canClearChat = useMemo(() => {
    if (!activeRoom || !identity) return false;
    if (activeRoom.type === 'DM') return true;
    return identity.type === 'Guru';
  }, [activeRoom, identity]);

  // Hapus dari daftar: hapus semua pesan dari DB (room otomatis hilang dari daftar)
  const handleHideDmRoom = async (room) => {
    try {
      const allMsgs = await base44.entities.ChatMessage.filter({ room_id: room.id });
      await Promise.all(allMsgs.map(m => base44.entities.ChatMessage.delete(m.id)));
      // Hapus dari saved DMs jika ada
      const saved = JSON.parse(localStorage.getItem('schoolchat_saved_dms') || '[]');
      const updated = saved.filter(r => r.id !== room.id);
      localStorage.setItem('schoolchat_saved_dms', JSON.stringify(updated));
    } catch {}
    if (activeRoom?.id === room.id) { setActiveRoom(null); setMobileShowChat(false); }
    setShowDeleteDmConfirm(null);
    setDmMenuRoomId(null);
    queryClient.invalidateQueries({ queryKey: ['dmRooms', identity?.id] });
    queryClient.invalidateQueries({ queryKey: ['chatMessages', room.id] });
    toast.success('Chat pribadi dihapus dari daftar');
  };

  // ── Mulai DM ──
  const startDm = (contact) => {
    const roomId = makeDmRoomId(identity.id, contact.id);
    setActiveRoom({ id: roomId, name: contact.name, type: 'DM', role: contact.role });
    setMobileShowChat(true);
    setShowNewDm(false);
    setDmSearch('');
  };

  const selectRoom = (room) => {
    setActiveRoom(room);
    setMobileShowChat(true);
  };

  const backToRooms = () => {
    setMobileShowChat(false);
    setActiveRoom(null);
  };

  // ── Helpers ──
  const getAvatarLetter = (name) => name ? name.charAt(0).toUpperCase() : '?';
  const getAvatarColor = (name) => {
    const colors = ['bg-green-600', 'bg-blue-600', 'bg-purple-600', 'bg-pink-600', 'bg-orange-500', 'bg-teal-600'];
    return colors[name ? name.charCodeAt(0) % colors.length : 0];
  };

  const canSend = useMemo(() => {
    if (!activeRoom || !identity) return false;
    if (activeRoom.type === 'DM') return true;
    if (activeRoom.id === 'global') return identity.type === 'Guru';
    if (activeRoom.id === 'guru') return identity.type === 'Guru';
    return true;
  }, [activeRoom, identity]);

  const getRoomIcon = (room) => {
    if (room.type === 'DM') return <User className="w-5 h-5 text-white" />;
    if (room.id === 'global') return <Globe className="w-5 h-5 text-white" />;
    return <Users className="w-5 h-5 text-white" />;
  };

  const getRoomColor = (room) => {
    if (room.type === 'DM') return getAvatarColor(room.name);
    return room.color || 'bg-[#25d366]';
  };

  // ═══════════════════════════════════════════════════
  // PASSWORD GATE
  // ═══════════════════════════════════════════════════
  if (isPasswordProtected && !unlocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111b21] p-4">
        <div className="w-full max-w-sm bg-[#1f2c34] rounded-2xl p-8 shadow-xl text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#25d366]/20 rounded-full mb-4">
            <svg className="w-8 h-8 text-[#25d366]" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-xl font-bold text-white mb-2">Halaman Terlindungi</h2>
          <p className="text-[#8696a0] text-sm mb-5">Masukkan password untuk mengakses School Chat</p>
          <input
            type="password"
            value={passwordInput}
            onChange={e => setPasswordInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleUnlockWithPassword()}
            placeholder="Masukkan password..."
            className="w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-4 py-2.5 mb-3 outline-none focus:ring-1 focus:ring-[#25d366]"
            autoFocus
          />
          <button onClick={handleUnlockWithPassword}
            className="w-full bg-[#25d366] hover:bg-[#1ebe5c] text-white font-bold py-2.5 rounded-xl transition-colors">
            Buka Halaman
          </button>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════
  // LOGIN SCREEN
  // ═══════════════════════════════════════════════════
  if (!identity) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#111b21] p-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            {schoolProfile?.logo_url && (
              <img src={schoolProfile.logo_url} alt="Logo" className="mx-auto w-14 h-14 object-contain mb-2" />
            )}
            <h1 className="text-2xl font-bold text-white">School Chat</h1>
            <p className="text-[#8696a0] text-sm mt-1">{schoolProfile?.nama_sekolah || 'Platform komunikasi sekolah'}</p>
          </div>

          <div className="bg-[#1f2c34] rounded-2xl p-6 shadow-xl">
            <div className="flex rounded-xl overflow-hidden border border-[#2a3942] mb-5">
              <button onClick={() => setLoginMode('siswa')} className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${loginMode === 'siswa' ? 'bg-[#25d366] text-white' : 'text-[#8696a0] hover:text-white'}`}>
                <GraduationCap className="w-4 h-4 inline mr-1" /> Siswa
              </button>
              <button onClick={() => setLoginMode('guru')} className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${loginMode === 'guru' ? 'bg-[#25d366] text-white' : 'text-[#8696a0] hover:text-white'}`}>
                <UserCheck className="w-4 h-4 inline mr-1" /> Guru
              </button>
            </div>

            {loginMode === 'siswa' ? (
              <form onSubmit={handleLoginSiswa} className="space-y-3">
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIS</Label>
                  <input placeholder="Masukkan NIS" value={nisInput} onChange={e => setNisInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                </div>
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NISN</Label>
                  <input placeholder="Masukkan NISN" value={nisnInput} onChange={e => setNisnInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                </div>
                <button type="submit" disabled={isViewOnly} className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:bg-[#2a3942] disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2">
                  <LogIn className="w-4 h-4" /> {isViewOnly ? 'Login Dinonaktifkan' : 'Masuk'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginGuru} className="space-y-3">
                <div>
                  <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIK</Label>
                  <input placeholder="Masukkan NIK" value={nikInput} onChange={e => setNikInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                </div>
                <button type="submit" disabled={isViewOnly} className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:bg-[#2a3942] disabled:cursor-not-allowed text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2">
                  <LogIn className="w-4 h-4" /> {isViewOnly ? 'Login Dinonaktifkan' : 'Masuk'}
                </button>
              </form>
            )}
          </div>

          {/* Floating QR Button */}
          <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
            {showQrPanel && (
              <div className="bg-[#1f2c34] rounded-2xl shadow-2xl border border-[#2a3942] p-5 w-72">
                <p className="text-white font-semibold text-sm mb-3 text-center">📱 School Chat Publik</p>
                <div className="bg-white p-3 rounded-xl mx-auto w-fit mb-3">
                  <QRCode id="qr-public-chat" value={publicChatUrl} size={180} level="H" />
                </div>
                <p className="text-[#8696a0] text-xs text-center mb-3">Scan untuk membuka School Chat Publik</p>
                <div className="flex flex-col gap-2">
                  <button onClick={() => {
                    const canvas = document.getElementById('qr-public-chat');
                    if (canvas) {
                      const url = canvas.toDataURL('image/png');
                      const a = document.createElement('a');
                      a.href = url; a.download = 'schoolchat-qrcode.png'; a.click();
                      toast.success('QR Code berhasil diunduh');
                    }
                  }} className="flex items-center gap-2 px-3 py-2 bg-[#2a3942] hover:bg-[#364c58] rounded-lg text-white text-sm transition-colors">
                    <Download className="w-4 h-4 text-[#25d366]" /> Unduh QR Code
                  </button>
                  <button onClick={() => { navigator.clipboard.writeText(publicChatUrl); toast.success('Link berhasil disalin'); }}
                    className="flex items-center gap-2 px-3 py-2 bg-[#2a3942] hover:bg-[#364c58] rounded-lg text-white text-sm transition-colors">
                    <Copy className="w-4 h-4 text-[#53bdeb]" /> Salin Link
                  </button>
                  <button onClick={() => window.open(publicChatUrl, '_blank')}
                    className="flex items-center gap-2 px-3 py-2 bg-[#25d366] hover:bg-[#1ebe5c] rounded-lg text-white text-sm transition-colors">
                    <ExternalLink className="w-4 h-4" /> Buka Halaman
                  </button>
                </div>
              </div>
            )}
            <button onClick={() => setShowQrPanel(p => !p)}
              className="w-14 h-14 bg-[#25d366] hover:bg-[#1ebe5c] rounded-full shadow-xl flex items-center justify-center transition-colors">
              <QrCode className="w-6 h-6 text-white" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════
  // MAIN CHAT
  // ═══════════════════════════════════════════════════
  return (
    <div className="flex h-screen bg-[#111b21] overflow-hidden" onClick={() => setDmMenuRoomId(null)}>

      {/* ── LEFT PANEL ── */}
      <div className={`flex flex-col w-full md:w-[360px] md:flex-shrink-0 border-r border-[#2a3942] bg-[#111b21] ${mobileShowChat ? 'hidden md:flex' : 'flex'}`}>

        {/* Header profil */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#202c33] flex-shrink-0">
          <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-10 h-10 rounded-full ${getAvatarColor(identity.name)} flex items-center justify-center text-white font-bold`}>
              {getAvatarLetter(identity.name)}
            </div>
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#25d366] border-2 border-[#202c33] rounded-full"></span>
          </div>
          <div>
            <p className="text-white font-semibold text-sm">{identity.name}</p>
            <p className="text-[#25d366] text-xs">● Online · {onlineIds.size} aktif</p>
          </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setShowNewDm(true)} title="Pesan Baru"
              className="text-[#8696a0] hover:text-white p-2 rounded-full hover:bg-[#2a3942] transition-colors">
              <MessageCircle className="w-5 h-5" />
            </button>
            <button onClick={handleLogout} title="Keluar"
              className="text-[#8696a0] hover:text-white p-2 rounded-full hover:bg-[#2a3942] transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-3 py-2 bg-[#111b21] flex-shrink-0">
          <div className="flex items-center bg-[#202c33] rounded-lg px-3 gap-2">
            <Search className="w-4 h-4 text-[#8696a0]" />
            <input placeholder="Cari percakapan..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="bg-transparent flex-1 py-2 text-sm text-white placeholder:text-[#8696a0] outline-none" />
          </div>
        </div>

        {/* Sidebar List */}
        <div className="flex-1 overflow-y-auto">
          {/* Grup Rooms */}
          <div className="px-4 py-1.5">
            <p className="text-[#8696a0] text-[11px] uppercase tracking-wider font-semibold">Ruang Percakapan</p>
          </div>
          {filteredSidebar.filter(r => r.category === 'grup').map(room => {
            const isActive = activeRoom?.id === room.id;
            const unread = !isActive ? (unreadGroupByRoom[room.id] || 0) : 0;
            return (
              <button key={room.id} onClick={() => selectRoom(room)}
                className={`w-full flex items-center gap-3 px-4 py-3 transition-colors border-b border-[#2a3942]/30 ${isActive ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'}`}>
                <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${room.color}`}>
                  {getRoomIcon(room)}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <p className={`text-sm font-medium truncate ${unread > 0 ? 'text-white font-semibold' : 'text-white'}`}>{room.name}</p>
                  <p className="text-[#8696a0] text-xs">
                    {room.id === 'global' ? '📢 Hanya guru bisa kirim' :
                     room.id === 'guru'   ? '👩‍🏫 Khusus guru' : '👥 Grup kelas'}
                  </p>
                </div>
                {(room.id === 'global' || room.id === 'guru') && !unread && (
                  <Lock className="w-3.5 h-3.5 text-[#8696a0] flex-shrink-0" />
                )}
                {unread > 0 && (
                  <span className="bg-[#25d366] text-white text-[11px] font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 flex-shrink-0">
                    {unread > 99 ? '99+' : unread}
                  </span>
                )}
              </button>
            );
          })}

          {/* DM Section */}
          {filteredSidebar.filter(r => r.category === 'dm').length > 0 && (
            <>
              <div className="px-4 py-1.5 mt-1">
                <p className="text-[#8696a0] text-[11px] uppercase tracking-wider font-semibold">Pesan Pribadi</p>
              </div>
              {filteredSidebar.filter(r => r.category === 'dm').map(room => {
                const isActive = activeRoom?.id === room.id;
                const otherId = room.id.replace('__dm__', ' ').replace(identity.id, '').trim();
                const isOnline = onlineIds.has(otherId);
                const unread = !isActive ? (unreadCountByRoom[room.id] || 0) : 0;
                const isMenuOpen = dmMenuRoomId === room.id;
                return (
                  <div key={room.id} className="relative group/dmitem">
                    <button onClick={() => { selectRoom(room); setDmMenuRoomId(null); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 transition-colors border-b border-[#2a3942]/30 ${isActive ? 'bg-[#2a3942]' : 'hover:bg-[#202c33]'}`}>
                      <div className="relative flex-shrink-0">
                        <div className={`w-12 h-12 rounded-full ${getAvatarColor(room.name)} flex items-center justify-center text-white font-bold text-lg`}>
                          {getAvatarLetter(room.name)}
                        </div>
                        {isOnline && <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-[#25d366] border-2 border-[#111b21] rounded-full"></span>}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className={`text-sm truncate ${unread > 0 ? 'text-white font-semibold' : 'text-white font-medium'}`}>{room.name}</p>
                          {room.role === 'Guru' && <span className="text-[10px] bg-[#25d366]/20 text-[#25d366] px-1.5 py-0.5 rounded-full flex-shrink-0">Guru</span>}
                        </div>
                        <p className={`text-xs truncate ${unread > 0 ? 'text-white' : 'text-[#8696a0]'}`}>{room.lastMsg?.message || ''}</p>
                      </div>
                      {unread > 0 && (
                        <span className="bg-[#25d366] text-white text-[11px] font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1 flex-shrink-0">
                          {unread > 99 ? '99+' : unread}
                        </span>
                      )}
                    </button>
                    {/* Tombol titik tiga */}
                    <button
                      onClick={(e) => { e.stopPropagation(); setDmMenuRoomId(isMenuOpen ? null : room.id); }}
                      className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-all text-[#8696a0] hover:text-white hover:bg-[#364c58] ${isMenuOpen ? 'opacity-100 bg-[#364c58]' : 'opacity-100 md:opacity-0 md:group-hover/dmitem:opacity-100'}`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </button>
                    {/* Dropdown menu */}
                    {isMenuOpen && (
                      <div className="absolute right-2 top-12 z-30 bg-[#233138] rounded-xl shadow-xl border border-[#2a3942] overflow-hidden min-w-[160px]">
                        <button
                          onClick={(e) => { e.stopPropagation(); setDmMenuRoomId(null); setShowDeleteDmConfirm(room); }}
                          className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-[#2a3942] w-full transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus dari Daftar
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}

          {/* Tombol mulai DM baru */}
          <button onClick={() => setShowNewDm(true)}
            className="w-full flex items-center gap-3 px-4 py-3 text-[#8696a0] hover:text-[#25d366] hover:bg-[#202c33] transition-colors">
            <div className="w-12 h-12 rounded-full border-2 border-dashed border-[#2a3942] flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <p className="text-sm">Mulai pesan pribadi...</p>
          </button>
        </div>
      </div>

      {/* ── DELETE DM FROM LIST CONFIRM MODAL ── */}
      {showDeleteDmConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={() => setShowDeleteDmConfirm(null)}>
          <div className="bg-[#1f2c34] rounded-2xl w-full max-w-sm mx-4 shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="px-5 py-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Trash2 className="w-5 h-5 text-red-400" />
                </div>
                <p className="text-white font-semibold">Hapus Chat Pribadi?</p>
              </div>
              <p className="text-[#8696a0] text-sm mb-5">
                Chat dengan <span className="text-white font-medium">{showDeleteDmConfirm?.name}</span> akan dihapus dari daftar. Pesan tetap tersimpan dan akan muncul kembali jika ada pesan baru.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowDeleteDmConfirm(null)}
                  className="flex-1 py-2.5 rounded-xl border border-[#2a3942] text-[#8696a0] hover:text-white transition-colors text-sm font-semibold">
                  Batal
                </button>
                <button onClick={() => handleHideDmRoom(showDeleteDmConfirm)}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                  <Trash2 className="w-4 h-4" /> Hapus
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── CLEAR CHAT CONFIRM MODAL ── */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[#1f2c34] rounded-2xl w-full max-w-sm mx-4 shadow-2xl overflow-hidden">
            <div className="px-5 py-5">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Eraser className="w-5 h-5 text-red-400" />
                </div>
                <p className="text-white font-semibold">Kosongkan Chat?</p>
              </div>
              <p className="text-[#8696a0] text-sm mb-5">
                Semua pesan di <span className="text-white font-medium">{activeRoom?.name}</span> akan dihapus permanen dan tidak dapat dipulihkan.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setShowClearConfirm(false)} disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl border border-[#2a3942] text-[#8696a0] hover:text-white hover:border-[#8696a0] transition-colors text-sm font-semibold">
                  Batal
                </button>
                <button onClick={handleClearChat} disabled={clearing}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-60 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                  {clearing ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Eraser className="w-4 h-4" />}
                  {clearing ? 'Menghapus...' : 'Kosongkan'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── NEW DM MODAL ── */}
      {showNewDm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="bg-[#1f2c34] rounded-2xl w-full max-w-sm mx-4 shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 bg-[#202c33]">
              <button onClick={() => setShowNewDm(false)} className="text-[#8696a0] hover:text-white">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <p className="text-white font-semibold">Pesan Pribadi Baru</p>
            </div>
            <div className="px-3 py-2">
              <div className="flex items-center bg-[#2a3942] rounded-lg px-3 gap-2">
                <Search className="w-4 h-4 text-[#8696a0]" />
                <input placeholder="Cari guru atau siswa..." value={dmSearch} onChange={e => setDmSearch(e.target.value)}
                  className="bg-transparent flex-1 py-2 text-sm text-white placeholder:text-[#8696a0] outline-none" autoFocus />
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {filteredContacts.length === 0 && (
                <div className="px-4 py-8 text-center text-[#8696a0] text-sm">
                  <p className="text-2xl mb-2">🔍</p>
                  <p>Tidak ada kontak ditemukan</p>
                </div>
              )}
              {/* Guru section */}
              {filteredContacts.filter(c => c.role === 'Guru').length > 0 && (
                <>
                  <p className="text-[#8696a0] text-[11px] px-4 py-1.5 uppercase tracking-wider">Guru</p>
                  {filteredContacts.filter(c => c.role === 'Guru').map(c => {
                    const isOnline = onlineIds.has(c.id);
                    return (
                      <button key={c.id} onClick={() => startDm(c)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#2a3942] transition-colors">
                        <div className="relative">
                          <div className={`w-10 h-10 rounded-full ${getAvatarColor(c.name)} flex items-center justify-center text-white font-bold`}>
                            {getAvatarLetter(c.name)}
                          </div>
                          {isOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] border-2 border-[#1f2c34] rounded-full"></span>}
                        </div>
                        <div className="text-left">
                          <p className="text-white text-sm font-medium">{c.name}</p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isOnline ? 'bg-[#25d366]/20 text-[#25d366]' : 'bg-[#2a3942] text-[#8696a0]'}`}>
                            {isOnline ? '● Online' : '● Offline'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </>
              )}
              {/* Siswa section */}
              {filteredContacts.filter(c => c.role === 'Siswa').length > 0 && (
                <>
                  <p className="text-[#8696a0] text-[11px] px-4 py-1.5 uppercase tracking-wider">Siswa</p>
                  {filteredContacts.filter(c => c.role === 'Siswa').map(c => {
                    const isOnline = onlineIds.has(c.id);
                    return (
                      <button key={c.id} onClick={() => startDm(c)}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#2a3942] transition-colors">
                        <div className="relative">
                          <div className={`w-10 h-10 rounded-full ${getAvatarColor(c.name)} flex items-center justify-center text-white font-bold`}>
                            {getAvatarLetter(c.name)}
                          </div>
                          {isOnline && <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-[#25d366] border-2 border-[#1f2c34] rounded-full"></span>}
                        </div>
                        <div className="text-left">
                          <p className="text-white text-sm">{c.name}</p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${isOnline ? 'bg-[#25d366]/20 text-[#25d366]' : 'bg-[#2a3942] text-[#8696a0]'}`}>
                            {isOnline ? '● Online' : '● Offline'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── RIGHT PANEL — Chat Area ── */}
      <div className={`flex-1 flex flex-col ${!mobileShowChat ? 'hidden md:flex' : 'flex'}`}>
        {!activeRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-[#222e35]">
            <div className="text-center px-8 max-w-md">
              <div className="w-24 h-24 bg-[#25d366] rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl">
                <MessageCircle className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-3xl font-light text-white mb-3">School Chat</h2>
              <p className="text-[#8696a0] text-sm leading-relaxed">
                Pilih ruang percakapan atau mulai pesan pribadi dari daftar di sebelah kiri.
              </p>
              <button onClick={() => setShowNewDm(true)}
                className="mt-6 bg-[#25d366] hover:bg-[#1ebe5c] text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-colors">
                ✉️ Mulai Pesan Pribadi
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-[#202c33] flex-shrink-0">
              <button onClick={backToRooms} className="md:hidden text-[#8696a0] hover:text-white">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${getRoomColor(activeRoom)}`}>
                {getRoomIcon(activeRoom)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-white font-semibold text-sm">{activeRoom.name}</p>
                  {activeRoom.type === 'DM' && activeRoom.role === 'Guru' && (
                    <span className="text-[10px] bg-[#25d366]/20 text-[#25d366] px-1.5 py-0.5 rounded-full">Guru</span>
                  )}
                </div>
                <p className="text-xs">
                  {activeRoom.type === 'DM' ? (
                    (() => {
                      const otherId = activeRoom.id.replace('__dm__', ' ').replace(identity.id, '').trim();
                      return onlineIds.has(otherId)
                        ? <span className="text-[#25d366]">● Online</span>
                        : <span className="text-[#8696a0]">● Offline</span>;
                    })()
                  ) : activeRoom.id === 'global' ? <span className="text-[#8696a0]">📢 Pengumuman</span>
                    : activeRoom.id === 'guru' ? <span className="text-[#8696a0]">👩‍🏫 Ruang Guru</span>
                    : <span className="text-[#8696a0]">👥 Grup Kelas</span>}
                </p>
              </div>
              {canClearChat && (
                <button onClick={() => setShowClearConfirm(true)} title="Kosongkan Chat"
                  className="text-[#8696a0] hover:text-red-400 p-2 rounded-full hover:bg-[#2a3942] transition-colors">
                  <Eraser className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1"
              style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)', backgroundSize: '20px 20px', backgroundColor: '#0b141a' }}>
              {messages.length === 0 && (
                <div className="flex justify-center mt-8">
                  <div className="bg-[#182229] text-[#8696a0] text-xs px-4 py-2 rounded-full">
                    {activeRoom.type === 'DM' ? `Mulai percakapan pribadi dengan ${activeRoom.name} 👋` : 'Belum ada pesan. Mulai percakapan! 👋'}
                  </div>
                </div>
              )}
              {messages.map((msg, idx) => {
                const isMe = msg.sender_id === identity.id;
                const isGuru = msg.sender_type === 'Guru';
                const prevMsg = messages[idx - 1];
                const showDate = !prevMsg || new Date(msg.created_date).toDateString() !== new Date(prevMsg.created_date).toDateString();
                return (
                  <React.Fragment key={msg.id}>
                    {showDate && msg.created_date && (
                      <div className="flex justify-center my-3">
                        <span className="bg-[#182229] text-[#8696a0] text-xs px-3 py-1 rounded-full">
                          {format(new Date(msg.created_date), 'EEEE, dd MMMM yyyy', { locale: localeId })}
                        </span>
                      </div>
                    )}
                    <div className={`flex items-end gap-1 ${isMe ? 'justify-end' : 'justify-start'}`} onClick={() => menuMsgId === msg.id && setMenuMsgId(null)}>
                     {!isMe && (
                       <div className={`w-8 h-8 rounded-full ${getAvatarColor(msg.sender_name)} flex items-center justify-center text-white text-xs font-bold flex-shrink-0`}>
                         {getAvatarLetter(msg.sender_name)}
                       </div>
                     )}
                     <div className={`max-w-[70%] flex flex-col ${isMe ? 'items-end' : 'items-start'} relative group`}>
                       {/* Tombol menu muncul saat hover — hanya pesan sendiri */}
                       {isMe && (
                         <button
                           onClick={(e) => { e.stopPropagation(); setMenuMsgId(menuMsgId === msg.id ? null : msg.id); }}
                           className="absolute -left-7 top-1 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full hover:bg-[#2a3942] text-[#8696a0]"
                         >
                           <MoreVertical className="w-4 h-4" />
                         </button>
                       )}

                       {/* Context Menu */}
                       {isMe && menuMsgId === msg.id && (
                         <div className="absolute right-0 -top-16 z-20 bg-[#233138] rounded-xl shadow-xl overflow-hidden border border-[#2a3942] flex flex-col min-w-[130px]">
                           <button
                             onClick={(e) => { e.stopPropagation(); setEditingMsg({ id: msg.id, text: msg.message }); setMenuMsgId(null); }}
                             className="flex items-center gap-2 px-4 py-2.5 text-sm text-white hover:bg-[#2a3942] transition-colors"
                           >
                             <Pencil className="w-3.5 h-3.5 text-[#25d366]" /> Edit Pesan
                           </button>
                           <button
                             onClick={(e) => { e.stopPropagation(); handleDeleteMessage(msg.id); }}
                             className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-400 hover:bg-[#2a3942] transition-colors"
                           >
                             <Trash2 className="w-3.5 h-3.5" /> Hapus
                           </button>
                         </div>
                       )}

                       <div className={`relative px-3 py-2 rounded-lg shadow-sm ${isMe ? 'bg-[#005c4b] text-white rounded-tr-none' : 'bg-[#202c33] text-white rounded-tl-none'}`}>
                         {!isMe && activeRoom.type !== 'DM' && (
                           <p className={`text-xs font-semibold mb-0.5 ${isGuru ? 'text-[#25d366]' : 'text-[#53bdeb]'}`}>
                             {msg.sender_name}
                             {isGuru && <span className="ml-1 text-[10px] bg-[#25d366]/20 text-[#25d366] px-1.5 py-0.5 rounded-full">Guru</span>}
                           </p>
                         )}

                         {/* Edit mode inline */}
                         {editingMsg?.id === msg.id ? (
                           <div className="flex flex-col gap-1">
                             <textarea
                               value={editingMsg.text}
                               onChange={e => setEditingMsg({ ...editingMsg, text: e.target.value })}
                               onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleEditMessage(); } }}
                               className="bg-[#0d2d22] text-white text-sm rounded px-2 py-1 outline-none resize-none w-full min-w-[180px]"
                               rows={2}
                               autoFocus
                             />
                             <div className="flex gap-1 justify-end">
                               <button onClick={() => setEditingMsg(null)} className="p-1 rounded-full bg-[#2a3942] text-[#8696a0] hover:text-white"><X className="w-3.5 h-3.5" /></button>
                               <button onClick={handleEditMessage} className="p-1 rounded-full bg-[#25d366] text-white"><Check className="w-3.5 h-3.5" /></button>
                             </div>
                           </div>
                         ) : (
                           <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{msg.message}</p>
                         )}

                         {msg.file_url && (
                           <a href={msg.file_url} target="_blank" rel="noreferrer" className="mt-1 text-xs text-[#53bdeb] underline flex items-center gap-1">
                             <span>📎</span> {msg.file_name || 'Unduh File'}
                           </a>
                         )}
                         <div className="flex items-center gap-1 mt-1 justify-end">
                           <span className="text-[10px] text-[#8696a0]">
                             {msg.created_date ? moment.utc(msg.created_date).local().format('HH:mm') : ''}
                           </span>
                           {isMe && (() => {
                             const readBy = msg.read_by ? JSON.parse(msg.read_by) : [];
                             const isRead = readBy.length > 0;

                             // Tentukan status: untuk DM cek apakah penerima online
                             let receiverOnline = false;
                             if (activeRoom.type === 'DM') {
                               const otherId = activeRoom.id.replace('__dm__', ' ').replace(identity.id, '').trim();
                               receiverOnline = onlineIds.has(otherId);
                             } else {
                               // Grup: anggap ada yg online jika onlineIds tidak kosong
                               receiverOnline = onlineIds.size > 0;
                             }

                             if (isRead) {
                               // Centang 2 biru = sudah dibaca
                               return (
                                 <svg viewBox="0 0 16 11" width="16" height="11" className="text-[#53bdeb]">
                                   <path fill="currentColor" d="M11.071.653a.45.45 0 0 0-.63 0L4.5 6.595 1.559 3.653a.45.45 0 0 0-.63.63l3.255 3.256a.45.45 0 0 0 .635 0l6.252-6.252a.45.45 0 0 0 0-.634z" />
                                   <path fill="currentColor" d="M15.071.653a.45.45 0 0 0-.63 0L8.5 6.595l-.897-.896a.45.45 0 0 0-.635.63l1.21 1.21a.45.45 0 0 0 .635 0L15.07 1.287a.45.45 0 0 0 0-.634z" />
                                 </svg>
                               );
                             } else if (receiverOnline) {
                               // Centang 2 abu-abu = terkirim, penerima online, belum baca
                               return (
                                 <svg viewBox="0 0 16 11" width="16" height="11" className="text-[#8696a0]">
                                   <path fill="currentColor" d="M11.071.653a.45.45 0 0 0-.63 0L4.5 6.595 1.559 3.653a.45.45 0 0 0-.63.63l3.255 3.256a.45.45 0 0 0 .635 0l6.252-6.252a.45.45 0 0 0 0-.634z" />
                                   <path fill="currentColor" d="M15.071.653a.45.45 0 0 0-.63 0L8.5 6.595l-.897-.896a.45.45 0 0 0-.635.63l1.21 1.21a.45.45 0 0 0 .635 0L15.07 1.287a.45.45 0 0 0 0-.634z" />
                                 </svg>
                               );
                             } else {
                               // Centang 1 abu-abu = terkirim, penerima offline
                               return (
                                 <svg viewBox="0 0 12 11" width="14" height="11" className="text-[#8696a0]">
                                   <path fill="currentColor" d="M10.071.653a.45.45 0 0 0-.63 0L3.5 6.595.559 3.653a.45.45 0 0 0-.63.63l3.255 3.256a.45.45 0 0 0 .635 0l6.252-6.252a.45.45 0 0 0 0-.634z" />
                                 </svg>
                               );
                             }
                           })()}
                         </div>
                       </div>
                     </div>
                    </div>
                  </React.Fragment>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="px-4 py-3 bg-[#202c33] flex-shrink-0">
              {!canSend ? (
                <p className="text-center text-[#8696a0] text-sm py-2">
                  🔒 {activeRoom.id === 'global' ? 'Hanya guru yang dapat mengirim pesan di Pengumuman Umum' : 'Hanya guru yang dapat mengirim pesan di Ruang Guru'}
                </p>
              ) : (
                <div className="flex items-center gap-2">
                  <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} />
                  <button disabled
                    className="text-[#8696a0] p-2 rounded-full opacity-40 cursor-not-allowed flex-shrink-0">
                    <Paperclip className="w-5 h-5" />
                  </button>
                  <button className="text-[#8696a0] hover:text-white p-2 rounded-full hover:bg-[#2a3942] transition-colors flex-shrink-0">
                    <Smile className="w-5 h-5" />
                  </button>
                  <div className="flex-1 bg-[#2a3942] rounded-lg">
                    <input placeholder="Ketik pesan" value={messageText}
                      onChange={e => setMessageText(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(); } }}
                      className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-[#8696a0] outline-none" />
                  </div>
                  <button onClick={handleSendMessage} disabled={!messageText.trim() || sending}
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${messageText.trim() ? 'bg-[#25d366] hover:bg-[#1ebe5c]' : 'bg-[#2a3942]'}`}>
                    {messageText.trim() ? <Send className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5 text-[#8696a0]" />}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>


    </div>
  );
}