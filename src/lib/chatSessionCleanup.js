/**
 * Utility: hapus ChatSession pengguna saat logout dari aplikasi.
 * Dipanggil dari FakeLogin, StudentDashboard, dan Layout saat user keluar.
 */
import { base44 } from '@/api/base44Client';

export async function clearChatSession(userId) {
  if (!userId) return;
  try {
    const existing = await base44.entities.ChatSession.filter({ user_id: userId });
    if (existing.length > 0) {
      await Promise.all(existing.map(s => base44.entities.ChatSession.delete(s.id)));
    }
  } catch { /* abaikan jika gagal */ }
}