import { base44 } from '@/api/base44Client';

/**
 * Log aktivitas pengguna ke entity ActivityLog.
 * Non-blocking — tidak pernah throw error yang bisa break aplikasi.
 *
 * @param {Object} params
 * @param {string} params.activity_type - Jenis aktivitas (login, logout, page_view, create, update, delete, upload, download, profile_change, academic, agenda, other)
 * @param {string} [params.module] - Modul/menu tempat aktivitas
 * @param {string} [params.description] - Deskripsi aktivitas
 * @param {string} [params.result] - 'success' atau 'failed'
 */
export function logActivity({ activity_type, module, description, result = 'success' }) {
  try {
    const saved = localStorage.getItem('app_identity');
    const identity = saved ? JSON.parse(saved) : null;
    if (!identity) return Promise.resolve();

    const userAgent = navigator.userAgent;
    let browser = 'Unknown';
    let os = 'Unknown';

    if (userAgent.includes('Edg')) browser = 'Edge';
    else if (userAgent.includes('Chrome')) browser = 'Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Firefox';
    else if (userAgent.includes('Safari')) browser = 'Safari';

    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iPhone') || userAgent.includes('iPad')) os = 'iOS';
    else if (userAgent.includes('Mac')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';

    const device_info = `${browser} / ${os}`;

    return base44.entities.ActivityLog.create({
      user_id: identity.id || '',
      user_name: identity.name || 'Unknown',
      user_type: identity.isAdmin ? 'Admin' : identity.type || 'Unknown',
      activity_type,
      module: module || '',
      description: description || '',
      result,
      device_info,
    }).catch(() => {});
  } catch {
    return Promise.resolve();
  }
}