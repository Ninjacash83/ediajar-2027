import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { GraduationCap, UserCheck, LogIn, ShieldCheck, X, EyeOff } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import useSchoolTerminology from '@/hooks/useSchoolTerminology';
import { getDirectImageUrl } from '@/lib/utils';
import { logActivity } from '@/lib/activityLogger';

const STORAGE_KEY = 'app_identity';

export default function FakeLogin() {
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false);
  const [loginMode, setLoginMode] = useState('siswa');
  const [nisInput, setNisInput] = useState('');
  const [passwordSiswaInput, setPasswordSiswaInput] = useState('');
  const [emailGuruInput, setEmailGuruInput] = useState('');
  const [passwordGuruInput, setPasswordGuruInput] = useState('');
  const [loading, setLoading] = useState(false);

  const DEFAULT_SISWA_PASSWORD = 'EDIAJAR26';
  const DEFAULT_GURU_PASSWORD = 'KDB20219183';

  // --- Admin Backdoor ---
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);
  const logoClickTimer = useRef(null);

  const handleLogoClick = () => {
    const newCount = logoClickCount + 1;
    setLogoClickCount(newCount);
    if (logoClickTimer.current) clearTimeout(logoClickTimer.current);
    if (newCount >= 9) {
      setLogoClickCount(0);
      setShowAdminModal(true);
      return;
    }
    logoClickTimer.current = setTimeout(() => setLogoClickCount(0), 2500);
  };

  const { data: appSettings } = useQuery({
    queryKey: ['appSettingsForAdminLogin'],
    queryFn: async () => {const s = await base44.entities.AppSettings.list();return s[0] || null;}
  });

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminLoading(true);
    const superAdminUsername = (appSettings?.superadmin_username || 'SUPERADMIN').trim();
    const superAdminPassword = appSettings?.superadmin_password || 'HANJUANG2026';
    const correctUsername = (appSettings?.admin_backdoor_username || 'EDIAJAR2026').trim();
    const correctPassword = appSettings?.admin_backdoor_password || 'BISMILLAH83';

    if (adminUsername.trim().toUpperCase() === superAdminUsername.toUpperCase() && adminPassword === superAdminPassword) {
      const identity = { type: 'Guru', id: 'superadmin', name: 'Superadmin', isAdmin: true, isSuperAdmin: true, role: 'superadmin' };
      localStorage.removeItem('ediajar_simulated_role');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
      localStorage.setItem('app_identity_timestamp', Date.now().toString());
      logActivity({ activity_type: 'login', module: 'Login', description: 'Superadmin login berhasil' });
      toast.success('Selamat datang, Superadmin!');
      navigate('/superadmin', { replace: true });
    } else if (adminUsername.trim().toUpperCase() === correctUsername.toUpperCase() && adminPassword === correctPassword) {
      const identity = { type: 'Guru', id: 'admin_backdoor', name: 'Admin', isAdmin: true, isSuperAdmin: false, role: 'ADMIN' };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
      localStorage.setItem('app_identity_timestamp', Date.now().toString());
      logActivity({ activity_type: 'login', module: 'Login', description: 'Admin backdoor login berhasil' });
      toast.success('Selamat datang, Admin!');
      navigate('/AppDashboard', { replace: true });
    } else {
      logActivity({ activity_type: 'login', module: 'Login', description: 'Admin backdoor login gagal - username/password salah', result: 'failed' });
      toast.error('Username atau password admin salah');
      setAdminPassword('');
    }
    setAdminLoading(false);
  };

  const closeAdminModal = () => {
    setShowAdminModal(false);
    setAdminUsername('');
    setAdminPassword('');
  };
  // --- End Admin Backdoor ---

  const hideAllLoginMenus = appSettings?.hide_all_login_menus ?? false;
  const loginHiddenMessage = appSettings?.login_menus_hidden_message || 'Aplikasi sedang dalam perbaikan. Silakan coba lagi nanti.';

  // Auto-redirect jika sudah ada sesi login yang masih valid
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const lastActive = localStorage.getItem('app_identity_timestamp');
      const MAX_INACTIVE_MS = 3 * 24 * 60 * 60 * 1000;
      if (saved && lastActive && Date.now() - parseInt(lastActive, 10) <= MAX_INACTIVE_MS) {
        const identity = JSON.parse(saved);
        if (identity?.type === 'Siswa') {
          navigate('/StudentDashboard', { replace: true });
        } else if (identity?.type === 'Guru') {
          navigate('/AppDashboard', { replace: true });
        }
      } else if (saved) {
        // Sesi kadaluarsa, hapus data lama
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem('app_identity_timestamp');
      }
    } catch {/* abaikan */}
  }, []);

  const { data: teachers = [] } = useQuery({ queryKey: ['teachers'], queryFn: () => base44.entities.Teacher.list() });
  const { data: schoolProfile } = useQuery({
    queryKey: ['schoolProfile'],
    queryFn: async () => {const p = await base44.entities.SchoolProfile.list();return p[0] || null;}
  });

  const { studentWord, teacherWord } = useSchoolTerminology();

  const handleLoginSiswa = async (e) => {
    e.preventDefault();
    if (!nisInput || !passwordSiswaInput) {toast.error('NIS dan Password harus diisi');return;}
    setLoading(true);
    const ss = await base44.entities.Student.filter({ nis: nisInput });
    setLoading(false);
    if (ss.length === 0) {logActivity({ activity_type: 'login', module: 'Login', description: `Login siswa gagal - NIS tidak ditemukan: ${nisInput}`, result: 'failed' });toast.error('NIS tidak ditemukan');return;}
    if (passwordSiswaInput !== DEFAULT_SISWA_PASSWORD) {logActivity({ activity_type: 'login', module: 'Login', description: `Login siswa gagal - password salah untuk NIS: ${nisInput}`, result: 'failed' });toast.error('Password salah');return;}
    const s = ss[0];
    // Blokir siswa yang sudah keluar/tidak aktif
    if (s.tanggal_keluar || s.alasan_keluar) {
      logActivity({ activity_type: 'login', module: 'Login', description: `Login siswa diblokir - akun tidak aktif: ${s.nama}`, result: 'failed' });
      toast.error('Akun siswa ini sudah tidak aktif. Silakan hubungi pihak sekolah.');
      return;
    }
    const identity = { type: 'Siswa', id: s.id, name: s.nama, kelas_id: s.kelas_id };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
    localStorage.setItem('app_identity_timestamp', Date.now().toString());
    logActivity({ activity_type: 'login', module: 'Login', description: `Login siswa berhasil: ${s.nama}` });
    toast.success(`Selamat datang, ${s.nama}!`);
    navigate('/StudentDashboard', { replace: true });
  };

  const handleLoginGuru = async (e) => {
    e.preventDefault();
    if (!emailGuruInput.trim() || !passwordGuruInput) {toast.error('Email dan Password harus diisi');return;}
    setLoading(true);
    const guru = teachers.find((t) => (t.email || '').toLowerCase() === emailGuruInput.trim().toLowerCase());
    setLoading(false);
    if (!guru) {logActivity({ activity_type: 'login', module: 'Login', description: `Login guru gagal - email tidak ditemukan: ${emailGuruInput}`, result: 'failed' });toast.error('Email tidak ditemukan');return;}
    if (passwordGuruInput !== DEFAULT_GURU_PASSWORD) {logActivity({ activity_type: 'login', module: 'Login', description: `Login guru gagal - password salah untuk: ${emailGuruInput}`, result: 'failed' });toast.error('Password salah');return;}
    // Blokir guru yang tidak aktif
    if (guru.status_aktif === false) {
      logActivity({ activity_type: 'login', module: 'Login', description: `Login guru diblokir - akun tidak aktif: ${guru.nama}`, result: 'failed' });
      toast.error('Akun guru ini sudah tidak aktif. Silakan hubungi administrator.');
      return;
    }
    const identity = { type: 'Guru', id: guru.id, name: guru.nama };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(identity));
    localStorage.setItem('app_identity_timestamp', Date.now().toString());
    logActivity({ activity_type: 'login', module: 'Login', description: `Login guru berhasil: ${guru.nama}` });
    toast.success(`Selamat datang, ${guru.nama}!`);
    navigate('/AppDashboard', { replace: true });
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4"
      style={appSettings?.login_background_url ? {
        backgroundImage: `url(${getDirectImageUrl(appSettings.login_background_url)})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      } : { backgroundColor: '#111b21' }}>
      
      {/* Admin Backdoor Modal */}
      {showAdminModal &&
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-[#1f2c34] rounded-2xl p-6 w-full max-w-sm shadow-2xl border border-[#2a3942]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#25d366]" />
                <span className="text-white font-semibold text-sm">Akses Admin</span>
              </div>
              <button onClick={closeAdminModal} className="text-[#8696a0] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAdminLogin} className="space-y-3">
              <div>
                <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Username Admin</Label>
                <input
                type="text"
                placeholder="Masukkan username admin"
                value={adminUsername}
                onChange={(e) => setAdminUsername(e.target.value)}
                autoFocus
                className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
              </div>
              <div>
                <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Password Admin</Label>
                <input
                type="password"
                placeholder="Masukkan password admin"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
              
              </div>
              <button
              type="submit" disabled={adminLoading}
              className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 transition-colors text-sm">
              
                <LogIn className="w-4 h-4" /> {adminLoading ? 'Memeriksa...' : 'Masuk sebagai Admin'}
              </button>
            </form>
          </div>
        </div>
      }

      {/* Logo E-DIAJAR — top-left minimalist */}
      <img src="https://media.base44.com/images/public/6a60285be28f256387b6ce3e/fb655de9f_ChatGPT_Image_Feb_20__2026__06_19_07_AM.png"

      alt="E-DIAJAR"
      className="absolute top-5 left-5 w-14 h-14 object-contain opacity-80" />
      

      <div className="w-full max-w-sm flex flex-col items-center gap-4">
        {/* Logo & Nama Sekolah — ukuran tetap, tidak berubah */}
        <div className="text-center w-full">
          {(schoolProfile?.logo_utama === 'kanan' ? schoolProfile?.logo_kanan_url : schoolProfile?.logo_url) ?
          <img
            src={schoolProfile.logo_utama === 'kanan' ? schoolProfile.logo_kanan_url : schoolProfile.logo_url} alt="Logo"
            className="mx-auto w-16 h-16 object-contain mb-3 cursor-pointer select-none"
            onClick={handleLogoClick} /> :


          <div
            className="mx-auto w-16 h-16 bg-[#25d366] rounded-full flex items-center justify-center mb-3 cursor-pointer select-none"
            onClick={handleLogoClick}>
            
              <GraduationCap className="w-8 h-8 text-white" />
            </div>
          }
          <h1
            className="text-2xl font-bold text-white"
            style={{ textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}>
            {schoolProfile?.nama_sekolah || 'Aplikasi Sekolah'}</h1>
          <p
            className="text-sm mt-1"
            style={{ color: '#25d366', textShadow: '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000' }}>
            Silakan masuk untuk melanjutkan</p>
        </div>

        {/* Pesan saat semua menu login disembunyikan */}
        {hideAllLoginMenus ?
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full bg-[#1f2c34]/95 rounded-2xl p-6 shadow-xl text-center">
          
            <EyeOff className="w-10 h-10 text-[#8696a0] mx-auto mb-3" />
            <p className="text-white text-sm font-medium leading-relaxed">{loginHiddenMessage}</p>
          </motion.div> :

        <>
            {/* Form Login — melebar dari tengah ke atas & bawah */}
            <AnimatePresence>
              {showForm &&
            <motion.div
              key="form-login"
              initial={{ opacity: 0, scaleY: 0, originY: 0.5 }}
              animate={{ opacity: 1, scaleY: 1, originY: 0.5 }}
              exit={{ opacity: 0, scaleY: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full bg-[#1f2c34] rounded-2xl p-6 shadow-xl overflow-hidden">
              
                  {/* Tab Switch */}
                  <div className="flex rounded-xl overflow-hidden border border-[#2a3942] mb-5">
                    <button
                  onClick={() => setLoginMode('siswa')}
                  className={`flex-1 py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${loginMode === 'siswa' ? 'bg-[#25d366] text-white' : 'text-[#8696a0] hover:text-white'}`}>
                  
                      <GraduationCap className="w-4 h-4" /> {studentWord}
                    </button>
                    <button
                  onClick={() => setLoginMode('guru')}
                  className={`flex-1 py-2.5 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 ${loginMode === 'guru' ? 'bg-[#25d366] text-white' : 'text-[#8696a0] hover:text-white'}`}>
                  
                      <UserCheck className="w-4 h-4" /> {teacherWord}
                    </button>
                  </div>

                  {loginMode === 'siswa' ?
              <form onSubmit={handleLoginSiswa} className="space-y-3">
                      <div>
                        <Label className="text-[#8696a0] text-xs uppercase tracking-wide">NIS</Label>
                        <input
                    type="password" placeholder="Masukkan NIS" value={nisInput}
                    onChange={(e) => setNisInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                  
                      </div>
                      <div>
                        <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Password</Label>
                        <input
                    type="password" placeholder="Masukkan Password" value={passwordSiswaInput}
                    onChange={(e) => setPasswordSiswaInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                  
                      </div>
                      <button
                  type="submit" disabled={loading}
                  className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors">
                  
                        <LogIn className="w-4 h-4" /> {loading ? 'Memeriksa...' : 'Masuk'}
                      </button>
                    </form> :

              <form onSubmit={handleLoginGuru} className="space-y-3">
                      <div>
                        <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Email</Label>
                        <input
                    type="email" placeholder="Masukkan Email" value={emailGuruInput}
                    onChange={(e) => setEmailGuruInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                  
                      </div>
                      <div>
                        <Label className="text-[#8696a0] text-xs uppercase tracking-wide">Password</Label>
                        <input
                    type="password" placeholder="Masukkan Password" value={passwordGuruInput}
                    onChange={(e) => setPasswordGuruInput(e.target.value)}
                    className="mt-1 w-full bg-[#2a3942] border-0 text-white placeholder:text-[#8696a0] rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-[#25d366]" />
                  
                      </div>
                      <button
                  type="submit" disabled={loading}
                  className="w-full bg-[#25d366] hover:bg-[#1ebe5c] disabled:opacity-60 text-white font-bold py-2.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors">
                  
                        <LogIn className="w-4 h-4" /> {loading ? 'Memeriksa...' : 'Masuk'}
                      </button>
                    </form>
              }
                </motion.div>
            }
            </AnimatePresence>

            {/* Tombol Masuk — tampil saat form tersembunyi */}
            <AnimatePresence>
              {!showForm &&
            <motion.button
              key="btn-masuk"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.35 }}
              onClick={() => setShowForm(true)}
              className="w-full bg-[#25d366] hover:bg-[#1ebe5c] text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors shadow-lg text-base">
              
                  <LogIn className="w-5 h-5" /> Masuk
                </motion.button>
            }
            </AnimatePresence>
          </>
        }
      </div>
    </div>);

}