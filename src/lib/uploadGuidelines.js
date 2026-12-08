/**
 * Panduan ukuran unggahan gambar/berkas.
 * Satu sumber kebenaran agar keterangan di semua form konsisten.
 */
export const IMAGE_GUIDES = {
  banner: {
    maxMB: 2,
    text: 'Format JPG/PNG · Maks 2 MB · Disarankan 1920×1080 px (16:9)',
  },
  login_bg: {
    maxMB: 2,
    text: 'Format JPG/PNG · Maks 2 MB · Disarankan 1920×1080 px (16:9)',
  },
  logo: {
    maxMB: 0.5,
    text: 'Format PNG transparan · Maks 500 KB · Disarankan 512×512 px (1:1)',
  },
  signature: {
    maxMB: 0.3,
    text: 'Format PNG transparan · Maks 300 KB · Disarankan 800×400 px',
  },
  teacher_photo: {
    maxMB: 1,
    text: 'Format JPG/PNG · Maks 1 MB · Disarankan 480×640 px (3:4)',
  },
  student_photo: {
    maxMB: 1,
    text: 'Format JPG/PNG · Maks 1 MB · Disarankan 480×640 px (3:4)',
  },
  org_photo: {
    maxMB: 1,
    text: 'Format JPG/PNG · Maks 1 MB · Disarankan 512×512 px (1:1)',
  },
  candidate_photo: {
    maxMB: 1,
    text: 'Format JPG/PNG · Maks 1 MB · Disarankan 600×800 px (3:4)',
  },
  gallery: {
    maxMB: 2,
    text: 'Format JPG/PNG/WEBP · Maks 2 MB per foto · Disarankan 1600×1200 px',
  },
  visit_photo: {
    maxMB: 2,
    text: 'Format JPG/PNG · Maks 2 MB · Disarankan 1200×900 px',
  },
  question_image: {
    maxMB: 1,
    text: 'Format JPG/PNG · Maks 1 MB · Lebar disarankan 800 px',
  },
  permission_file: {
    maxMB: 5,
    text: 'Format PDF/JPG/PNG · Maks 5 MB',
  },
  evidence_file: {
    maxMB: 5,
    text: 'Format PDF/JPG/PNG · Maks 5 MB · Disarankan 1600 px untuk gambar',
  },
};

export const imageGuideText = (key) => IMAGE_GUIDES[key]?.text || '';

/** Kembalikan pesan kesalahan bila file melebihi panduan, atau null bila aman. */
export function validateImageFile(file, key) {
  const guide = IMAGE_GUIDES[key];
  if (!file || !guide) return null;
  if (!String(file.type || '').startsWith('image/')) {
    return 'Berkas harus berupa gambar (JPG/PNG).';
  }
  if (file.size > guide.maxMB * 1024 * 1024) {
    return `Ukuran gambar maksimal ${guide.maxMB} MB. Kompres dulu fotonya, ya.`;
  }
  return null;
}