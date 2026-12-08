import { useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

/**
 * Simpan riwayat surat ke database.
 * Dipanggil dari TemplateSuratDropdown setelah intercept printHtml.
 */
export function useSaveLetterHistory() {
  const queryClient = useQueryClient();

  const save = async ({ template_key, template_label, nomor_surat, tanggal_surat, perihal, nama_penerima, kelas, html_content }) => {
    try {
      await base44.entities.LetterHistory.create({
        template_key,
        template_label,
        nomor_surat: nomor_surat || '',
        tanggal_surat: tanggal_surat || new Date().toISOString().split('T')[0],
        perihal: perihal || '',
        nama_penerima: nama_penerima || '',
        kelas: kelas || '',
        html_content: html_content || '',
      });
      queryClient.invalidateQueries({ queryKey: ['letterHistory'] });
    } catch (e) {
      // silent – jangan ganggu alur cetak
      console.warn('Gagal menyimpan riwayat surat:', e);
    }
  };

  return save;
}